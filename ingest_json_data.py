#!/usr/bin/env python3
"""
Unified JSON Data Ingestion Script
Handles both JSON array and JSON Lines formats for:
- PCOS Diet Instructions
- Conversation Data
"""

import json
import psycopg2
from sentence_transformers import SentenceTransformer
import os
import sys
from typing import List, Dict, Any

# Database configuration
DB_CONFIG = {
    "host": "localhost",
    "port": 5432,
    "database": "healthdb",
    "user": "healthuser",
    "password": "healthpassword"
}

def get_db_connection():
    """Create database connection"""
    return psycopg2.connect(**DB_CONFIG)

def load_json_data(file_path: str) -> List[Dict[str, Any]]:
    """
    Load JSON data from file, handling both JSON array and JSON Lines formats.
    
    Args:
        file_path: Path to JSON file
        
    Returns:
        List of JSON objects
    """
    items = []
    
    with open(file_path, 'r', encoding='utf-8') as f:
        # Peek at first non-whitespace character
        first_char = None
        for char in f.read(100):
            if not char.isspace():
                first_char = char
                break
        f.seek(0)
        
        if first_char == '[':
            # JSON array format
            print(f"  Detected JSON array format")
            data = json.load(f)
            if isinstance(data, list):
                items = data
            else:
                items = [data]
        else:
            # JSON Lines format (each line is a JSON object)
            print(f"  Detected JSON Lines format")
            for line_num, line in enumerate(f, 1):
                line = line.strip()
                if not line:
                    continue
                try:
                    # Handle nested JSON strings
                    obj = json.loads(line)
                    if isinstance(obj, str):
                        obj = json.loads(obj)
                    items.append(obj)
                except json.JSONDecodeError as e:
                    print(f"    Warning: Skipping line {line_num} - {e}")
                    continue
    
    return items

def ingest_pcos_diet_instructions(file_path: str, model: SentenceTransformer, cur):
    """
    Ingest PCOS diet instructions from JSON file
    """
    print(f"\n📋 Processing PCOS Diet Instructions: {file_path}")
    
    if not os.path.exists(file_path):
        print(f"  ⚠ File not found: {file_path}")
        return 0
    
    # Load data
    items = load_json_data(file_path)
    print(f"  Found {len(items)} records")
    
    count = 0
    for idx, item in enumerate(items):
        try:
            # Extract fields
            instruction = item.get('instruction', '')
            input_data = item.get('input', {})
            output_data = item.get('output', {})
            
            if not instruction:
                continue
            
            # Extract user profile
            age = input_data.get('Age', 'Unknown') if isinstance(input_data, dict) else 'Unknown'
            gender = input_data.get('Gender', 'Unknown') if isinstance(input_data, dict) else 'Unknown'
            weight = input_data.get('Weight', 'Unknown') if isinstance(input_data, dict) else 'Unknown'
            height = input_data.get('Height', 'Unknown') if isinstance(input_data, dict) else 'Unknown'
            bmi = input_data.get('BMI', 'Unknown') if isinstance(input_data, dict) else 'Unknown'
            symptoms = input_data.get('Symptoms', '') if isinstance(input_data, dict) else ''
            cycle = input_data.get('Cycle', '') if isinstance(input_data, dict) else ''
            lifestyle = input_data.get('Lifestyle', '') if isinstance(input_data, dict) else ''
            food_habits = input_data.get('Food habits', '') if isinstance(input_data, dict) else ''
            dosha = input_data.get('Dosha', 'Unknown') if isinstance(input_data, dict) else 'Unknown'
            pre_existing = input_data.get('Pre-existing issues', '') if isinstance(input_data, dict) else ''
            stress = input_data.get('Stress', 'Unknown') if isinstance(input_data, dict) else 'Unknown'
            
            # Extract diet advice
            diet = output_data.get('Diet', {}) if isinstance(output_data, dict) else {}
            avoid_foods = diet.get('Avoid', []) if isinstance(diet, dict) else []
            include_foods = diet.get('Include', []) if isinstance(diet, dict) else []
            red_flags = output_data.get('Red Flags', '') if isinstance(output_data, dict) else ''
            
            # Build rich content for embedding
            content_parts = [
                f"PCOS Diet Recommendation",
                f"User Profile: Age {age}, Gender {gender}, Weight {weight}kg, Height {height}cm, BMI {bmi}",
                f"Dosha Type: {dosha}",
                f"Symptoms: {symptoms}",
                f"Menstrual Cycle: {cycle}",
                f"Lifestyle: {lifestyle}",
                f"Food Habits: {food_habits}",
                f"Stress Level: {stress}",
                f"Pre-existing Issues: {pre_existing}",
                f"Instruction: {instruction}",
                f"Ayurvedic Diet Advice:"
            ]
            
            if avoid_foods:
                avoid_text = ", ".join([f"{f.get('Food', '')} ({f.get('Quantity', '')})" if isinstance(f, dict) else str(f) for f in avoid_foods])
                content_parts.append(f"  Foods to Avoid: {avoid_text}")
            
            if include_foods:
                include_text = ", ".join([f"{f.get('Food', '')} ({f.get('Quantity', '')})" if isinstance(f, dict) else str(f) for f in include_foods])
                content_parts.append(f"  Foods to Include: {include_text}")
            
            if red_flags:
                content_parts.append(f"Red Flags (Consult Doctor): {red_flags}")
            
            content = '\n'.join(content_parts)
            
            # Metadata for filtering
            metadata = {
                'type': 'pcos_diet',
                'age': age,
                'gender': gender,
                'bmi': bmi,
                'dosha': dosha,
                'symptoms': symptoms[:500] if symptoms else '',
                'cycle': cycle,
                'stress': stress,
                'red_flags': red_flags,
                'avoid_foods': avoid_foods,
                'include_foods': include_foods
            }
            
            # Tags for search
            tags = ['pcos', 'diet', 'women_health']
            if dosha and dosha != 'Unknown':
                tags.append(dosha.lower())
            if symptoms:
                tags.extend(['symptom_management'])
            
            # Generate embedding
            embedding = model.encode(content).tolist()
            
            # Insert into database
            cur.execute("""
                INSERT INTO knowledge_base (title, content, metadata, source, data_type, tags, embedding)
                VALUES (%s, %s, %s, %s, %s, %s, %s)
            """, (
                f"PCOS Diet: {instruction[:150]}",
                content,
                json.dumps(metadata),
                os.path.basename(file_path),
                'pcos_diet',
                tags,
                embedding
            ))
            
            count += 1
            if count % 100 == 0:
                print(f"    Ingested {count} records...")
                
        except Exception as e:
            print(f"    Error on record {idx}: {e}")
            continue
    
    print(f"  ✅ Successfully ingested {count} PCOS diet records")
    return count

