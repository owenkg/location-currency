# Location Currency Frontend

React Router v6 application with Bootstrap UI for searching countries and converting currencies.

## Features

- JWT-based authentication
- Search and add countries to a list
- Display country information (name, population, currencies)
- Real-time USD to currency conversion
- Rate limiting awareness (30 requests per minute)

## Prerequisites

- Node.js (v18 or higher)
- Backend server running on `http://localhost:3000`

## Setup

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

App runs on `http://localhost:5173`

## Build

```bash
npm run build
```

Production build output in `dist/` directory.

## Tech Stack

- React 18
- React Router v6
- Bootstrap 5
- TypeScript
- Vite

## API Integration

The frontend connects to the NestJS backend via Vite proxy. All `/api/*` requests are automatically forwarded to `http://localhost:3000`.
