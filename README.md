# HOSTEL SAATHI — Hostel Complaint Management System
## (React Upgrade & JavaScript Evaluation 2)

**HOSTEL SAATHI** is a modern, Apple-inspired Hostel Complaint Management System developed for university students to register, track, update, and review maintenance issues with full transparency.

Developed with:
- **Frontend Architecture:** React (Vite, Functional Components, JSX)
- **Routing:** React Router v6 (`react-router-dom`)
- **State Management:** React Context API (`AuthContext`, `ThemeContext`, `ToastContext`)
- **Persistence:** LocalStorage Service with robust JSON serialization.
- **Asynchronous Workflow:** JavaScript Promises (`new Promise()`, `resolve()`, `reject()`, `async/await`, `try/catch/finally`)
- **Design System:** Custom Apple Minimalist CSS with Dark/Light theme mode.

---

## 🚀 How to Run the Project Locally

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) (version 16 or newer) installed on your machine.

### Step 1: Navigate to the Project Directory
```bash
cd hostel-saathi
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Start the Development Server
```bash
npm run dev
```

### Step 4: Open in Your Browser
Open your browser and navigate to:
```
http://localhost:3000
```
*(or the URL displayed in your terminal)*

---

## 🔑 Pre-Configured Demo Evaluation Accounts

For college evaluation and testing multi-student data isolation:

| Student Name | Student Roll/ID | Demo Email | Demo Password | Hostel Room |
| :--- | :--- | :--- | :--- | :--- |
| **Aarav Sharma** | `HS2024-8849` | `aarav.sharma@hostel.edu` | `password123` | Block B, Room 304 |
| **Priya Patel** | `HS2024-9120` | `priya.patel@hostel.edu` | `password123` | Block D, Room 108 |

*Note: You can also register a brand new student account on the `/signup` page.*

---

## 📂 Project Directory Structure

```text
hostel-saathi/
├── public/
│   └── assets/
│       └── images/          # Image assets (hero.png, study.png, dining.png)
├── src/
│   ├── components/
│   │   ├── Captcha.jsx            # Interactive alphanumeric CAPTCHA generator
│   │   ├── ComplaintModal.jsx     # View, edit, and delete confirmation modal
│   │   ├── Footer.jsx             # Site-wide responsive footer
│   │   ├── Navbar.jsx             # Navigation bar with badges, theme, and user status
│   │   ├── NotificationDrawer.jsx # Sliding drawer with read/unread notifications
│   │   ├── ProtectedRoute.jsx     # Route guard redirecting unauthenticated users
│   │   └── Toast.jsx              # Floating toast notification system
│   ├── context/
│   │   ├── AuthContext.jsx        # Authentication and session state
│   │   ├── ThemeContext.jsx       # Dark/Light mode state
│   │   └── ToastContext.jsx       # Global toast dispatch system
│   ├── pages/
│   │   ├── Complaint.jsx          # New complaint submission (Promise-based)
│   │   ├── Contact.jsx            # Warden office contact & inquiry
│   │   ├── Dashboard.jsx          # Dynamic statistics & resolution charts
│   │   ├── Feedback.jsx           # 5-star rating for resolved complaints
│   │   ├── ForgotPassword.jsx     # Demo password update interface
│   │   ├── History.jsx            # Live search and multi-filtered complaint list
│   │   ├── Home.jsx               # Landing page with hero & features
│   │   ├── Profile.jsx            # Student profile details & password update
│   │   ├── SignIn.jsx             # Demo student login with CAPTCHA
│   │   └── SignUp.jsx             # New student registration with validation
│   ├── services/
│   │   ├── authService.js         # Authentication logic & credentials check
│   │   ├── complaintService.js    # CRUD logic & Promise simulation
│   │   └── storageService.js      # Safe LocalStorage serialization
│   ├── App.jsx                    # Root component with routing
│   ├── index.css                  # Complete Apple-inspired design styling
│   └── main.jsx                   # React DOM entry point
├── index.html                     # HTML5 template with Google Fonts & Font Awesome
├── package.json                   # Dependencies & build scripts
├── vite.config.js                 # Vite bundler configuration
└── README.md                      # Documentation & setup guide
```

---

## ⚡ JavaScript Concepts Demonstrated

1. **Variables & Scope:** `const`, `let`, block scoping.
2. **Data Types & Structures:** Primitive types, complex objects, and arrays.
3. **Array Methods:** `filter()`, `map()`, `find()`, `findIndex()`, `some()`, `reduce()`.
4. **Asynchronous JavaScript & Promises (Priority 7):**
   - Explicit `new Promise((resolve, reject) => { ... })` in `complaintService.js`.
   - `resolve()` called on successful validation and persistence.
   - `reject()` called on invalid input or simulated dispatch error.
   - `async / await` and `try / catch / finally` in `Complaint.jsx`.
   - UI loading spinner and disabled submit button preventing duplicate calls.
5. **Modern React:**
   - Functional Components & JSX
   - `useState` for local component state
   - `useEffect` for data loading and synchronization
   - `useContext` for shared state (Auth, Theme, Toasts)
   - `react-router-dom` v6 for client-side routing & route protection
  
   ---

## ✨ Key Features

* **Student Authentication & Guards:** Demo login with interactive CAPTCHA (`Captcha.jsx`), new student sign-up (`SignUp.jsx`), and route protection (`ProtectedRoute.jsx`) with per-student data isolation.
* **Complaint Lifecycle:** Submit complaints via Promise-simulated workflows (`Complaint.jsx`), browse or filter past issues (`History.jsx`), and view, edit, or delete entries (`ComplaintModal.jsx`).
* **Insights & Feedback:** Track live complaint stats and resolution charts on `Dashboard.jsx`, view real-time alerts in `NotificationDrawer.jsx`, and rate resolved issues on `Feedback.jsx`.
* **Personalization & Support:** Toggle dark/light mode (`ThemeContext.jsx`), update profile/password details (`Profile.jsx` / `ForgotPassword.jsx`), and reach the warden's office (`Contact.jsx`).
"# HOSTEL-SAATHI-FINAL-EVAL" 
