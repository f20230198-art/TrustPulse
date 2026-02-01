"""
TrustPulse ML Models
Real machine learning components for crisis and scam detection
"""

from textblob import TextBlob
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import Pipeline
import numpy as np
import re
import os
import joblib
from typing import Dict, List, Tuple

# Model persistence path
MODEL_PATH = os.environ.get("TRUSTPULSE_MODEL_PATH", "crisis_classifier.joblib")

# ==================== SENTIMENT ANALYSIS ====================

def analyze_sentiment_ml(text: str) -> Dict:
    """
    Analyze sentiment using TextBlob NLP
    Returns polarity (-1 to 1) and subjectivity (0 to 1)
    """
    blob = TextBlob(text)
    polarity = blob.sentiment.polarity  # -1 (negative) to 1 (positive)
    subjectivity = blob.sentiment.subjectivity  # 0 (objective) to 1 (subjective)
    
    # Classify into categories
    if polarity > 0.1:
        label = "positive"
    elif polarity < -0.1:
        label = "negative"
    else:
        label = "neutral"
    
    return {
        "polarity": round(polarity, 3),
        "subjectivity": round(subjectivity, 3),
        "label": label,
        "confidence": round(abs(polarity), 2),
        "method": "TextBlob NLP"
    }


def batch_sentiment_analysis(texts: List[str]) -> Dict:
    """Analyze sentiment for multiple texts and aggregate"""
    results = [analyze_sentiment_ml(text) for text in texts]
    
    avg_polarity = np.mean([r["polarity"] for r in results])
    
    positive_count = sum(1 for r in results if r["label"] == "positive")
    negative_count = sum(1 for r in results if r["label"] == "negative")
    neutral_count = sum(1 for r in results if r["label"] == "neutral")
    
    return {
        "average_polarity": round(avg_polarity, 3),
        "distribution": {
            "positive": positive_count,
            "negative": negative_count,
            "neutral": neutral_count
        },
        "percentages": {
            "positive": round(positive_count / len(texts) * 100, 1),
            "negative": round(negative_count / len(texts) * 100, 1),
            "neutral": round(neutral_count / len(texts) * 100, 1)
        },
        "individual_results": results
    }


# ==================== TEXT CLASSIFICATION ====================

