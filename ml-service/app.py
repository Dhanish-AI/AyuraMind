import json
import os
import psycopg2
import httpx
from sentence_transformers import SentenceTransformer
from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import bcrypt
import re
import jwt
from datetime import datetime, timedelta

SECRET_KEY = os.getenv("JWT_SECRET", "ayuramind_super_secret_key_123!")
ALGORITHM = "HS256"


app = FastAPI()

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Database connection
DB_CONFIG = {
    "host": os.getenv("POSTGRES_HOST", "postgres"),
    "port": 5432,
    "database": os.getenv("POSTGRES_DB", "healthdb"),
    "user": os.getenv("POSTGRES_USER", "healthuser"),
    "password": os.getenv("POSTGRES_PASSWORD", "healthpassword"),
}

OLLAMA_URL = os.getenv("OLLAMA_URL", "http://localhost:11434")

# Available models configuration
AVAILABLE_MODELS = {
    "phi3:mini": {
        "name": "Phi-3 Mini",
        "description": "Fast, balanced responses (3.8B parameters)",
        "speed": "fast",
        "quality": "good"
    },
    "llama3.2:3b": {
        "name": "Llama 3.2 3B",
        "description": "Excellent all-rounder, strong general knowledge",
        "speed": "fast",
        "quality": "excellent"
    },
   
    
    "gemma2:2b": {
        "name": "Gemma 2 2B",
        "description": "Lightning fast, good for basic queries",
        "speed": "very_fast",
        "quality": "fair"
    }
    
}

# Load embedding model once
print("Loading embedding model...")
embedder = SentenceTransformer('all-MiniLM-L6-v2')
print("Model ready.")

class ChatRequest(BaseModel):
    user_id: int
    conversation_id: str
    message: str
    model: str = "gemma2:2b"  # Default model (lightweight, fast on CPU)
    conversation_history: Optional[List[dict]] = []
    title: Optional[str] = "New Chat"

class RegisterRequest(BaseModel):
    name: str
    email: str
    password: str

class LoginRequest(BaseModel):
    email: str
    password: str

class ProfileRequest(BaseModel):
    user_id: int
    allergies: Optional[List[str]] = []
    conditions: Optional[List[str]] = []
    metrics: Optional[dict] = {}

class ChatResponse(BaseModel):
    response: str
    severity: str
    doctor_advised: bool
    retrieved_knowledge: List[str] = []
    model_used: str

class ModelsResponse(BaseModel):
    models: dict

class RenameRequest(BaseModel):
    title: str

def get_db_connection():
    return psycopg2.connect(**DB_CONFIG)

def retrieve_knowledge(query: str, top_k: int = 5):
    query_emb = embedder.encode(query).tolist()
    emb_str = '[' + ','.join(str(x) for x in query_emb) + ']'
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute("""
        SELECT title, content, metadata
        FROM knowledge_base
        ORDER BY embedding <=> %s::vector
        LIMIT %s
    """, (emb_str, top_k))
    results = cur.fetchall()
    cur.close()
    conn.close()
    return [{"title": r[0], "content": r[1], "metadata": r[2]} for r in results]

def get_user_profile(user_id: int):
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute("SELECT data FROM user_profiles WHERE user_id = %s ORDER BY updated_at DESC LIMIT 1", (user_id,))
    row = cur.fetchone()
    cur.close()
    conn.close()
    return row[0] if row else {}

def save_chat(user_id: int, conversation_id: str, role: str, message: str, title: str = None):
    conn = get_db_connection()
    cur = conn.cursor()
    # Store model info in metadata if needed
    cur.execute(
        "INSERT INTO chat_history (user_id, conversation_id, role, message, title) VALUES (%s, %s, %s, %s, %s)",
        (user_id, conversation_id, role, message, title)
    )
    conn.commit()
    cur.close()
    conn.close()

@app.get("/models")
async def get_models():
    """Return list of available models"""
    return {"models": AVAILABLE_MODELS}

