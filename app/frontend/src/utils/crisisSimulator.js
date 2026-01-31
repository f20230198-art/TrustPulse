// Crisis Simulation Engine - Generates random realistic crisis alerts

const UAE_LOCATIONS = [
    { name: 'Dubai Mall', city: 'Dubai', coords: [25.1972, 55.2796] },
    { name: 'JLT Cluster', city: 'Dubai', coords: [25.0657, 55.1403] },
    { name: 'Abu Dhabi Mall', city: 'Abu Dhabi', coords: [24.4949, 54.3773] },
    { name: 'Sharjah City Centre', city: 'Sharjah', coords: [25.3230, 55.3918] },
    { name: 'Marina Walk', city: 'Dubai', coords: [25.0760, 55.1380] },
    { name: 'Yas Mall', city: 'Abu Dhabi', coords: [24.4880, 54.6070] },
    { name: 'Al Ain Mall', city: 'Al Ain', coords: [24.2075, 55.7447] },
    { name: 'Burj Khalifa Area', city: 'Dubai', coords: [25.1972, 55.2744] },
    { name: 'Palm Jumeirah', city: 'Dubai', coords: [25.1124, 55.1390] },
    { name: 'Deira City Centre', city: 'Dubai', coords: [25.2520, 55.3330] },
    { name: 'Festival City', city: 'Dubai', coords: [25.2240, 55.3520] },
    { name: 'MBZ City', city: 'Abu Dhabi', coords: [24.3800, 54.5000] },
]

const CRISIS_TYPES = {
    PULSE_ALERT: [
        { type: 'ATM Malfunction', icon: '🏧', details: 'Multiple reports of ATM cash dispensing issues' },
        { type: 'Card Declined', icon: '💳', details: 'Mass card transaction failures reported' },
        { type: 'Mobile App Crash', icon: '📱', details: 'Banking app experiencing widespread crashes' },
        { type: 'Branch System Down', icon: '🏦', details: 'Branch terminals showing connectivity issues' },
        { type: 'Payment Gateway Issue', icon: '🔄', details: 'Online payment processing delays' },
        { type: 'Account Access Error', icon: '🔐', details: 'Customers unable to access online banking' },
    ],
    SCAM_ALERT: [
        { type: 'Phishing Campaign', icon: '🎣', details: 'SMS phishing targeting Mashreq customers' },
        { type: 'Fake Support Call', icon: '📞', details: 'Fraudulent calls claiming to be bank support' },
        { type: 'Investment Scam', icon: '📈', details: 'Fake investment schemes using bank name' },
        { type: 'Card Skimming', icon: '💳', details: 'Compromised ATM detected with skimmer' },
        { type: 'Social Engineering', icon: '🎭', details: 'Attackers impersonating bank employees' },
        { type: 'Malware Alert', icon: '🦠', details: 'Banking trojan detected targeting customers' },
    ]
}

const PLATFORMS = ['Twitter', 'Instagram', 'Facebook', 'LinkedIn', 'WhatsApp', 'Direct Report']

const SEVERITIES = ['critical', 'high', 'medium', 'low']
const SEVERITY_WEIGHTS = [0.15, 0.30, 0.35, 0.20] // More medium/high alerts

const SAMPLE_TWEETS = [
    { positive: false, text: "My card got declined at {location} AGAIN! @Mashreq fix this!", platform: "Twitter" },
    { positive: false, text: "ATM at {location} is completely broken, no cash available 😤", platform: "Twitter" },
    { positive: false, text: "Got a suspicious call claiming to be from Mashreq. Be careful everyone!", platform: "Facebook" },
    { positive: false, text: "The Mashreq app crashed 5 times today. Terrible experience!", platform: "Instagram" },
    { positive: false, text: "Warning: Received fake SMS asking for my bank details", platform: "WhatsApp" },
    { positive: true, text: "Great service at {location} branch today! 👍", platform: "Twitter" },
    { positive: true, text: "Mashreq support resolved my issue quickly. Impressed!", platform: "LinkedIn" },
    { positive: false, text: "Been waiting at {location} ATM for 20 mins, still not working", platform: "Twitter" },
    { positive: false, text: "Is anyone else getting weird emails from 'Mashreq'? Looks like phishing", platform: "Facebook" },
    { positive: false, text: "Transaction failed multiple times at {location}. Very frustrating!", platform: "Instagram" },
]

// Helper functions
function randomFromArray(arr) {
    return arr[Math.floor(Math.random() * arr.length)]
}

function weightedRandom(items, weights) {
    const random = Math.random()
    let sum = 0
    for (let i = 0; i < items.length; i++) {
        sum += weights[i]
        if (random < sum) return items[i]
    }
    return items[items.length - 1]
}