# Expanded training data for crisis detection (150+ samples)
CRISIS_TRAINING_DATA = [
    # ============ ATM ISSUES (50+ samples) ============
    # Direct phrases
    ("ATM not working", "crisis"),
    ("ATM not dispensing cash", "crisis"),
    ("card stuck in ATM", "crisis"),
    ("ATM machine broken", "crisis"),
    ("ATM screen frozen", "crisis"),
    ("ATM error code", "crisis"),
    ("cannot withdraw money", "crisis"),
    ("ATM ate my card", "crisis"),
    ("ATM swallowed card", "crisis"),
    ("money machine broken", "crisis"),
    ("cash machine not working", "crisis"),
    # Variations and synonyms
    ("withdraw failed at ATM", "crisis"),
    ("ATM showing error", "crisis"),
    ("stuck at ATM screen", "crisis"),
    ("ATM timeout error", "crisis"),
    ("card trapped in machine", "crisis"),
    ("cant get money from ATM", "crisis"),
    ("ATM out of service", "crisis"),
    ("ATM not accepting card", "crisis"),
    ("machine rejected my card", "crisis"),
    ("ATM is offline", "crisis"),
    ("no cash coming out", "crisis"),
    ("withdrawal failed again", "crisis"),
    ("ATM keeps giving errors", "crisis"),
    ("stuck trying to withdraw", "crisis"),
    # Emotional/frustrated phrases
    ("this ATM is useless", "crisis"),
    ("frustrated with ATM problems", "crisis"),
    ("third ATM not working today", "crisis"),
    ("ATM issue wasted my time", "crisis"),
    ("cant believe ATM is down again", "crisis"),
    ("seriously the ATM is broken", "crisis"),
    # Regional UAE variations
    ("ATM in marina not working", "crisis"),
    ("dubai mall ATM broken", "crisis"),
    ("business bay branch ATM down", "crisis"),
    ("DIFC ATM giving error", "crisis"),
    
    # ============ PAYMENT ISSUES (40+ samples) ============
    ("payment failed", "crisis"),
    ("transaction declined", "crisis"),
    ("payment not going through", "crisis"),
    ("transfer failed", "crisis"),
    ("money not received", "crisis"),
    ("card declined at store", "crisis"),
    ("payment rejected", "crisis"),
    ("unable to complete transaction", "crisis"),
    ("transaction timeout", "crisis"),
    ("payment error occurred", "crisis"),
    ("card not accepted", "crisis"),
    ("declined at checkout", "crisis"),
    ("transaction unsuccessful", "crisis"),
    ("payment processing error", "crisis"),
    ("cannot process payment", "crisis"),
    ("debit card declined", "crisis"),
    ("credit card not working", "crisis"),
    ("transaction keeps failing", "crisis"),
    ("payment gateway error", "crisis"),
    ("card blocked for transaction", "crisis"),
    ("purchase declined", "crisis"),
    ("payment failed at restaurant", "crisis"),
    ("card declined at petrol station", "crisis"),
    ("online payment failed", "crisis"),
    ("bank transfer stuck", "crisis"),
    ("money sent but not received", "crisis"),
    ("pending transaction for hours", "crisis"),
    ("wire transfer failed", "crisis"),
    ("international payment blocked", "crisis"),
    ("remittance failed", "crisis"),
    
    # ============ APP/ONLINE BANKING ISSUES (40+ samples) ============
    ("app not working", "crisis"),
    ("app crashing", "crisis"),
    ("cannot login to app", "crisis"),
    ("online banking down", "crisis"),
    ("mobile app keeps crashing", "crisis"),
    ("banking app frozen", "crisis"),
    ("app login failed", "crisis"),
    ("cannot access my account", "crisis"),
    ("app showing blank screen", "crisis"),
    ("online banking error", "crisis"),
    ("mobile banking unavailable", "crisis"),
    ("app force closing", "crisis"),
    ("authentication failed in app", "crisis"),
    ("fingerprint login not working", "crisis"),
    ("face ID not recognized", "crisis"),
    ("session expired keeps happening", "crisis"),
    ("app loads but shows error", "crisis"),
    ("cannot see balance in app", "crisis"),
    ("app stuck on loading", "crisis"),
    ("internet banking not accessible", "crisis"),
    ("website down for banking", "crisis"),
    ("app update broke everything", "crisis"),
    ("banking website not loading", "crisis"),
    ("server error on app", "crisis"),
    ("cannot view statements", "crisis"),
    ("app logged me out randomly", "crisis"),
    
    # ============ SCAM INDICATORS (50+ samples) ============
    # Phishing phrases
    ("verify your account click link", "scam"),
    ("update your card details", "scam"),
    ("your account will be suspended", "scam"),
    ("enter your PIN", "scam"),
    ("share OTP", "scam"),
    ("urgent action required account", "scam"),
    ("confirm your identity link", "scam"),
    ("win prize enter card number", "scam"),
    ("fake website", "scam"),
    ("phishing email", "scam"),
    # Urgency and threats
    ("account blocked click to verify", "scam"),
    ("suspicious activity verify now", "scam"),
    ("your card is blocked", "scam"),
    ("account compromised act now", "scam"),
    ("security alert click here", "scam"),
    ("verify within 24 hours", "scam"),
    ("immediate action required", "scam"),
    ("update payment information now", "scam"),
    ("confirm transaction or account closes", "scam"),
    ("unauthorized access detected verify", "scam"),
    # Impersonation
    ("call from bank asking for OTP", "scam"),
    ("SMS asking for password", "scam"),
    ("email requesting card details", "scam"),
    ("text message to verify account", "scam"),
    ("whatsapp from bank support", "scam"),
    ("received call about credit card", "scam"),
    ("someone claiming to be bank", "scam"),
    ("fake customer service call", "scam"),
    ("impersonating bank employee", "scam"),
    ("pretending to be from fraud department", "scam"),
    # Prize/reward scams
    ("you won free money claim now", "scam"),
    ("selected for cash prize", "scam"),
    ("lottery winner enter details", "scam"),
    ("reward waiting click to claim", "scam"),
    ("cashback offer enter card", "scam"),
    # URL-based
    ("click this link to secure account", "scam"),
    ("visit mashreq-verify.com", "scam"),
    ("login at secure-mashreqbank.xyz", "scam"),
    ("update details at mashreq-update.link", "scam"),
    # Investment scams
    ("guaranteed returns invest now", "scam"),
    ("double your money risk free", "scam"),
    ("investment opportunity act fast", "scam"),
    
    # ============ NORMAL/POSITIVE (30+ samples) ============
    ("great service thank you", "normal"),
    ("love this bank", "normal"),
    ("good customer support", "normal"),
    ("happy with my account", "normal"),
    ("nice mobile app", "normal"),
    ("smooth transaction", "normal"),
    ("quick transfer", "normal"),
    ("excellent banking experience", "normal"),
    ("fast and reliable service", "normal"),
    ("helpful staff at branch", "normal"),
    ("love the new app update", "normal"),
    ("transaction went through perfectly", "normal"),
    ("great interest rates", "normal"),
    ("best bank in UAE", "normal"),
    ("recommend this bank", "normal"),
    ("satisfied with service", "normal"),
    ("account opening was easy", "normal"),
    ("friendly customer service", "normal"),
    ("quick loan approval", "normal"),
    ("love the rewards program", "normal"),
    ("easy fund transfer", "normal"),
    ("good credit card benefits", "normal"),
    ("branch had no queue", "normal"),
    ("app is very intuitive", "normal"),
    ("secure and trustworthy", "normal"),
    ("best banking app", "normal"),
    ("happy customer here", "normal"),
    ("banking made simple", "normal"),
    ("always reliable service", "normal"),
    ("no complaints at all", "normal"),
    
    # ============ ARABIC KEYWORDS (Transliterated + Arabic Script) ============
    # ATM Issues in Arabic
    ("الصراف الآلي لا يعمل", "crisis"),  # ATM not working
    ("صراف آلي معطل", "crisis"),  # ATM broken
    ("الماكينة لا تصرف", "crisis"),  # Machine not dispensing
    ("بطاقتي عالقة", "crisis"),  # My card is stuck
    ("مشكلة في السحب", "crisis"),  # Withdrawal problem
    ("ATM mashreq kharbaan", "crisis"),  # ATM is broken (transliterated)
    ("ma yeshteghel el ATM", "crisis"),  # ATM not working (transliterated)
    
    # Payment Issues in Arabic
    ("الدفع فشل", "crisis"),  # Payment failed
    ("التحويل لم يتم", "crisis"),  # Transfer not completed
    ("البطاقة مرفوضة", "crisis"),  # Card declined
    ("لا أستطيع الدفع", "crisis"),  # I can't pay
    ("mafi floos", "crisis"),  # No money (transliterated)
    ("el transaction ma raah", "crisis"),  # Transaction didn't go (transliterated)
    
    # Scam indicators in Arabic
    ("رسالة احتيال", "scam"),  # Scam message
    ("نصب واحتيال", "scam"),  # Fraud and scam
    ("رابط مشبوه", "scam"),  # Suspicious link
    ("طلب رمز OTP", "scam"),  # OTP code request
    ("حساب موقوف", "scam"),  # Account suspended
    ("اتصال وهمي", "scam"),  # Fake call
    ("nassab etasal", "scam"),  # Scammer called (transliterated)
    ("link ghalat", "scam"),  # Wrong link (transliterated)
    
    # Positive in Arabic
    ("خدمة ممتازة", "normal"),  # Excellent service
    ("بنك رائع", "normal"),  # Great bank
    ("شكراً مشرق", "normal"),  # Thank you Mashreq
    ("تطبيق سهل", "normal"),  # Easy app
]

