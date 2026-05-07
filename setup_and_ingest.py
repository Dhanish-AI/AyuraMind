import json
import psycopg2
from sentence_transformers import SentenceTransformer

# Database connection
conn = psycopg2.connect(
    host="localhost",
    port=5432,
    database="healthdb",
    user="healthuser",
    password="healthpassword"
)
cur = conn.cursor()

# Create tables if they don't exist
print("Creating tables if not exist...")
cur.execute("""
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS user_profiles (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    data JSONB DEFAULT '{}'::jsonb,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS chat_history (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    role VARCHAR(10) CHECK (role IN ('user', 'assistant')),
    message TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS knowledge_base (
    id SERIAL PRIMARY KEY,
    title TEXT,
    content TEXT,
    metadata JSONB,
    source VARCHAR(255),
    embedding vector(384)
);

CREATE INDEX IF NOT EXISTS idx_knowledge_embedding 
    ON knowledge_base USING ivfflat (embedding vector_cosine_ops);
""")
conn.commit()
print("Tables ready.")

# Verify table exists
cur.execute("SELECT COUNT(*) FROM knowledge_base;")
initial_count = cur.fetchone()[0]
print(f"Initial knowledge_base count: {initial_count}")

# Load embedding model
print("Loading embedding model...")
model = SentenceTransformer('all-MiniLM-L6-v2')
print("Model loaded.")

# Load herbs
with open('herb.json', 'r', encoding='utf-8') as f:
    herbs = json.load(f)

print(f"Ingesting {len(herbs)} herbs...")

count = 0
for herb in herbs:
    title = herb.get('name', 'Unknown')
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
        INSERT INTO knowledge_base (title, content, metadata, source, embedding)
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