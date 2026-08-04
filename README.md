# 🛡️ DataShield – AI-Powered Phishing Attack Detection System

![Python](https://img.shields.io/badge/Python-3.11+-blue.svg)
![FastAPI](https://img.shields.io/badge/FastAPI-Backend-green)
![Machine Learning](https://img.shields.io/badge/Machine-Learning-orange)
![XGBoost](https://img.shields.io/badge/XGBoost-Classifier-red)
![License](https://img.shields.io/badge/License-MIT-blue)

## 📌 Overview

**DataShield** is an AI-powered phishing detection platform designed to protect users from malicious websites by analyzing URLs in real time. It combines **Machine Learning**, **domain intelligence**, and **heuristic-based security analysis** to determine whether a website is **Safe** or **Phishing**.

The system extracts multiple URL-based features, performs domain verification, and uses a trained **XGBoost machine learning model** to classify websites with high accuracy. DataShield also provides a modern web interface and REST API for seamless integration with browser extensions and third-party applications.

---

# ✨ Features

### 🔍 Real-Time URL Analysis
- Instant phishing detection
- URL feature extraction
- Domain intelligence checks
- Safe/Unsafe classification

### 🤖 Machine Learning Detection
- XGBoost-based phishing classifier
- TF-IDF feature extraction
- High-speed predictions
- Optimized preprocessing pipeline

### 🌐 Domain Intelligence
- WHOIS lookup
- Domain age verification
- HTTPS validation
- IP address detection
- URL length analysis
- Special character analysis
- Suspicious keyword detection

### 🛡️ Security Checks
- Redirect detection
- Subdomain analysis
- Entropy calculation
- Suspicious URL pattern detection
- URL shortening service detection
- Domain registration verification

### 📊 REST API
- FastAPI backend
- JSON responses
- Easy integration with web applications
- Browser extension support

### 🎨 User Interface
- Modern responsive design
- Cybersecurity-inspired interface
- Real-time scan results
- Simple URL input

---

# 🧠 How It Works

1. User enters a website URL.
2. The system validates the URL.
3. URL-based security features are extracted.
4. WHOIS information is collected.
5. Domain metadata is analyzed.
6. Features are passed to the trained XGBoost model.
7. The model predicts whether the website is:
   - ✅ Safe
   - ⚠️ Phishing
8. Results are displayed with confidence information.

---

# 🛠 Tech Stack

## Frontend
- HTML5
- CSS3
- JavaScript

## Backend
- FastAPI
- Python

## Machine Learning
- XGBoost
- Scikit-learn
- NumPy
- Joblib

## Security Libraries
- python-whois
- Requests
- Socket

---

# 📂 Project Structure

```
DataShield/
│
├── frontend/
│   ├── static/
│   ├── templates/
│   └── assets/
│
├── backend/
│   ├── models/
│   │   ├── phishing_model.joblib
│   │   ├── scaler.joblib
│   │   └── tfidf.joblib
│   │
│   ├── api.py
│   ├── feature_extraction.py
│   ├── predictor.py
│   └── main.py
│
├── datasets/
├── requirements.txt
└── README.md
```

---

# ⚙️ Installation

Clone the repository

```bash
git clone https://github.com/yourusername/DataShield.git
```

Navigate into the project

```bash
cd DataShield
```

Create a virtual environment

```bash
python -m venv venv
```

Activate it

### Windows

```bash
venv\Scripts\activate
```

### Linux/macOS

```bash
source venv/bin/activate
```

Install dependencies

```bash
pip install -r requirements.txt
```

---

# ▶️ Running the Application

Start the FastAPI server

```bash
uvicorn backend.main:app --reload
```

Open your browser

```
http://127.0.0.1:8000
```

API Documentation

```
http://127.0.0.1:8000/docs
```

---

# 📡 API Example

### Request

```http
POST /predict
```

Example JSON

```json
{
  "url": "https://example.com"
}
```

### Response

```json
{
  "prediction": "Safe",
  "confidence": 98.64
}
```

---

# 🔒 Detection Parameters

The model evaluates multiple characteristics of a URL, including:

- URL Length
- Number of Dots
- Number of Hyphens
- Number of Digits
- Number of Special Characters
- HTTPS Usage
- Presence of IP Address
- Domain Age
- WHOIS Information
- URL Entropy
- Suspicious Keywords
- Redirect Count
- Subdomain Count
- URL Shortener Detection
- Domain Registration Status

---

# 📊 Machine Learning Pipeline

- Data Collection
- Data Cleaning
- Feature Engineering
- TF-IDF Vectorization
- Feature Scaling
- XGBoost Training
- Model Evaluation
- Real-Time Prediction

---

# 📈 Future Enhancements

- Browser Extension
- Chrome & Edge Support
- Firefox Support
- QR Code Phishing Detection
- Email Phishing Detection
- Website Screenshot Analysis
- Deep Learning-based Detection
- Threat Intelligence Integration
- User Scan History
- Admin Dashboard
- Live Threat Feed

---

# 📸 Screenshots

You can add screenshots here.

```
Home Page

Detection Dashboard

Prediction Result

API Documentation

Browser Extension
```

---

# 🤝 Contributing

Contributions are welcome!

1. Fork the repository
2. Create a feature branch

```bash
git checkout -b feature-name
```

3. Commit your changes

```bash
git commit -m "Added new feature"
```

4. Push to GitHub

```bash
git push origin feature-name
```

5. Open a Pull Request

---

# 📜 License

This project is licensed under the MIT License.

---

# 👨‍💻 Author

**Aryan Kumar**

AI/ML Engineer | Python Developer | Full Stack Developer

- **GitHub:** https://github.com/aryaninfo
- **LinkedIn:** https://linkedin.com/in/aryaninfo

---

# ⭐ Support

If you found this project useful, please consider giving it a ⭐ on GitHub. Your support helps improve the project and encourages further development.

---
**DataShield — Detecting Phishing. Protecting Users.**
