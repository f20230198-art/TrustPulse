"""
TrustPulse - Synthetic Data Generator
Generates 1000 diverse synthetic social media posts for demo
Distribution: 60% crisis (negative), 40% normal (neutral/positive)
"""

import json
import random
from datetime import datetime, timedelta

# Base timestamp
BASE_TIME = datetime(2026, 1, 31, 9, 0, 0)

# Platforms with distribution weights
PLATFORMS = ["twitter", "instagram", "facebook", "linkedin"]
PLATFORM_WEIGHTS = [35, 30, 25, 10]  # Twitter most common, LinkedIn least

# Locations in UAE
LOCATIONS = [
    "Dubai Mall", "Business Bay", "JBR", "Marina", "Downtown Dubai",
    "Sharjah", "Abu Dhabi", "Deira", "Jumeirah", "DIFC",
    "Al Barsha", "Bur Dubai", "Karama", "Silicon Oasis", "Motor City",
    None, None, None  # Some posts won't have location
]

# ============================================
# CRISIS POSTS (60% of total = 600 posts)
# ============================================

# ATM Crisis Templates (200 posts)
ATM_TEMPLATES = [
    "Mashreq ATM at {location} not dispensing cash 😤 #mashreqbank",
    "ATM issues at {location}! Card got stuck in Mashreq machine",
    "Anyone else having problems with Mashreq ATMs at {location}?",
    "ATM screen frozen at {location} Mashreq branch for 10 mins now",
    "Mashreq ATM error code 301 at {location}. What does this mean?",
    "{location} Mashreq ATM is completely down. Need cash urgently!",
    "Can't withdraw from Mashreq ATM. Keeps showing error message",
    "Third ATM I tried at {location}, all Mashreq machines broken!",
    "Card stuck in Mashreq ATM 😭 Staff says machine is malfunctioning",
    "Mashreq ATM ate my card at {location}. How do I get it back?",
    "ATM at {location} showing 'temporarily unavailable' for Mashreq",
    "Multiple people waiting at {location} - Mashreq ATM not working",
    "Is there a system issue? Mashreq ATMs down across {location}",
    "Emergency! Mashreq ATM swallowed my debit card at {location}",
    "Been waiting 15 mins at Mashreq ATM {location}. Still frozen",
    "Mashreq ATM dispensing wrong amount! Got less than requested",
    "ATM at {location} won't accept my Mashreq card. Error keeps appearing",
    "Frustrated with Mashreq ATM issues today. {location} area all down",
    "Had to use competitor bank ATM because Mashreq machines broken at {location}",
    "Mashreq needs to fix their ATMs! {location} has been down for hours",
]

# Scam/Phishing Templates (200 posts)
SCAM_TEMPLATES = [
    "Got SMS from 'Mashreq Bank' asking to verify account via link 🤔 Is this legit?",
    "Is mashreqbank-verify.com real? Email asking for card details",
    "Warning! Fake Mashreq website asking for CVV and OTP. Don't fall for it!",
    "Someone called claiming to be Mashreq fraud dept, wanted my OTP. Suspicious!",
    "Received email from mashreq-security.ae asking for PIN. Definitely scam right?",
    "Scam alert! Text message saying my Mashreq account will be suspended",
    "This mashreqbank-update.com is fake! Almost entered my details 😰",
    "Got phished by fake Mashreq site. Lost money 😭 Please be careful everyone",
    "Email from mashreq-support@gmail.com asking for card details. Report this!",
    "Urgent Mashreq message asking for OTP within 24 hours. This is a scam!",
    "Fake call from 'Mashreq Bank' asking to confirm transaction. Hung up immediately",
    "Website mashreq-online.net stole my credentials. Not the real bank!",
    "SMS saying click link to unlock Mashreq account. Obviously phishing",
    "Be careful! Scammers impersonating Mashreq customer service calling people",
    "Someone tried to scam my grandmother with fake Mashreq call for OTP",
    "This fake Mashreq email has typos. Banks don't make spelling mistakes like this",
    "Reported fake Mashreq Facebook page messaging people for account details",
    "Mashreq impersonation scam spreading on WhatsApp. Don't share OTP!",
    "Got call saying my Mashreq card is blocked, need to verify. Obvious scam!",
    "Warning: mashreq-secure.com is NOT official Mashreq. It's a phishing site",
]

# Payment/Transfer Issues Templates (100 posts)
PAYMENT_TEMPLATES = [
    "Mashreq app payment failed 3 times today. What's happening?",
    "Transfer from Mashreq account stuck for 2 hours now",
    "International transfer through Mashreq not going through 😤",
    "Mashreq online banking down? Can't make any payments",
    "Payment declined at store even though I have balance. Mashreq issue?",
    "Mashreq app keeps crashing when I try to pay bills",
    "NEFT transfer from Mashreq taking forever. Usually instant!",
    "Credit card payment not reflecting in Mashreq app",
    "Face ID not working on Mashreq app after update. Can't access account",
    "Standing instruction on Mashreq failed this month. Late fees now 😠",
    "Mashreq salary transfer delayed by 2 days. Rent is due!",
    "Apple Pay not working with Mashreq card since yesterday",
    "Mashreq customer service says system is down. When will it be fixed?",
    "Can't add new beneficiary on Mashreq app. Error every time",
    "Bill payment through Mashreq showing pending for 6 hours",
]

