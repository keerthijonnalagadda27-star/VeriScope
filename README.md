# VeriScope 🔍

**AI-powered fake news detector** — a Chrome extension that automatically checks news articles for credibility as you browse, using a hybrid ML + LLM approach.

## How it works

1. A Chrome extension content script detects when you're reading a news article
2. It extracts the article text and sends it to a FastAPI backend
3. The backend runs the text through a trained ML classifier (TF-IDF + Logistic Regression/SGD) to get a REAL/FAKE verdict and confidence score
4. An LLM layer generates a human-readable explanation for the prediction, returned as structured JSON
5. A badge appears directly on the page showing the verdict
6. Users can also submit a URL (scraped via BeautifulSoup) or an image (processed via OCR) instead of raw text
7. A source-tracing graph (BFS over a directed graph, built from NewsAPI data) helps surface how a story propagated across outlets
8. A React + D3.js dashboard visualizes results with a force-directed graph and animated confidence meters

## What This Project Covers

**Phase 1 — ML Model Training**
pandas DataFrames · reading CSVs · train/test split · features vs. labels · TF-IDF (with n-grams) · Logistic Regression · accuracy/precision/recall/F1 · confusion matrix · joblib model serialization

**Phase 2 — FastAPI Backend**
Model serving (loaded once at startup) · combining ML + LLM outputs · structured JSON output from the LLM (`response_format`)

**Phase 3 — URL Scraping**
BeautifulSoup HTML parsing (`find()` / `find_all()`) · the `requests` library · HTTP headers (User-Agent) · status codes · domain extraction via `urllib.parse`

**Phase 4 — Image/OCR**
Pillow (PIL) · image modes (RGB, grayscale) · OCR via `pytesseract` · FastAPI file uploads (`UploadFile`, `File()`)

**Phase 5 — Source DNA Tracing**
Graph data structures · directed graphs · BFS (Breadth-First Search) · adjacency lists · NewsAPI integration · timestamp-based ordering

**Phase 6 — React Dashboard + D3.js**
D3.js · force-directed graphs · SVG basics (circles, lines, text) · `useRef` + `useEffect` with D3 · animated progress/meter UI · conditional styling

**Phase 7 — Browser Extension**
Manifest V3 · content scripts · DOM manipulation · `chrome.storage` API · permissions model · loading unpacked extensions

## Tech Stack

- **Extension:** Vanilla JavaScript (Manifest V3), HTML, CSS
- **Frontend Dashboard:** React, D3.js
- **Backend:** FastAPI, SQLAlchemy, JWT auth (python-jose + passlib)
- **ML:** scikit-learn (TF-IDF vectorizer + Logistic Regression), trained on the Kaggle ISOT Fake/Real News dataset
- **Scraping:** BeautifulSoup, requests
- **OCR:** pytesseract + Pillow
- **Source tracing:** NewsAPI, graph/BFS traversal
- **LLM layer:** generates structured explanations alongside the classifier's prediction

## Project Structure

```
VeriScope/
├── extension/
│   ├── manifest.json      # Chrome extension config (Manifest V3)
│   ├── content.js         # Runs on news pages — detects articles, calls API, shows badge
│   ├── popup.html          # Extension popup UI (login/logout)
│   └── popup.js            # Popup logic — auth, token storage
├── backend/
│   ├── main.py              # FastAPI app entrypoint
│   ├── routers/
│   │   ├── auth.py          # Login/signup endpoints
│   │   └── verify.py        # /verify/text endpoint
│   ├── services/
│   │   └── ml_service.py    # Loads model, runs predictions
│   ├── models/               # SQLAlchemy models
│   ├── database.py           # DB engine/session setup
│   ├── model/
│   │   ├── classifier.joblib
│   │   └── vectorizer.joblib
│   ├── train.py               # Model training script
│   └── requirements.txt
└── README.md
```

## Running Locally

### Prerequisites

- Python 3.12+
- Google Chrome
- Git

### 1. Clone the repo

```bash
git clone https://github.com/keerthijonnalagadda27-star/VeriScope
cd VeriScope
```

### 2. Backend setup

```bash
cd backend
pip install -r requirements.txt
```

Create a `.env` file in `backend/` with:
```
JWT_SECRET_KEY=your_secret_key_here
```

Run the server:
```bash
uvicorn main:app --reload
```

The backend will start at `http://localhost:8000`. Visit `http://localhost:8000` in your browser — you should see a JSON response confirming the app is running.

**(Optional) Retrain the model:**
```bash
python train.py
```
This regenerates `model/classifier.joblib` and `model/vectorizer.joblib` from the dataset in `data/`.

### 3. Load the Chrome extension

1. Open Chrome and go to `chrome://extensions`
2. Toggle **Developer mode** ON (top-right)
3. Click **Load unpacked**
4. Select the `VeriScope/extension` folder
5. The VeriScope icon should appear in your Chrome toolbar

### 4. Log in and test

1. Click the VeriScope extension icon
2. Log in with your account (sign up via the backend's `/auth/signup` endpoint if you don't have one yet)
3. Visit any news article page (e.g., a BBC, CNN, or Times of India article)
4. A badge should appear in the top-right corner showing the verdict and confidence score

**Important:** the backend must be running locally (`uvicorn main:app --reload`) for the extension to work, since it calls `http://localhost:8000`.

## Known Limitations

- **Model confidence on non-US/regional news:** the training dataset (Kaggle ISOT Fake/Real News) is composed almost entirely of US-based Reuters wire content from 2016–2017. On Indian political/regional news, the model shows low, near-random confidence (~50-60%), reflecting a genuine dataset generalization gap rather than a bug.
- **Local-only deployment:** the backend isn't currently hosted publicly. The ML model (100K TF-IDF features) and OCR (Tesseract) require more RAM than most free hosting tiers (Render's free tier, Railway's trial) provide. A Dockerfile is included and the app is deployment-ready; a low-cost tier (e.g., Railway's $5/month plan or an AWS EC2 t2.micro) would resolve this for a production deployment.

## Future Improvements

- Expand training data to include Indian and other regional news sources
- Deploy backend on a paid tier with sufficient RAM
- Add support for more languages beyond English

---

Built by Sree Keerthi Jonnalagadda
