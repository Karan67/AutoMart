# 🚗 AutoMart — Second-Hand Car Marketplace Architecture

## Stack
- **Frontend**: React.js + Tailwind CSS + React Router v6
- **Backend**: Node.js (Express) + JWT Auth
- **Database**: MongoDB (Mongoose ODM)
- **AI Engine**: Ollama (local, port 11434) — llama3 model

## Folder Structure

```
automart/
├── client/                          # React Frontend
│   ├── public/
│   └── src/
│       ├── api/                     # Axios instances & API calls
│       │   ├── axiosInstance.js
│       │   ├── carApi.js
│       │   ├── authApi.js
│       │   └── ollamaApi.js
│       ├── components/
│       │   ├── common/              # Shared UI components
│       │   │   ├── Navbar.jsx
│       │   │   ├── Footer.jsx
│       │   │   ├── Spinner.jsx
│       │   │   ├── CarCard.jsx
│       │   │   └── Modal.jsx
│       │   ├── buyer/
│       │   │   ├── CarBrowser.jsx
│       │   │   ├── CarDetail.jsx
│       │   │   ├── SearchFilters.jsx
│       │   │   ├── InquiryForm.jsx
│       │   │   └── FairPriceChecker.jsx
│       │   ├── seller/
│       │   │   ├── SellerDashboard.jsx
│       │   │   ├── ListingForm.jsx
│       │   │   ├── ManageListings.jsx
│       │   │   └── PricePredictor.jsx   ← KEY COMPONENT
│       │   └── admin/
│       │       ├── AdminDashboard.jsx
│       │       ├── UserManagement.jsx
│       │       ├── ListingApproval.jsx
│       │       └── SystemHealth.jsx
│       ├── context/
│       │   ├── AuthContext.jsx
│       │   └── CarContext.jsx
│       ├── hooks/
│       │   ├── useAuth.js
│       │   ├── useCars.js
│       │   └── useOllama.js
│       ├── pages/
│       │   ├── Home.jsx
│       │   ├── BrowseCars.jsx
│       │   ├── CarDetails.jsx
│       │   ├── Login.jsx
│       │   ├── Register.jsx
│       │   ├── SellerDashboard.jsx
│       │   └── AdminDashboard.jsx
│       ├── utils/
│       │   └── helpers.js
│       ├── App.jsx
│       └── main.jsx
│
├── server/                          # Express Backend
│   ├── config/
│   │   ├── db.js                    # MongoDB connection
│   │   └── env.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── carController.js
│   │   ├── adminController.js
│   │   └── ollamaController.js
│   ├── middleware/
│   │   ├── authMiddleware.js        # JWT verify
│   │   ├── roleMiddleware.js        # Role-based access
│   │   └── errorHandler.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Car.js
│   │   └── Inquiry.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── carRoutes.js
│   │   ├── adminRoutes.js
│   │   └── ollamaRoutes.js
│   ├── services/
│   │   └── ollamaService.js         ← CORE AI SERVICE
│   ├── utils/
│   │   └── responseHelper.js
│   ├── .env
│   ├── package.json
│   └── server.js
│
└── README.md
```

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login + get JWT |
| GET  | /api/auth/me | Get current user |

### Cars (Listings)
| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| GET | /api/cars | Public | Browse/search listings |
| GET | /api/cars/:id | Public | Car detail |
| POST | /api/cars | Seller | Create listing |
| PUT | /api/cars/:id | Seller | Edit listing |
| DELETE | /api/cars/:id | Seller/Admin | Remove listing |
| POST | /api/cars/:id/inquiry | Public | Send inquiry |

### Admin
| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| GET | /api/admin/users | Admin | All users |
| PATCH | /api/admin/listings/:id/approve | Admin | Approve listing |
| PATCH | /api/admin/listings/:id/reject | Admin | Reject listing |
| GET | /api/admin/analytics | Admin | Platform analytics |
| GET | /api/admin/health | Admin | System health |

### Ollama AI
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/ollama/predict-price | AI price prediction |
| GET  | /api/ollama/status | Ollama health check |

## Data Flow — Price Prediction
```
User fills car details
    ↓
React PricePredictor component
    ↓
POST /api/ollama/predict-price
    ↓
ollamaService.predictPrice()
    ↓
POST http://localhost:11434/api/generate
    ↓
Parse JSON response
    ↓
Return { predicted_price, reasoning }
    ↓
Display in UI with animation
```