# General Negative/Complaint Templates (100 posts)
COMPLAINT_TEMPLATES = [
    "Worst customer service experience at Mashreq branch today",
    "Been on hold with Mashreq support for 45 minutes. Still waiting!",
    "Mashreq support chat bot useless. Need to speak to human!",
    "Charged hidden fees by Mashreq. No prior notification given",
    "Mashreq interest rate suddenly increased without notice",
    "Branch staff at {location} were so rude. Never going back",
    "Mashreq closed my account without any explanation. Anyone else?",
    "Still waiting for Mashreq callback. It's been 3 days!",
    "Mashreq app UI so confusing after the latest update",
    "Documents lost by Mashreq branch. Had to resubmit everything",
    "Mashreq loan application rejected with no clear reason given",
    "Credit card annual fee charged despite being promised waiver",
    "Ridiculous queue at Mashreq {location}. 2 hour wait!",
    "Mashreq statement has errors. Called 5 times to fix, still wrong",
    "Moving my account away from Mashreq. Too many issues lately",
]

# ============================================
# NORMAL POSTS (40% of total = 400 posts)
# ============================================

# Positive Templates (200 posts)
POSITIVE_TEMPLATES = [
    "Love the new Mashreq app update! So much easier to use now 😊",
    "Quick and smooth loan approval from Mashreq. Impressed!",
    "Mashreq customer service solved my issue in 5 minutes. Thank you!",
    "Best credit card rewards program - Mashreq delivers 💳",
    "Just opened Mashreq account, very professional service at {location}",
    "Mashreq salary transfer always on time. Reliable banking!",
    "Apple Pay with Mashreq works perfectly. Love the convenience",
    "Mashreq branch at {location} staff are so helpful. Recommend!",
    "International transfer via Mashreq completed in minutes. Amazing speed",
    "Mashreq premium lounge access is a great perk ✈️",
    "Got my Mashreq card issue resolved same day. Great service!",
    "Mashreq chatbot actually helped me this time. Improving!",
    "Switched to Mashreq from competitor. Much better experience",
    "Mashreq investment options are really good. Diversified portfolio",
    "Happy with Mashreq mortgage rates. Best in market!",
    "Mashreq fraud team caught suspicious transaction immediately. Safe banking",
    "Love Mashreq's instant notification for every transaction",
    "Mashreq Neo card has the best cashback. No brainer choice",
    "Account opening at Mashreq was seamless. Digital process worked well",
    "Mashreq app fingerprint login so convenient. Security + ease!",
]

# Neutral Templates (200 posts)
NEUTRAL_TEMPLATES = [
    "Does anyone know Mashreq branch hours during Eid?",
    "What documents needed for Mashreq credit card application?",
    "Comparing Mashreq vs other banks for home loan. Any thoughts?",
    "How long does Mashreq take to process new account?",
    "Looking at Mashreq fixed deposit rates. Seems competitive",
    "Anyone know if Mashreq has student account benefits?",
    "Mashreq ATM withdrawal limit - is it 10k or 20k?",
    "Need recommendation for Mashreq credit card for travel",
    "What's Mashreq's foreign exchange rate today?",
    "Is Mashreq branch open on Saturday at {location}?",
    "Thinking about switching to Mashreq. Any experiences to share?",
    "Mashreq vs Emirates NBD - which is better for salary account?",
    "How to activate Mashreq card for international use?",
    "Does Mashreq offer business account for startups?",
    "Just saw Mashreq new branch opening at {location}",
    "Mashreq app maintenance tonight apparently. FYI everyone",
    "Reading about Mashreq's new digital banking features",
    "How to link Mashreq to Apple Wallet?",
    "Mashreq cheque clearance time - is it still 3 days?",
    "Noticed Mashreq renovated their {location} branch. Looks nice",
]

# ============================================
# GENERATION LOGIC
# ============================================

def generate_timestamp(base_time, spread_minutes=60):
    """Generate a random timestamp within spread_minutes of base_time"""
    offset = random.randint(0, spread_minutes * 60)  # seconds
    return (base_time + timedelta(seconds=offset)).isoformat() + "Z"

def choose_platform():
    """Choose a random platform with weighted distribution"""
    return random.choices(PLATFORMS, weights=PLATFORM_WEIGHTS, k=1)[0]

def choose_location():
    """Choose a random location (some posts won't have location)"""
    return random.choice(LOCATIONS)

def generate_author_id(index):
    """Generate anonymous author ID"""
    return f"User_Anonymous_{index:04d}"

def fill_template(template, location):
    """Fill template with location if needed"""
    if "{location}" in template:
        if location:
            return template.replace("{location}", location)
        else:
            # Remove location placeholder for posts without location
            return template.replace("at {location} ", "").replace("{location} ", "").replace(" at {location}", "").replace(" {location}", "")
    return template

