#!/usr/bin/env python3
"""
STRUCTURED DATA INGESTION SCRIPT
Handles 6 types of JSONL data: Disease, Symptom, Ayurveda Remedy, 
Modern Medicine, Lifestyle, Women's Health

Features:
- Idempotent ingestion (resume after failure)
- Batch commits (200 records)
- Progress tracking via database
- Error logging to file
- No data deletion - only inserts
- Type-specific parsers for each data format
"""

import json
import psycopg2
from sentence_transformers import SentenceTransformer
from datetime import datetime
import os
import sys
import traceback
from pathlib import Path

# =====================================================
# CONFIGURATION - UPDATE THESE PATHS
# =====================================================

# File paths - UPDATE THESE WITH YOUR ACTUAL FILE NAMES
FILES = {
    'disease': './disease_data.jsonl',
    'symptom': './symptom_data.jsonl',
    'ayurveda_remedy': './ayurveda_remedies1.jsonl',
    'modern_medicine': './modern_medicine.jsonl',
    'lifestyle': './lifestyle_and_dietary.jsonl',
    'womens_health': './women_health_qa.jsonl'
}

# Database configuration
DB_CONFIG = {
    "host": "localhost",
    "port": 5432,
    "database": "healthdb",
    "user": "healthuser",
    "password": "healthpassword"
}

# Ingestion settings
BATCH_SIZE = 200  # Commit every 200 records
ERROR_LOG_DIR = "ingestion_errors"  # Directory for error logs

# =====================================================
# CURATED CATEGORY MAPPING (Precision-first - only map when certain)
# =====================================================

CATEGORY_MAPPING = {
    # Respiratory
    "asthma": "Respiratory",
    "pneumonia": "Respiratory",
    "bronchitis": "Respiratory",
    "copd": "Respiratory",
    "emphysema": "Respiratory",
    "tuberculosis": "Respiratory",
    "whooping cough": "Respiratory",
    "influenza": "Respiratory",
    "flu": "Respiratory",
    "allergic rhinitis": "Respiratory",
    
    # Cardiovascular
    "hypertension": "Cardiovascular",
    "heart attack": "Cardiovascular",
    "myocardial infarction": "Cardiovascular",
    "angina": "Cardiovascular",
    "arrhythmia": "Cardiovascular",
    "stroke": "Cardiovascular",
    "cerebrovascular accident": "Cardiovascular",
    
    # Endocrine
    "diabetes": "Endocrine",
    "diabetes mellitus": "Endocrine",
    "hypothyroidism": "Endocrine",
    "hyperthyroidism": "Endocrine",
    "pcos": "Endocrine",
    "polycystic ovary syndrome": "Endocrine",
    
    # Musculoskeletal
    "arthritis": "Musculoskeletal",
    "rheumatoid arthritis": "Musculoskeletal",
    "osteoarthritis": "Musculoskeletal",
    "gout": "Musculoskeletal",
    "osteoporosis": "Musculoskeletal",
    
    # Digestive
    "gastritis": "Digestive",
    "ulcer": "Digestive",
    "peptic ulcer": "Digestive",
    "ibs": "Digestive",
    "irritable bowel syndrome": "Digestive",
    "crohn": "Digestive",
    "constipation": "Digestive",
    "diarrhea": "Digestive",
    
    # Neurological
    "migraine": "Neurological",
    "epilepsy": "Neurological",
    "parkinson": "Neurological",
    "alzheimer": "Neurological",
    "multiple sclerosis": "Neurological",
    
    # Dermatological
    "eczema": "Dermatological",
    "psoriasis": "Dermatological",
    "acne": "Dermatological",
    "ringworm": "Dermatological",
    "dermatitis": "Dermatological",
    
    # Women's Health
    "endometriosis": "Women's Health",
    "menopause": "Women's Health",
    "pregnancy": "Women's Health",
    
    # Mental Health
    "depression": "Mental Health",
    "anxiety": "Mental Health",
    "insomnia": "Mental Health",
    "stress": "Mental Health",
    
    # General
    "fever": "General",
    "fatigue": "General",
    "weakness": "General",
    "malaise": "General",
}

# =====================================================
# DATABASE MANAGER CLASS
# =====================================================

