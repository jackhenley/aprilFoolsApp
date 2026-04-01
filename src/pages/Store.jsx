import { useState } from 'react'
import './Store.css'

const ITEMS = [
  {
    id: 'dislike',
    name: 'Dislike Button',
    price: 'A one time payment of $50 monthly',
    description: 'Tired of matching with everyone?',
    icon: '',
    badge: '$50',
  },
  {
    id: 'undo-ai',
    name: 'Undo AI',
    price: 'A one time payment of $150 monthly',
    description: 'See what your match actually looks like before our AI worked its magic.',
    icon: '',
    badge: '$150',
  },
]

export default function Store() {
  const [purchased, setPurchased] = useState([])

  function handlePurchase(id) {
    setPurchased(p => [...p, id])
  }

  return (
    <div className="store-page">
      <div className="store-header">
        <h1>Premium</h1>
        <p>Unlock features nobody asked for</p>
      </div>

      <div className="store-items">
        {ITEMS.map(item => {
          const bought = purchased.includes(item.id)
          return (
            <div key={item.id} className="store-card">
              <div className="store-card-top">
                <span className="store-icon">{item.icon}</span>
                {item.badge && <span className="store-badge">{item.badge}</span>}
              </div>
              <div className="store-card-body">
                <h2 className="store-item-name">{item.name}</h2>
                <p className="store-item-desc">{item.description}</p>
                <p className="store-item-price">{item.price}</p>
              </div>
              <button
                className={`purchase-btn${bought ? ' purchase-btn--bought' : ''}`}
                onClick={() => handlePurchase(item.id)}
                disabled={bought}
              >
                {bought ? '✓ Purchased' : 'Buy Now'}
              </button>
            </div>
          )
        })}
      </div>

      <p className="store-disclaimer">
        * All purchases are final and non-refundable      </p>
    </div>
  )
}
