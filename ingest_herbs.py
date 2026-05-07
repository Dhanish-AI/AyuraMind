import json
import psycopg2
from sentence_transformers import SentenceTransformer

# Database connection parameters
DB_CONFIG = {
    "host": "localhost",
    "port": 5432,
    "database": "healthdb",
    "user": "healthuser",
    "password": "healthpassword"
}

# Connect and test
conn = psycopg2.connect(**DB_CONFIG)
cur = conn.cursor()

# Verify connection and database
cur.execute("SELECT current_user, current_database();")
user, db = cur.fetchone()
print(f"Connected as: {user} to database: {db}")

# Explicitly set search path to public
cur.execute("SET search_path TO public;")

# Check if knowledge_base exists
cur.execute("""
    SELECT EXISTS (
        SELECT 1 FROM information_schema.tables 
        WHERE table_schema = 'public' AND table_name = 'knowledge_base'
    );
""")
exists = cur.fetchone()[0]
print(f"Table 'knowledge_base' exists: {exists}")

if not exists:
    print("ERROR: Table does not exist. Please ensure init.sql ran successfully.")
    exit(1)

# Test insert with explicit schema
test_embedding = [0.0] * 384
try:
    cur.execute("""
        INSERT INTO public.knowledge_base (title, content, metadata, source, embedding)
        VALUES (%s, %s, %s, %s, %s) RETURNING id
    """, ('test', 'test', '{}', 'test', test_embedding))
    conn.commit()
    print("Test insert successful.")
    cur.execute("DELETE FROM public.knowledge_base WHERE title='test';")
    conn.commit()
except Exception as e:
    print(f"Test insert failed: {e}")
    exit(1)

# Load embedding model
print("Loading embedding model...")
model = SentenceTransformer('all-MiniLM-L6-v2')
print("Model loaded.")

# Load herbs
with open('herb.json', 'r', encoding='utf-8') as f:
    herbs = json.load(f)

print(f"Loaded {len(herbs)} herbs. Starting ingestion...")

count = 0
for herb in herbs:
    title = herb.get('name', 'Unknown')
    
    # Create a rich text description for embedding
    content_parts = [
        herb.get('preview', ''),
        f"Virya: {herb.get('virya', 'unknown')}",
        f"Pacifies: {', '.join(herb.get('pacify', []))}",
        f"Aggravates: {', '.join(herb.get('aggravate', []))}"
    ]
    if herb.get('rasa'):
        content_parts.append(f"Rasa: {', '.join(herb['rasa'])}")
    if herb.get('guna'):
        content_parts.append(f"Guna: {', '.join(herb['guna'])}")
    content = '. '.join(content_parts)

    metadata = {
        'virya': herb.get('virya'),
        'pacify': herb.get('pacify'),
        'aggravate': herb.get('aggravate'),
        'rasa': herb.get('rasa'),
        'guna': herb.get('guna')
    }

    embedding = model.encode(content).tolist()

    cur.execute("""
        INSERT INTO public.knowledge_base (title, content, metadata, source, embedding)
        VALUES (%s, %s, %s, %s, %s)
    """, (title, content, json.dumps(metadata), 'herb.json', embedding))
    
    count += 1
    if count % 100 == 0:
        print(f"Ingested {count} herbs...")
        conn.commit()

conn.commit()
cur.close()
conn.close()
print(f"Ingestion complete! {count} herbs inserted.")