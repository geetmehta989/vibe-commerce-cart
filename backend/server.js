const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { initDb, openDb } = require('./db');

const app = express();
const PORT = process.env.PORT || 4000;
const MOCK_USER_ID = 1;

app.use(cors());
app.use(bodyParser.json());

// Initialize DB and seed products
const db = initDb();

// Health
app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

// 1) GET /api/products
app.get('/api/products', (_req, res) => {
  const dbConn = openDb();
  dbConn.all('SELECT id, name, price, image FROM products ORDER BY id', (err, rows) => {
    dbConn.close();
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch products' });
    }
    res.json(rows);
  });
});

// 2) POST /api/cart { productId, qty }
app.post('/api/cart', (req, res) => {
  const { productId, qty } = req.body || {};
  if (!Number.isInteger(productId) || !Number.isInteger(qty) || qty <= 0) {
    return res.status(400).json({ error: 'productId and qty (positive int) are required' });
  }

  const dbc = openDb();
  dbc.serialize(() => {
    dbc.get('SELECT id FROM products WHERE id = ?', [productId], (err, product) => {
      if (err) {
        dbc.close();
        return res.status(500).json({ error: 'DB error' });
      }
      if (!product) {
        dbc.close();
        return res.status(404).json({ error: 'Product not found' });
      }

      dbc.get(
        'SELECT id, qty FROM cart_items WHERE user_id = ? AND product_id = ?',
        [MOCK_USER_ID, productId],
        (err2, existing) => {
          if (err2) {
            dbc.close();
            return res.status(500).json({ error: 'DB error' });
          }
          if (existing) {
            const newQty = existing.qty + qty;
            dbc.run('UPDATE cart_items SET qty = ? WHERE id = ?', [newQty, existing.id], function (err3) {
              dbc.close();
              if (err3) return res.status(500).json({ error: 'Failed to update cart item' });
              return res.status(200).json({ cartItemId: existing.id, qty: newQty });
            });
          } else {
            dbc.run(
              'INSERT INTO cart_items (user_id, product_id, qty) VALUES (?, ?, ?)',
              [MOCK_USER_ID, productId, qty],
              function (err4) {
                dbc.close();
                if (err4) return res.status(500).json({ error: 'Failed to add to cart' });
                return res.status(201).json({ cartItemId: this.lastID, qty });
              }
            );
          }
        }
      );
    });
  });
});

// Helper to fetch cart summary
function fetchCart(res) {
  const dbc = openDb();
  const itemsQuery = `
    SELECT
      ci.id as cartItemId,
      p.id as productId,
      p.name,
      p.price,
      ci.qty,
      ROUND(p.price * ci.qty, 2) as subtotal
    FROM cart_items ci
    JOIN products p ON p.id = ci.product_id
    WHERE ci.user_id = ?
    ORDER BY ci.id
  `;
  dbc.all(itemsQuery, [MOCK_USER_ID], (err, rows) => {
    if (err) {
      dbc.close();
      return res.status(500).json({ error: 'Failed to fetch cart' });
    }
    const total = Number(rows.reduce((acc, r) => acc + Number(r.subtotal), 0).toFixed(2));
    dbc.close();
    return res.json({ items: rows, total });
  });
}

// 3) GET /api/cart
app.get('/api/cart', (_req, res) => {
  return fetchCart(res);
});

// 4) DELETE /api/cart/:cartItemId
app.delete('/api/cart/:cartItemId', (req, res) => {
  const cartItemId = parseInt(req.params.cartItemId, 10);
  if (!Number.isInteger(cartItemId)) {
    return res.status(400).json({ error: 'Invalid cartItemId' });
  }
  const dbc = openDb();
  dbc.run('DELETE FROM cart_items WHERE id = ? AND user_id = ?', [cartItemId, MOCK_USER_ID], function (err) {
    dbc.close();
    if (err) return res.status(500).json({ error: 'Failed to remove item' });
    if (this.changes === 0) return res.status(404).json({ error: 'Cart item not found' });
    return res.status(204).send();
  });
});

// 5) PATCH /api/cart/:cartItemId { qty }
app.patch('/api/cart/:cartItemId', (req, res) => {
  const cartItemId = parseInt(req.params.cartItemId, 10);
  const { qty } = req.body || {};
  if (!Number.isInteger(cartItemId) || !Number.isInteger(qty) || qty <= 0) {
    return res.status(400).json({ error: 'cartItemId and qty (positive int) are required' });
  }
  const dbc = openDb();
  dbc.run('UPDATE cart_items SET qty = ? WHERE id = ? AND user_id = ?', [qty, cartItemId, MOCK_USER_ID], function (err) {
    dbc.close();
    if (err) return res.status(500).json({ error: 'Failed to update item' });
    if (this.changes === 0) return res.status(404).json({ error: 'Cart item not found' });
    return res.status(200).json({ cartItemId, qty });
  });
});

// 6) POST /api/checkout { name, email }
app.post('/api/checkout', (req, res) => {
  const { name, email } = req.body || {};
  if (!name || !email) return res.status(400).json({ error: 'name and email are required' });

  const dbc = openDb();
  dbc.serialize(() => {
    const itemsQuery = `
      SELECT
        ci.id as cartItemId,
        p.id as productId,
        p.name,
        p.price,
        ci.qty,
        ROUND(p.price * ci.qty, 2) as subtotal
      FROM cart_items ci
      JOIN products p ON p.id = ci.product_id
      WHERE ci.user_id = ?
      ORDER BY ci.id
    `;
    dbc.all(itemsQuery, [MOCK_USER_ID], (err, items) => {
      if (err) {
        dbc.close();
        return res.status(500).json({ error: 'Failed to read cart' });
      }
      const total = Number(items.reduce((acc, r) => acc + Number(r.subtotal), 0).toFixed(2));
      const receiptId = `R-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
      const timestamp = new Date().toISOString();

      // Clear cart
      dbc.run('DELETE FROM cart_items WHERE user_id = ?', [MOCK_USER_ID], function (err2) {
        dbc.close();
        if (err2) return res.status(500).json({ error: 'Failed to clear cart after checkout' });
        return res.json({ receiptId, name, email, items, total, timestamp });
      });
    });
  });
});

// Bonus: Admin sync from fakestoreapi (optional)
app.post('/api/admin/sync-fakestore', async (_req, res) => {
  try {
    const resp = await fetch('https://fakestoreapi.com/products?limit=10');
    const data = await resp.json();
    const dbc = openDb();
    const stmt = dbc.prepare('INSERT OR REPLACE INTO products (id, name, price, image) VALUES (?, ?, ?, ?)');
    data.slice(0, 10).forEach((p) => {
      const id = p.id;
      const name = String(p.title || p.name || `Product ${id}`).slice(0, 80);
      const price = Number(p.price) || 0;
      const image = p.image || `https://picsum.photos/seed/fake${id}/400/300`;
      stmt.run(id, name, price, image);
    });
    stmt.finalize();
    dbc.close();
    return res.json({ ok: true, imported: Math.min(10, data.length || 0) });
  } catch (e) {
    return res.status(500).json({ error: 'Failed to sync fakestore products' });
  }
});

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});


