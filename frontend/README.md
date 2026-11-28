# BistroFlow Frontend

**Multi-Channel Restaurant Management & Kitchen Execution System**

This is the production-ready React client for the Spring Boot Service-Oriented Architecture (SOA) platform.

---

## Architecture Overview

All client requests communicate strictly through the **Spring Cloud API Gateway** on port **8080**:

```
[React Frontend] (Port 5173)
       │
       ▼ HTTP / REST (JWT Bearer)
[API Gateway] (Port 8080)
       ├──► /api/auth/**   ──► [User Microservice]  (:8081)
       ├──► /api/users/**  ──► [User Microservice]  (:8081)
       ├──► /api/menu/**   ──► [Menu Microservice]  (:8082)
       └──► /api/orders/** ──► [Order Microservice] (:8083)
                                      ▲
                         [Eureka Service Registry] (:8761)
```

No microservice ports (`8081`, `8082`, `8083`) are ever directly accessed by the frontend.

---

## Technology Stack

- **Framework**: React.js (v19)
- **Language**: Modern JavaScript (ES6+, No TypeScript)
- **Build Tool**: Vite
- **Styling**: Tailwind CSS (Tailwind v4 with `@tailwindcss/vite`)
- **3D Graphics**: Three.js, React Three Fiber (`@react-three/fiber`), Drei (`@react-three/drei`)
- **Routing**: React Router DOM (v7) with `ProtectedRoute` and `RoleProtectedRoute`
- **HTTP Client**: Axios with automatic JWT Bearer interceptor and 401/403 handlers
- **Icons**: Lucide React
- **Data Visualization**: Recharts
- **Design Language**: Light, Clean, Academic SaaS aesthetic (Tailwind Slate, Blue, Green, Amber, Red)

---

## Directory Structure

```
frontend/
├── .env                  # VITE_API_BASE_URL=http://localhost:8080
├── .env.example
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── api/              # Centralized API modules
    │   ├── api.js        # Base Axios client with JWT interceptor
    │   ├── authApi.js    # /api/auth (login, register)
    │   ├── userApi.js    # /api/users (profile, directory)
    │   ├── menuApi.js    # /api/menu (CRUD, availability)
    │   └── orderApi.js   # /api/orders (placement, KDS updates)
    ├── components/
    │   ├── charts/       # OrderChart, RevenueChart, OrderStatusChart, MenuAvailabilityChart
    │   ├── layout/       # Sidebar, TopNavbar, DashboardLayout, MobileBottomNav, PageHeader
    │   ├── restaurant/   # MenuCard, MenuGrid, MenuItemModal, OrderCard, OrderTimeline, KitchenOrderCard...
    │   ├── three/        # RestaurantScene, FloatingFood, ArchitectureScene
    │   └── ui/           # Button, Input, Select, Modal, Drawer, Card, Badge, Avatar, Dropdown, Table...
    ├── context/
    │   ├── AuthContext.jsx  # JWT state & role authentication
    │   ├── CartContext.jsx  # Customer cart state & local persistence
    │   └── ToastContext.jsx # Global toast notifications
    ├── hooks/
    │   ├── useAuth.js
    │   └── useApi.js
    ├── pages/
    │   ├── public/       # LandingPage, LoginPage, RegisterPage, UnauthorizedPage, NotFoundPage
    │   ├── customer/     # Dashboard, Menu, MenuDetails, Cart, Checkout, Orders, Tracking, Profile, Settings
    │   ├── admin/        # Dashboard, Menu CRUD, Orders, Users, Analytics, Profile, Settings
    │   └── staff/        # Dashboard, KitchenDisplay (KDS), Orders, OrderDetails, Profile, Settings
    ├── routes/
    │   ├── AppRoutes.jsx
    │   ├── ProtectedRoute.jsx
    │   └── RoleProtectedRoute.jsx
    ├── utils/
    │   ├── constants.js
    │   ├── formatters.js
    │   └── validators.js
    ├── App.jsx
    ├── main.jsx
    └── index.css
```

---

## Running the Application

### 1. Install Dependencies
```bash
cd frontend
npm install
```

### 2. Start Development Server
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 3. Production Build
```bash
npm run build
```

---

## User Roles & Credentials

Log in using the seed accounts pre-populated by the backend `DataInitializer`:

| Role | Email | Password | Initial Route |
|---|---|---|---|
| **Customer** | `customer@example.com` | `Customer@123` | `/customer/dashboard` |
| **Kitchen Staff** | `staff@example.com` | `Staff@123` | `/staff/dashboard` |
| **Admin** | `admin@example.com` | `Admin@123` | `/admin/dashboard` |
