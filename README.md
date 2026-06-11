<<<<<<< HEAD
# AutoMart
=======
# 🚗 AutoMart — Second-Hand Car Marketplace

A full-stack second-hand car marketplace with **AI-powered price prediction** using [Ollama](https://ollama.com/) running locally.

## Features

- 🔐 JWT-based auth (buyer / seller / admin roles)
- 🚗 Car listings with approval workflow
- 🤖 AI Price Predictor (Ollama + llama3)
- ✅ Fair Price Checker for buyers
- 📝 AI-generated listing descriptions
- 📬 Inquiry system (registered & guest)
- 📊 Admin dashboard with analytics

## Stack

| Layer | Tech |
|-------|------|
| Frontend | React + Vite + Tailwind CSS |
| Backend | Node.js + Express |
| Database | MongoDB (Mongoose) |
| Auth | JWT |
| AI | Ollama (llama3, local) |

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB running locally
- [Ollama](https://ollama.com/) installed and running

```bash
# 1. Start Ollama
ollama serve
ollama pull llama3

# 2. Server
cd server
cp .env.example .env   # edit values as needed
npm install
npm run dev

# 3. Client
cd client
npm install
npm run dev
```

The client runs on **http://localhost:3000** and the API on **http://localhost:5000**.

## API Overview

See [ARCHITECTURE.md](./ARCHITECTURE.md) for full API documentation.

## Folder Structure

See [ARCHITECTURE.md](./ARCHITECTURE.md) for the complete folder structure.

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | 5000 | Express server port |
| `MONGODB_URI` | localhost:27017/automart | MongoDB connection string |
| `JWT_SECRET` | — | **Must change in production** |
| `JWT_EXPIRES_IN` | 7d | Token expiry |
| `CLIENT_URL` | http://localhost:3000 | CORS allowed origin |
| `OLLAMA_URL` | http://localhost:11434 | Ollama API base URL |
| `OLLAMA_MODEL` | llama3 | Model to use for AI features |
>>>>>>> origin/master