@app.post("/chat", response_model=ChatResponse)
async def chat(req: ChatRequest):
    # Validate model selection
    if req.model not in AVAILABLE_MODELS:
        raise HTTPException(status_code=400, detail=f"Model '{req.model}' not available. Choose from: {list(AVAILABLE_MODELS.keys())}")
    
    # Retrieve knowledge
    knowledge = retrieve_knowledge(req.message)
    knowledge_text = "\n".join([f"{k['title']}: {k['content'][:200]}" for k in knowledge])

    # Get user profile
    profile = get_user_profile(req.user_id)

    # Build conversation history as a readable transcript (last 10 messages)
    history_lines = ""
    if req.conversation_history:
        recent = req.conversation_history[-10:]
        for msg in recent:
            role = msg.get("role", "user").capitalize()
            content = msg.get("content", "")
            history_lines += f"{role}: {content}\n"

    # Extract allergies and conditions
    allergies = profile.get("allergies", []) if isinstance(profile, dict) else []
    conditions = profile.get("conditions", []) if isinstance(profile, dict) else []
    
    restriction_text = ""
    if allergies or conditions:
        restriction_text += "CRITICAL MEDICAL RESTRICTIONS:\n"
        if allergies:
            restriction_text += f"- Allergies: {', '.join(allergies)}\n"
        if conditions:
            restriction_text += f"- Conditions: {', '.join(conditions)}\n"
        restriction_text += "If a standard Ayurvedic remedy for the user's query conflicts with these restrictions, explicitly explain to the user why you are avoiding the standard remedy and what you are substituting it with (e.g., 'Normally I would recommend ginger, but since you are allergic, I recommend...').\n"

    # Build optimized prompt with full context
    prompt = f"""You are AyuraMind, an expert health assistant combining modern medicine with traditional Ayurvedic wisdom.
{restriction_text}
User profile: {json.dumps(profile)}
History: {history_lines if history_lines else "(New conversation)"}
Knowledge: {knowledge_text[:1000]}
Query: {req.message}

Instructions:
1. RESPONSE STYLE: Be conversational. If this is a follow-up, do NOT repeat the modern medical cause. Focus ONLY on providing the new/updated remedies.
2. INITIAL CONSULTATION: For new queries, provide a structured response including:
   - Potential modern medical cause.
   - **Modern Medicine Approach**: Suggest standard medical treatments or common OTC options.
   - **Ayurvedic Remedy**: Provide traditional natural treatments.
   - Practical lifestyle/dietary tip.
3. REMEDY SELECTION: Both modern and Ayurvedic suggestions MUST be safe for the user's profile (e.g., if diabetic, avoid honey-based remedies or high-sugar medications). If a standard remedy is unsafe, suggest a safe alternative immediately.
4. SAFETY: ALWAYS end your response by asking if they have any allergies/conditions related to the NEW remedies you suggested.
5. META-LEARNING: If the user reveals a NEW allergy/condition, use tags [LEARN_ALLERGY: item] or [LEARN_CONDITION: item]. Use ONLY the specific word.
6. Be brief, empathetic, and highly structured. Warn the user if they need immediate medical attention.

Response:"""

    # Call Ollama with selected model
    async with httpx.AsyncClient() as client:
        try:
            print(f"Calling Ollama with model: {req.model}")
            
            # Adjust timeout based on model speed (allow 10 mins for initial download)
            timeout_seconds = 600
            
            response = await client.post(
                f"{OLLAMA_URL}/api/generate",
                json={
                    "model": req.model,
                    "prompt": prompt,
                    "stream": False,
                    "options": {
                        "num_predict": 512,
                        "temperature": 0.7,
                        "top_k": 40,
                        "top_p": 0.9
                    }
                },
                timeout=timeout_seconds
            )
            
            if response.status_code != 200:
                raise HTTPException(status_code=500, detail=f"Ollama returned {response.status_code}")
            
            result = response.json()
            answer = result.get("response", "No response from Ollama")
            print(f"Response received from {req.model}, length: {len(answer)}")
            
            # Auto-learning logic: Parse [LEARN_ALLERGY: item] or [LEARN_CONDITION: item]
            new_allergies = re.findall(r"\[LEARN_ALLERGY: (.*?)\]", answer)
            new_conditions = re.findall(r"\[LEARN_CONDITION: (.*?)\]", answer)
            
            # Clean answer from tags
            answer = re.sub(r"\[LEARN_.*?\]", "", answer).strip()
            
            if new_allergies or new_conditions:
                print(f"Found new learning data: Allergies: {new_allergies}, Conditions: {new_conditions}")
                # Update database profile
                conn = get_db_connection()
                cur = conn.cursor()
                try:
                    # Get fresh profile
                    cur.execute("SELECT data FROM user_profiles WHERE user_id = %s ORDER BY updated_at DESC LIMIT 1", (req.user_id,))
                    row = cur.fetchone()
                    profile_data = row[0] if row else {}
                    
                    # Update lists
                    if "allergies" not in profile_data: profile_data["allergies"] = []
                    if "conditions" not in profile_data: profile_data["conditions"] = []
                    
                    added = False
                    def clean_item(s):
                        s = s.lower().strip()
                        fillers = ["items like", "items", "such as", "and ", "including", "my ", "a ", "the ", "in", "like", "on", "to"]
                        for f in fillers:
                            s = s.replace(f, "")
                        return s.strip().capitalize()

                    for item in new_allergies:
                        for sub_item in [s.strip() for s in item.split(',')]:
                            cleaned = clean_item(sub_item)
                            if cleaned and cleaned.lower() not in [a.lower() for a in profile_data.get("allergies", [])]:
                                profile_data.setdefault("allergies", []).append(cleaned)
                                added = True
                    
                    for item in new_conditions:
                        for sub_item in [s.strip() for s in item.split(',')]:
                            cleaned = clean_item(sub_item)
                            if cleaned and cleaned.lower() not in [c.lower() for c in profile_data.get("conditions", [])]:
                                profile_data.setdefault("conditions", []).append(cleaned)
                                added = True
                    
                    if added:
                        cur.execute(
                            "INSERT INTO user_profiles (user_id, data) VALUES (%s, %s::jsonb)",
                            (req.user_id, json.dumps(profile_data))
                        )
                        conn.commit()
                        print("User profile auto-updated in database.")
                except Exception as db_err:
                    print(f"Failed to auto-update profile: {db_err}")
                finally:
                    cur.close()
                    conn.close()
            
        except httpx.TimeoutException:
            print(f"Ollama request timed out for model {req.model}")
            raise HTTPException(status_code=500, detail=f"Model {req.model} took too long to respond. Try a faster model like llama3.2:3b or phi3:mini.")
        except Exception as e:
            print(f"Ollama error: {type(e).__name__}: {str(e)}")
            raise HTTPException(status_code=500,  detail=f"Model {req.model} error: {str(e)[:200]}. Try selecting a different model.")

    # Simple severity detection
    severity = "low"
    doctor_advised = False
    high_keywords = ["chest pain", "difficulty breathing", "high fever", "bleeding"]
    if any(kw in req.message.lower() for kw in high_keywords):
        severity = "high"
        doctor_advised = True
    elif any(kw in req.message.lower() for kw in ["headache", "cold", "cough", "fatigue"]):
        severity = "low"
    else:
        severity = "medium"

    # Save chat
    save_chat(req.user_id, req.conversation_id, "user", req.message, req.title)
    save_chat(req.user_id, req.conversation_id, "assistant", answer, req.title)

    return ChatResponse(
        response=answer,
        severity=severity,
        doctor_advised=doctor_advised,
        retrieved_knowledge=[k['title'] for k in knowledge],
        model_used=req.model
    )

