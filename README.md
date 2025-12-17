# Location Currency

A full-stack application for searching countries and converting currencies. Built with NestJS backend and React Router v6 frontend.

## Features

- JWT-based authentication
- Country lookup with population data
- Real-time currency conversion (USD to local currencies)
- Rate limiting (30 requests per minute)
- Swagger API documentation

## Project Structure

```
location-currency/
├── backend/          # NestJS API server
├── frontend/         # Remix/React Router v6 application
└── README.md         # This file
```

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Fixer.io API key ([Get one here](https://fixer.io/))

## Quick Start

### 1. Backend Setup

```bash
cd backend
npm install

# Create .env file
echo "FIXER_API_KEY=your_api_key_here" > .env

# Create a user account
npm run create-user

# Start the server
npm run start:dev
```

Backend runs on `http://localhost:3000`

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`

## Environment Variables

### Backend (.env)

```env
FIXER_API_KEY=your_fixer_api_key_here
JWT_SECRET=your_jwt_secret_here  # Optional
PORT=3000  # Optional
```

## API Endpoints

- `POST /api/login` - Authenticate and get JWT token
- `GET /api/country/:name` - Get country info and currency rates (requires JWT)
- `GET /api/docs` - Swagger API documentation

## External APIs Used

- **REST Countries API** - Country data and information
- **Fixer.io** - Currency exchange rates

## Tech Stack

### Backend
- NestJS 11
- TypeScript
- Passport JWT
- Swagger/OpenAPI
- Rate Limiting (Throttler)

### Frontend
- React 18
- React Router v6
- Bootstrap 5
- TypeScript
- Vite

## Development

### Backend Commands
```bash
npm run start:dev    # Development with hot reload
npm run build        # Build for production
npm run start:prod   # Run production build
npm run test         # Run tests
npm run create-user  # Create new user account
```

### Frontend Commands
```bash
npm run dev          # Development server
npm run build        # Production build
npm run preview      # Preview production build
```

## Rate Limiting

The backend enforces rate limiting of 30 requests per minute per IP address. The frontend is designed to be mindful of this limit.


