# Shopper Backend (MERN Stack)

REST API backend for the **Shopper** e-commerce application, built with **Node.js**, **Express**, and **MongoDB (Mongoose)**.

## Features

- **Authentication & Authorization**: JWT authentication (`auth-token` header or `Authorization: Bearer <token>`) with `bcryptjs` password hashing and `user` / `admin` roles.
- **Products Catalog**: Full CRUD, category filtering (`women`, `men`, `kid`), search, sorting, related products, `newcollections`, and `popularinwomen`.
- **Image Uploads**: `multer` image upload (`/upload` and `/api/upload`) serving static assets from `/images`.
- **Persistent Cart**: User-scoped shopping cart (`addtocart`, `removefromcart`, `getcart`, `DELETE /api/cart`).
- **Checkout & Orders**: Authoritative server-side pricing, stock validation & deduction, promo code discounts, guest & authenticated checkout, and order tracking.
- **Promo Codes & Newsletter**: Promo code validation (`SHOPPER10`, `WELCOME20`) and newsletter subscription persistence.

## Project Structure

```text
backend/
├── src/
│   ├── config/db.js
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── seed/
│   ├── utils/
│   ├── app.js
│   └── server.js
├── tests/
├── upload/images/
├── .env.example
└── package.json
```

## Setup

1. Copy `.env.example` to `.env` and update `MONGO_URI` and `JWT_SECRET` as needed.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Seed MongoDB with the 36 Shopper products, sample promo codes, and an admin user:
   ```bash
   npm run seed
   ```
4. Start the server:
   ```bash
   npm run dev
   ```
5. Run automated tests:
   ```bash
   npm test
   ```

## API Endpoints

### Health & Uploads
- `GET /` — API status
- `GET /api/health` — Health check
- `POST /upload` / `POST /api/upload` — Upload product image (field: `product` or `image`)
- `GET /images/:filename` — Static uploaded images

### Auth
- `POST /signup` / `POST /api/auth/signup` — Register user (`name` or `username`, `email`, `password`)
- `POST /login` / `POST /api/auth/login` — Authenticate and receive JWT
- `GET /api/auth/me` — Get current user profile (auth required)

### Products
- `GET /allproducts` / `GET /api/products` — List products (supports `?category=`, `?search=`, `?sort=`)
- `GET /newcollections` / `GET /api/products/new-collections` — Latest 8 products
- `GET /popularinwomen` / `GET /api/products/popular-women` — Popular 4 women's products
- `GET /api/products/:id` — Product details
- `GET /api/products/:id/related` — Related products in same category
- `POST /addproduct` / `POST /api/products` — Create product (`POST /api/products` requires admin)
- `PUT /api/products/:id` — Update product (admin)
- `POST /removeproduct` / `DELETE /api/products/:id` — Delete product (`DELETE /api/products/:id` requires admin)

### Cart (Auth Required)
- `POST /addtocart` / `POST /api/cart/add` — Increment item quantity
- `POST /removefromcart` / `POST /api/cart/remove` — Decrement item quantity
- `POST /getcart` — Get raw cart map `{ [productId]: quantity }`
- `GET /api/cart` — Get cart map wrapped in `{ success, cartData }`
- `DELETE /api/cart` — Clear cart

### Orders
- `POST /placeorder` / `POST /api/orders` — Place order (`billingDetails`, `orderItems`, optional `promoCode`)
- `GET /api/orders/my` — Get logged-in user's orders
- `GET /api/orders/:id` — Get order by ID (owner or admin)
- `GET /api/orders` — List all orders (admin)
- `PATCH /api/orders/:id/status` — Update order/payment status (admin)

### Promo Codes & Newsletter
- `POST /applypromo` / `POST /api/promos/apply` — Validate and calculate promo discount
- `GET /api/promos` / `POST /api/promos` — Manage promo codes (admin)
- `POST /subscribe` / `POST /api/newsletter/subscribe` — Subscribe email to newsletter
- `GET /api/newsletter` — List subscribers (admin)
