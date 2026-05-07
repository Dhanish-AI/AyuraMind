# AyuraMind: AI-Powered Ayurvedic Health Assistant

AyuraMind is a full-stack health assistant that combines ancient Ayurvedic wisdom with modern AI. It uses a RAG (Retrieval-Augmented Generation) architecture to provide personalized lifestyle, dietary, and medical advice based on Ayurvedic principles.

---

## 🚀 Project Architecture
- **Frontend**: Next.js (React) with Tailwind CSS.
- **Backend (ML Service)**: FastAPI (Python) handling RAG logic and AI integration.
- **Database**: PostgreSQL with `pgvector` for semantic search.
- **AI Models**: 
  - **Embeddings**: `sentence-transformers` (all-MiniLM-L6-v2)
  - **LLM**: Ollama (for local inference) or Hugging Face models.

---

## 🛠️ Prerequisites
Ensure you have the following installed on your system:
- **Operating System**: Windows, macOS, or Linux.
- **Docker & Docker Compose**: (Recommended) For easy one-command setup.
- **Python**: 3.10 or higher.
- **Node.js**: 18.x or higher.
- **Ollama**: (Optional) For local LLM processing.

---

## 📦 Getting Started (Step-by-Step)

### 1. Clone the Repository
```bash
git clone https://github.com/Dhanish-AI/AyuraMind.git
cd AyuraMind
```

### 2. Environment Configuration
Create a `.env` file in the root directory (or update the values in `docker-compose.yml`):
```env
HF_TOKEN=your_huggingface_token_here
POSTGRES_USER=healthuser
POSTGRES_PASSWORD=healthpassword
POSTGRES_DB=healthdb
```

### 3. Run with Docker (Recommended)
This will set up the Database, Ollama, ML Service, and Frontend automatically.
```bash
docker-compose up --build
```
*Wait for the containers to start. The frontend will be available at `http://localhost:3000` and the API at `http://localhost:8000`.*

---

## 🐍 Manual Setup (Development Mode)

If you prefer running components individually without Docker:

### A. Database Setup
1. Install PostgreSQL with the `pgvector` extension.
2. Create a database named `healthdb`.
3. Run the initialization script:
   ```bash
   psql -U healthuser -d healthdb -f init.sql
   ```

### B. ML Service (Backend)
1. Navigate to the service folder:
   ```bash
   cd ml-service
   ```
2. Create a virtual environment and activate it:
   ```bash
   python -m venv venv
   # Windows:
   .\venv\Scripts\activate
   # macOS/Linux:
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Start the server:
   ```bash
   uvicorn app:app --reload
   ```

### C. Frontend
1. Navigate to the frontend folder:
   ```bash
   cd frontend11
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

---

## 📊 Data Ingestion
To populate the knowledge base with Ayurvedic data, run the ingestion script:
1. Ensure the Database and ML Service are configured.
2. Install ingestion requirements:
   ```bash
   pip install pandas psycopg2-binary sentence-transformers
   ```
3. Run the script:
   ```bash
   python ingest_all_data.py
   ```

---

## 🔄 Git Workflow (Pushing Changes)

Whenever you make changes and want to update your GitHub repository, run these commands:

```bash
# 1. Stage all changes
git add .

# 2. Commit with a descriptive message
git commit -m "Describe what you changed"

# 3. Push to GitHub
git push origin main
```

---

## ⚠️ Troubleshooting
- **Secret Scanning Error**: If your push is rejected by GitHub, ensure you haven't included any API keys or tokens in your files. Use environment variables instead.
- **Port Conflicts**: Ensure ports `5432`, `8000`, and `3000` are free before running Docker.
- **Ollama Connectivity**: If the ML service cannot connect to Ollama, ensure Ollama is running locally and accessible at `http://localhost:11434`.

---

## 📄 License
This project is for educational and research purposes. Please consult with a certified Ayurvedic practitioner for medical advice.
