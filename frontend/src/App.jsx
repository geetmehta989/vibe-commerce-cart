import { useEffect, useState } from 'react'
import './App.css'
import ProductGrid from './components/ProductGrid'
import Cart from './components/Cart'
import CheckoutModal from './components/CheckoutModal'

export default function App() {
  const [cart, setCart] = useState({ items: [], total: 0 })
  const [receipt, setReceipt] = useState(null)
  const [checkoutOpen, setCheckoutOpen] = useState(false)

  async function refreshCart() {
    const res = await fetch('/api/cart')
    if (!res.ok) throw new Error('Failed to load cart')
    const data = await res.json()
    setCart({ items: data.items || [], total: data.total || 0 })
  }

  async function handleAdd(productId) {
    const res = await fetch('/api/cart', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId, qty: 1 })
    })
    if (!res.ok) throw new Error('Failed to add to cart')
    await refreshCart()
  }

  async function handleRemove(cartItemId) {
    const res = await fetch(`/api/cart/${cartItemId}`, { method: 'DELETE' })
    if (!res.ok && res.status !== 204) throw new Error('Failed to remove')
    await refreshCart()
  }

  async function handleQty(cartItemId, qty) {
    const q = parseInt(qty, 10)
    if (!Number.isFinite(q) || q <= 0) return
    const res = await fetch(`/api/cart/${cartItemId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ qty: q })
    })
    if (!res.ok) throw new Error('Failed to update qty')
    await refreshCart()
  }

  async function handleCheckout(name, email) {
    const res = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email })
    })
    if (!res.ok) throw new Error('Checkout failed')
    const data = await res.json()
    setReceipt(data)
    await refreshCart()
  }

  useEffect(() => { refreshCart().catch(() => {}) }, [])

  return (
    <div style={{ padding: 16 }}>
      <h1 style={{ marginBottom: 16 }}>Vibe Commerce - Cart</h1>
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16 }}>
        <div>
          <ProductGrid onAdd={handleAdd} />
        </div>
        <div>
          <Cart
            items={cart.items}
            total={cart.total}
            onRemove={handleRemove}
            onUpdateQty={handleQty}
            onCheckout={() => setCheckoutOpen(true)}
          />
        </div>
      </div>
      <CheckoutModal
        open={checkoutOpen}
        onClose={() => { setCheckoutOpen(false); setReceipt(null) }}
        onSubmit={handleCheckout}
        receipt={receipt}
      />
      <style>{`
        @media (max-width: 900px) {
          .responsive-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  )
}