class DatabaseManager:
    def __init__(self, config):
        self.config = config
        self.conn = None
        self.cursor = None
        
    def connect(self):
        """Establish database connection"""
        try:
            self.conn = psycopg2.connect(**self.config)
            self.cursor = self.conn.cursor()
            print("✅ Database connected successfully")
            return True
        except Exception as e:
            print(f"❌ Database connection failed: {e}")
            return False
    
    def is_already_ingested(self, source_file, line_number):
        """Check if a specific record has already been ingested"""
        self.cursor.execute(
            "SELECT 1 FROM ingestion_tracker WHERE source_file = %s AND line_number = %s",
            (source_file, line_number)
        )
        return self.cursor.fetchone() is not None
    
    def get_last_ingested_line(self, source_file):
        """Get the last successfully ingested line number for a file"""
        self.cursor.execute(
            "SELECT MAX(line_number) FROM ingestion_tracker WHERE source_file = %s",
            (source_file,)
        )
        result = self.cursor.fetchone()
        return result[0] if result[0] else 0
    
    def insert_knowledge_base(self, title, content, data_type, metadata, tags, severity, category, embedding, source_file):
        """Insert a record into knowledge_base and return its ID"""
        # Removed content_hash - not needed for our approach
        self.cursor.execute("""
            INSERT INTO knowledge_base 
            (title, content, data_type, metadata, tags, severity, category, embedding, source)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
            RETURNING id
        """, (title, content, data_type, json.dumps(metadata), tags, severity, category, embedding, source_file))
        
        return self.cursor.fetchone()[0]
    
    def add_tracking_entry(self, source_file, line_number, record_id, data_type):
        """Add an entry to the ingestion tracker"""
        self.cursor.execute("""
            INSERT INTO ingestion_tracker (source_file, line_number, record_id, data_type)
            VALUES (%s, %s, %s, %s)
            ON CONFLICT (source_file, line_number) DO NOTHING
        """, (source_file, line_number, record_id, data_type))
    
    def commit(self):
        """Commit the current transaction"""
        self.conn.commit()
    
    def rollback(self):
        """Rollback the current transaction"""
        self.conn.rollback()
    
    def close(self):
        """Close database connection"""
        if self.cursor:
            self.cursor.close()
        if self.conn:
            self.conn.close()
    
    def get_ingestion_summary(self):
        """Get summary of ingested records by data type"""
        self.cursor.execute("""
            SELECT 
                COALESCE(i.data_type, kb.data_type) as data_type,
                COUNT(*) as count
            FROM ingestion_tracker i
            JOIN knowledge_base kb ON i.record_id = kb.id
            GROUP BY COALESCE(i.data_type, kb.data_type)
            ORDER BY data_type
        """)
        return self.cursor.fetchall()

# =====================================================
# ERROR HANDLER CLASS
# =====================================================

class ErrorHandler:
    def __init__(self, log_dir="ingestion_errors"):
        self.log_dir = log_dir
        os.makedirs(log_dir, exist_ok=True)
        self.errors = []
        
    def log_error(self, source_file, line_number, error_type, error_message, line_content):
        """Log an error to both console and file"""
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        
        # Console output
        print(f"\n{'='*80}")
        print(f"❌ ERROR at {source_file} line {line_number}")
        print(f"   Type: {error_type}")
        print(f"   Message: {error_message}")
        print(f"   Line preview: {line_content[:200]}...")
        print(f"{'='*80}\n")
        
        # Save to file
        error_record = {
            "timestamp": datetime.now().isoformat(),
            "source_file": source_file,
            "line_number": line_number,
            "error_type": error_type,
            "error_message": error_message,
            "line_content": line_content
        }
        self.errors.append(error_record)
        
        # Write to file immediately
        error_file = os.path.join(self.log_dir, f"errors_{timestamp}.json")
        with open(error_file, 'w', encoding='utf-8') as f:
            json.dump(error_record, f, indent=2)
        
        return error_file
    
    def save_all_errors(self):
        """Save all errors to a consolidated file"""
        if self.errors:
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            error_file = os.path.join(self.log_dir, f"all_errors_{timestamp}.json")
            with open(error_file, 'w', encoding='utf-8') as f:
                json.dump(self.errors, f, indent=2)
            return error_file
        return None

# =====================================================
# UTILITY FUNCTIONS
# =====================================================

