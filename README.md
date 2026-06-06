# Grand Deluxe Hotel & Resorts | Premium Full Stack Management System

A production-ready, enterprise-grade Hotel Management System tailored for luxury hotel operations. This system handles guest room bookings, automated billing transaction invoices, online check-in/out, and operations logs for administrators and housekeeping staff.

Inspired by premium hotel brands like **Marriott** and **Taj**, the project utilizes **Angular** (with Angular Material components and Tailwind CSS) for its sleek client-side dashboard, backed by a robust **Node.js/Express.js** REST API and a normalized **MySQL** database.

---

## 📸 Interface Showcases

Here is a visual preview of what the application looks like when compiled and run locally:

### 1. Guest Room Booking Portal (Home Page)
The guest portal provides date selectors, guest counts, and premium cards listing available rooms with prices, capacities, and custom amenity tags. Selecting a room triggers the reservation checkout wizard.

![Guest Room Booking Portal](assets/images/hotel_home_page.png)

### 2. Admin & Staff Operations Panel
The operation panel shows key metrics (Total Occupancy, Active Bookings, Total Customer Registers, and Gross Revenue) alongside occupancy gauges, cleaning lists, and recent reservation data.

![Admin Operations Panel](assets/images/admin_dashboard.png)

---

## 🛠️ Tech Stack & Key Modules

* **Frontend**: Angular (Latest v19/v22), Angular Material, Tailwind CSS, Lucide Icons.
* **Backend**: Node.js, Express.js (MVC architecture), JWT, Bcrypt, Multer.
* **Database**: MySQL (optimized indexes on stay dates, roles, room statuses, and transaction codes).

---

## 💻 Step-by-Step Setup Guide (For Any Laptop)

Follow these directions to configure and run this project on any local machine or developer laptop from scratch.

### Prerequisites (Install These First)
1. **Node.js**: Download and install the LTS version from [nodejs.org](https://nodejs.org/). This will install both Node.js and NPM (Node Package Manager).
2. **MySQL Server**: Download and install MySQL Community Server (or utilize XAMPP / WampServer) from [mysql.com](https://dev.mysql.com/downloads/mysql/). Make sure you remember your MySQL password.

---

### Step 1: Set Up the Database
You only need to have the MySQL database server running! You do **not** need to manually import SQL files. 
* Our backend server has an **Automated DB Schema Initializer**. 
* On its first run, it will automatically connect, verify/create the `hotel_management` schema, construct all tables, and seed it with initial room configurations, coupons, and mock staff accounts.

---

### Step 2: Configure Backend Server Environment Variables
1. Open the project folder on your computer.
2. Navigate into the `backend/` directory.
3. Look for the file named `.env`. If it does not exist, copy `.env.example` and rename it to `.env`.
4. Open `.env` in any text editor (like VS Code or Notepad) and update your MySQL connection values:
   ```env
   PORT=5000
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_mysql_password_here # <-- Change this to your MySQL password
   DB_NAME=hotel_management
   DB_PORT=3306
   JWT_SECRET=supersecretkeyforhotelmanagementsystem12345!
   JWT_EXPIRE=24h
   ```

---

### Step 3: Install and Run the Backend API
1. Open your terminal/command prompt.
2. Navigate into the `backend` folder:
   ```bash
   cd backend
   ```
3. Install all necessary dependencies:
   ```bash
   npm install
   ```
4. Start the server in production mode:
   ```bash
   npm start
   ```
   *You should see output indicating that the database connection was established, tables were verified/created, sample data was seeded, and the server is listening on port 5000.*

---

### Step 4: Install and Run the Frontend Client
1. Open a **new, separate terminal** window (do not close the backend terminal).
2. Navigate into the `frontend` folder:
   ```bash
   cd frontend
   ```
3. Install all frontend Angular dependencies (use `--legacy-peer-deps` to ensure latest package compatibility):
   ```bash
   npm install --legacy-peer-deps
   ```
4. Start the development compile server:
   ```bash
   npm start
   ```
5. Once compiled successfully, open your browser and navigate to: **`http://localhost:4200`**

---

## 🔑 Developer Testing Logins

Use these pre-seeded logins (Password for all: `password123`) to test the role-based flows:

| Username | Role | Dashboard Views & Permitted Actions |
| :--- | :--- | :--- |
| `johndoe` | Customer | Room search, booking checkout, loyalty points balance, checking invoices, express check-in/out. |
| `receptionist1` | Receptionist | Front desk bookings registry, keycard claim triggers, check-in operations, and scanning booking QR code. |
| `manager1` | Manager | Housekeeping schedule assignments, cleaner status tracking, staff shift configurations directory. |
| `admin` | Admin | Total business oversight, financial reports tables, staff credentials CRUD, and deleting room units. |

---

## 📖 API Endpoints Reference

### 1. Authentication (`/api/auth`)
* `POST /register`: Registers a customer user profile.
* `POST /login`: Authenticates user and returns JWT Token.
* `GET /profile`: Fetches current profile (requires JWT).
* `PUT /profile`: Updates contact phone and address values.
* `POST /forgot-password`: Generates numeric verification code.
* `POST /reset-password`: Resets password using verification code.

### 2. Rooms Inventory (`/api/rooms`)
* `GET /`: Lists all room units (can be filtered by status and category).
* `GET /types`: Returns room types metadata (prices, capacity).
* `GET /search`: Returns available rooms (excludes overlapping reservation dates).
* `POST /`: Adds a new room unit (Admin/Manager).
* `PUT /:id`: Edits room status or number (Staff/Manager/Admin).
* `DELETE /:id`: Removes room unit (Admin/Manager).

### 3. Bookings (`/api/bookings`)
* `POST /`: Reserves a room unit (requires stay dates and room ID).
* `GET /history`: Lists reservations history for logged-in customer.
* `GET /all`: Returns all hotel stays bookings (Staff/Admin).
* `PUT /:id/status`: Updates stay status (`CheckedIn`, `CheckedOut`, `Cancelled`).
* `PUT /:id/check-in`: Performs online customer check-in.
* `PUT /:id/check-out`: Performs express customer check-out.
* `GET /verify/:token`: Validates guest stay QR code.

### 4. Billing Payments (`/api/payments`)
* `POST /`: Process checkout billing payment. Generates active invoice.
* `GET /history`: Returns billing history records.
* `GET /invoice/:booking_id`: Generates printable receipt slip details.

### 5. Housekeeping (`/api/housekeeping`)
* `GET /`: Lists active cleaning tasks list.
* `PUT /:id/assign`: Dispatches cleaner to room.
* `PUT /:id/status`: Updates status (`Dirty`, `In Progress`, `Cleaned`).
* `PUT /:id/inspect`: Submits manager inspection pass/fail.

### 6. Reports & Analytics (`/api/reports`)
* `GET /analytics`: Gross counters (revenues, stays, available rooms).
* `GET /revenue`: Monthly receipts revenue logs.
* `GET /occupancy`: Realtime occupancy percentage rate.
* `GET /staff-performance`: Housekeepers productivity logs.
