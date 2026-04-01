import { useState } from 'react'
import Home from './pages/Home'
import Profile from './pages/Profile'
import Store from './pages/Store'
import './App.css'

function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  )
}

function ProfileIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  )
}

function StoreIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <path d="M16 10a4 4 0 0 1-8 0" />
    </svg>
  )
}

const navItems = [
  { key: 'home', label: 'Home', Icon: HomeIcon },
  { key: 'profile', label: 'Profile', Icon: ProfileIcon },
  { key: 'store', label: 'Store', Icon: StoreIcon },
]

const pages = {
  home: <Home />,
  profile: <Profile />,
  store: <Store />,
}

export default function App() {
  const [activePage, setActivePage] = useState(
    localStorage.getItem('datingProfile') ? 'home' : 'profile'
  )

  return (
    <div className="app">
      <header className="site-banner">
        <span>Catfish</span>
      </header>
      <main className="content">
        {pages[activePage]}
      </main>

      <nav className="bottom-nav">
        {navItems.map(({ key, label, Icon }) => (
          <button
            key={key}
            className={`nav-btn${activePage === key ? ' active' : ''}`}
            onClick={() => setActivePage(key)}
            aria-label={label}
          >
            <Icon />
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}