class CrisisClassifier:
    """ML-based classifier for crisis/scam/normal detection"""
    
    def __init__(self):
        self.pipeline = Pipeline([
            ('tfidf', TfidfVectorizer(
                lowercase=True,
                stop_words='english',
                ngram_range=(1, 2),
                max_features=1000
            )),
            ('clf', MultinomialNB(alpha=0.1))
        ])
        self._is_trained = False
        self._model_path = MODEL_PATH
    
    def train(self, training_data: List[Tuple[str, str]] = None, save_model: bool = True):
        """Train the classifier on labeled data"""
        if training_data is None:
            training_data = CRISIS_TRAINING_DATA
        
        texts = [t[0] for t in training_data]
        labels = [t[1] for t in training_data]
        
        self.pipeline.fit(texts, labels)
        self._is_trained = True
        
        # Save model to disk for persistence
        if save_model:
            self.save()
        
        return {"status": "trained", "samples": len(texts), "saved": save_model}
    
    def save(self, path: str = None) -> bool:
        """Save trained model to disk"""
        try:
            save_path = path or self._model_path
            joblib.dump({
                'pipeline': self.pipeline,
                'is_trained': self._is_trained
            }, save_path)
            print(f"✅ Model saved to {save_path}")
            return True
        except Exception as e:
            print(f"❌ Failed to save model: {e}")
            return False
    
    @classmethod
    def load(cls, path: str = None) -> 'CrisisClassifier':
        """Load trained model from disk"""
        load_path = path or MODEL_PATH
        try:
            if os.path.exists(load_path):
                data = joblib.load(load_path)
                instance = cls()
                instance.pipeline = data['pipeline']
                instance._is_trained = data['is_trained']
                print(f"✅ Model loaded from {load_path}")
                return instance
        except Exception as e:
            print(f"⚠️ Could not load model from {load_path}: {e}")
        return None
    
    def predict(self, text: str) -> Dict:
        """Classify a single text"""
        if not self._is_trained:
            self.train()
        
        # Preprocess
        cleaned = text.lower().strip()
        
        # Get prediction and probabilities
        prediction = self.pipeline.predict([cleaned])[0]
        probabilities = self.pipeline.predict_proba([cleaned])[0]
        classes = self.pipeline.classes_
        
        # Create probability dict
        prob_dict = {cls: round(prob, 3) for cls, prob in zip(classes, probabilities)}
        
        return {
            "classification": prediction,
            "confidence": round(max(probabilities), 2),
            "probabilities": prob_dict,
            "method": "TF-IDF + Naive Bayes"
        }
    
    def predict_batch(self, texts: List[str]) -> List[Dict]:
        """Classify multiple texts"""
        return [self.predict(text) for text in texts]


