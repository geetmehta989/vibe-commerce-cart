# Vibe Commerce - Mock E-Commerce Cart

Vibe Commerce is a mock e-commerce cart experience that demonstrates a full-stack shopping workflow: browsing products, managing a cart, and completing checkout with a generated receipt. The project pairs a React + Vite frontend with an Express + SQLite backend to provide a realistic, persistent cart for a single demo user.

## Tech Stack
- Frontend: React (Vite, JavaScript)
- Backend: Node.js (Express)
- Database: SQLite (file-based persistence)
- Tooling: Nodemon for backend dev server, Vite dev server with proxy to backend

## Getting Started

### Backend (port 4000)
```bash
cd backend
npm install
npm run dev
```

Key details:
- Seeds 8 products on first run.
- Persists cart data in `vibe_cart.sqlite` for mock user `user_id = 1`.

### Frontend (port 5173)
```bash
cd frontend
npm install
npm run dev
```

Key details:
- Vite proxy forwards `/api/*` calls to `http://localhost:4000`.
- Open http://localhost:5173 in your browser.

## API Endpoints

| Method & Path | Description |
| --- | --- |
| `GET /api/products` | Return seeded product catalog (`id`, `name`, `price`, `image`). |
| `POST /api/cart` | Add/update cart item. Body: `{ "productId": number, "qty": number }`. |
| `GET /api/cart` | Return `{ items: [{ cartItemId, productId, name, price, qty, subtotal }], total }`. |
| `PATCH /api/cart/:cartItemId` | Update quantity. Body: `{ "qty": number }`. |
| `DELETE /api/cart/:cartItemId` | Remove cart item. |
| `POST /api/checkout` | Body: `{ "name": string, "email": string }`. Returns receipt `{ receiptId, name, email, items, total, timestamp }` and clears cart. |
| `POST /api/admin/sync-fakestore` | (Bonus) Import up to 10 products from FakeStore API. |

## Frontend Screenshots

Refer to the images in `./frontend/public/screenshots/` for a full walkthrough:
- `1-products.png`
- `2-cart.png`
- `3-checkout-form.png`
- `4-receipt.png`

## Features
- Product grid with images, pricing, and “Add to Cart”.
- Cart view with quantity updates, removal, total calculation, and checkout trigger.
- Checkout modal with form validation and receipt preview.
- Persistent backend storage via SQLite.

### Bonus Features Implemented
- PATCH endpoint for cart quantity updates.
- Admin sync endpoint to import data from FakeStore API (`/api/admin/sync-fakestore`).
- Cart a fully persistent SQLite implementation—no in-memory fallback.

## Deployment
The GitHub repository `geetmehta989/vibe-commerce-cart` is currently empty and ready to receive this codebase when you are ready to push it upstream [source](https://github.com/geetmehta989/vibe-commerce-cart).


