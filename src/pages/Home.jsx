import { useState } from 'react'
import ladyOne from '../assets/userPhotos/gemini-ai-lady-one.png'
import ladyTwo from '../assets/userPhotos/gemini-lady-two.png'
import manOne from '../assets/userPhotos/gemini-man-one.png'
import manTwo from '../assets/userPhotos/gemini-man-two.png'
import './Home.css'

const PROFILES = [
  {
    id: 1,
    name: 'Sophia',
    age: 27,
    bio: 'Avid hiker, coffee enthusiast, and part-time poet. Looking for someone to explore trails and try new restaurants with.',
    photo: ladyOne,
    extraPhoto: ladyTwo,
  },
  {
    id: 2,
    name: 'James',
    age: 30,
    bio: 'Guitarist, amateur chef, and dog dad. If you like live music and home-cooked meals, we might be a good match.',
    photo: manOne,
    extraPhoto: manTwo,
  },
]

export default function Home() {
  const [index, setIndex] = useState(0)
  const [liked, setLiked] = useState([])
  const [showMatch, setShowMatch] = useState(false)
  const [exiting, setExiting] = useState(false)

  const current = PROFILES[index]
  const finished = index >= PROFILES.length

  function handleLike() {
    setLiked(l => [...l, current.id])
    setShowMatch(true)
    setTimeout(() => {
      setShowMatch(false)
      setExiting(true)
      setTimeout(() => {
        setExiting(false)
        setIndex(i => i + 1)
      }, 300)
    }, 1200)
  }

  if (finished) {
    return (
      <div className="home-page home-page--empty">
        <p className="empty-icon">🎉</p>
        <h2>You liked everyone!</h2>
        <p>{liked.length} match{liked.length !== 1 ? 'es' : ''} waiting for you</p>
      </div>
    )
  }

  return (
    <div className="home-page">
      {/* Match flash */}
      {showMatch && (
        <div className="match-toast">
          <span>It's a Match!</span>
        </div>
      )}

      {/* Card */}
      <div className={`home-card${exiting ? ' home-card--exit' : ''}`}>
        <div className="home-card-photo-wrap">
          <img src={current.photo} alt={current.name} className="home-card-photo" />
          <div className="home-card-overlay">
            <span className="home-card-name">{current.name}, {current.age}</span>
          </div>
        </div>

        <div className="home-card-body">
          <p className="home-card-bio">{current.bio}</p>
          {current.extraPhoto && (
            <img src={current.extraPhoto} alt="extra" className="home-card-extra" />
          )}
        </div>
      </div>

      {/* Like button */}
      <button
        className="like-btn"
        onClick={handleLike}
        disabled={showMatch || exiting}
        aria-label="Like"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      </button>

      {/* Progress dots */}
      <div className="card-dots">
        {PROFILES.map((p, i) => (
          <span key={p.id} className={`dot${i === index ? ' dot--active' : ''}`} />
        ))}
      </div>
    </div>
  )
}
