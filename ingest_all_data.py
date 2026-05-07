import json
import csv
import psycopg2
import pandas as pd
from sentence_transformers import SentenceTransformer
from pathlib import Path
import os

# Database connection
conn = psycopg2.connect(
    host="localhost",
    port=5432,
    database="healthdb",
    user="healthuser",
    password="healthpassword"
)
cur = conn.cursor()

# Load embedding model
print("Loading embedding model...")
model = SentenceTransformer('all-MiniLM-L6-v2')
print("Model loaded.\n")

# ============================================
# 1. INGEST REGIONAL FOODS DATA
# ============================================
print("=" * 60)
print("1. Ingesting Regional Foods Data...")
print("=" * 60)

def ingest_regional_foods(file_path):
    """Ingest regional foods with Ayurvedic properties"""
    try:
        df = pd.read_csv(file_path)
        print(f"Found {len(df)} food items")
        
        count = 0
        for _, row in df.iterrows():
            title = row.get('Item_name', 'Unknown')
            state = row.get('State', 'Unknown')
            
            # Create rich content
            content_parts = [
                f"Food: {title} from {state}",
                f"Rasa (Taste): {row.get('Rasa', 'Unknown')}",
                f"Virya (Potency): {row.get('Virya', 'Unknown')}",
                f"Vipaka (Post-digestive effect): {row.get('Vipaka', 'Unknown')}",
                f"Dosha Impact: {row.get('Dosha_impact', 'Unknown')}",
                f"Effect on Agni: {row.get('Effect_on_agni', 'Unknown')}",
                f"Best Use Case: {row.get('Best_use_case', 'Unknown')}"
            ]
            content = '. '.join(content_parts)
            
            # Metadata
            metadata = {
                'state': state,
                'rasa': row.get('Rasa', ''),
                'virya': row.get('Virya', ''),
                'vipaka': row.get('Vipaka', ''),
                'dosha_impact': row.get('Dosha_impact', ''),
                'effect_on_agni': row.get('Effect_on_agni', ''),
                'best_use_case': row.get('Best_use_case', '')
            }
            
            # Tags for search
            tags = [state, row.get('Dosha_impact', ''), row.get('Virya', '')]
            tags = [t for t in tags if t and t != 'Unknown']
            
            # Generate embedding
            embedding = model.encode(content).tolist()
            
            # Insert
            cur.execute("""
                INSERT INTO knowledge_base (title, content, metadata, source, data_type, tags, embedding)
                VALUES (%s, %s, %s, %s, %s, %s, %s)
            """, (title, content, json.dumps(metadata), 'regional_foods.csv', 'food', tags, embedding))
            
            count += 1
            if count % 500 == 0:
                print(f"  Ingested {count} food items...")
                conn.commit()
        
        conn.commit()
        print(f"✓ Ingested {count} regional foods\n")
        
    except Exception as e:
        print(f"Error ingesting regional foods: {e}\n")

# ============================================
# 2. INGEST WOMEN'S HEALTH Q&A
# ============================================
print("=" * 60)
print("2. Ingesting Women's Health Q&A...")
print("=" * 60)

def ingest_womens_health_qa(file_path):
    """Ingest women's health question-answer pairs"""
    try:
        df = pd.read_csv(file_path)  # Assuming CSV format
        print(f"Found {len(df)} Q&A pairs")
        
        count = 0
        for _, row in df.iterrows():
            category = row.get('Category', 'Women\'s Health')
            question = row.get('Question', '')
            answer = row.get('Answer', '')
            
            if not question or not answer:
                continue
            
            title = f"{category}: {question[:100]}"
            content = f"Question: {question}\n\nAnswer: {answer}"
            
            metadata = {
                'category': category,
                'question': question,
                'type': 'qa'
            }
            
            tags = [category, 'women_health']
            
            embedding = model.encode(content).tolist()
            
            cur.execute("""
                INSERT INTO knowledge_base (title, content, metadata, source, data_type, tags, embedding)
                VALUES (%s, %s, %s, %s, %s, %s, %s)
            """, (title, content, json.dumps(metadata), 'womens_health.csv', 'qa', tags, embedding))
            
            count += 1
            if count % 100 == 0:
                print(f"  Ingested {count} Q&A pairs...")
                conn.commit()
        
        conn.commit()
        print(f"✓ Ingested {count} women's health Q&A pairs\n")
        
    except Exception as e:
        print(f"Error ingesting women's health QA: {e}\n")