function generateId() {
    return `ALERT-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

function getConfidenceForSeverity(severity) {
    switch (severity) {
        case 'critical': return 0.85 + Math.random() * 0.15
        case 'high': return 0.70 + Math.random() * 0.15
        case 'medium': return 0.50 + Math.random() * 0.20
        case 'low': return 0.30 + Math.random() * 0.20
        default: return 0.5
    }
}

// Generate a single random alert
export function generateRandomAlert() {
    const alertType = Math.random() > 0.5 ? 'PULSE_ALERT' : 'SCAM_ALERT'
    const crisisType = randomFromArray(CRISIS_TYPES[alertType])
    const location = randomFromArray(UAE_LOCATIONS)
    const severity = weightedRandom(SEVERITIES, SEVERITY_WEIGHTS)
    const confidence = getConfidenceForSeverity(severity)
    const platform = randomFromArray(PLATFORMS)
    const affectedCount = Math.floor(Math.random() * 200) + 10

    return {
        id: generateId(),
        type: alertType,
        alert_type_label: alertType === 'SCAM_ALERT' ? 'Potential Scam Detected' : 'Crisis Alert',
        status: 'pending',
        confidence: confidence,
        timestamp: new Date().toISOString(),
        platform: platform,
        issue_details: alertType === 'PULSE_ALERT' ? {
            type: crisisType.type,
            location: `${location.name}, ${location.city}`,
            coordinates: location.coords,
            icon: crisisType.icon,
            description: crisisType.details,
        } : undefined,
        scam_details: alertType === 'SCAM_ALERT' ? {
            type: crisisType.type,
            icon: crisisType.icon,
            description: crisisType.details,
            targeted_customers: affectedCount,
        } : undefined,
        impact: {
            affected_customers: {
                current: Math.floor(affectedCount * 0.3),
                potential: affectedCount,
            },
            severity_level: severity,
        },
        recommended_actions: [
            { id: 'verify', label: 'Verify Alert', priority: 'high' },
            { id: 'escalate', label: 'Escalate to Management', priority: 'medium' },
            { id: 'generate_response', label: 'Generate AI Response', priority: 'high' },
            { id: 'dismiss', label: 'Dismiss Alert', priority: 'low' },
        ],
        source_posts: generateSourcePosts(location.name, 3),
    }
}

// Generate sample source posts for an alert
function generateSourcePosts(location, count) {
    const posts = []
    for (let i = 0; i < count; i++) {
        const tweet = randomFromArray(SAMPLE_TWEETS.filter(t => !t.positive))
        posts.push({
            id: `post-${Date.now()}-${i}`,
            text: tweet.text.replace('{location}', location),
            platform: tweet.platform,
            user: `@user_${Math.floor(Math.random() * 9999)}`,
            timestamp: new Date(Date.now() - Math.random() * 3600000).toISOString(),
            sentiment: 'negative',
        })
    }
    return posts
}

// Generate multiple alerts for a crisis scenario
export function generateCrisisScenario(alertCount = 5) {
    const alerts = []

    // Ensure at least one critical alert
    const criticalAlert = generateRandomAlert()
    criticalAlert.confidence = 0.92
    criticalAlert.impact.severity_level = 'critical'
    alerts.push(criticalAlert)

    // Generate remaining alerts
    for (let i = 1; i < alertCount; i++) {
        alerts.push(generateRandomAlert())
    }

    return alerts
}

// Generate live feed posts
export function generateLiveFeedPosts(count = 8) {
    const posts = []
    for (let i = 0; i < count; i++) {
        const tweet = randomFromArray(SAMPLE_TWEETS)
        const location = randomFromArray(UAE_LOCATIONS)
        posts.push({
            id: Date.now() + i,
            platform: tweet.platform,
            user: `@${['banking_user', 'dubai_local', 'fintech_pro', 'customer_xyz', 'uae_resident'][Math.floor(Math.random() * 5)]}_${Math.floor(Math.random() * 999)}`,
            text: tweet.text.replace('{location}', location.name),
            sentiment: tweet.positive ? 'positive' : 'negative',
            time: ['Just now', '2s ago', '15s ago', '32s ago', '1m ago', '2m ago', '5m ago'][i] || `${i}m ago`,
        })
    }
    return posts
}

// Generate dashboard stats
export function generateDashboardStats() {
    return {
        dataset_info: {
            total: 500 + Math.floor(Math.random() * 200),
            sampled: 328 + Math.floor(Math.random() * 100),
            sentiment_distribution: {
                positive: 76 + Math.floor(Math.random() * 30),
                neutral: 87 + Math.floor(Math.random() * 40),
                negative: 165 + Math.floor(Math.random() * 50),
            },
            platform_stats: {
                twitter: { total: 100 + Math.floor(Math.random() * 50), negative: 30 + Math.floor(Math.random() * 20) },
                instagram: { total: 80 + Math.floor(Math.random() * 40), negative: 20 + Math.floor(Math.random() * 15) },
                facebook: { total: 60 + Math.floor(Math.random() * 30), negative: 25 + Math.floor(Math.random() * 10) },
                linkedin: { total: 40 + Math.floor(Math.random() * 20), negative: 10 + Math.floor(Math.random() * 8) },
            }
        },
        overall_confidence: 0.78 + Math.random() * 0.15,
    }
}

export default {
    generateRandomAlert,
    generateCrisisScenario,
    generateLiveFeedPosts,
    generateDashboardStats,
}