def ingest_conversation_data(file_path: str, model: SentenceTransformer, cur):
    """
    Ingest conversation data from JSON file
    """
    print(f"\n💬 Processing Conversation Data: {file_path}")
    
    if not os.path.exists(file_path):
        print(f"  ⚠ File not found: {file_path}")
        return 0
    
    # Load data
    items = load_json_data(file_path)
    print(f"  Found {len(items)} records")
    
    # Check if it's a single conversation object or list of messages
    qa_pairs = []
    
    for item in items:
        if 'messages' in item:
            # Format: {"messages": [{"role": "user", "content": "..."}, ...]}
            messages = item.get('messages', [])
            for i in range(0, len(messages) - 1, 2):
                if i+1 < len(messages):
                    user_msg = messages[i] if messages[i].get('role') == 'user' else None
                    assistant_msg = messages[i+1] if messages[i+1].get('role') == 'assistant' else None
                    
                    if user_msg and assistant_msg:
                        qa_pairs.append({
                            'question': user_msg.get('content', ''),
                            'answer': assistant_msg.get('content', '')
                        })
        elif 'question' in item and 'answer' in item:
            # Format: {"question": "...", "answer": "..."}
            qa_pairs.append({
                'question': item.get('question', ''),
                'answer': item.get('answer', '')
            })
        elif 'user' in item and 'assistant' in item:
            # Alternative format
            qa_pairs.append({
                'question': item.get('user', ''),
                'answer': item.get('assistant', '')
            })
        elif 'query' in item and 'response' in item:
            # Another alternative
            qa_pairs.append({
                'question': item.get('query', ''),
                'answer': item.get('response', '')
            })
    
    if not qa_pairs and items:
        # Try to treat entire file as one conversation
        for item in items:
            if isinstance(item, dict):
                for key, value in item.items():
                    if isinstance(value, str) and len(value) > 20:
                        qa_pairs.append({
                            'question': f"Question about {key}",
                            'answer': value
                        })
    
    print(f"  Extracted {len(qa_pairs)} Q&A pairs")
    
    count = 0
    for idx, pair in enumerate(qa_pairs):
        try:
            question = pair.get('question', '')
            answer = pair.get('answer', '')
            
            if not question or not answer:
                continue
            
            # Truncate long questions for title
            title = question[:150] + '...' if len(question) > 150 else question
            
            content = f"Question: {question}\n\nAnswer: {answer}"
            
            # Metadata
            metadata = {
                'type': 'conversation',
                'question': question[:500],
                'answer_length': len(answer)
            }
            
            # Tags
            tags = ['qa', 'conversation']
            
            # Generate embedding
            embedding = model.encode(content).tolist()
            
            # Insert into database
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
    """Main execution function"""
    print("=" * 70)
    print("📚 UNIFIED JSON DATA INGESTION SCRIPT")
    print("=" * 70)
    
    # Initialize embedding model
    print("\n🔄 Loading embedding model...")
    model = SentenceTransformer('all-MiniLM-L6-v2')
    print("✅ Model loaded successfully")
    
    # Connect to database
    print("\n🔌 Connecting to database...")
    conn = get_db_connection()
    cur = conn.cursor()
    print("✅ Database connected")
    
    # File paths (update these to match your actual file locations)
    files = {
        'pcos_diet': './pcos_dietary_instructions.jsonl',
        'conversation': './conversation_data.jsonl'
    }
    
    # Statistics
    stats = {}
    
    # Ingest PCOS diet instructions
    stats['pcos_diet'] = ingest_pcos_diet_instructions(files['pcos_diet'], model, cur)
    
    # Ingest conversation data
    stats['conversation'] = ingest_conversation_data(files['conversation'], model, cur)
    
    # Commit all changes
    conn.commit()
    
    # Summary
    print("\n" + "=" * 70)
    print("📊 INGESTION SUMMARY")
    print("=" * 70)
    print(f"  PCOS Diet Instructions:  {stats['pcos_diet']} records")
    print(f"  Conversation Data:       {stats['conversation']} records")
    print(f"  TOTAL:                   {sum(stats.values())} records")
    print("=" * 70)
    
    # Verify final count
    cur.execute("SELECT COUNT(*) FROM knowledge_base")
    total = cur.fetchone()[0]
    print(f"\n📈 Total records in knowledge_base: {total}")
    
    # Close connections
    cur.close()
    conn.close()
    
    print("\n✅ Data ingestion completed successfully!")

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n\n⚠ Interrupted by user")
        sys.exit(1)
    except Exception as e:
        print(f"\n❌ Error: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)