# ============================================
# 3. INGEST PCOS DIET INSTRUCTIONS (JSON Lines)
# ============================================
print("=" * 60)
print("3. Ingesting PCOS Diet Instructions...")
print("=" * 60)

def ingest_pcos_diet_instructions(file_path):
    """Ingest PCOS diet instructions from JSON lines file"""
    try:
        count = 0
        with open(file_path, 'r', encoding='utf-8') as f:
            for line_num, line in enumerate(f, 1):
                try:
                    data = json.loads(line.strip())
                    
                    instruction = data.get('instruction', '')
                    input_data = data.get('input', {})
                    output_data = data.get('output', {})
                    
                    if not instruction:
                        continue
                    
                    # Build content
                    age = input_data.get('Age', 'Unknown')
                    symptoms = input_data.get('Symptoms', '')
                    dosha = input_data.get('Dosha', 'Unknown')
                    
                    content_parts = [
                        f"PCOS Diet Recommendation",
                        f"User Profile: Age {age}, Dosha: {dosha}",
                        f"Symptoms: {symptoms}",
                        f"Instruction: {instruction}",
                        f"Dietary Advice: {json.dumps(output_data.get('Diet', {}))}",
                        f"Red Flags: {output_data.get('Red Flags', 'None')}"
                    ]
                    content = '. '.join(content_parts)
                    
                    # Metadata
                    metadata = {
                        'type': 'pcos_diet',
                        'age': age,
                        'dosha': dosha,
                        'symptoms': symptoms,
                        'diet': output_data.get('Diet', {}),
                        'red_flags': output_data.get('Red Flags', '')
                    }
                    
                    tags = ['pcos', 'diet', 'women_health', dosha.lower()]
                    
                    embedding = model.encode(content).tolist()
                    
                    cur.execute("""
                        INSERT INTO knowledge_base (title, content, metadata, source, data_type, tags, embedding)
                        VALUES (%s, %s, %s, %s, %s, %s, %s)
                    """, (f"PCOS Diet: {instruction[:100]}", content, json.dumps(metadata), 
                          'pcos_diet.jsonl', 'pcos_diet', tags, embedding))
                    
                    count += 1
                    if count % 200 == 0:
                        print(f"  Ingested {count} PCOS diet instructions...")
                        conn.commit()
                        
                except json.JSONDecodeError as e:
                    print(f"  Warning: Skipping line {line_num} - JSON decode error: {e}")
                    continue
        
        conn.commit()
        print(f"✓ Ingested {count} PCOS diet instructions\n")
        
    except Exception as e:
        print(f"Error ingesting PCOS diet instructions: {e}\n")

# ============================================
# 4. INGEST DISEASE DESCRIPTIONS
# ============================================
print("=" * 60)
print("4. Ingesting Disease Descriptions...")
print("=" * 60)

def ingest_disease_descriptions(file_path):
    """Ingest disease descriptions and precautions"""
    try:
        df = pd.read_csv(file_path)
        print(f"Found {len(df)} disease descriptions")
        
        count = 0
        for _, row in df.iterrows():
            disease = row.get('Disease', 'Unknown')
            description = row.get('Description', '')
            
            if not description:
                continue
            
            title = f"Disease: {disease}"
            content = f"{disease}: {description}"
            
            metadata = {
                'disease': disease,
                'type': 'disease_info'
            }
            
            tags = ['disease', 'medical_info']
            
            embedding = model.encode(content).tolist()
            
            cur.execute("""
                INSERT INTO knowledge_base (title, content, metadata, source, data_type, tags, embedding)
                VALUES (%s, %s, %s, %s, %s, %s, %s)
            """, (title, content, json.dumps(metadata), 'symptom_Description.csv', 
                  'disease_info', tags, embedding))
            
            count += 1
            if count % 50 == 0:
                print(f"  Ingested {count} disease descriptions...")
                conn.commit()
        
        conn.commit()
        print(f"✓ Ingested {count} disease descriptions\n")
        
    except Exception as e:
        print(f"Error ingesting disease descriptions: {e}\n")

