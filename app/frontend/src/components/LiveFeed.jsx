import { useState, useEffect } from 'react'

function LiveFeed() {
    const [posts, setPosts] = useState([])

    // Simulated live feed data
    const demoFeedItems = [
        { id: 1, platform: 'Twitter', user: '@user_345', text: 'Just used the Mashreq ATM at Dubai Mall - worked perfectly! Great service 👍', sentiment: 'positive', time: '2s ago' },
        { id: 2, platform: 'Instagram', user: '@banking_pro', text: 'Anyone else having issues with the mobile app? Login keeps failing...', sentiment: 'negative', time: '15s ago' },
        { id: 3, platform: 'Facebook', user: 'Ahmed K.', text: 'Got a suspicious SMS about my account. Please be careful everyone!', sentiment: 'negative', time: '32s ago' },
        { id: 4, platform: 'LinkedIn', user: 'Finance Expert', text: 'Mashreq\'s new digital banking features are impressive!', sentiment: 'positive', time: '1m ago' },
        { id: 5, platform: 'Twitter', user: '@dubai_resident', text: 'ATM near JLT is out of cash again. Third time this week 😤', sentiment: 'negative', time: '2m ago' },
        { id: 6, platform: 'Instagram', user: '@tech_user', text: 'Payment went through smoothly. Love the new UI! ✨', sentiment: 'positive', time: '3m ago' },
        { id: 7, platform: 'Facebook', user: 'Sarah M.', text: 'Received phishing email claiming to be from Mashreq. Be vigilant!', sentiment: 'negative', time: '5m ago' },
        { id: 8, platform: 'Twitter', user: '@uae_news', text: 'Multiple reports of scam messages targeting bank customers in UAE', sentiment: 'negative', time: '7m ago' },
    ]

    useEffect(() => {
        setPosts(demoFeedItems.slice(0, 5))

        // Simulate new posts coming in
        const interval = setInterval(() => {
            setPosts(prev => {
                const randomPost = demoFeedItems[Math.floor(Math.random() * demoFeedItems.length)]
                const newPost = { ...randomPost, id: Date.now(), time: 'Just now' }
                return [newPost, ...prev.slice(0, 7)]
            })
        }, 5000)

        return () => clearInterval(interval)
    }, [])

    const getPlatformIcon = (platform) => {
        const icons = {
            'Twitter': '𝕏',
            'Instagram': '📷',
            'Facebook': 'f',
            'LinkedIn': 'in'
        }
        return icons[platform] || '📱'
    }

    const getSentimentClass = (sentiment) => {
        return sentiment === 'positive' ? 'positive' :
            sentiment === 'negative' ? 'negative' : 'neutral'
    }

    return (
        <div className="live-feed">
            {posts.map((post, index) => (
                <div
                    key={post.id}
                    className={`feed-item ${getSentimentClass(post.sentiment)}`}
                    style={{ animationDelay: `${index * 0.1}s` }}
                >
                    <div className="feed-item-header">
                        <span className={`platform-badge ${post.platform.toLowerCase()}`}>
                            {getPlatformIcon(post.platform)}
                        </span>
                        <span className="feed-user">{post.user}</span>
                        <span className="feed-time">{post.time}</span>
                    </div>
                    <p className="feed-text">{post.text}</p>
                    <div className="feed-sentiment">
                        <span className={`sentiment-tag ${getSentimentClass(post.sentiment)}`}>
                            {post.sentiment === 'positive' ? '✓ Positive' :
                                post.sentiment === 'negative' ? '⚠ Negative' : '○ Neutral'}
                        </span>
                    </div>
                </div>
            ))}
        </div>
    )
}

export default LiveFeed
