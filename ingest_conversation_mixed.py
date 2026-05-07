#!/usr/bin/env python3
"""
Conversation Data Ingestion Script
Handles mixed formats + Prevents duplicates by clearing old data
"""

import json
import psycopg2
from sentence_transformers import SentenceTransformer
import os

DB_CONFIG = {
    "host": "localhost",
    "port": 5432,
    "database": "healthdb",
    "user": "healthuser",
    "password": "healthpassword"
}

def get_db_connection():
    return psycopg2.connect(**DB_CONFIG)

def clear_existing_conversation_data(cur, source_file):
    """Clear existing conversation data for this source file"""
    cur.execute("DELETE FROM knowledge_base WHERE source = %s AND data_type = 'conversation'", (source_file,))
    deleted = cur.rowcount
    if deleted > 0:
        print(f"  🗑 Cleared {deleted} existing conversation records from {source_file}")
    return deleted

def parse_mixed_json_file(file_path):
    """Parse a file containing mixed JSON formats"""
    items = []
    
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    brace_count = 0
    start_pos = None
    in_string = False
    escape_next = False
    objects = []
    
    for i, char in enumerate(content):
        if escape_next:
            escape_next = False
            continue
        if char == '\\':
            escape_next = True
            continue
        if char == '"' and not escape_next:
            in_string = not in_string
            continue
        
        if not in_string:
            if char == '{':
                if brace_count == 0:
                    start_pos = i
                brace_count += 1
            elif char == '}':
                brace_count -= 1
                if brace_count == 0 and start_pos is not None:
                    json_str = content[start_pos:i+1]
                    try:
                        obj = json.loads(json_str)
                        objects.append(obj)
                    except json.JSONDecodeError:
                        pass
                    start_pos = None
    
    print(f"  Found {len(objects)} JSON objects")
    
    # Extract Q&A pairs
    qa_pairs = []
    for obj in objects:
        if 'messages' in obj:
            messages = obj.get('messages', [])
            for j in range(len(messages) - 1):
                if messages[j].get('role') == 'user' and messages[j+1].get('role') == 'assistant':
                    qa_pairs.append({
                        'question': messages[j].get('content', ''),
                        'answer': messages[j+1].get('content', '')
                    })
        elif 'question' in obj and 'answer' in obj:
            qa_pairs.append({
                'question': obj.get('question', ''),
                'answer': obj.get('answer', '')
            })
    
    return qa_pairs

def ingest_conversation_data(file_path: str, model, cur):
    """Ingest conversation data from mixed-format JSON file"""
    
    print(f"\n💬 Processing Conversation Data: {file_path}")
    
    if not os.path.exists(file_path):
        print(f"  ⚠ File not found: {file_path}")
        return 0
    
    # Clear existing data for this file to prevent duplicates
    clear_existing_conversation_data(cur, os.path.basename(file_path))
    
    # Parse the mixed format file
    qa_pairs = parse_mixed_json_file(file_path)
    
    print(f"  Extracted {len(qa_pairs)} Q&A pairs (will ingest all)")
    
    count = 0
    for idx, pair in enumerate(qa_pairs):
        try:
            question = pair.get('question', '')
            answer = pair.get('answer', '')
            
            if not question or not answer:
                continue
            
            title = question[:150] + '...' if len(question) > 150 else question
            content = f"Question: {question}\n\nAnswer: {answer}"
            
            metadata = {
                'type': 'conversation',
                'question': question[:500],
                'answer_length': len(answer)
            }
            
            tags = ['qa', 'conversation']
            embedding = model.encode(content).tolist()
            
            cur.execute("""
                INSERT INTO knowledge_base (title, content, metadata, source, data_type, tags, embedding)
                VALUES (%s, %s, %s, %s, %s, %s, %s)
            """, (
                title,
                content,
                json.dumps(metadata),
                os.path.basename(file_path),
                'conversation',
                tags,
                embedding
            ))
            
            count += 1
            if count % 100 == 0:
                print(f"    Ingested {count} Q&A pairs...")
                
        except Exception as e:
            print(f"    Error on record {idx}: {e}")
            continue
    
    print(f"  ✅ Successfully ingested {count} conversation Q&A pairs")
    return count

def main():
    print("=" * 70)
    print("📚 CONVERSATION DATA INGESTION (Mixed Format + Deduplication)")
    print("=" * 70)
    
    print("\n🔄 Loading embedding model...")
    model = SentenceTransformer('all-MiniLM-L6-v2')
    print("✅ Model loaded")
    
    print("\n🔌 Connecting to database...")
    conn = get_db_connection()
    cur = conn.cursor()
    print("✅ Database connected")
    
    # File path (update this)
    file_path = './conversation_data.jsonl'
    
    # Ingest conversation data
    count = ingest_conversation_data(file_path, model, cur)
    
    conn.commit()
    
    print("\n" + "=" * 70)
    print("📊 INGESTION SUMMARY")
    print("=" * 70)
    print(f"  Conversation Data: {count} new records ingested")
    print("=" * 70)
    
    cur.execute("SELECT COUNT(*) FROM knowledge_base")
    total = cur.fetchone()[0]
    print(f"\n📈 Total records in knowledge_base: {total}")
    
    cur.close()
    conn.close()
    
    print("\n✅ Data ingestion completed successfully!")

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n\n⚠ Interrupted by user")
    except Exception as e:
        print(f"\n❌ Error: {e}")
        import traceback
        traceback.print_exc()