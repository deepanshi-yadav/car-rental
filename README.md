# RentifyCar – Car Rental Platform

RentifyCar is a full-stack car rental web application built to provide a simple platform for users to browse cars, create accounts, book vehicles, and manage their reservations. The application also includes an admin dashboard for managing vehicles and bookings, along with Razorpay Test Mode payment integration.

# Features

- User registration and login
- User authentication and authorization using JWT
- Browse and search available cars
- Vehicle listing and management
- Car booking functionality
- Pickup and return date and time selection with AM/PM
- Automatic booking price calculation
- Booking management
- View booking history
- Cancel bookings
- Vehicle stock management
- Out-of-stock status for unavailable vehicles
- Automatic stock reduction after booking
- Stock restoration after booking cancellation
- Admin dashboard
- REST API integration
- MongoDB database integration
- Razorpay Test Mode payment integration

# Tech Stack

## Frontend
- Vue.js
- JavaScript
- HTML
- CSS

## Backend
- Node.js
- Express.js
- JWT Authentication
- bcryptjs

## Database
- MongoDB
- MongoDB Atlas

## Tools
- Git & GitHub
- Postman
- Vercel
- Render

## Payment
- Razorpay (Test Mode)

# Project Structure

```text
car-rental/
│
├── frontend/
│   ├── src/
│   └── package.json
│
├── backend/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── config/
│   ├── server.js
│   └── package.json
│
├── .gitignore
└── README.md
```

# How to Run

## Setup Backend

- Open a terminal.
- Run the following commands:

```bash
cd backend
npm install
npm start
```

## Setup Frontend

- Open a new terminal.
- Run the following commands:

```bash
cd frontend
npm install
npm run dev
```

# Project Highlights

- Full-stack web application
- Separate frontend and backend architecture
- REST API-based backend
- User authentication and authorization
- Vehicle and booking management
- Inventory management with automatic stock updates
- Booking cancellation with stock restoration
- Razorpay Test Mode checkout integration
- MongoDB database integration
- API testing with Postman
- Frontend and backend deployment using Vercel and Render

# Live Demo

- **Frontend:** https://car-rental-gamma-gilt.vercel.app
- **Backend:** https://rentifycar-backend.onrender.com

# Author

**Deepanshi Yadav**

GitHub: https://github.com/deepanshi-yadav

