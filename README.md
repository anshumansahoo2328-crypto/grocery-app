# FreshBasket

A full-stack MERN grocery shopping application with product browsing, category filters, search, favorites, and a persistent cart.

## Features

- Responsive grocery storefront
- Product search and category filtering
- Add/remove cart items with quantity controls
- Product detail page
- Favorites
- Checkout flow
- MongoDB-backed product and order APIs
- In-memory demo data fallback when MongoDB is not configured

## Local setup

```bash
npm run install:all
npm run dev
```

The client runs at `http://localhost:5173` and the API at `http://localhost:5000`.

Create `server/.env` to connect MongoDB:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/freshbasket
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
```