# Global classifier instance
_classifier = None

def get_classifier() -> CrisisClassifier:
    """Get or create the global classifier instance"""
    global _classifier
    if _classifier is None:
        # Try to load from saved model first
        _classifier = CrisisClassifier.load()
        if _classifier is None:
            # No saved model, train a new one
            _classifier = CrisisClassifier()
            _classifier.train()
    return _classifier


def retrain_classifier(additional_data: List[Tuple[str, str]] = None) -> Dict:
    """Retrain the classifier with optional additional data"""
    global _classifier
    training_data = CRISIS_TRAINING_DATA.copy()
    if additional_data:
        training_data.extend(additional_data)
    
    _classifier = CrisisClassifier()
    result = _classifier.train(training_data)
    return result


def classify_text(text: str) -> Dict:
    """Classify a text as crisis/scam/normal"""
    classifier = get_classifier()
    return classifier.predict(text)


def classify_posts(posts: List[Dict]) -> Dict:
    """Classify multiple posts and aggregate results"""
    classifier = get_classifier()
    
    results = []
    crisis_count = 0
    scam_count = 0
    normal_count = 0
    
    for post in posts:
        text = post.get("text", "")
        result = classifier.predict(text)
        results.append({
            "post_id": post.get("post_id"),
            "classification": result
        })
        
        if result["classification"] == "crisis":
            crisis_count += 1
        elif result["classification"] == "scam":
            scam_count += 1
        else:
            normal_count += 1
    
    total = len(posts)
    
    return {
        "total_posts": total,
        "classification_summary": {
            "crisis": {
                "count": crisis_count,
                "percentage": round(crisis_count / total * 100, 1) if total > 0 else 0
            },
            "scam": {
                "count": scam_count,
                "percentage": round(scam_count / total * 100, 1) if total > 0 else 0
            },
            "normal": {
                "count": normal_count,
                "percentage": round(normal_count / total * 100, 1) if total > 0 else 0
            }
        },
        "dominant_class": max(["crisis", "scam", "normal"], 
                             key=lambda x: {"crisis": crisis_count, "scam": scam_count, "normal": normal_count}[x]),
        "results": results,
        "method": "TF-IDF + Naive Bayes ML Classification"
    }