def map_category(disease_name):
    """Map disease name to category using curated mapping. Returns None if uncertain."""
    if not disease_name:
        return None
    
    disease_lower = disease_name.lower().strip()
    
    # Exact match first
    if disease_lower in CATEGORY_MAPPING:
        return CATEGORY_MAPPING[disease_lower]
    
    # Partial match (only for longer disease names)
    for key, category in CATEGORY_MAPPING.items():
        if key in disease_lower:
            return category
    
    return None

def extract_tags(text, max_tags=10):
    """Extract meaningful tags from text"""
    tags = []
    text_lower = text.lower()
    
    # Common medical terms to extract as tags
    key_terms = [
        'acute', 'chronic', 'severe', 'mild', 'moderate',
        'infection', 'inflammation', 'pain', 'fever', 'cough',
        'respiratory', 'cardiac', 'digestive', 'neurological',
        'ayurvedic', 'modern', 'herbal', 'treatment', 'remedy'
    ]
    
    for term in key_terms:
        if term in text_lower:
            tags.append(term)
    
    return tags[:max_tags]

# =====================================================
# TYPE-SPECIFIC PARSERS
# =====================================================

class DiseaseParser:
    """Parser for disease_data.jsonl"""
    
    @staticmethod
    def parse(data, line_number, source_file):
        title = data.get('disease_name', 'Unknown Disease')
        
        # Flatten content for embedding
        content_parts = [f"Disease: {title}"]
        
        if data.get('symptoms'):
            symptoms = ', '.join(data['symptoms'])
            content_parts.append(f"Symptoms: {symptoms}")
        
        if data.get('causes'):
            causes = data['causes']
            if causes.get('modern'):
                content_parts.append(f"Modern Cause: {causes['modern']}")
            if causes.get('ayurvedic'):
                content_parts.append(f"Ayurvedic Cause: {causes['ayurvedic']}")
        
        if data.get('treatments'):
            treatments = data['treatments']
            if treatments.get('modern'):
                content_parts.append(f"Modern Treatments: {', '.join(treatments['modern'])}")
            if treatments.get('ayurvedic'):
                content_parts.append(f"Ayurvedic Treatments: {', '.join(treatments['ayurvedic'])}")
        
        if data.get('precautions'):
            content_parts.append(f"Precautions: {', '.join(data['precautions'])}")
        
        if data.get('when_to_see_a_doctor'):
            content_parts.append(f"When to see a doctor: {data['when_to_see_a_doctor']}")
        
        severity = data.get('severity_level', None)
        category = map_category(title)
        tags = extract_tags(content_parts[0]) + [title.lower().replace(' ', '_')]
        
        content = ' | '.join(content_parts)
        metadata = data
        
        return {
            'title': title,
            'content': content,
            'data_type': 'disease',
            'metadata': metadata,
            'tags': tags,
            'severity': severity,
            'category': category
        }


class SymptomParser:
    """Parser for symptom_data.jsonl"""
    
    @staticmethod
    def parse(data, line_number, source_file):
        disease_name = data.get('disease_name', 'Unknown Condition')
        title = f"{disease_name} - Symptom Cluster"
        
        content_parts = [f"Disease: {disease_name}"]
        
        if data.get('symptom_cluster'):
            symptoms = []
            for symptom in data['symptom_cluster']:
                if isinstance(symptom, dict):
                    s = symptom.get('symptom', '')
                    d = symptom.get('detail', '')
                    symptoms.append(f"{s} ({d})" if d else s)
                else:
                    symptoms.append(str(symptom))
            content_parts.append(f"Symptoms: {', '.join(symptoms)}")
        
        if data.get('severity_triage'):
            triage = data['severity_triage']
            if triage.get('early_stage'):
                content_parts.append(f"Early Stage: {triage['early_stage']}")
            if triage.get('advanced_stage'):
                content_parts.append(f"Advanced Stage: {triage['advanced_stage']}")
        
        if data.get('red_flags'):
            content_parts.append(f"Red Flags: {', '.join(data['red_flags'])}")
        
        if data.get('integrated_remedies'):
            remedies = data['integrated_remedies']
            if remedies.get('modern'):
                content_parts.append(f"Modern Remedies: {', '.join(remedies['modern'])}")
            if remedies.get('ayurvedic'):
                content_parts.append(f"Ayurvedic Remedies: {', '.join(remedies['ayurvedic'])}")
        
        severity = None
        category = map_category(disease_name)
        tags = extract_tags(content_parts[0]) + [disease_name.lower().replace(' ', '_'), 'symptom_cluster']
        
        content = ' | '.join(content_parts)
        metadata = data
        
        return {
            'title': title,
            'content': content,
            'data_type': 'symptom',
            'metadata': metadata,
            'tags': tags,
            'severity': severity,
            'category': category
        }