def generate_posts():
    """Generate 1000 synthetic posts"""
    posts = []
    post_counter = 1
    
    # ATM Crisis (200 posts)
    for i in range(200):
        template = random.choice(ATM_TEMPLATES)
        location = choose_location()
        posts.append({
            "post_id": f"POST{post_counter:04d}",
            "text": fill_template(template, location),
            "timestamp": generate_timestamp(BASE_TIME, spread_minutes=45),
            "location": location,
            "author": generate_author_id(post_counter),
            "platform": choose_platform(),
            "category": "atm_crisis",
            "sentiment": "negative",
            "severity": random.choice(["high", "high", "medium"])
        })
        post_counter += 1
    
    # Scam Posts (200 posts)
    for i in range(200):
        template = random.choice(SCAM_TEMPLATES)
        posts.append({
            "post_id": f"POST{post_counter:04d}",
            "text": template,
            "timestamp": generate_timestamp(BASE_TIME, spread_minutes=120),
            "location": None,
            "author": generate_author_id(post_counter),
            "platform": choose_platform(),
            "category": "scam_phishing",
            "sentiment": "negative",
            "severity": random.choice(["critical", "high", "high"]),
            "scam_indicators": random.sample(["fake_url", "otp_request", "urgency", "suspicious_sender", "credentials_request"], k=random.randint(1, 3))
        })
        post_counter += 1
    
    # Payment Issues (100 posts)
    for i in range(100):
        template = random.choice(PAYMENT_TEMPLATES)
        posts.append({
            "post_id": f"POST{post_counter:04d}",
            "text": template,
            "timestamp": generate_timestamp(BASE_TIME, spread_minutes=60),
            "location": None,
            "author": generate_author_id(post_counter),
            "platform": choose_platform(),
            "category": "payment_issues",
            "sentiment": "negative",
            "severity": random.choice(["high", "medium", "medium"])
        })
        post_counter += 1
    
    # General Complaints (100 posts)
    for i in range(100):
        template = random.choice(COMPLAINT_TEMPLATES)
        location = choose_location()
        posts.append({
            "post_id": f"POST{post_counter:04d}",
            "text": fill_template(template, location),
            "timestamp": generate_timestamp(BASE_TIME, spread_minutes=180),
            "location": location,
            "author": generate_author_id(post_counter),
            "platform": choose_platform(),
            "category": "complaint",
            "sentiment": "negative",
            "severity": random.choice(["medium", "low", "medium"])
        })
        post_counter += 1
    
    # ===== NORMAL POSTS (40%) =====
    
    # Positive Posts (200 posts)
    for i in range(200):
        template = random.choice(POSITIVE_TEMPLATES)
        location = choose_location()
        posts.append({
            "post_id": f"POST{post_counter:04d}",
            "text": fill_template(template, location),
            "timestamp": generate_timestamp(BASE_TIME, spread_minutes=240),
            "location": location,
            "author": generate_author_id(post_counter),
            "platform": choose_platform(),
            "category": "positive",
            "sentiment": "positive",
            "severity": "none"
        })
        post_counter += 1
    
    # Neutral Posts (200 posts)
    for i in range(200):
        template = random.choice(NEUTRAL_TEMPLATES)
        location = choose_location()
        posts.append({
            "post_id": f"POST{post_counter:04d}",
            "text": fill_template(template, location),
            "timestamp": generate_timestamp(BASE_TIME, spread_minutes=240),
            "location": location,
            "author": generate_author_id(post_counter),
            "platform": choose_platform(),
            "category": "neutral",
            "sentiment": "neutral",
            "severity": "none"
        })
        post_counter += 1
    
    # Shuffle to mix up the posts
    random.shuffle(posts)
    
    return posts

def main():
    """Generate and save synthetic posts"""
    print("🔄 Generating 1000 synthetic posts...")
    posts = generate_posts()
    
    # Count categories
    categories = {}
    platforms = {}
    sentiments = {}
    
    for post in posts:
        cat = post.get("category", "unknown")
        plat = post.get("platform", "unknown")
        sent = post.get("sentiment", "unknown")
        categories[cat] = categories.get(cat, 0) + 1
        platforms[plat] = platforms.get(plat, 0) + 1
        sentiments[sent] = sentiments.get(sent, 0) + 1
    
    # Save to file
    output_path = "../../data/synthetic_posts_large.json"
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(posts, f, indent=2, ensure_ascii=False)
    
    print(f"✅ Generated {len(posts)} posts")
    print(f"\n📊 Category Distribution:")
    for cat, count in sorted(categories.items()):
        print(f"   {cat}: {count}")
    
    print(f"\n📱 Platform Distribution:")
    for plat, count in sorted(platforms.items()):
        print(f"   {plat}: {count}")
    
    print(f"\n😊 Sentiment Distribution:")
    for sent, count in sorted(sentiments.items()):
        print(f"   {sent}: {count}")
    
    print(f"\n📁 Saved to: {output_path}")

if __name__ == "__main__":
    main()
