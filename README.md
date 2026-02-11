# Departmental Timetable and Notice Portal

**Course:** ICT303 – Software Development Techniques  
**Group:** 8  

## 1. Project Overview
The **Departmental Timetable and Notice Portal** is a specialized web application developed to digitize academic communication within the Department of Information and Communication Engineering. It eliminates the reliance on physical notice boards by providing a centralized, real-time platform accessible to all students and staff.

The system features a **Role-Based Access Control (RBAC)** architecture, ensuring that Students can easily access resources while Staff maintain secure control over content management.

### Key Features
* **Secure Authentication:** Custom passkey verification system to automatically assign **Student** or **Staff** roles during registration.
* **Smart Dashboard:**
    * **Student View (Green Theme):** Focuses on consumption (Timetables, Notices).
    * **Staff View (Purple Theme):** Includes administrative tools (Upload, Admin Panel).
    * **Live Notifications:** The dashboard automatically fetches and displays the latest urgent notice.
* **Dynamic Timetable:**
    * **Filtering:** Students see schedules specific to their level (100L–500L).
    * **PDF Export:** Built-in functionality to download weekly schedules for offline viewing.
* **Real-Time Notice Board:** Announcements are instantly synchronized across all devices using Firestore listeners.
* **Admin Page (Staff Only):** A dedicated control room for managing registered users, removing outdated content, and visualizing system statistics.
* **Safety Mechanisms:** Includes "Self-Destruct Protection" to prevent staff from accidentally deleting their own accounts.

---

## 2. Technology Stack
* **Frontend:** React.js (Vite)
* **Styling:** Tailwind CSS (Responsive Design)
* **Backend:** Google Firebase (Authentication & Cloud Firestore)
* **Routing:** React Router DOM (Protected Routes)
* **Utilities:** jsPDF (for PDF generation)

---

## 3. Installation & Setup Guide
To run this project locally for marking or development purposes:

### Prerequisites
* Node.js (v18 or higher)
* Git

### Steps
1.  **Clone the Repository**
    ```bash
    git clone [https://github.com/T-sam08/department-portal-group8.git](https://github.com/T-sam08/department-portal-group8.git)
    cd department-portal-group8

2.  **Install Dependencies**
    ```bash
    npm install
    ```

3.  **Run the Application**
    ```bash
    npm run dev
    ```
    The application will launch at `http://localhost:5173`.

---

## 4. User Manual (How to Test)
Since the application uses Role-Based Access, use the following credentials or passkeys to test different views:

### **Scenario A: Registering as a Student**
1.  Go to the **Sign Up** page.
2.  Enter Name, Email, and Password.
3.  **CRITICAL:** Enter the Department Passkey: `ICE2026`
4.  *Result:* You will be redirected to the **Student Dashboard** (Green UI). You **cannot** see the Upload or Admin buttons.

### **Scenario B: Registering as Staff**
1.  Go to the **Sign Up** page.
2.  Enter Name, Email, and Password.
3.  **CRITICAL:** Enter the Staff Passkey: `ICE STAFF`
4.  *Result:* You will be redirected to the **Staff Dashboard** (Purple UI). You **will** see "Quick Upload" and "Admin Panel" options.

---

## 5. Folder Structure
The codebase follows a modular React architecture:

```text
src/
├── components/         # Core application pages
│   ├── Login.jsx       # Auth logic (Handles Passkey verification)
│   ├── Dashboard.jsx   # Smart Dashboard with Sidebar & Notification logic
│   ├── Timetable.jsx   # Schedule display, Search, and PDF Download
│   ├── Notices.jsx     # Public notice feed
│   ├── Upload.jsx      # (Staff Only) Form to add Timetables/Notices
│   └── Admin.jsx       # (Staff Only) User management & Delete logic
│
├── firebase/
│   └── firebase.js     # Database configuration
│
├── App.jsx             # Main Router & Security Wrapper (AdminProtectedRoute)
├── main.jsx            # Entry point
└── index.css           # Tailwind global styles

```


---


## 6. Screenshots

### 1. Login Page
![Login Page](screenshots/login.png)

### 2. Student Dashboard
![Student Dashboard](screenshots/dashboard.png)

### 3. Timetable View
![Timetable View](screenshots/timetable.png)

### 4. Admin Panel
![Admin Panel](screenshots/admin.png)