class RemedyParser:
    """Parser for ayurveda_remedy_data.jsonl - Handles dynamic keys inside 'remedies'"""
    
    @staticmethod
    def parse(data, line_number, source_file):
        disease_name = data.get('disease_name', 'Unknown Condition')
        title = f"{disease_name} - Ayurvedic Remedies"
        
        content_parts = [f"Disease: {disease_name}", "Ayurvedic Remedies:"]
        
        remedies = data.get('remedies', {})
        
        # Handle dynamic keys - iterate through ALL keys in the remedies object
        for remedy_key, remedy_value in remedies.items():
            if isinstance(remedy_value, dict):
                # If value is nested dict, flatten it
                for sub_key, sub_value in remedy_value.items():
                    content_parts.append(f"  {remedy_key} - {sub_key}: {sub_value}")
            else:
                # Simple key-value pair
                key_display = remedy_key.replace('_', ' ').title()
                content_parts.append(f"  {key_display}: {remedy_value}")
        
        severity = None
        category = map_category(disease_name)
        tags = extract_tags(content_parts[0]) + [disease_name.lower().replace(' ', '_'), 'ayurveda', 'remedy']
        
        content = ' | '.join(content_parts)
        metadata = data
        
        return {
            'title': title,
            'content': content,
            'data_type': 'ayurveda_remedy',
            'metadata': metadata,
            'tags': tags,
            'severity': severity,
            'category': category
        }


class MedicineParser:
    """Parser for modern_medicine_data.jsonl"""
    
    @staticmethod
    def parse(data, line_number, source_file):
        drug_name = data.get('drug_name', 'Unknown Drug')
        title = f"{drug_name} - Modern Medicine"
        
        content_parts = [f"Drug: {drug_name}"]
        
        if data.get('common_brand_names'):
            content_parts.append(f"Brand Names: {', '.join(data['common_brand_names'])}")
        
        if data.get('primary_uses'):
            content_parts.append(f"Uses: {', '.join(data['primary_uses'])}")
        
        if data.get('mechanism'):
            content_parts.append(f"Mechanism: {data['mechanism']}")
        
        if data.get('side_effects'):
            content_parts.append(f"Side Effects: {', '.join(data['side_effects'])}")
        
        if data.get('ayurvedic_alternatives'):
            alt = data['ayurvedic_alternatives']
            if alt.get('remedies'):
                content_parts.append(f"Ayurvedic Alternatives: {', '.join(alt['remedies'])}")
            if alt.get('action_match'):
                content_parts.append(f"Action Match: {alt['action_match']}")
        
        if data.get('interactions_and_cautions'):
            cautions = data['interactions_and_cautions']
            if cautions.get('lifestyle_cautions'):
                content_parts.append(f"Cautions: {cautions['lifestyle_cautions']}")
        
        severity = None
        category = None
        tags = extract_tags(content_parts[0]) + [drug_name.lower().replace(' ', '_'), 'modern_medicine']
        
        content = ' | '.join(content_parts)
        metadata = data
        
        return {
            'title': title,
            'content': content,
            'data_type': 'modern_medicine',
            'metadata': metadata,
            'tags': tags,
            'severity': severity,
            'category': category
        }


class LifestyleParser:
    """Parser for lifestyle_data.jsonl"""
    
    @staticmethod
    def parse(data, line_number, source_file):
        practice_name = data.get('practice_name', 'Unknown Practice')
        category_type = data.get('category', 'Lifestyle')
        title = f"{category_type} - {practice_name}"
        
        content_parts = [f"Practice: {practice_name}", f"Category: {category_type}"]
        
        if data.get('procedure_steps'):
            steps = ', '.join(data['procedure_steps'])
            content_parts.append(f"Steps: {steps}")
        
        if data.get('primary_benefits'):
            benefits = ', '.join(data['primary_benefits'])
            content_parts.append(f"Benefits: {benefits}")
        
        if data.get('philosophical_rationale'):
            content_parts.append(f"Rationale: {data['philosophical_rationale']}")
        
        if data.get('condition_target'):
            content_parts.append(f"Targets: {data['condition_target']}")
        
        if data.get('herbal_dietary_support'):
            content_parts.append(f"Dietary Support: {data['herbal_dietary_support']}")
        
        if data.get('ancient_wisdom_note'):
            content_parts.append(f"Ancient Wisdom: {data['ancient_wisdom_note']}")
        
        severity = None
        category = category_type
        tags = extract_tags(content_parts[0]) + [practice_name.lower().replace(' ', '_'), category_type.lower(), 'lifestyle']
        
        content = ' | '.join(content_parts)
        metadata = data
        
        return {
            'title': title,
            'content': content,
            'data_type': 'lifestyle',
            'metadata': metadata,
            'tags': tags,
            'severity': severity,
            'category': category
        }


