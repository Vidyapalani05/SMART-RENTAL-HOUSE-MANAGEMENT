# Smart Rental House Management System (Spring Boot + MySQL Backend)

## 📌 Project Overview
The **Smart Rental House Management System** is a complete full-stack web application designed for property owners and tenants. It features role-based access control, relational property listings, advanced multi-criteria filtering, automated rental request lifecycle tracking, and an algorithmic recommendation engine.

---

## 🛠️ Technology Stack
* **Language**: Java 17+
* **Framework**: Spring Boot 3.2.x
* **Database**: MySQL 8.0+
* **ORM & Persistence**: Spring Data JPA / Hibernate 6.x
* **Connection Pool**: HikariCP
* **API Style**: RESTful JSON API
* **Build Tool**: Apache Maven 3.8+

---

## 📂 Project Architecture & Package Structure
```text
smart-rental-backend/
├── pom.xml
├── README.md
├── database/
│   ├── schema.sql              # DDL: users, houses, rental_requests tables with indexes
│   └── data.sql                # DML: Seed users, houses, and rental requests
└── src/
    └── main/
        ├── resources/
        │   └── application.properties
        └── java/com/smartrental/
            ├── SmartRentalApplication.java
            ├── model/
            │   ├── User.java
            │   ├── House.java
            │   ├── RentalRequest.java
            │   └── Enums.java
            ├── repository/
            │   ├── UserRepository.java
            │   ├── HouseRepository.java
            │   └── RentalRequestRepository.java
            ├── service/
            │   ├── HouseService.java
            │   ├── RentalRequestService.java
            │   └── impl/
            │       ├── HouseServiceImpl.java
            │       └── RentalRequestServiceImpl.java
            ├── controller/
            │   ├── AuthController.java
            │   ├── HouseController.java
            │   ├── RentalRequestController.java
            │   └── RecommendationController.java
            └── exception/
                └── GlobalExceptionHandler.java
```

---

## 🚀 Step-by-Step Local Setup Guide

### 1. Configure MySQL Database
Open your terminal or MySQL Workbench and run:
```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/data.sql
```

### 2. Configure Database Credentials
Edit `src/main/resources/application.properties`:
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/smart_rental_db?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC
spring.datasource.username=root
spring.datasource.password=YOUR_MYSQL_PASSWORD
```

### 3. Build and Run the Spring Boot Server
```bash
mvn clean install
mvn spring-boot:run
```
The server will boot on `http://localhost:8080`.

---

## 🌐 Core REST API Endpoints

### 1. House Management
* `GET /api/houses` — List all properties
* `GET /api/houses/{id}` — Get single property details
* `GET /api/houses/owner/{ownerId}` — List houses owned by specific landlord
* `POST /api/houses/owner/{ownerId}` — Add new house
* `PUT /api/houses/{id}` — Update property details
* `DELETE /api/houses/{id}` — Delete property (cascades requests)
* `PATCH /api/houses/{id}/availability?isAvailable=false` — Toggle vacancy status

### 2. Search & Filtering
* `GET /api/houses/search?city=Bengaluru&bedrooms=2&minRent=15000&maxRent=40000&houseType=APARTMENT` — Dynamic JPA query

### 3. Rental Applications
* `POST /api/requests/tenant/{tenantId}` — Submit rental application
* `GET /api/requests/owner/{ownerId}` — View incoming tenant requests for owner
* `GET /api/requests/tenant/{tenantId}` — View submitted requests for tenant
* `PATCH /api/requests/{id}/status?status=ACCEPTED&ownerRemarks=Approved` — Accept/Reject request (Auto-updates house to occupied)

### 4. Smart Recommendations
* `GET /api/recommendations?maxBudget=35000&preferredBedrooms=2&preferredLocation=Bengaluru&preferredType=APARTMENT`