@app.get("/health")
def health():
    return {"status": "ok"}

@app.get("/profile/{user_id}")
async def get_profile_endpoint(user_id: int):
    conn = get_db_connection()
    cur = conn.cursor()
    try:
        cur.execute("SELECT data FROM user_profiles WHERE user_id = %s ORDER BY updated_at DESC LIMIT 1", (user_id,))
        row = cur.fetchone()
        return row[0] if row else {}
    finally:
        cur.close()
        conn.close()

@app.post("/profile")
async def update_profile(req: ProfileRequest):
    conn = get_db_connection()
    cur = conn.cursor()
    try:
        cur.execute("SELECT data FROM user_profiles WHERE user_id = %s ORDER BY updated_at DESC LIMIT 1", (req.user_id,))
        row = cur.fetchone()
        profile_data = row[0] if row else {}
        
        profile_data["allergies"] = req.allergies
        profile_data["conditions"] = req.conditions
        if req.metrics:
            profile_data["metrics"] = req.metrics
            
        cur.execute(
            "INSERT INTO user_profiles (user_id, data) VALUES (%s, %s::jsonb)",
            (req.user_id, json.dumps(profile_data))
        )
        conn.commit()
        return {"status": "success", "profile": profile_data}
    finally:
        cur.close()
        conn.close()

