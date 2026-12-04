# Bazaarall Marketplace

## Overview

Bazaarall Marketplace is a full-stack e-commerce web application developed using:

* HTML
* CSS
* JavaScript
* Node.js
* Express.js
* MongoDB

The platform allows users to browse products, manage carts, place orders, and track purchases. An admin dashboard is included for product and order management.

---

## Features

### User Features

* User Registration
* User Login
* JWT Authentication
* Product Browsing
* Product Search
* Add to Cart
* Remove from Cart
* Checkout System
* Order Tracking
* Order History

### Admin Features

* Admin Login
* Dashboard Statistics
* Product Management
* Order Management
* Revenue Monitoring

---

## Project Structure

backend/
├── config/
├── controllers/
├── middleware/
├── models/
├── routes/
├── server.js
└── .env

frontend/
├── pages/
├── css/
├── js/
└── assets/

---

## Installation

Clone the repository:

git clone <repository-url>

Install dependencies:

npm install

Create a .env file:

PORT=5000

MONGO_URI=mongodb://127.0.0.1:27017/bazaarall

JWT_SECRET=your_secret_key

Run the application:

npm run dev

---

## Database

MongoDB is used as the primary database.

Local Database:

mongodb://127.0.0.1:27017/bazaarall

---

## API Endpoints

Authentication

POST /api/auth/register

POST /api/auth/login

GET /api/auth/profile

Products

GET /api/products

GET /api/products/:id

POST /api/products

PUT /api/products/:id

DELETE /api/products/:id

Cart

GET /api/cart

POST /api/cart/add

DELETE /api/cart/remove/:productId

Orders

POST /api/orders

GET /api/orders

GET /api/orders/:id

PUT /api/orders/:id/status

Admin

GET /api/admin/stats

GET /api/admin/orders

---

## Future Improvements

* Payment Gateway Integration
* Wishlist Feature
* Product Reviews
* Image Upload Support
* Email Notifications
* Real-time Order Tracking

---

## Author

Subharaj Nandi, 
 B.Tech CSE (AI & ML) - Sanskriti University
(2024-2028)
