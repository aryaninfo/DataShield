import joblib
import os

print('Loading vectorizer...')
try:
    v = joblib.load('assets/tfidf_vectorizer.pkl')
    print('Vectorizer loaded:', hasattr(v, 'idf_'))
    print('IDF shape:', v.idf_.shape if hasattr(v, 'idf_') else 'No IDF')
except Exception as e:
    print('Error loading vectorizer:', e)

print('Loading model...')
try:
    m = joblib.load('assets/phishing_xgb_model_FinalModel.pkl')
    print('Model loaded:', m)
except Exception as e:
    print('Error loading model:', e)
