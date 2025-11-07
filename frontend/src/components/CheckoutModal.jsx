import { useState } from 'react';

export default function CheckoutModal({ open, onClose, onSubmit, receipt }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    try {
      setLoading(true);
      setError('');
      await onSubmit(name, email);
    } catch (e) {
      setError(e.message || 'Checkout failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ padding: 16 }}>
      {open && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: '#fff', width: 'min(600px, 92vw)', borderRadius: 8, overflow: 'hidden' }}>
            <div style={{ padding: 16, borderBottom: '1px solid #eee', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontWeight: 700 }}>Checkout</div>
              <button onClick={() => onClose && onClose()} style={{ background: 'transparent', border: 'none', fontSize: 18, cursor: 'pointer' }}>×</button>
            </div>
            <div style={{ padding: 16 }}>
              {!receipt ? (
                <form onSubmit={submit} style={{ display: 'grid', gap: 12 }}>
                  {error && <div style={{ color: 'red' }}>{error}</div>}
                  <label style={{ display: 'grid', gap: 6 }}>
                    <span>Name</span>
                    <input value={name} onChange={(e) => setName(e.target.value)} placeholder="John Doe" required style={{ padding: 8, border: '1px solid #ccc', borderRadius: 4 }} />
                  </label>
                  <label style={{ display: 'grid', gap: 6 }}>
                    <span>Email</span>
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="john@example.com" required style={{ padding: 8, border: '1px solid #ccc', borderRadius: 4 }} />
                  </label>
                  <button disabled={loading} type="submit" style={{ padding: '10px 16px', background: '#111', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer' }}>{loading ? 'Processing...' : 'Submit'}</button>
                </form>
              ) : (
                <div style={{ display: 'grid', gap: 10 }}>
                  <div style={{ fontWeight: 600 }}>Receipt: {receipt.receiptId}</div>
                  <div>Name: {receipt.name}</div>
                  <div>Email: {receipt.email}</div>
                  <div>Time: {new Date(receipt.timestamp).toLocaleString()}</div>
                  <div style={{ marginTop: 10, borderTop: '1px solid #eee', paddingTop: 10 }}>
                    <div style={{ fontWeight: 600, marginBottom: 6 }}>Items</div>
                    <div style={{ display: 'grid', gap: 6 }}>
                      {receipt.items.map((it) => (
                        <div key={it.cartItemId} style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span>{it.name} x {it.qty}</span>
                          <span>${Number(it.subtotal).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                    <div style={{ marginTop: 10, fontWeight: 700 }}>Total: ${Number(receipt.total).toFixed(2)}</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


