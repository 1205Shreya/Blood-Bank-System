# LifeFlow – Blood Bank Management System

A full-stack web application for managing blood bank operations including donor management, blood inventory, and analytics.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Node.js 18+, Express 4, MongoDB Atlas (Mongoose 7) |
| Auth | JWT (jsonwebtoken), bcryptjs |
| Security | helmet, express-rate-limit, express-validator, CORS |
| Frontend | Bootstrap 5.3, Chart.js 4.4, Font Awesome 6.5 |

---

## Prerequisites

- **Node.js** v18+ ([nodejs.org](https://nodejs.org))
- **MongoDB Atlas** account ([mongodb.com/atlas](https://www.mongodb.com/atlas)) — free M0 cluster works fine
- A browser and a static file server (VS Code Live Server recommended)

---

## Installation

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd BloodBank
```

### 2. Install backend dependencies

```bash
cd backend
npm install
```

### 3. Configure environment variables

Edit `backend/.env`:

```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/lifeflow?retryWrites=true&w=majority
JWT_SECRET=change_this_to_a_long_random_string_in_production
JWT_EXPIRE=7d
```

Replace the `MONGODB_URI` with your actual Atlas connection string.

### 4. Start the backend server

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

The API will be available at `http://localhost:5000`.

### 5. Serve the frontend

Open the `frontend/` folder with **VS Code Live Server** (right-click `pages/index.html` → "Open with Live Server").

Default Live Server URL: `http://127.0.0.1:5500`

---

## First Run – Create Admin Account

The system does not auto-seed an admin user. After starting the backend, run this one-time command to create an admin (replace values as needed):

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Admin","email":"admin@lifeflow.com","password":"Admin@123","role":"donor"}'
```

Then manually update the role to `admin` in MongoDB Atlas dashboard (set `role` field to `"admin"`).

Alternatively, use MongoDB Compass or Atlas Data Explorer to insert a user document directly with `role: "admin"`.

---

## Project Structure

```
BloodBank/
├── backend/
│   ├── config/
│   │   └── db.js               # MongoDB connection + blood stock seeding
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── donorController.js
│   │   ├── donationController.js
│   │   ├── stockController.js
│   │   ├── reportController.js
│   │   └── requestController.js # Restored request logic
│   ├── middleware/
│   │   ├── authMiddleware.js    # JWT verification
│   │   └── roleMiddleware.js    # Role-based access control
│   ├── models/
│   │   ├── User.js
│   │   ├── Donor.js
│   │   ├── Donation.js
│   │   ├── BloodStock.js
│   │   ├── BloodRequest.js # Restored request model
│   │   └── BloodIssue.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── donorRoutes.js
│   │   ├── donationRoutes.js
│   │   ├── stockRoutes.js
│   │   ├── reportRoutes.js
│   │   └── requestRoutes.js
│   ├── utils/
│   │   └── validators.js
│   ├── .env
│   ├── package.json
│   └── server.js
└── frontend/
    ├── admin/
    │   ├── dashboard.html
    │   ├── manage_donors.html
    │   ├── manage_stock.html
    │   ├── manage_requests.html # Restored request management
    │   ├── donation_records.html
    │   └── reports.html
    ├── donor/
    │   ├── donor_dashboard.html
    │   ├── donation_history.html
    │   └── update_profile.html
    ├── pages/
    │   ├── index.html
    │   ├── login.html
    │   ├── register.html
    │   ├── find_blood.html
    │   ├── request_blood.html  # Public blood request form
    │   ├── about.html
    │   └── contact.html
    ├── public/
    │   ├── css/style.css
    │   └── js/api.js
    └── staff/
        ├── add_donation.html
        └── issue_blood.html
```

---

## API Endpoints Summary

### Auth — `/api/auth`
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/register` | Public | Register new donor |
| POST | `/login` | Public | Login, returns JWT |
| GET | `/me` | Protected | Get current user |
| GET | `/users` | Admin | List all users |
| POST | `/create-staff` | Admin | Create staff account |

### Donors — `/api/donors`
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/search/bloodgroup?bloodGroup=A+` | Public | Search donors by blood group |
| GET | `/` | Protected | List all donors (paginated) |
| POST | `/` | Protected | Create donor |
| GET | `/:id` | Protected | Get donor by ID |
| PUT | `/:id` | Protected | Update donor |
| DELETE | `/:id` | Admin | Delete donor |

### Donations — `/api/donations`
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/` | Protected | All donations |
| POST | `/` | Protected | Record donation |
| GET | `/donor/:donorId` | Protected | Donor's donations |
| PUT | `/:id/screening` | Protected | Update screening results |

### Blood Stock — `/api/stock`
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/` | Public | All blood group stock |
| GET | `/alerts/low` | Protected | Blood groups below 10 units |
| GET | `/:bloodGroup` | Public | Stock for specific group |
| PUT | `/:bloodGroup` | Admin | Update stock manually |


### Reports — `/api/reports`
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/dashboard` | Admin/Staff | Dashboard stats |
| GET | `/blood-distribution` | Admin/Staff | Donations by blood group |
| GET | `/monthly-donations?year=2024` | Admin/Staff | Monthly chart data |
| GET | `/blood-usage` | Admin/Staff | Issued units by blood group |
| GET | `/full?startDate=&endDate=` | Admin/Staff | Full period report |

##### Blood Requests — `/api/requests`
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/` | Public | Submit new blood request |
| GET | `/` | Admin/Staff | List all requests |
| GET | `/:id` | Admin/Staff | Get request details |
| PUT | `/:id/status` | Admin/Staff | Update status (Approved/Rejected) |
| POST | `/:id/issue` | Admin/Staff | Issue blood against request |
| GET | `/issues/all` | Admin/Staff | View all issuance records |

---

## User Roles

| Role | Capabilities |
|------|-------------|
| **Admin** | Full access: manage donors, stock, requests, users, reports |
| **Staff** | Access equivalent to Admin: Manage donors, stock, requests, record donations, issue blood |
| **Donor** | View own dashboard, donation history, update own profile |

---

## Blood Eligibility Rules

- Donors must wait **90 days** between each donation
- Age must be **18–65**
- Donation is blocked until screening is passed (stock only increases after passing)
- If screening status changes from Passed → Failed, units are automatically deducted from stock

---

## Security Features

- Passwords hashed with bcrypt (salt rounds: 12)
- JWT tokens expire in 7 days
- Rate limiting: 200 requests per 15 minutes per IP
- Helmet.js HTTP security headers
- Input validation on all write endpoints (express-validator)
- Admin role cannot be self-registered (forced to donor on public register)
- CORS restricted to configured frontend origins

---

## Development Notes

- Blood stock is initialized automatically on first server start (8 blood groups, 0 units each)
- The `lf_token` and `lf_user` keys in `localStorage` store the active session
- Charts use Chart.js 4.4.0 loaded from CDN
- `frontend/public/js/api.js` is the single source of truth for all API calls
