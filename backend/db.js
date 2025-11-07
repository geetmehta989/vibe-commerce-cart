const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const DB_PATH = path.join(__dirname, 'vibe_cart.sqlite');

function openDb() {
  return new sqlite3.Database(DB_PATH);
}

function initDb() {
  const db = openDb();

  db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      price REAL NOT NULL,
      image TEXT NOT NULL
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS cart_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      qty INTEGER NOT NULL,
      UNIQUE(user_id, product_id)
    )`);

    // Seed 8 mock products if table is empty
    db.get('SELECT COUNT(*) as count FROM products', (err, row) => {
      if (err) {
        console.error('Failed to count products', err);
        return;
      }
      if (row.count === 0) {
        const stmt = db.prepare(
          'INSERT INTO products (id, name, price, image) VALUES (?, ?, ?, ?)'
        );
        const mockProducts = [
          { id: 1, name: 'Wireless Headphones', price: 79.99, image: 'https://picsum.photos/seed/headphones/400/300' },
          { id: 2, name: 'Smart Watch', price: 129.99, image: 'https://picsum.photos/seed/watch/400/300' },
          { id: 3, name: 'Bluetooth Speaker', price: 49.99, image: 'https://picsum.photos/seed/speaker/400/300' },
          { id: 4, name: 'Gaming Mouse', price: 39.99, image: 'https://picsum.photos/seed/mouse/400/300' },
          { id: 5, name: 'Mechanical Keyboard', price: 99.99, image: 'https://picsum.photos/seed/keyboard/400/300' },
          { id: 6, name: 'USB-C Hub', price: 29.99, image: 'https://picsum.photos/seed/hub/400/300' },
          { id: 7, name: '4K Webcam', price: 89.99, image: 'https://picsum.photos/seed/webcam/400/300' },
          { id: 8, name: 'Portable SSD 1TB', price: 149.0, image: 'https://picsum.photos/seed/ssd/400/300' }
        ];

        mockProducts.forEach(p => stmt.run(p.id, p.name, p.price, p.image));
        stmt.finalize();
        console.log('Seeded products table with mock data.');
      }
    });
  });

  return db;
}

module.exports = {
  openDb,
  initDb,
  DB_PATH,
};


