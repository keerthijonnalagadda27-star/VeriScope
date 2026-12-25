# 🔍 VeriScope — AI-Powered Fake News Detector

> A hybrid ML + LLM fake news detection system that analyzes text, URLs, and images — with source DNA tracing showing how misinformation spreads across the internet.

---

## 🚀 Features

- 📝 **Text Analysis** — paste any news article or claim for instant verification
- 🔗 **URL Scraping** — submit a news URL, we scrape and analyze the article automatically
- 🖼️ **Image/OCR** — upload memes or screenshots, we extract text via OCR and analyze
- 🤖 **Hybrid ML + LLM** — trained classifier gives verdict + confidence %, Groq/Llama explains WHY
- 🧬 **Source DNA Tracing** — traces where a story originated and maps how it spread
- 📊 **D3.js Spread Visualization** — interactive force-directed graph showing misinformation spread
- 🌐 **Chrome Extension** — injects real-time credibility scores into news articles as you browse
- 🔒 **JWT Authentication** — secure signup/login with bcrypt password hashing

---

## 🛠️ Tech Stack

### Frontend
- React + Vite
- Tailwind CSS
- D3.js (spread visualization)
- Axios

### Backend
- FastAPI (Python)
- SQLAlchemy + SQLite
- JWT + bcrypt authentication
- scikit-learn (TF-IDF + Logistic Regression)
- BeautifulSoup (URL scraping)
- pytesseract + Pillow (OCR)
- Groq API + Llama 3.3 70B (LLM explanation)
- joblib (model serialization)

### DSA Layer (Java)
- Spring Boot microservice
- Directed Graph + BFS (source DNA spread tracing)
- Exposed via REST API, called from Python backend

### Browser Extension
- Chrome Extension (Manifest V3)
- Content scripts inject verdict badges into news articles
- chrome.storage API for token persistence

---

## 🧠 How It Works
User submits text / URL / image
↓
FastAPI Backend
├── URL → BeautifulSoup scrapes article text
├── Image → pytesseract extracts text via OCR
└── Text → used directly
↓
ML Pipeline (scikit-learn)
├── TF-IDF vectorization (100K features, ngram 1-3)
├── Logistic Regression classifier
└── Returns: REAL/FAKE + confidence %
↓
LLM Explanation (Groq/Llama 3.3 70B)
└── Explains WHY with red flags + recommendation
↓
Source DNA (Java Spring Boot)
├── NewsAPI searches for similar articles
├── Builds directed spread graph
├── BFS traversal finds spread path
└── D3.js visualizes the graph
↓
Results shown on dashboard

---

## 📊 ML Model
- **Dataset:** Kaggle ISOT Fake News (44,898 articles), 80/20 split → 35,918 train / 8,980 test
- **Model:** TF-IDF (default `TfidfVectorizer`, ~112K features) + Logistic Regression
- **Accuracy:** 98.56% on the held-out test split
- **Known limitation:** ISOT's real articles are mostly Reuters, so the model generalises poorly to other publishers (e.g. Indian outlets get low confidence)

---

## 🏃 Run Locally

### Backend
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

### Java DSA Service
```bash
cd dsa-service
./mvnw spring-boot:run
```

### Chrome Extension
1. Open Chrome → `chrome://extensions`
2. Enable Developer Mode
3. Click Load Unpacked → select `extension/` folder
4. Login with your VeriScope credentials

### Environment Variables (backend/.env)
GROQ_API_KEY=your_groq_key
NEWS_API_KEY=your_newsapi_key
SECRET_KEY=your_secret_key
DATABASE_URL=sqlite:///./verifyscope.db
JAVA_SERVICE_URL=http://localhost:8002

---

## 🌟 Built By

**Jonnalagadda Sree Keerthi** — 3rd year CS student


> *"300 million pieces of misinformation shared daily. VeriScope uses ML + AI to fight back."*

---

## 🔮 Future Plans

- Deploy on cloud with sufficient RAM for ML model
- Add Indian fake news dataset for better accuracy on Indian news sources
- IndiaKanoon-style source credibility database
- Real-time Twitter/X misinformation tracking
- Support for more languages
