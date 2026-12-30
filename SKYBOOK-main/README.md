# ✈️ SkyBook – Airline Flight Reservation System

A full-stack airline flight reservation platform built using **Java 21, Spring Boot, MySQL, React, and Vite**. SkyBook provides a complete flight booking experience with secure authentication, interactive seat selection, booking management, payment simulation, and administrative controls.

## 🚀 Tech Stack

| Layer | Technologies |
|---|---|
| Backend | Java 21, Spring Boot |
| Frontend | React, Vite, Axios |
| Database | MySQL |
| Authentication | JWT, Role-Based Authorization |
| Build Tool | Maven |

## ✨ Features

### 👤 User Management
- User registration and login
- JWT-based authentication
- Role-based authorization (USER / ADMIN)
- Profile management
- Password change functionality

### ✈️ Flight Management
- Search available flights
- Multi-criteria filtering
- Flight sorting
- Admin flight management

### 💺 Seat Selection & Booking
- Interactive 6-column cabin seat layout
- Pessimistic and optimistic locking
- Transactional booking process
- Unique PNR generation
- Payment simulation
- Printable e-tickets

### 📋 Booking Management
- Booking history
- Booking cancellation
- Refund calculation
- Transactional cancellation handling

### 🛠️ Admin Dashboard
- Manage flights
- Manage users
- Manage bookings
- Administrative dashboard

## 📁 Project Structure

```text
SKYBOOK-main/
│
├── filght/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/example/filght/
│   │   │   │   ├── bean/
│   │   │   │   ├── controller/
│   │   │   │   ├── dao/
│   │   │   │   ├── service/
│   │   │   │   ├── dto/
│   │   │   │   ├── config/
│   │   │   │   ├── security/
│   │   │   │   └── exception/
│   │   │   └── resources/
│   │   └── test/
│   ├── pom.xml
│   └── mvnw.cmd
│
└── frontend/
    ├── src/
    │   ├── api/
    │   ├── components/
    │   ├── context/
    │   ├── pages/
    │   └── utils/
    ├── package.json
    └── vite.config.js
```

## ⚙️ Installation & Setup

### Prerequisites

- Java 21
- Node.js and npm
- MySQL
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/ragavichandrasekaran14/skybook-airline-reservation.git
cd skybook-airline-reservation
```

### 2. Configure MySQL

Create the database:

```sql
CREATE DATABASE skybook_db;
```

Configure your database credentials using the environment variables and settings expected by the backend's `application.properties`.

Set your MySQL password as `MYSQL_PASSWORD`. Never commit actual database passwords or JWT secrets.

### 3. Run the Backend

Open a terminal:

```bash
cd SKYBOOK-main/filght
.\mvnw.cmd spring-boot:run
```

### 4. Run the Frontend

Open another terminal:

```bash
cd SKYBOOK-main/frontend
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

## 🔐 Security

- JWT-based authentication
- Role-based access control
- Secure password handling
- Protected application routes
- Environment-based configuration for sensitive credentials

## 🎯 Project Objective

SkyBook aims to provide a structured and user-friendly airline reservation experience by integrating modern frontend development, secure backend architecture, relational database management, and reliable booking transactions.

---

**Developed with Java, Spring Boot, React, and MySQL.**