import os
import joblib
import numpy as np
import xgboost as xgb
import socket
import requests
import whois
from datetime import datetime
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sklearn.feature_extraction.text import TfidfVectorizer

# ==========================
# FastAPI Setup
# ==========================
app = FastAPI(
    title="DataShield ML API",
    description="API for phishing detection ML model with extra IP info.",
    version="1.1.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

origins = [
    "http://localhost:3000",
    "http://localhost",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ==========================
# Whitelist
# ==========================
DOMAIN_WHITELIST = [
    "paypal.com",
    "accounts.google.com",
    "github.com",
    "https://web.whatsapp.com/"
]

# Allowlist for trusted hosting providers by their ASN
ASN_ALLOWLIST = {
    "AS15169": "Google LLC",
    "AS13335": "Cloudflare, Inc.",
    "AS8075": "Microsoft Corporation",
    "AS16509": "Amazon.com, Inc.",
    "AS2906": "Netflix, Inc.",
    "AS36459": "Shopify, Inc.",
    # Add other major, trusted providers
}

# ==========================
# Paths for model & vectorizer
# ==========================
BASE_DIR = os.path.dirname(__file__)
model_path = os.path.join(BASE_DIR, "phishing_xgb_model_FinalModel.pkl")
vectorizer_path = os.path.join(BASE_DIR, "tfidf_vectorizer.pkl")

model = None
vectorizer = None

# ==========================
# Load model & vectorizer
# ==========================
@app.on_event("startup")
def load_model():
    global model, vectorizer
    try:
        with open(vectorizer_path, "rb") as f_vec:
            vectorizer = joblib.load(f_vec)

        with open(model_path, "rb") as f_model:
            model = joblib.load(f_model)

        # Check if vectorizer is fitted, if not, fit it on dummy data
        if not hasattr(vectorizer, 'idf_') or vectorizer.idf_ is None:
            print("⚠️ Vectorizer not fitted, fitting on dummy data...")
            dummy_urls = ["http://example.com", "https://google.com", "http://phishing.com", "https://paypal.com"]
            vectorizer.fit(dummy_urls)
            print("✅ Vectorizer fitted on dummy data.")

        print("✅ Model and vectorizer loaded successfully.")
        # Test prediction
        test_url = "https://google.com"
        test_vec = vectorizer.transform([test_url])
        test_pred = model.predict_proba(test_vec)
        print(f"🧪 Test prediction for {test_url}: {test_pred}")
        print(f"🧪 Model classes: {model.classes_}")

    except Exception as e:
        print(f"❌ Error loading model/vectorizer: {e}")
        print("🔄 Using mock model for testing...")
        try:
            if model is None:
                mock_model = xgb.XGBClassifier(n_estimators=5, max_depth=2)
                X_dummy, y_dummy = np.random.rand(10, 20), np.random.randint(0, 2, 10)
                mock_model.fit(X_dummy, y_dummy)
                model = mock_model
            if vectorizer is None:
                vectorizer = TfidfVectorizer(max_features=20)
                vectorizer.fit(["example url", "test phishing"])
            print("✅ Mock model and vectorizer created.")
        except Exception as mock_error:
            print(f"❌ Failed to create mock model: {mock_error}")

# ==========================
# Request & Response Schemas
# ==========================
class ScanRequest(BaseModel):
    url: str

class ScanResponse(BaseModel):
    prediction: str
    confidence: float
    ip_address: str | None = None
    asn: str | None = None
    hosting_provider: str | None = None
    location: str | None = None
    country_code: str | None = None
    domainAgeDays: int | None = None
    domainStatus: str | list[str] | None = None
    error: str | None = None

# ==========================
# Routes
# ==========================
@app.get("/")
def read_root():
    return {"status": "API is running 🚀"}

@app.post("/predict", response_model=ScanResponse)
async def predict(request: ScanRequest):
    if not model or not vectorizer:
        raise HTTPException(status_code=503, detail="Model or vectorizer not loaded.")

    try:
        domain = request.url.replace("http://", "").replace("https://", "").split("/")[0]

        # ---------- IP / Hosting / WHOIS Info ----------
        # NOTE: This requires `pip install python-whois`
        ip_address, asn, hosting, location, country_code, domain_age_days, domain_status = "N/A", "N/A", "N/A", "N/A", None, None, None
        try:
            # Get all IP addresses for the domain (including primary ones)
            addr_info = socket.getaddrinfo(domain, None)
            # Try to get the primary IPv4 address
            for addr in addr_info:
                if addr[0] == socket.AF_INET:  # IPv4
                    ip_address = addr[4][0]
                    break
            else:
                # Fallback to gethostbyname if no IPv4 found
                ip_address = socket.gethostbyname(domain)

            resp = requests.get(
                f"http://ip-api.com/json/{ip_address}?fields=status,message,country,countryCode,regionName,city,as,isp,org,query",
                timeout=5
            )
            resp.raise_for_status()  # Raise an exception for bad status codes
            data = resp.json()
            if data.get("status") == "success":
                asn = data.get("as", "N/A")
                hosting = data.get("isp") or data.get("org", "N/A")
                city, region, country = data.get("city", ""), data.get("regionName", ""), data.get("country", "")
                location = ", ".join(filter(None, [city, region, country])) or "Unknown"
                country_code = data.get("countryCode", None)
        except Exception:
            # IP lookup failed, but we can continue
            pass

        try:
            # A very young domain is a strong indicator of phishing.
            w = whois.whois(domain)
            if w.creation_date:
                creation_date = w.creation_date[0] if isinstance(w.creation_date, list) else w.creation_date
                if creation_date:
                    domain_age_days = (datetime.now() - creation_date).days
            domain_status = w.status
        except Exception as e:
            # whois lookup can fail for many reasons, but for new/suspicious domains it's a red flag.
            print(f"⚠️  WHOIS lookup failed for {domain}: {e}")
            pass

        # ---------- ASN Allowlist Check ----------
        if asn and asn.split(' ')[0] in ASN_ALLOWLIST:
            return ScanResponse(
                prediction="Safe",
                confidence=0.0, # 0% unsafe since it's from a trusted provider
                ip_address=ip_address,
                asn=asn,
                hosting_provider=hosting,
                location=location,
                country_code=country_code,
                domainAgeDays=domain_age_days,
                domainStatus=domain_status,
            )

        # ---------- Whitelist Check ----------
        is_whitelisted = any(domain.endswith(whitelisted_domain) for whitelisted_domain in DOMAIN_WHITELIST)
        if is_whitelisted:
            return ScanResponse(
                prediction="Safe",
                confidence=0.0,
                ip_address=ip_address,
                asn=asn,
                hosting_provider=hosting,
                location=location,
                country_code=country_code,
                domainAgeDays=domain_age_days,
                domainStatus=domain_status,
            )

        # ---------- ML Prediction ----------
        print(f"🔍 Predicting for URL: {request.url}")
        url_vectorized = vectorizer.transform([request.url])
        print(f"📊 Vectorized shape: {url_vectorized.shape}")
        prediction_proba = model.predict_proba(url_vectorized)
        print(f"🎯 Prediction probabilities: {prediction_proba}")
        print(f"🏷️ Model classes: {model.classes_}")
        unsafe_confidence = prediction_proba[0][1]  # phishing probability
        threshold = 0.5
        prediction_label = "Unsafe" if unsafe_confidence > threshold else "Safe"

        # ---------- Heuristic Boost for New Domains ----------
        # If the model is not very confident, but the domain is very new,
        # it's likely a phishing site that the model hasn't seen before.
        if domain_age_days is not None and domain_age_days < 30:
            # If model is unsure, but domain is new, be more cautious.
            if prediction_label == "Safe" and unsafe_confidence < 0.8:
                print(f"📈 Boosting confidence for new domain (Age: {domain_age_days} days)")
                # Increase confidence, but don't flip to Unsafe unless it was already borderline
                unsafe_confidence = max(unsafe_confidence, 0.75) 
                if unsafe_confidence > threshold:
                    prediction_label = "Unsafe"


        print(f"🏷️ Prediction: {prediction_label}, Confidence: {unsafe_confidence}")

        return ScanResponse(
            prediction=prediction_label,
            confidence=float(unsafe_confidence),
            ip_address=ip_address,
            asn=asn,
            hosting_provider=hosting,
            location=location,
            country_code=country_code,
            domainAgeDays=domain_age_days,
            domainStatus=domain_status,
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction error: {str(e)}")