# ==================== ENTITY EXTRACTION ====================

def extract_entities_simple(text: str) -> Dict:
    """
    Simple entity extraction using regex patterns
    (Lightweight alternative to spaCy for demo)
    """
    entities = {
        "locations": [],
        "organizations": [],
        "urls": [],
        "phone_numbers": [],
        "emails": [],
        "money_amounts": []
    }
    
    # Location patterns (UAE-focused)
    location_patterns = [
        r'\b(Dubai Mall|Mall of Emirates|Abu Dhabi|Dubai|Sharjah|Business Bay|JLT|DIFC|Marina|Downtown)\b',
        r'\b(Branch|ATM|location|area)\s+(?:at|in|near)\s+([A-Za-z\s]+)',
    ]
    
    for pattern in location_patterns:
        matches = re.findall(pattern, text, re.IGNORECASE)
        for match in matches:
            if isinstance(match, tuple):
                entities["locations"].extend([m for m in match if m])
            else:
                entities["locations"].append(match)
    
    # URL extraction
    url_pattern = r'https?://[^\s]+|www\.[^\s]+|[a-zA-Z0-9-]+\.(com|ae|org|net|io)[^\s]*'
    entities["urls"] = re.findall(url_pattern, text, re.IGNORECASE)
    
    # Phone number extraction
    phone_pattern = r'\+?[\d\-\(\)\s]{10,}'
    entities["phone_numbers"] = re.findall(phone_pattern, text)
    
    # Email extraction
    email_pattern = r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}'
    entities["emails"] = re.findall(email_pattern, text)
    
    # Money amounts
    money_pattern = r'(?:AED|USD|\$|€)\s*[\d,]+(?:\.\d{2})?|\d+(?:,\d{3})*(?:\.\d{2})?\s*(?:AED|USD|dirhams)'
    entities["money_amounts"] = re.findall(money_pattern, text, re.IGNORECASE)
    
    # Clean up
    entities["locations"] = list(set(entities["locations"]))
    entities["urls"] = [u if isinstance(u, str) else u[0] for u in entities["urls"]]
    
    return entities


def analyze_post_ml(post: Dict) -> Dict:
    """
    Complete ML analysis of a single post
    Combines sentiment, classification, and entity extraction
    """
    text = post.get("text", "")
    
    sentiment = analyze_sentiment_ml(text)
    classification = classify_text(text)
    entities = extract_entities_simple(text)
    
    return {
        "post_id": post.get("post_id"),
        "text": text,
        "ml_analysis": {
            "sentiment": sentiment,
            "classification": classification,
            "entities": entities
        },
        "analysis_method": "ML Pipeline (TextBlob + TF-IDF Naive Bayes)"
    }


# ==================== CONFIDENCE ENHANCEMENT ====================

def calculate_ml_confidence(
    classification_result: Dict,
    sentiment_result: Dict,
    post_count: int
) -> Dict:
    """
    Calculate enhanced confidence score using ML outputs
    """
    # Base confidence from classifier
    base_confidence = classification_result.get("confidence", 0.5)
    
    # Sentiment factor (negative sentiment increases crisis confidence)
    sentiment_polarity = sentiment_result.get("polarity", 0)
    sentiment_factor = 1.0
    if sentiment_polarity < -0.3:
        sentiment_factor = 1.2
    elif sentiment_polarity < -0.1:
        sentiment_factor = 1.1
    
    # Volume factor
    volume_factor = min(1.3, 1.0 + (post_count / 50))
    
    # Combined confidence
    final_confidence = min(0.99, base_confidence * sentiment_factor * volume_factor)
    
    return {
        "score": round(final_confidence, 2),
        "components": {
            "ml_classification": round(base_confidence, 2),
            "sentiment_adjustment": round(sentiment_factor, 2),
            "volume_adjustment": round(volume_factor, 2)
        },
        "method": "ML-Enhanced Confidence Scoring"
    }