@app.post("/register")
async def register(req: RegisterRequest):
    conn = get_db_connection()
    cur = conn.cursor()
    try:
        cur.execute("SELECT id FROM users WHERE email = %s", (req.email,))
        if cur.fetchone():
            raise HTTPException(status_code=400, detail="Email already registered")
            
        hashed_password = bcrypt.hashpw(req.password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
        cur.execute(
            "INSERT INTO users (email, password_hash) VALUES (%s, %s) RETURNING id",
            (req.email, hashed_password)
        )
        user_id = cur.fetchone()[0]
        
        # Create initial profile
        initial_profile = {"name": req.name}
        cur.execute(
            "INSERT INTO user_profiles (user_id, data) VALUES (%s, %s::jsonb)",
            (user_id, json.dumps(initial_profile))
        )
        conn.commit()
        
        # Generate token
        token = jwt.encode(
            {"sub": str(user_id), "exp": datetime.utcnow() + timedelta(days=7)},
            SECRET_KEY, algorithm=ALGORITHM
        )
        return {"token": token, "user": {"id": user_id, "name": req.name, "email": req.email}}
    finally:
        cur.close()
        conn.close()

@app.post("/login")
async def login(req: LoginRequest):
    conn = get_db_connection()
    cur = conn.cursor()
    try:
        cur.execute("SELECT id, password_hash FROM users WHERE email = %s", (req.email,))
        row = cur.fetchone()
        if not row or not bcrypt.checkpw(req.password.encode('utf-8'), row[1].encode('utf-8')):
            raise HTTPException(status_code=401, detail="Invalid credentials")
            
        user_id = row[0]
        cur.execute("SELECT data FROM user_profiles WHERE user_id = %s ORDER BY updated_at DESC LIMIT 1", (user_id,))
        profile_row = cur.fetchone()
        profile_data = profile_row[0] if profile_row else {}
        name = profile_data.get("name", "User")
        
        token = jwt.encode(
            {"sub": str(user_id), "exp": datetime.utcnow() + timedelta(days=7)},
            SECRET_KEY, algorithm=ALGORITHM
        )
        return {"token": token, "user": {"id": user_id, "name": name, "email": req.email}}
    finally:
        cur.close()
        conn.close()

@app.get("/history/{user_id}")
async def get_history(user_id: int):
    conn = get_db_connection()
    cur = conn.cursor()
    try:
        cur.execute("""
            SELECT conversation_id, title, role, message, created_at 
            FROM chat_history 
            WHERE user_id = %s 
            ORDER BY created_at ASC
        """, (user_id,))
        rows = cur.fetchall()
        
        conversations = {}
        for row in rows:
            conv_id, title, role, msg, created_at = row
            if conv_id not in conversations:
                conversations[conv_id] = {
                    "id": conv_id,
                    "title": title or "New Chat",
                    "messages": [],
                    "updatedAt": created_at.isoformat() + "Z"
                }
            conversations[conv_id]["messages"].append({
                "id": f"msg_{created_at.timestamp()}_{role}",
                "role": role,
                "content": msg,
                "timestamp": created_at.isoformat() + "Z"
            })
            conversations[conv_id]["updatedAt"] = created_at.isoformat() + "Z"
            
        # Convert to list and sort by updatedAt descending
        conv_list = list(conversations.values())
        conv_list.sort(key=lambda x: x["updatedAt"], reverse=True)
        return {"conversations": conv_list}
    finally:
        cur.close()
        conn.close()

@app.put("/history/{user_id}/{conversation_id}")
async def rename_conversation(user_id: int, conversation_id: str, req: RenameRequest):
    conn = get_db_connection()
    cur = conn.cursor()
    try:
        cur.execute(
            "UPDATE chat_history SET title = %s WHERE user_id = %s AND conversation_id = %s",
            (req.title, user_id, conversation_id)
        )
        conn.commit()
        return {"status": "success"}
    finally:
        cur.close()
        conn.close()