class WomenParser:
    """Parser for womens_health_data.jsonl"""
    
    @staticmethod
    def parse(data, line_number, source_file):
        question = data.get('question', 'Unknown Question')
        title = question[:150] + '...' if len(question) > 150 else question
        
        content_parts = [f"Q: {question}"]
        
        if data.get('answer'):
            content_parts.append(f"A: {data['answer']}")
        
        if data.get('category'):
            content_parts.append(f"Category: {data['category']}")
        
        if data.get('medical_context'):
            content_parts.append(f"Context: {data['medical_context']}")
        
        severity = None
        category = data.get('category', 'Women\'s Health')
        tags = extract_tags(content_parts[0]) + ['womens_health', 'qa']
        
        content = ' | '.join(content_parts)
        metadata = data
        
        return {
            'title': title,
            'content': content,
            'data_type': 'womens_health',
            'metadata': metadata,
            'tags': tags,
            'severity': severity,
            'category': category
        }


# =====================================================
# MAIN INGESTION ENGINE
# =====================================================

class IngestionEngine:
    def __init__(self, db_manager, error_handler, model):
        self.db = db_manager
        self.error_handler = error_handler
        self.model = model
        self.stats = {}
        
    def process_file(self, source_file, parser, expected_count=None):
        """Process a single JSONL file"""
        
        print(f"\n{'='*60}")
        print(f"📁 Processing: {source_file}")
        print(f"{'='*60}")
        
        if not os.path.exists(source_file):
            print(f"❌ File not found: {source_file}")
            return 0
        
        # Get last ingested line to resume
        last_line = self.db.get_last_ingested_line(source_file)
        if last_line > 0:
            print(f"📌 Resuming from line {last_line + 1} (already ingested {last_line} records)")
        
        total_ingested = 0
        batch_records = []
        current_line = 0
        
        try:
            with open(source_file, 'r', encoding='utf-8') as f:
                for line_num, line in enumerate(f, 1):
                    current_line = line_num
                    
                    # Skip already ingested records
                    if line_num <= last_line:
                        continue
                    
                    line = line.strip()
                    if not line:
                        continue
                    
                    try:
                        # Parse JSON
                        data = json.loads(line)
                        
                        # Parse using the provided parser
                        parsed = parser.parse(data, line_num, source_file)
                        
                        # Generate embedding
                        embedding = self.model.encode(parsed['content']).tolist()
                        
                        # Insert into knowledge_base
                        record_id = self.db.insert_knowledge_base(
                            title=parsed['title'],
                            content=parsed['content'],
                            data_type=parsed['data_type'],
                            metadata=parsed['metadata'],
                            tags=parsed['tags'],
                            severity=parsed['severity'],
                            category=parsed['category'],
                            embedding=embedding,
                            source_file=source_file
                        )
                        
                        # Add tracking entry
                        self.db.add_tracking_entry(source_file, line_num, record_id, parsed['data_type'])
                        
                        batch_records.append(line_num)
                        total_ingested += 1
                        
                        # Commit batch
                        if len(batch_records) >= BATCH_SIZE:
                            self.db.commit()
                            print(f"   ✅ Committed {len(batch_records)} records (Total: {total_ingested})")
                            batch_records = []
                        
                        # Progress indicator
                        if total_ingested % 50 == 0:
                            print(f"   📍 Processed {total_ingested} records...")
                        
                    except json.JSONDecodeError as e:
                        error_file = self.error_handler.log_error(
                            source_file, line_num, "JSONDecodeError", str(e), line[:500]
                        )
                        self.db.rollback()
                        print(f"\n🛑 Stopping due to error. Error logged to: {error_file}")
                        print(f"   Fix line {line_num} in {source_file} and re-run the script.")
                        return total_ingested
                        
                    except KeyError as e:
                        error_file = self.error_handler.log_error(
                            source_file, line_num, "KeyError", f"Missing key: {e}", line[:500]
                        )
                        self.db.rollback()
                        print(f"\n🛑 Stopping due to error. Error logged to: {error_file}")
                        print(f"   Fix line {line_num} in {source_file} and re-run the script.")
                        return total_ingested
                        
                    except Exception as e:
                        error_file = self.error_handler.log_error(
                            source_file, line_num, type(e).__name__, str(e), line[:500]
                        )
                        self.db.rollback()
                        print(f"\n🛑 Stopping due to error. Error logged to: {error_file}")
                        print(f"   Fix line {line_num} in {source_file} and re-run the script.")
                        return total_ingested
            
            # Commit any remaining records
            if batch_records:
                self.db.commit()
                print(f"   ✅ Committed final {len(batch_records)} records")
            
            print(f"\n✅ Completed {source_file}: {total_ingested} new records ingested")
            return total_ingested
            
        except Exception as e:
            print(f"\n❌ Fatal error processing {source_file}: {e}")
            traceback.print_exc()
            return total_ingested
    
    def run_verification(self):
        """Verify ingestion counts against expected values"""
        print(f"\n{'='*60}")
        print("📊 INGESTION VERIFICATION")
        print(f"{'='*60}")
        
        self.db.cursor.execute("""
            SELECT source, COUNT(*) 
            FROM knowledge_base 
            WHERE source IN (%s, %s, %s, %s, %s, %s)
            GROUP BY source
        """, tuple(FILES.values()))
        
        results = self.db.cursor.fetchall()
        
        print("\nRecords by source file:")
        for source, count in results:
            print(f"   📄 {source}: {count} records")
        
        # Summary by data type
        summary = self.db.get_ingestion_summary()
        print("\nRecords by data type:")
        for data_type, count in summary:
            print(f"   📂 {data_type}: {count} records")
        
        # Total in knowledge_base
        self.db.cursor.execute("SELECT COUNT(*) FROM knowledge_base")
        total = self.db.cursor.fetchone()[0]
        print(f"\n📈 TOTAL RECORDS IN KNOWLEDGE_BASE: {total}")


