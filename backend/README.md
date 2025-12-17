# Location Currency Backend

NestJS server for country lookup and currency conversion with JWT authentication and rate limiting.

## Features

- JWT-based authentication
- Country lookup via REST Countries API
- Currency exchange rates via Fixer.io
- Rate limiting: 30 requests per minute
- Swagger API documentation at `/api/docs`

## Prerequisites

- Node.js (v18 or higher)
- Fixer.io API key ([Get one here](https://fixer.io/))

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file in the backend directory:
```env
FIXER_API_KEY=your_fixer_api_key_here
JWT_SECRET=your_jwt_secret_here  # Optional, defaults to 'mYkeYiSAsecreTkeY'
PORT=3000  # Optional, defaults to 3000
```

3. Create a user account:
```bash
npm run create-user
```

## Running

```bash
# Development mode (with hot reload)
npm run start:dev

# Production mode
npm run build
npm run start:prod
```

Server runs on `http://localhost:3000` by default.

## API Endpoints

- `POST /api/login` - Authenticate and get JWT token
- `GET /api/country/:name` - Get country info and currency rates (requires JWT)
- `GET /api/docs` - Swagger API documentation

## Tech Stack

- NestJS 11
- TypeScript
- Passport JWT
- REST Countries API
- Fixer.io API
- Swagger/OpenAPI
