"""
Ee file em chestundi?
1. User ichina text ki related news articles ni NewsAPI nunchi testundi.
2. Sambandham leni articles teesesi, prati article ki oka "parent" ni select chestundi.
3. Aa data ni Java service ki pampi, spread graph techukuntundi.

Flow: get_source_dna -> search_similar_articles -> build_tree -> call_java_dsa
"""

import os                     
import requests                
from urllib.parse import urlparse   
from dotenv import load_dotenv      
from sklearn.feature_extraction.text import TfidfVectorizer   
from sklearn.metrics.pairwise import cosine_similarity        

load_dotenv()

# API key and Java service address. Java URL lekapothe localhost:8002 vaadutundi
NEWS_API_KEY = os.getenv("NEWS_API_KEY")
JAVA_SERVICE_URL = os.getenv("JAVA_SERVICE_URL", "http://localhost:8002")

RELEVANCE_THRESHOLD = 0.15   # article vs. user's text; raise to be stricter
PARENT_THRESHOLD = 0.10      # article vs. earlier article; below this -> link to origin    -> 0-no relation and 1-same type


def search_similar_articles(query: str) -> list:
    """NewsAPI lo query ki related articles vetiki, list ga istundi."""
    try:
        response = requests.get(
            "https://newsapi.org/v2/everything",
            params={
                "q": query[:100],                  
                "searchIn": "title,description",   
                "apiKey": NEWS_API_KEY,
                "sortBy": "publishedAt",           
                "pageSize": 50,                    
                "language": "en",                   
            },
            timeout=10,                            
        )
        response.raise_for_status()                
        articles = []
        for a in response.json().get("articles", []):
            # URL leda publish time lekapothe aa article ni skip chestundi
            if not a.get("url") or not a.get("publishedAt"):
                continue
            # manaki kavalsina fields matrame teesukuntundi.
            articles.append({
                "title": a.get("title") or "",
                "description": a.get("description") or "",
                "url": a["url"],
                "domain": urlparse(a["url"]).netloc,   
                "published_at": a["publishedAt"],
                "source": (a.get("source") or {}).get("name", ""),
            })
        return articles
    except Exception as e:
        print(f"NewsAPI error: {e}")
        return []


def build_tree(query: str, articles: list) -> list:
    """Filter by relevance, dedupe by domain, sort by time, assign a parent to each article."""
    if not articles:
        return []

    
    texts = [f"{a['title']} {a['description']}" for a in articles]
    
    vec = TfidfVectorizer(stop_words="english").fit([query] + texts)

    
    sims = cosine_similarity(vec.transform([query]), vec.transform(texts))[0]
    relevant = [a for a, s in zip(articles, sims) if s >= RELEVANCE_THRESHOLD]

    # earliest first, then one article per domain (earliest wins)
    # paatha article mundu vachela sort chesi, okko domain nunchi okkate unchutundi
    relevant.sort(key=lambda a: a["published_at"])
    seen, kept = set(), []
    for a in relevant:
        if a["domain"] not in seen:
            seen.add(a["domain"])
            kept.append(a)
    if not kept:
        return []

    # parent = most similar EARLIER article (falls back to origin)
    kept_texts = [f"{a['title']} {a['description']}" for a in kept]
    S = cosine_similarity(vec.transform(kept_texts))   # S[i][j] = article i, j madhya similarity
    kept[0]["parent"] = None                           
    for i in range(1, len(kept)):
        best = max(range(i), key=lambda j: S[i][j])
        # score saripothe ade parent, lekapothe origin
        kept[i]["parent"] = kept[best]["domain"] if S[i][best] >= PARENT_THRESHOLD else kept[0]["domain"]
    return kept


def call_java_dsa(articles: list) -> dict:
    """Articles ni Java service ki pampi graph testundi."""
    empty = {"nodes": [], "edges": [], "spread_path": [], "origin": None}
    try:
        response = requests.post(
            f"{JAVA_SERVICE_URL}/dsa/spread",
            json={"articles": articles},
            timeout=5,
        )
        
        return response.json() if response.status_code == 200 else empty
    except Exception as e:
        print(f"Java DSA service unavailable: {e}")
        return empty


def get_source_dna(text: str) -> dict:
    """Main function: paina unna moodu functions ni varusaga call chestundi."""
    articles = build_tree(text, search_similar_articles(text))
    if not articles:
        return {"dna_available": False, "message": "No related articles found",
                "articles": [], "graph": None}

    graph_data = call_java_dsa(articles)
    return {
        "dna_available": True,
        "total_sources": len(articles),
        "origin": graph_data.get("origin"),
        "spread_path": graph_data.get("spread_path", []),
        "max_depth": graph_data.get("max_depth", 0),
        "graph": {"nodes": graph_data.get("nodes", []), "edges": graph_data.get("edges", [])},
        "articles": articles[:10],  
    }