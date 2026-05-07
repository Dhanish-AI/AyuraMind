import json
import psycopg2
from sentence_transformers import SentenceTransformer

conn = psycopg2.connect(
    host="localhost",
    port=5432,
    database="healthdb",
    user="healthuser",
    password="healthpass"
)
cur = conn.cursor()

print("Loading embedding model...")
model = SentenceTransformer('all-MiniLM-L6-v2')
print("Model loaded.\n")

def ingest_pcos_diet_jsonl(file_path):
    """Ingest PCOS diet instructions from JSON Lines file"""
    try:
        count = 0
        with open(file_path, 'r', encoding='utf-8') as f:
            for line_num, line in enumerate(f, 1):
                line = line.strip()
                if not line:
                    continue
                    
                try:
                    data = json.loads(line)
                    
                    # Handle both dict and string formats
                    if isinstance(data, str):
                        try:
                            data = json.loads(data)
                        except:
                            print(f"  Warning: Skipping line {line_num} - cannot parse nested JSON")
                            continue
                    
                    instruction = data.get('instruction', '')
                    input_data = data.get('input', {})
                    output_data = data.get('output', {})
                    
                    if not instruction:
                        continue
                    
                    # Build content
                    age = input_data.get('Age', 'Unknown') if isinstance(input_data, dict) else 'Unknown'
                    symptoms = input_data.get('Symptoms', '') if isinstance(input_data, dict) else ''
                    dosha = input_data.get('Dosha', 'Unknown') if isinstance(input_data, dict) else 'Unknown'
                    
                    content_parts = [
                        f"PCOS Diet Recommendation",
                        f"User Profile: Age {age}, Dosha: {dosha}",
                        f"Symptoms: {symptoms}",
                        f"Instruction: {instruction}",
                        f"Dietary Advice: {json.dumps(output_data.get('Diet', {})) if isinstance(output_data, dict) else output_data}",
                        f"Red Flags: {output_data.get('Red Flags', 'None') if isinstance(output_data, dict) else 'None'}"
                    ]
                    content = '. '.join(content_parts)
                    
                    # Metadata
                    metadata = {
                        'type': 'pcos_diet',
                        'age': age,
                        'dosha': dosha,
                        'symptoms': symptoms,
                        'diet': output_data.get('Diet', {}) if isinstance(output_data, dict) else {},
                        'red_flags': output_data.get('Red Flags', '') if isinstance(output_data, dict) else ''
                    }
                    
                    tags = ['pcos', 'diet', 'women_health', dosha.lower() if dosha != 'Unknown' else 'general']
                    
                    embedding = model.encode(content).tolist()
                    
                    cur.execute("""
                        INSERT INTO knowledge_base (title, content, metadata, source, data_type, tags, embedding)
                        VALUES (%s, %s, %s, %s, %s, %s, %s)
                    """, (f"PCOS Diet: {instruction[:100]}", content, json.dumps(metadata), 
                          'pcos_diet.jsonl', 'pcos_diet', tags, embedding))
                    
                    count += 1
                    if count % 100 == 0:
                        print(f"  Ingested {count} PCOS diet instructions...")
                        conn.commit()
                        
                except json.JSONDecodeError as e:
                    print(f"  Warning: Skipping line {line_num} - JSON decode error: {e}")
                    continue
        
        conn.commit()
        print(f"✓ Ingested {count} PCOS diet instructions\n")
        
    except Exception as e:
        print(f"Error ingesting PCOS diet instructions: {e}\n")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    # Update this path to your actual file
    file_path = './pcos_diet_instructions.jsonl'
    ingest_pcos_diet_jsonl(file_path)
    
    cur.close()
    conn.close()