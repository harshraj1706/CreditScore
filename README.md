# Credit Score Card Project

This repository contains a full-stack web application built with a React frontend and an Express backend. The current implementation includes user authentication with Clerk and a PhonePe payment flow, where signed-in users can enter an amount and initiate a payment request through the backend.

## Project Overview

- Frontend: React + Vite
- Backend: Node.js + Express
- Authentication: Clerk
- Payment Integration: PhonePe
- Styling: Tailwind CSS

## Project Structure

```text
credit-score-card/
├── backend/
│   ├── .env
│   ├── index.js
│   ├── package.json
│   └── package-lock.json
├── frontend/
│   ├── .env
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── public/
│   └── src/
└── README.md
```

## Features

- Secure sign-in/sign-up flow using Clerk
- Protected backend route for creating payment orders
- PhonePe payment initiation from the frontend
- Responsive UI for payment experience
- Environment-based configuration for local development

## Tech Stack

### Frontend
- React 19
- Vite
- Axios
- Clerk React SDK
- Tailwind CSS

### Backend
- Node.js
- Express 5
- Clerk Backend SDK
- PhonePe SDK
- dotenv
- CORS

## Prerequisites

Make sure you have the following installed on your machine:

- Node.js (v18 or later recommended)
- npm or yarn
- A Clerk account and project
- A PhonePe merchant/test account

## Installation

1. Clone the repository
2. Install frontend dependencies:

```bash
cd frontend
npm install
```

3. Install backend dependencies:

```bash
cd backend
npm install
```

## Environment Variables

### Frontend (.env)

Create or update `frontend/.env` with:

```env
VITE_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
VITE_BACKEND_URL=http://localhost:5000
```

### Backend (.env)

Create or update `backend/.env` with the required values:

```env
CLIENT_ID=your_phonepe_client_id
CLIENT_SECRET=your_phonepe_client_secret
MERCHANT_ID=your_phonepe_merchant_id
CLERK_SECRET_KEY=your_clerk_secret_key
MONGO_URI=your_mongodb_connection_string
```

> Note: The `.env` files already exist in this workspace, but you should replace sample or existing values with your own valid credentials before running the app.

## Running the Project

### Start the backend

```bash
cd backend
npm start
```

The backend runs on:

```text
http://localhost:5000
```

### Start the frontend

```bash
cd frontend
npm run dev
```

The frontend typically runs on:

```text
http://localhost:5173
```

## How the App Works

1. The user opens the frontend and signs in or signs up through Clerk.
2. Once signed in, the app requests a Clerk token.
3. The frontend sends the amount to the backend endpoint `/create_order` with the Clerk token in the Authorization header.
4. The backend verifies the token and creates a PhonePe payment request.
5. PhonePe returns a checkout URL, and the browser redirects the user to complete payment.

## Important Notes

- The app currently uses the local development setup (`http://localhost:5000` and `http://localhost:5173`).
- The backend is configured to use the PhonePe UAT environment in the current code.
- For production deployment, update the environment values and switch to the appropriate PhonePe environment.
- Some commented-out code in the backend contains alternate implementations, including MongoDB and older request/response flows. These can be ignored unless you want to extend the project further.

## Useful Scripts

### Frontend

```bash
npm run dev
npm run build
npm run preview
npm run lint
```

### Backend

```bash
npm start
```

## License

This project is currently set up for local development and experimentation. Add or update the license information here if needed for distribution.
