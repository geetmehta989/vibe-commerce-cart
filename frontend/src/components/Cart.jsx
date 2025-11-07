export default function Cart({ items = [], total = 0, onRemove, onUpdateQty, onCheckout }) {
  return (
    <div style={{ padding: 16 }}>
      <h2 style={{ marginBottom: 16 }}>Cart</h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {items.length === 0 && <div>Your cart is empty.</div>}
        {items.map((it) => (
          <div key={it.cartItemId} style={{ display: 'grid', gridTemplateColumns: '1fr 100px 80px 80px', alignItems: 'center', gap: 8, borderBottom: '1px solid #eee', paddingBottom: 8 }}>
            <div>
              <div style={{ fontWeight: 600 }}>{it.name}</div>
              <div style={{ color: '#444' }}>${Number(it.price).toFixed(2)}</div>
            </div>
            <input
              type="number"
              min={1}
              value={it.qty}
              onChange={(e) => onUpdateQty && onUpdateQty(it.cartItemId, e.target.value)}
              style={{ width: '100%', padding: 6 }}
            />
            <div style={{ textAlign: 'right' }}>${Number(it.subtotal).toFixed(2)}</div>
            <button onClick={() => onRemove && onRemove(it.cartItemId)} style={{ padding: '8px 12px', background: '#eee', border: '1px solid #ddd', borderRadius: 4, cursor: 'pointer' }}>Remove</button>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontSize: 18, fontWeight: 700 }}>Total: ${Number(total).toFixed(2)}</div>
        <button onClick={() => onCheckout && onCheckout()} style={{ padding: '10px 16px', background: '#111', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer' }}>Checkout</button>
      </div>
    </div>
  );
}


