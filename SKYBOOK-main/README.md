# SKYBOOK

Full Stack Airline Flight Reservation System built with **Java 21 + Spring Boot**, **MySQL**, and **React + Vite**.

## Project Structure

- `filght/` — Spring Boot backend (`com.example.filght` with `bean/`, `controller/`, `dao/`, `service/`, `dto/`, `config/`, `security/`, `exception/`)
- `frontend/` — React + Vite + Axios frontend

## Features

- JWT Authentication & Role-Based Authorization (`USER`, `ADMIN`)
- User Registration, Login, Profile Management, and Password Change
- Flight Search, Multi-Criteria Filtering, and Sorting
- Interactive 6-Column Cabin Seat Selection with Pessimistic & Optimistic Locking
- Transactional Flight Booking, Unique PNR Generation, Payment Simulation, and Printable E-Tickets
- Booking History & Transactional Cancellations with Refund Calculation
- Admin Dashboard, Manage Flights, Manage Users, and Manage Bookings

## Local Setup

1. Create MySQL database `skybook_db` (or let Spring Boot auto-create it).
2. Configure `MYSQL_PASSWORD` environment variable (or create `filght/src/main/resources/application-local.properties` with `spring.datasource.password=<your_password>`).
3. Run Backend:
   ```powershell
   cd filght
   ./mvnw.cmd spring-boot:run
   ```
4. Run Frontend:
   ```powershell
   cd frontend
   npm install
   npm run dev
   ```
