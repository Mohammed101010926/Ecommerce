# LUXE — Premium E-Commerce Store

A full-stack e-commerce web application with a luxury dark-gold UI, Spring Boot REST API, and MongoDB database. Built and developed using VS Code on macOS.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Tech Stack](#tech-stack)
3. [Project Structure](#project-structure)
4. [Prerequisites](#prerequisites)
5. [Getting Started](#getting-started)
6. [Backend — Spring Boot](#backend--spring-boot)
7. [Frontend](#frontend)
8. [API Reference](#api-reference)
9. [Database Schema](#database-schema)
10. [Features](#features)
11. [Configuration](#configuration)
12. [Troubleshooting](#troubleshooting)

---

## Project Overview

LUXE is a premium e-commerce storefront where customers can browse products, add items to a cart, and place orders. Admins can manage the product catalog and update order statuses — all through a unified dark-gold themed UI connected to a live Spring Boot backend and MongoDB database.

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | HTML5, CSS3, Vanilla JavaScript (no framework) |
| **Backend** | Java 17, Spring Boot 3.2.0 |
| **Database** | MongoDB (Spring Data MongoDB) |
| **Build Tool** | Apache Maven |
| **IDE** | Visual Studio Code |
| **Platform** | macOS |
| **Fonts** | Cormorant Garamond, DM Sans (Google Fonts) |

---

## Project Structure

```
ecommerce_enhanced/
│
├── frontend/
│   ├── index.html                  ← Main storefront (hero, products, about, helpline, testimonials)
│   ├── css/
│   │   └── style.css               ← Full theme — dark bg, gold accents, all components
│   ├── js/
│   │   ├── api.js                  ← All fetch calls to the Spring Boot REST API
│   │   ├── app.js                  ← Product loading, search, category & price filters
│   │   └── cart.js                 ← Cart state (localStorage), sidebar UI, order placement
│   └── pages/
│       ├── admin.html              ← Admin panel — add/edit/delete products, manage orders
│       └── orders.html             ← Customer order history, track by email
│
└── backend/
    ├── pom.xml                     ← Maven dependencies (Spring Boot, MongoDB, Validation)
    └── src/main/
        ├── java/com/store/
        │   ├── EcommerceApplication.java       ← Spring Boot entry point
        │   ├── model/
        │   │   ├── Product.java                ← MongoDB document: id, name, description, price, category, imageUrl, stock, rating, reviewCount
        │   │   └── Order.java                  ← MongoDB document: customer info, items[], totalAmount, status, createdAt
        │   ├── repository/
        │   │   ├── ProductRepository.java      ← Extends MongoRepository; custom finders for category, name search, price range
        │   │   └── OrderRepository.java        ← Extends MongoRepository; find by email and status
        │   ├── service/
        │   │   ├── ProductService.java         ← Business logic for CRUD + search + price filter
        │   │   └── OrderService.java           ← Business logic: auto-set status=PENDING, auto-calculate total, CRUD
        │   └── controller/
        │       ├── ProductController.java      ← REST: GET /api/products, POST, PUT /{id}, DELETE /{id}
        │       └── OrderController.java        ← REST: GET /api/orders, POST, PATCH /{id}/status, DELETE /{id}
        └── resources/
            └── application.properties          ← MongoDB URI, server port, logging
```

---

## Prerequisites

Make sure the following are installed on your Mac before running the project.

**Java 17**
```bash
java -version
# Should print: openjdk version "17.x.x" ...
```
Install via [Homebrew](https://brew.sh) if needed:
```bash
brew install openjdk@17
```

**Maven**
```bash
mvn -version
```
Install:
```bash
brew install maven
```

**MongoDB**
```bash
mongod --version
```
Install and start:
```bash
brew tap mongodb/brew
brew install mongodb-community@7.0
brew services start mongodb-community@7.0
```

**VS Code Extensions** (recommended)
- Extension Pack for Java
- Spring Boot Extension Pack
- MongoDB for VS Code
- Live Server

---

## Getting Started

### 1. Clone / open the project

Open VS Code and open the `ecommerce_enhanced/` folder.

### 2. Start MongoDB

```bash
brew services start mongodb-community@7.0
```

Verify it's running:
```bash
mongosh
# Should connect and show a prompt. Type `exit` to quit.
```

### 3. Start the Spring Boot backend

Open a terminal in VS Code (`Ctrl + `` ` ``) and run:

```bash
cd backend
mvn spring-boot:run
```

You should see:
```
Started EcommerceApplication in X.XXX seconds
Tomcat started on port(s): 8080
```

The API is now live at `http://localhost:8080`.

### 4. Open the frontend

Open `frontend/index.html` in VS Code and click **Go Live** in the status bar (Live Server extension), or open the file directly in your browser.

The store is now fully connected to the backend.

---

## Backend — Spring Boot

### Entry Point

`EcommerceApplication.java` — standard `@SpringBootApplication`. No additional configuration needed.

### Models

**Product** — stored in the `products` collection

| Field | Type | Validation |
|---|---|---|
| `id` | String | Auto-generated by MongoDB |
| `name` | String | `@NotBlank` |
| `description` | String | Optional |
| `price` | Double | `@NotNull`, `@Positive` |
| `category` | String | `@NotBlank` |
| `imageUrl` | String | Optional |
| `stock` | Integer | Optional |
| `rating` | Double | Optional |
| `reviewCount` | Integer | Optional |

**Order** — stored in the `orders` collection

| Field | Type | Notes |
|---|---|---|
| `id` | String | Auto-generated |
| `customerName` | String | |
| `customerEmail` | String | Used to look up orders |
| `customerPhone` | String | |
| `shippingAddress` | String | |
| `items` | List\<OrderItem\> | Nested: productId, productName, quantity, price |
| `totalAmount` | Double | Auto-calculated on create |
| `status` | String | Auto-set to `PENDING` on create |
| `createdAt` | LocalDateTime | Auto-set on create |
| `paymentMethod` | String | |

### Repositories

**ProductRepository** custom query methods:
- `findByCategory(String category)`
- `findByNameContainingIgnoreCase(String name)`
- `findByPriceBetween(Double minPrice, Double maxPrice)`
- `findByCategoryAndPriceBetween(String category, Double min, Double max)`

**OrderRepository** custom query methods:
- `findByCustomerEmail(String email)`
- `findByStatus(String status)`

### Services

`OrderService.createOrder()` automatically:
1. Sets `status = "PENDING"`
2. Sets `createdAt = LocalDateTime.now()`
3. Calculates `totalAmount` by summing `price × quantity` for each item

---

## Frontend

### `js/api.js`

Central API client. All fetch calls point to `http://localhost:8080/api`. Functions:
- `API.getProducts(params)` — supports `?category=`, `?search=`, `?minPrice=`, `?maxPrice=`
- `API.getProductById(id)`
- `API.createProduct(product)`
- `API.updateProduct(id, product)`
- `API.deleteProduct(id)`
- `API.getOrders(email)` — pass email to filter, or omit for all
- `API.getOrderById(id)`
- `API.createOrder(order)`
- `API.updateOrderStatus(id, status)`
- `API.deleteOrder(id)`

### `js/app.js`

- Loads all products on page init via `loadProducts()`
- `filterByCategory(category)` — calls `API.getProducts({ category })`
- `filterByPrice()` — calls `API.getProducts({ minPrice, maxPrice })`
- `searchProducts()` — calls `API.getProducts({ search })`, also triggered on Enter key
- Renders product cards with image, category, name, description, star rating, price, and Add to Cart button
- Shows "Low Stock" badge when `stock < 10`; shows "Top Rated" badge when `rating >= 4.5`

### `js/cart.js`

- Cart state saved to `localStorage` key `luxe_cart`
- `addToCart(product)` — increments quantity if already in cart
- `removeFromCart(productId)`
- `updateQuantity(productId, delta)` — removes item if quantity drops to 0
- `getCartTotal()` — sum of `price × quantity` for all items
- `goToCheckout()` — opens checkout modal with order summary
- `placeOrder()` — collects customer form fields, calls `API.createOrder()`, clears cart on success
- `showToast(message, type)` — 3-second notification (success / error)

### Pages

| Page | Purpose |
|---|---|
| `index.html` | Hero section, features strip, product catalog with filters, About Us, Help & Support (helpline), testimonials, newsletter signup, footer |
| `pages/admin.html` | Add new products, view/edit/delete all products, view all orders, update order status |
| `pages/orders.html` | Look up orders by email, view order details and status |

---

## API Reference

Base URL: `http://localhost:8080/api`

All endpoints have `@CrossOrigin(origins = "*")` enabled.

### Products

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/products` | Get all products |
| `GET` | `/products?category=Electronics` | Filter by category |
| `GET` | `/products?search=watch` | Search by name (case-insensitive) |
| `GET` | `/products?minPrice=100&maxPrice=500` | Filter by price range |
| `GET` | `/products/{id}` | Get single product by ID |
| `POST` | `/products` | Create a new product |
| `PUT` | `/products/{id}` | Update a product |
| `DELETE` | `/products/{id}` | Delete a product |

**Sample POST /products body:**
```json
{
  "name": "Leather Watch",
  "description": "Premium Italian leather strap with Swiss movement",
  "price": 12999.00,
  "category": "Fashion",
  "imageUrl": "https://example.com/watch.jpg",
  "stock": 25,
  "rating": 4.7,
  "reviewCount": 143
}
```

### Orders

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/orders` | Get all orders |
| `GET` | `/orders?email=user@example.com` | Get orders by customer email |
| `GET` | `/orders/{id}` | Get single order by ID |
| `POST` | `/orders` | Place a new order |
| `PATCH` | `/orders/{id}/status` | Update order status |
| `DELETE` | `/orders/{id}` | Delete an order |

**Sample POST /orders body:**
```json
{
  "customerName": "Jane Doe",
  "customerEmail": "jane@example.com",
  "customerPhone": "9876543210",
  "shippingAddress": "42 MG Road, Bengaluru, Karnataka 560001",
  "paymentMethod": "UPI",
  "items": [
    {
      "productId": "abc123",
      "productName": "Leather Watch",
      "quantity": 1,
      "price": 12999.00
    }
  ]
}
```

**Sample PATCH /orders/{id}/status body:**
```json
{ "status": "SHIPPED" }
```

**Valid order statuses:** `PENDING` → `CONFIRMED` → `SHIPPED` → `DELIVERED` (or `CANCELLED`)

---

## Database Schema

MongoDB database name: **`ecommerce_db`**

**`products` collection — example document:**
```json
{
  "_id": "ObjectId(...)",
  "name": "Leather Watch",
  "description": "Premium Italian leather strap",
  "price": 12999.0,
  "category": "Fashion",
  "imageUrl": "https://...",
  "stock": 25,
  "rating": 4.7,
  "reviewCount": 143
}
```

**`orders` collection — example document:**
```json
{
  "_id": "ObjectId(...)",
  "customerName": "Jane Doe",
  "customerEmail": "jane@example.com",
  "customerPhone": "9876543210",
  "shippingAddress": "42 MG Road, Bengaluru",
  "paymentMethod": "UPI",
  "items": [
    {
      "productId": "abc123",
      "productName": "Leather Watch",
      "quantity": 1,
      "price": 12999.0
    }
  ],
  "totalAmount": 12999.0,
  "status": "PENDING",
  "createdAt": "2025-06-15T10:30:00"
}
```

---

## Features

- **Product catalog** — browse all products in a responsive grid
- **Search** — real-time name search (case-insensitive, Enter key or button)
- **Category filters** — filter by Electronics, Fashion, Home, Beauty, Sports, etc.
- **Price range filter** — set min/max price to narrow results
- **Product badges** — "Low Stock" (stock < 10), "Top Rated" (rating ≥ 4.5)
- **Shopping cart** — slide-in sidebar, quantity controls, persisted in localStorage
- **Checkout** — customer details form, order summary, place order via API
- **Toast notifications** — success/error feedback for cart and order actions
- **Order history** — look up past orders by email on the Orders page
- **Admin panel** — full product CRUD (create, read, update, delete), view all orders, update order status
- **Responsive design** — mobile-friendly layout with breakpoints at 768px and 1024px
- **Luxury UI** — dark `#080810` background, gold `#c9a84c` accents, Cormorant Garamond display font, animated hero with orbiting rings

---

## Configuration

All backend configuration is in `backend/src/main/resources/application.properties`:

```properties
# MongoDB
spring.data.mongodb.uri=mongodb://localhost:27017/ecommerce_db
spring.data.mongodb.database=ecommerce_db

# Server
server.port=8080

# CORS
spring.web.cors.allowed-origins=*

# Logging
logging.level.com.store=DEBUG
```

The frontend API base URL is set in `frontend/js/api.js`:
```js
const API_BASE = 'http://localhost:8080/api';
```

If you change the backend port, update this value to match.

---

## Troubleshooting

**Backend won't start — port 8080 in use**
```bash
# Find what's using port 8080
lsof -i :8080

# Kill it by PID
kill -9 <PID>
```

**MongoDB connection refused**
```bash
# Check if MongoDB is running
brew services list | grep mongodb

# Start it
brew services start mongodb-community@7.0
```

**Frontend shows "Could not connect to backend"**
- Confirm Spring Boot is running: visit `http://localhost:8080/api/products` in your browser — you should see a JSON array.
- Check that `API_BASE` in `api.js` matches the port in `application.properties`.
- If using Live Server, make sure you're serving from the `frontend/` directory.

**No products showing after backend starts**
- The database starts empty. Use the **Admin Panel** (`pages/admin.html`) to add your first products, or use a MongoDB GUI like MongoDB Compass to import seed data.

**Maven build fails — Java version mismatch**
```bash
# Check Java version
java -version

# Point JAVA_HOME to Java 17
export JAVA_HOME=$(/usr/libexec/java_home -v 17)
```

**CORS errors in the browser console**
- Spring Boot already has `@CrossOrigin(origins = "*")` on both controllers, so CORS should be open. If you still see errors, confirm the backend is actually running and reachable.

---

*LUXE Premium Store — built with Java, Spring Boot, MongoDB, and Vanilla JS*
