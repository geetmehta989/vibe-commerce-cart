import { useEffect, useState } from 'react';

export default function ProductGrid({ onAdd }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadProducts() {
      try {
        setLoading(true);
        const res = await fetch('/api/products');
        if (!res.ok) throw new Error('Failed to load products');
        const data = await res.json();
        setProducts(data);
      } catch (e) {
        setError(e.message || 'Error loading products');
      } finally {
        setLoading(false);
      }
    }
    loadProducts();
  }, []);

  function addToCart(productId) {
    if (typeof onAdd === 'function') onAdd(productId);
  }

  if (loading) return <div style={{ padding: 16 }}>Loading products...</div>;
  if (error) return <div style={{ padding: 16, color: 'red' }}>{error}</div>;

  return (
    <div style={{ padding: 16 }}>
      <h2 style={{ marginBottom: 16 }}>Products</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
        {products.map(p => (
          <div key={p.id} style={{ border: '1px solid #eee', borderRadius: 8, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <img src={p.image} alt={p.name} style={{ width: '100%', height: 160, objectFit: 'cover' }} />
            <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ fontWeight: 600 }}>{p.name}</div>
              <div style={{ color: '#444' }}>${p.price.toFixed(2)}</div>
              <button onClick={() => addToCart(p.id)} style={{ padding: '8px 12px', background: '#111', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer' }}>Add to Cart</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}