# ============================================
# 5. INGEST DISEASE PRECAUTIONS
# ============================================
print("=" * 60)
print("5. Ingesting Disease Precautions...")
print("=" * 60)

def ingest_disease_precautions(file_path):
    """Ingest disease precautions"""
    try:
        df = pd.read_csv(file_path)
        print(f"Found {len(df)} disease precautions")
        
        count = 0
        for _, row in df.iterrows():
            disease = row.get('Disease', 'Unknown')
            precautions = []
            
            for i in range(1, 5):
                prec = row.get(f'Precaution_{i}', '')
                if prec and pd.notna(prec):
                    precautions.append(prec)
            
            if not precautions:
                continue
            
            title = f"Precautions for {disease}"
            content = f"{disease} - Precautions: {', '.join(precautions)}"
            
            metadata = {
                'disease': disease,
                'precautions': precautions,
                'type': 'precautions'
            }
            
            tags = ['precautions', 'safety', disease]
            
            embedding = model.encode(content).tolist()
            
            cur.execute("""
                INSERT INTO knowledge_base (title, content, metadata, source, data_type, tags, embedding)
                VALUES (%s, %s, %s, %s, %s, %s, %s)
            """, (title, content, json.dumps(metadata), 'symptom_precaution.csv', 
                  'precautions', tags, embedding))
            
            count += 1
            if count % 50 == 0:
                print(f"  Ingested {count} disease precautions...")
                conn.commit()
        
        conn.commit()
        print(f"✓ Ingested {count} disease precautions\n")
        
    except Exception as e:
        print(f"Error ingesting disease precautions: {e}\n")

# ============================================
# 6. INGEST CONVERSATION DATA (JSON)
# ============================================
print("=" * 60)
print("6. Ingesting Conversation Data...")
print("=" * 60)

def ingest_conversation_data(file_path):
    """Ingest conversation data from JSON file"""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            data = json.load(f)
        
        messages = data.get('messages', [])
        print(f"Found {len(messages)} conversation messages")
        
        # Group into QA pairs
        qa_pairs = []
        for i in range(0, len(messages)-1, 2):
            if messages[i]['role'] == 'user' and messages[i+1]['role'] == 'assistant':
                qa_pairs.append({
                    'question': messages[i]['content'],
                    'answer': messages[i+1]['content']
                })
        
        print(f"Found {len(qa_pairs)} Q&A pairs")
        
        count = 0
        for pair in qa_pairs:
            title = pair['question'][:100]
            content = f"Q: {pair['question']}\n\nA: {pair['answer']}"
            
            metadata = {
                'question': pair['question'],
                'type': 'conversation'
            }
            
            tags = ['qa', 'conversation']
            
            embedding = model.encode(content).tolist()
            
            cur.execute("""
                INSERT INTO knowledge_base (title, content, metadata, source, data_type, tags, embedding)
                VALUES (%s, %s, %s, %s, %s, %s, %s)
            """, (title, content, json.dumps(metadata), 'conversation.json', 
                  'qa', tags, embedding))
            
            count += 1
            if count % 50 == 0:
                print(f"  Ingested {count} Q&A pairs...")
                conn.commit()
        
        conn.commit()
        print(f"✓ Ingested {count} conversation Q&A pairs\n")
        
    except Exception as e:
        print(f"Error ingesting conversation data: {e}\n")

# ============================================
# 7. INGEST SYMPTOM SEVERITY DATA
# ============================================
print("=" * 60)
print("7. Ingesting Symptom Severity Data...")
print("=" * 60)