# =====================================================
# MAIN EXECUTION
# =====================================================

def main():
    print("="*80)
    print("STRUCTURED DATA INGESTION SCRIPT")
    print("Handles: Disease | Symptom | Ayurveda Remedy | Modern Medicine | Lifestyle | Women's Health")
    print("="*80)
    
    # Initialize components
    print("\n🔧 Initializing...")
    
    # Load embedding model
    print("   Loading embedding model (all-MiniLM-L6-v2)...")
    try:
        model = SentenceTransformer('all-MiniLM-L6-v2')
        print("   ✅ Model loaded")
    except Exception as e:
        print(f"   ❌ Failed to load model: {e}")
        sys.exit(1)
    
    # Connect to database
    db = DatabaseManager(DB_CONFIG)
    if not db.connect():
        sys.exit(1)
    
    # Initialize error handler
    error_handler = ErrorHandler(ERROR_LOG_DIR)
    
    # Create parser mapping
    parsers = {
        'disease': DiseaseParser(),
        'symptom': SymptomParser(),
        'ayurveda_remedy': RemedyParser(),
        'modern_medicine': MedicineParser(),
        'lifestyle': LifestyleParser(),
        'womens_health': WomenParser()
    }
    
    # Initialize ingestion engine
    engine = IngestionEngine(db, error_handler, model)
    
    # Process each file
    total_ingested = 0
    for data_type, file_path in FILES.items():
        parser = parsers.get(data_type)
        if parser:
            ingested = engine.process_file(file_path, parser)
            total_ingested += ingested
        else:
            print(f"⚠ No parser found for {data_type}")
    
    # Run verification
    engine.run_verification()
    
    # Save all errors if any
    error_file = error_handler.save_all_errors()
    if error_file:
        print(f"\n📝 All errors saved to: {error_file}")
    
    # Close database connection
    db.close()
    
    print("\n" + "="*80)
    print(f"✅ INGESTION COMPLETE!")
    print(f"   Total new records ingested: {total_ingested}")
    print("="*80)

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n\n⚠ Interrupted by user")
        sys.exit(0)
    except Exception as e:
        print(f"\n❌ Unexpected error: {e}")
        traceback.print_exc()
        sys.exit(1)