def ingest_symptom_severity(file_path):
    """Ingest symptom severity scores"""
    try:
        df = pd.read_csv(file_path)
        print(f"Found {len(df)} symptom severity records")
        
        count = 0
        for _, row in df.iterrows():
            symptom = row.get('Symptom', 'Unknown')
            severity = row.get('severity', 0)
            
            title = f"Symptom: {symptom}"
            content = f"Symptom: {symptom} has severity level {severity} out of 10"
            
            metadata = {
                'symptom': symptom,
                'severity': int(severity),
                'type': 'severity'
            }
            
            tags = ['symptom', 'severity']
            
            embedding = model.encode(content).tolist()
            
            cur.execute("""
                INSERT INTO knowledge_base (title, content, metadata, source, data_type, tags, embedding)
                VALUES (%s, %s, %s, %s, %s, %s, %s)
            """, (title, content, json.dumps(metadata), 'symptom-severity.csv', 
                  'severity', tags, embedding))
            
            count += 1
            if count % 50 == 0:
                print(f"  Ingested {count} symptom severity records...")
                conn.commit()
        
        conn.commit()
        print(f"✓ Ingested {count} symptom severity records\n")
        
    except Exception as e:
        print(f"Error ingesting symptom severity: {e}\n")

# ============================================
# MAIN EXECUTION
# ============================================
if __name__ == "__main__":
    print("\n" + "="*60)
    print("STARTING COMPREHENSIVE DATA INGESTION")
    print("="*60 + "\n")
    
    # Define file paths (update these to match your actual file locations)
    file_paths = {
        'regional_foods': './Master_Ayurveda_Food_Matrix.csv',  # Update path
        'womens_health': './women_health_qa.csv',  # Update path
        'pcos_diet': './pcos_dietary_instructions.jsonl',  # Update path
        'disease_desc': './symptom_Description.csv',
        'disease_prec': './symptom_precaution.csv',
        'conversation': './conversation_data.jsonl',
        'symptom_severity': './symptom-severity.csv'
    }
    
    # Check which files exist and ingest them
    if os.path.exists(file_paths['regional_foods']):
        ingest_regional_foods(file_paths['regional_foods'])
    else:
        print(f"⚠ File not found: {file_paths['regional_foods']}\n")
    
    if os.path.exists(file_paths['womens_health']):
        ingest_womens_health_qa(file_paths['womens_health'])
    else:
        print(f"⚠ File not found: {file_paths['womens_health']}\n")
    
    if os.path.exists(file_paths['pcos_diet']):
        ingest_pcos_diet_instructions(file_paths['pcos_diet'])
    else:
        print(f"⚠ File not found: {file_paths['pcos_diet']}\n")
    
    if os.path.exists(file_paths['disease_desc']):
        ingest_disease_descriptions(file_paths['disease_desc'])
    else:
        print(f"⚠ File not found: {file_paths['disease_desc']}\n")
    
    if os.path.exists(file_paths['disease_prec']):
        ingest_disease_precautions(file_paths['disease_prec'])
    else:
        print(f"⚠ File not found: {file_paths['disease_prec']}\n")
    
    if os.path.exists(file_paths['conversation']):
        ingest_conversation_data(file_paths['conversation'])
    else:
        print(f"⚠ File not found: {file_paths['conversation']}\n")
    
    if os.path.exists(file_paths['symptom_severity']):
        ingest_symptom_severity(file_paths['symptom_severity'])
    else:
        print(f"⚠ File not found: {file_paths['symptom_severity']}\n")
    
    # Close connection
    cur.close()
    conn.close()
    
    print("="*60)
    print("DATA INGESTION COMPLETE!")
    print("="*60)
    
    # Summary query
    conn = psycopg2.connect(
        host="localhost",
        port=5432,
        database="healthdb",
        user="healthuser",
        password="healthpassword"
    )
    cur = conn.cursor()
    cur.execute("""
        SELECT data_type, COUNT(*) 
        FROM knowledge_base 
        GROUP BY data_type 
        ORDER BY COUNT(*) DESC
    """)
    print("\n📊 Final Knowledge Base Summary:")
    for row in cur.fetchall():
        print(f"  - {row[0] or 'general'}: {row[1]} records")
    
    cur.close()
    conn.close()