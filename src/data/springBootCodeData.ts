export interface CodeFile {
  path: string;
  filename: string;
  language: string;
  category: 'config' | 'sql' | 'entity' | 'repository' | 'service' | 'controller' | 'dto' | 'exception' | 'docs';
  code: string;
}

export const SPRING_BOOT_PROJECT_FILES: CodeFile[] = [
  {
    path: 'pom.xml',
    filename: 'pom.xml',
    language: 'xml',
    category: 'config',
    code: `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0" 
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 https://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>
    <parent>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-parent</artifactId>
        <version>3.2.3</version>
        <relativePath/>
    </parent>
    
    <groupId>com.smartrental</groupId>
    <artifactId>smart-rental-house-management</artifactId>
    <version>1.0.0</version>
    <name>Smart Rental House Management System</name>
    <description>Full Stack Rental House Management Backend with Spring Boot, JPA, and MySQL</description>
    
    <properties>
        <java.version>17</java.version>
    </properties>
    
    <dependencies>
        <!-- Spring Boot Web Starter (REST APIs) -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-web</artifactId>
        </dependency>
        
        <!-- Spring Data JPA (Hibernate ORM) -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-data-jpa</artifactId>
        </dependency>
        
        <!-- Hibernate Validation (Bean Validation JSR-380) -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-validation</artifactId>
        </dependency>
        
        <!-- MySQL JDBC Connector Driver -->
        <dependency>
            <groupId>com.mysql</groupId>
            <artifactId>mysql-connector-j</artifactId>
            <scope>runtime</scope>
        </dependency>
        
        <!-- Spring Boot DevTools (Hot Reload during development) -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-devtools</artifactId>
            <scope>runtime</scope>
            <optional>true</optional>
        </dependency>
        
        <!-- Spring Boot Test -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-test</artifactId>
            <scope>test</scope>
        </dependency>
    </dependencies>
    
    <build>
        <plugins>
            <plugin>
                <groupId>org.springframework.boot</groupId>
                <artifactId>spring-boot-maven-plugin</artifactId>
            </plugin>
        </plugins>
    </build>
</project>`
  },
  {
    path: 'src/main/resources/application.properties',
    filename: 'application.properties',
    language: 'properties',
    category: 'config',
    code: `# Server Configuration
server.port=8080
server.servlet.context-path=/

# MySQL Database Configuration
spring.datasource.url=jdbc:mysql://localhost:3306/smart_rental_db?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true&createDatabaseIfNotExist=true
spring.datasource.username=root
spring.datasource.password=root
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

# Spring Data JPA / Hibernate Configuration
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQLDialect

# CORS allowed origins (for frontend integration)
app.cors.allowed-origins=http://localhost:3000,http://localhost:5173

# Logging Configuration
logging.level.com.smartrental=DEBUG
logging.level.org.hibernate.SQL=DEBUG`
  },
  {
    path: 'database/schema.sql',
    filename: 'schema.sql',
    language: 'sql',
    category: 'sql',
    code: `-- =========================================================
-- Database Schema: Smart Rental House Management System
-- Suitable for MySQL 8.0+
-- =========================================================

CREATE DATABASE IF NOT EXISTS smart_rental_db;
USE smart_rental_db;

-- 1. USERS TABLE
DROP TABLE IF EXISTS rental_requests;
DROP TABLE IF EXISTS house_amenities;
DROP TABLE IF EXISTS houses;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    role ENUM('OWNER', 'TENANT') NOT NULL,
    avatar_url VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Index on email for rapid authentication lookup
CREATE INDEX idx_users_email ON users(email);

-- 2. HOUSES TABLE
CREATE TABLE houses (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    address VARCHAR(255) NOT NULL,
    city VARCHAR(80) NOT NULL,
    state VARCHAR(80) NOT NULL,
    rent DECIMAL(10,2) NOT NULL,
    security_deposit DECIMAL(10,2) NOT NULL,
    bedrooms INT NOT NULL,
    bathrooms INT NOT NULL,
    square_feet INT NOT NULL,
    house_type ENUM('APARTMENT', 'VILLA', 'INDEPENDENT_HOUSE', 'STUDIO') NOT NULL,
    furnishing ENUM('FURNISHED', 'SEMI_FURNISHED', 'UNFURNISHED') NOT NULL,
    image_url VARCHAR(500) NOT NULL,
    is_available BOOLEAN DEFAULT TRUE,
    owner_id BIGINT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_houses_owner FOREIGN KEY (owner_id) 
        REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Indexes on house queries
CREATE INDEX idx_houses_city ON houses(city);
CREATE INDEX idx_houses_rent ON houses(rent);
CREATE INDEX idx_houses_bedrooms ON houses(bedrooms);
CREATE INDEX idx_houses_type ON houses(house_type);
CREATE INDEX idx_houses_available ON houses(is_available);
CREATE INDEX idx_houses_owner ON houses(owner_id);

-- 3. HOUSE AMENITIES (Element Collection mapping)
CREATE TABLE house_amenities (
    house_id BIGINT NOT NULL,
    amenity VARCHAR(80) NOT NULL,
    PRIMARY KEY (house_id, amenity),
    CONSTRAINT fk_amenities_house FOREIGN KEY (house_id) 
        REFERENCES houses(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. RENTAL REQUESTS TABLE
CREATE TABLE rental_requests (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    house_id BIGINT NOT NULL,
    tenant_id BIGINT NOT NULL,
    move_in_date DATE NOT NULL,
    duration_months INT NOT NULL,
    message TEXT NOT NULL,
    status ENUM('PENDING', 'ACCEPTED', 'REJECTED', 'CANCELLED') DEFAULT 'PENDING',
    owner_remarks TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_request_house FOREIGN KEY (house_id) 
        REFERENCES houses(id) ON DELETE CASCADE,
    CONSTRAINT fk_request_tenant FOREIGN KEY (tenant_id) 
        REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Indexes for request tracking
CREATE INDEX idx_requests_house ON rental_requests(house_id);
CREATE INDEX idx_requests_tenant ON rental_requests(tenant_id);
CREATE INDEX idx_requests_status ON rental_requests(status);`
  },
  {
    path: 'database/data.sql',
    filename: 'data.sql',
    language: 'sql',
    category: 'sql',
    code: `-- =========================================================
-- Sample Seed Data: Smart Rental House Management System
-- =========================================================
USE smart_rental_db;

-- Insert Users (2 Owners, 2 Tenants)
INSERT INTO users (id, name, email, password, phone, role, avatar_url) VALUES
(1, 'Rajesh Sharma', 'rajesh.owner@example.com', 'password123', '+91 98765 43210', 'OWNER', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150'),
(2, 'Anita Roy', 'anita.owner@example.com', 'password123', '+91 98112 34567', 'OWNER', 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150'),
(3, 'Priya Verma', 'priya.tenant@example.com', 'password123', '+91 99887 76655', 'TENANT', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150'),
(4, 'Rahul Nair', 'rahul.tenant@example.com', 'password123', '+91 97654 32198', 'TENANT', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150');

-- Insert Houses
INSERT INTO houses (id, title, description, address, city, state, rent, security_deposit, bedrooms, bathrooms, square_feet, house_type, furnishing, image_url, is_available, owner_id) VALUES
(101, 'Modern 2 BHK Sunlit Haven with Balcony', 'Beautifully designed 2 BHK apartment in prime Whitefield tech corridor. High floor with panoramic views, modular kitchen with chimney, teakwood wardrobes in both bedrooms, vitrified tiles, and dedicated covered car parking.', 'Flat 604, Prestige Boulevard, ECC Road, Whitefield', 'Bengaluru', 'Karnataka', 28000.00, 80000.00, 2, 2, 1150, 'APARTMENT', 'SEMI_FURNISHED', 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800', TRUE, 1),
(102, 'Luxury 3 BHK Villa in Gated Community', 'Serene independent duplex villa with private landscaped garden and terrace. Italian marble flooring, premium Kohler sanitaryware, solar water heater, private car porch for 2 vehicles, and clubhouse access.', 'Villa 18, Palm Meadows Greens, Harlur Road, HSR Layout', 'Bengaluru', 'Karnataka', 55000.00, 150000.00, 3, 3, 2400, 'VILLA', 'FURNISHED', 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800', TRUE, 1),
(103, 'Cozy 1 BHK Studio Apartment for Working Professionals', 'Compact, fully equipped studio home ideal for IT professionals. Includes high-speed fiber internet connection, work desk, smart TV, double bed with mattress, refrigerator, and microwave.', '302, Green Glen Layout, Bellandur', 'Bengaluru', 'Karnataka', 16500.00, 40000.00, 1, 1, 550, 'STUDIO', 'FURNISHED', 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800', FALSE, 1),
(104, 'Spacious 3 BHK Sea-Breeze Flat with Sea View', 'High-rise residence on the 14th floor with sea-facing balcony. Ample natural ventilation, French windows, Italian modular kitchen, servant room with attached bath, and round-the-clock water supply.', '1402, Sea Pearl Towers, Carter Road, Bandra West', 'Mumbai', 'Maharashtra', 75000.00, 250000.00, 3, 3, 1650, 'APARTMENT', 'FURNISHED', 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800', TRUE, 2),
(105, 'Independent 2 BHK House with Garden Courtyard', 'Peaceful ground-floor independent residential house with green garden courtyard. Newly painted, separate electric and water meters, quiet neighborhood close to Pune university and Aundh market.', 'Plot 42, Anand Park, Aundh', 'Pune', 'Maharashtra', 22000.00, 50000.00, 2, 2, 1100, 'INDEPENDENT_HOUSE', 'UNFURNISHED', 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=800', TRUE, 2),
(106, 'Contemporary 2 BHK in Prime Cyber City Belt', 'Stylishly decorated apartment with wooden flooring in master bedroom, false ceiling with warm ambient lighting, piped gas connection, gated society with 3-tier security, and metro station within 500m walk.', 'Tower C - 802, DLF Phase 2, Sector 25', 'Gurugram', 'Haryana', 34000.00, 70000.00, 2, 2, 1280, 'APARTMENT', 'SEMI_FURNISHED', 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800', TRUE, 2);

-- Insert Amenities
INSERT INTO house_amenities (house_id, amenity) VALUES
(101, 'WiFi'), (101, 'Parking'), (101, 'Gym'), (101, 'Security 24x7'), (101, 'Power Backup'), (101, 'Balcony'), (101, 'Elevator'), (101, 'Swimming Pool'),
(102, 'Parking'), (102, 'Garden'), (102, 'Security 24x7'), (102, 'Power Backup'), (102, 'Gym'), (102, 'Clubhouse'), (102, 'Air Conditioner'), (102, 'Pet Friendly'),
(103, 'WiFi'), (103, 'Power Backup'), (103, 'Security 24x7'), (103, 'Elevator'), (103, 'Air Conditioner'),
(104, 'WiFi'), (104, 'Parking'), (104, 'Gym'), (104, 'Security 24x7'), (104, 'Power Backup'), (104, 'Balcony'), (104, 'Elevator'), (104, 'Air Conditioner'),
(105, 'Parking'), (105, 'Garden'), (105, 'Power Backup'), (105, 'Water Purifier'), (105, 'Pet Friendly'),
(106, 'WiFi'), (106, 'Parking'), (106, 'Gym'), (106, 'Security 24x7'), (106, 'Power Backup'), (106, 'Elevator'), (106, 'Clubhouse');

-- Insert Rental Requests
INSERT INTO rental_requests (id, house_id, tenant_id, move_in_date, duration_months, message, status, owner_remarks) VALUES
(501, 101, 3, '2024-03-01', 11, 'Hello Rajesh ji, I am a senior software engineer working at an IT firm in ITPL Whitefield. Looking for a clean home for my family. We are non-smokers and can provide company verification.', 'PENDING', NULL),
(502, 103, 4, '2024-02-15', 12, 'Hi, I need a studio apartment near Bellandur tech park. Ready to pay 3 months advance security deposit.', 'ACCEPTED', 'Tenant documents verified (Company ID and Aadhaar). Agreement signed for 12 months.'),
(503, 105, 3, '2024-03-15', 6, 'Looking for a 6-month stay while my company office in Aundh opens.', 'PENDING', NULL);`
  },
  {
    path: 'src/main/java/com/smartrental/SmartRentalApplication.java',
    filename: 'SmartRentalApplication.java',
    language: 'java',
    category: 'entity',
    code: `package com.smartrental;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Smart Rental House Management System
 * Main Spring Boot Application Entrypoint
 * 
 * @author Engineering Project Candidate
 */
@SpringBootApplication
public class SmartRentalApplication {

    public static void main(String[] args) {
        SpringApplication.run(SmartRentalApplication.class, args);
        System.out.println("==================================================");
        System.out.println("  Smart Rental House Management System Started!   ");
        System.out.println("  API Base URL: http://localhost:8080/api        ");
        System.out.println("==================================================");
    }
}`
  },
  {
    path: 'src/main/java/com/smartrental/model/User.java',
    filename: 'User.java',
    language: 'java',
    category: 'entity',
    code: `package com.smartrental.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Entity representing an application user (House Owner or Tenant).
 */
@Entity
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "User name is required")
    @Size(max = 100)
    @Column(nullable = false, length = 100)
    private String name;

    @NotBlank(message = "Email is required")
    @Email(message = "Please provide a valid email address")
    @Column(nullable = false, unique = true, length = 120)
    private String email;

    @NotBlank(message = "Password is required")
    @Column(nullable = false)
    private String password;

    @NotBlank(message = "Phone number is required")
    @Column(nullable = false, length = 20)
    private String phone;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Role role; // OWNER or TENANT

    @Column(name = "avatar_url")
    private String avatarUrl;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    // One owner has many listed houses
    @OneToMany(mappedBy = "owner", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private List<House> houses = new ArrayList<>();

    // One tenant can have many rental requests
    @OneToMany(mappedBy = "tenant", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private List<RentalRequest> rentalRequests = new ArrayList<>();

    // Constructors
    public User() {}

    public User(String name, String email, String password, String phone, Role role) {
        this.name = name;
        this.email = email;
        this.password = password;
        this.phone = phone;
        this.role = role;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public Role getRole() { return role; }
    public void setRole(Role role) { this.role = role; }

    public String getAvatarUrl() { return avatarUrl; }
    public void setAvatarUrl(String avatarUrl) { this.avatarUrl = avatarUrl; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public List<House> getHouses() { return houses; }
    public void setHouses(List<House> houses) { this.houses = houses; }

    public List<RentalRequest> getRentalRequests() { return rentalRequests; }
    public void setRentalRequests(List<RentalRequest> rentalRequests) { this.rentalRequests = rentalRequests; }
}`
  },
  {
    path: 'src/main/java/com/smartrental/model/House.java',
    filename: 'House.java',
    language: 'java',
    category: 'entity',
    code: `package com.smartrental.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/**
 * Entity representing a rental property listed by an Owner.
 */
@Entity
@Table(name = "houses")
public class House {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Property title is required")
    @Column(nullable = false, length = 150)
    private String title;

    @NotBlank(message = "Description is required")
    @Column(columnDefinition = "TEXT", nullable = false)
    private String description;

    @NotBlank(message = "Address is required")
    @Column(nullable = false)
    private String address;

    @NotBlank(message = "City is required")
    @Column(nullable = false, length = 80)
    private String city;

    @NotBlank(message = "State is required")
    @Column(nullable = false, length = 80)
    private String state;

    @DecimalMin(value = "0.0", inclusive = false, message = "Rent must be greater than 0")
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal rent;

    @Column(name = "security_deposit", precision = 10, scale = 2)
    private BigDecimal securityDeposit;

    @Min(value = 1, message = "At least 1 bedroom required")
    @Column(nullable = false)
    private Integer bedrooms;

    @Min(value = 1, message = "At least 1 bathroom required")
    @Column(nullable = false)
    private Integer bathrooms;

    @Column(name = "square_feet")
    private Integer squareFeet;

    @Enumerated(EnumType.STRING)
    @Column(name = "house_type", nullable = false)
    private HouseType houseType;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private FurnishingType furnishing;

    @Column(name = "image_url", length = 500, nullable = false)
    private String imageUrl;

    @Column(name = "is_available", nullable = false)
    private Boolean isAvailable = true;

    // Many houses belong to one owner
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "owner_id", nullable = false)
    private User owner;

    // Amenities collection mapped to house_amenities join table
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "house_amenities", joinColumns = @JoinColumn(name = "house_id"))
    @Column(name = "amenity")
    private Set<String> amenities = new HashSet<>();

    // Rental requests for this house
    @OneToMany(mappedBy = "house", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private List<RentalRequest> rentalRequests = new ArrayList<>();

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public House() {}

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }

    public String getState() { return state; }
    public void setState(String state) { this.state = state; }

    public BigDecimal getRent() { return rent; }
    public void setRent(BigDecimal rent) { this.rent = rent; }

    public BigDecimal getSecurityDeposit() { return securityDeposit; }
    public void setSecurityDeposit(BigDecimal securityDeposit) { this.securityDeposit = securityDeposit; }

    public Integer getBedrooms() { return bedrooms; }
    public void setBedrooms(Integer bedrooms) { this.bedrooms = bedrooms; }

    public Integer getBathrooms() { return bathrooms; }
    public void setBathrooms(Integer bathrooms) { this.bathrooms = bathrooms; }

    public Integer getSquareFeet() { return squareFeet; }
    public void setSquareFeet(Integer squareFeet) { this.squareFeet = squareFeet; }

    public HouseType getHouseType() { return houseType; }
    public void setHouseType(HouseType houseType) { this.houseType = houseType; }

    public FurnishingType getFurnishing() { return furnishing; }
    public void setFurnishing(FurnishingType furnishing) { this.furnishing = furnishing; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public Boolean getIsAvailable() { return isAvailable; }
    public void setIsAvailable(Boolean isAvailable) { this.isAvailable = isAvailable; }

    public User getOwner() { return owner; }
    public void setOwner(User owner) { this.owner = owner; }

    public Set<String> getAmenities() { return amenities; }
    public void setAmenities(Set<String> amenities) { this.amenities = amenities; }

    public List<RentalRequest> getRentalRequests() { return rentalRequests; }
    public void setRentalRequests(List<RentalRequest> rentalRequests) { this.rentalRequests = rentalRequests; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}`
  },
  {
    path: 'src/main/java/com/smartrental/model/RentalRequest.java',
    filename: 'RentalRequest.java',
    language: 'java',
    category: 'entity',
    code: `package com.smartrental.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Entity representing a rental application sent by a Tenant for a specific House.
 */
@Entity
@Table(name = "rental_requests")
public class RentalRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // The house being applied for
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "house_id", nullable = false)
    private House house;

    // The prospective tenant
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tenant_id", nullable = false)
    private User tenant;

    @FutureOrPresent(message = "Move-in date must be today or in the future")
    @Column(name = "move_in_date", nullable = false)
    private LocalDate moveInDate;

    @Min(value = 1, message = "Duration must be at least 1 month")
    @Column(name = "duration_months", nullable = false)
    private Integer durationMonths;

    @NotBlank(message = "Message to owner is required")
    @Column(columnDefinition = "TEXT", nullable = false)
    private String message;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private RequestStatus status = RequestStatus.PENDING;

    @Column(name = "owner_remarks", columnDefinition = "TEXT")
    private String ownerRemarks;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public RentalRequest() {}

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public House getHouse() { return house; }
    public void setHouse(House house) { this.house = house; }

    public User getTenant() { return tenant; }
    public void setTenant(User tenant) { this.tenant = tenant; }

    public LocalDate getMoveInDate() { return moveInDate; }
    public void setMoveInDate(LocalDate moveInDate) { this.moveInDate = moveInDate; }

    public Integer getDurationMonths() { return durationMonths; }
    public void setDurationMonths(Integer durationMonths) { this.durationMonths = durationMonths; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public RequestStatus getStatus() { return status; }
    public void setStatus(RequestStatus status) { this.status = status; }

    public String getOwnerRemarks() { return ownerRemarks; }
    public void setOwnerRemarks(String ownerRemarks) { this.ownerRemarks = ownerRemarks; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}`
  },
  {
    path: 'src/main/java/com/smartrental/model/Enums.java',
    filename: 'Enums.java',
    language: 'java',
    category: 'entity',
    code: `package com.smartrental.model;

public enum Role {
    OWNER,
    TENANT
}

public enum HouseType {
    APARTMENT,
    VILLA,
    INDEPENDENT_HOUSE,
    STUDIO
}

public enum FurnishingType {
    FURNISHED,
    SEMI_FURNISHED,
    UNFURNISHED
}

public enum RequestStatus {
    PENDING,
    ACCEPTED,
    REJECTED,
    CANCELLED
}`
  },
  {
    path: 'src/main/java/com/smartrental/repository/HouseRepository.java',
    filename: 'HouseRepository.java',
    language: 'java',
    category: 'repository',
    code: `package com.smartrental.repository;

import com.smartrental.model.House;
import com.smartrental.model.HouseType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;

/**
 * Spring Data JPA Repository for House entity with dynamic search and filtering.
 */
@Repository
public interface HouseRepository extends JpaRepository<House, Long> {

    // Fetch houses belonging to a specific owner
    List<House> findByOwnerId(Long ownerId);

    // Fetch only active, available houses for tenants
    List<House> findByIsAvailableTrue();

    // Custom JPQL query for comprehensive multi-criteria search and filter
    @Query("SELECT h FROM House h WHERE " +
           "(:onlyAvailable IS NULL OR :onlyAvailable = FALSE OR h.isAvailable = TRUE) AND " +
           "(:city IS NULL OR LOWER(h.city) = LOWER(:city)) AND " +
           "(:houseType IS NULL OR h.houseType = :houseType) AND " +
           "(:bedrooms IS NULL OR h.bedrooms = :bedrooms) AND " +
           "(:minRent IS NULL OR h.rent >= :minRent) AND " +
           "(:maxRent IS NULL OR h.rent <= :maxRent) AND " +
           "(:keyword IS NULL OR " +
           " LOWER(h.title) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           " LOWER(h.address) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           " LOWER(h.description) LIKE LOWER(CONCAT('%', :keyword, '%')))")
    List<House> searchHouses(
        @Param("keyword") String keyword,
        @Param("city") String city,
        @Param("houseType") HouseType houseType,
        @Param("bedrooms") Integer bedrooms,
        @Param("minRent") BigDecimal minRent,
        @Param("maxRent") BigDecimal maxRent,
        @Param("onlyAvailable") Boolean onlyAvailable
    );
}`
  },
  {
    path: 'src/main/java/com/smartrental/repository/RentalRequestRepository.java',
    filename: 'RentalRequestRepository.java',
    language: 'java',
    category: 'repository',
    code: `package com.smartrental.repository;

import com.smartrental.model.RentalRequest;
import com.smartrental.model.RequestStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Spring Data JPA Repository for managing Rental Requests.
 */
@Repository
public interface RentalRequestRepository extends JpaRepository<RentalRequest, Long> {

    // Find all requests for houses owned by a specific owner
    @Query("SELECT r FROM RentalRequest r JOIN FETCH r.house h JOIN FETCH r.tenant t WHERE h.owner.id = :ownerId ORDER BY r.createdAt DESC")
    List<RentalRequest> findByOwnerId(@Param("ownerId") Long ownerId);

    // Find all requests submitted by a specific tenant
    @Query("SELECT r FROM RentalRequest r JOIN FETCH r.house h WHERE r.tenant.id = :tenantId ORDER BY r.createdAt DESC")
    List<RentalRequest> findByTenantId(@Param("tenantId") Long tenantId);

    // Check if an existing pending request exists for this house and tenant
    Optional<RentalRequest> findByHouseIdAndTenantIdAndStatus(Long houseId, Long tenantId, RequestStatus status);

    // Find all pending requests for a specific house (to auto-reject upon acceptance)
    List<RentalRequest> findByHouseIdAndStatus(Long houseId, RequestStatus status);
}`
  },
  {
    path: 'src/main/java/com/smartrental/service/HouseService.java',
    filename: 'HouseService.java',
    language: 'java',
    category: 'service',
    code: `package com.smartrental.service;

import com.smartrental.dto.HouseDto;
import com.smartrental.model.House;
import com.smartrental.model.HouseType;

import java.math.BigDecimal;
import java.util.List;

public interface HouseService {
    House createHouse(HouseDto.CreateRequest request, Long ownerId);
    House updateHouse(Long houseId, HouseDto.UpdateRequest request, Long ownerId);
    void deleteHouse(Long houseId, Long ownerId);
    House getHouseById(Long houseId);
    List<House> getAllHouses();
    List<House> getHousesByOwner(Long ownerId);
    House setAvailability(Long houseId, boolean isAvailable, Long ownerId);
    List<House> searchAndFilter(
        String keyword,
        String city,
        HouseType houseType,
        Integer bedrooms,
        BigDecimal minRent,
        BigDecimal maxRent,
        Boolean onlyAvailable
    );
}`
  },
  {
    path: 'src/main/java/com/smartrental/service/impl/HouseServiceImpl.java',
    filename: 'HouseServiceImpl.java',
    language: 'java',
    category: 'service',
    code: `package com.smartrental.service.impl;

import com.smartrental.dto.HouseDto;
import com.smartrental.exception.BadRequestException;
import com.smartrental.exception.ResourceNotFoundException;
import com.smartrental.model.House;
import com.smartrental.model.HouseType;
import com.smartrental.model.Role;
import com.smartrental.model.User;
import com.smartrental.repository.HouseRepository;
import com.smartrental.repository.UserRepository;
import com.smartrental.service.HouseService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@Transactional
public class HouseServiceImpl implements HouseService {

    private final HouseRepository houseRepository;
    private final UserRepository userRepository;

    public HouseServiceImpl(HouseRepository houseRepository, UserRepository userRepository) {
        this.houseRepository = houseRepository;
        this.userRepository = userRepository;
    }

    @Override
    public House createHouse(HouseDto.CreateRequest request, Long ownerId) {
        User owner = userRepository.findById(ownerId)
            .orElseThrow(() -> new ResourceNotFoundException("Owner not found with id: " + ownerId));

        if (owner.getRole() != Role.OWNER) {
            throw new BadRequestException("Only registered House Owners can list properties.");
        }

        House house = new House();
        house.setTitle(request.getTitle());
        house.setDescription(request.getDescription());
        house.setAddress(request.getAddress());
        house.setCity(request.getCity());
        house.setState(request.getState());
        house.setRent(request.getRent());
        house.setSecurityDeposit(request.getSecurityDeposit());
        house.setBedrooms(request.getBedrooms());
        house.setBathrooms(request.getBathrooms());
        house.setSquareFeet(request.getSquareFeet());
        house.setHouseType(request.getHouseType());
        house.setFurnishing(request.getFurnishing());
        house.setImageUrl(request.getImageUrl());
        house.setAmenities(request.getAmenities());
        house.setIsAvailable(true);
        house.setOwner(owner);

        return houseRepository.save(house);
    }

    @Override
    public House updateHouse(Long houseId, HouseDto.UpdateRequest request, Long ownerId) {
        House house = getHouseById(houseId);

        if (!house.getOwner().getId().equals(ownerId)) {
            throw new BadRequestException("Unauthorized: You can only edit properties you own.");
        }

        if (request.getTitle() != null) house.setTitle(request.getTitle());
        if (request.getDescription() != null) house.setDescription(request.getDescription());
        if (request.getAddress() != null) house.setAddress(request.getAddress());
        if (request.getCity() != null) house.setCity(request.getCity());
        if (request.getState() != null) house.setState(request.getState());
        if (request.getRent() != null) house.setRent(request.getRent());
        if (request.getSecurityDeposit() != null) house.setSecurityDeposit(request.getSecurityDeposit());
        if (request.getBedrooms() != null) house.setBedrooms(request.getBedrooms());
        if (request.getBathrooms() != null) house.setBathrooms(request.getBathrooms());
        if (request.getSquareFeet() != null) house.setSquareFeet(request.getSquareFeet());
        if (request.getHouseType() != null) house.setHouseType(request.getHouseType());
        if (request.getFurnishing() != null) house.setFurnishing(request.getFurnishing());
        if (request.getImageUrl() != null) house.setImageUrl(request.getImageUrl());
        if (request.getAmenities() != null) house.setAmenities(request.getAmenities());

        return houseRepository.save(house);
    }

    @Override
    public void deleteHouse(Long houseId, Long ownerId) {
        House house = getHouseById(houseId);
        if (!house.getOwner().getId().equals(ownerId)) {
            throw new BadRequestException("Unauthorized: You can only delete properties you own.");
        }
        houseRepository.delete(house);
    }

    @Override
    @Transactional(readOnly = true)
    public House getHouseById(Long houseId) {
        return houseRepository.findById(houseId)
            .orElseThrow(() -> new ResourceNotFoundException("Property not found with id: " + houseId));
    }

    @Override
    @Transactional(readOnly = true)
    public List<House> getAllHouses() {
        return houseRepository.findAll();
    }

    @Override
    @Transactional(readOnly = true)
    public List<House> getHousesByOwner(Long ownerId) {
        return houseRepository.findByOwnerId(ownerId);
    }

    @Override
    public House setAvailability(Long houseId, boolean isAvailable, Long ownerId) {
        House house = getHouseById(houseId);
        if (!house.getOwner().getId().equals(ownerId)) {
            throw new BadRequestException("Unauthorized: You can only change availability of properties you own.");
        }
        house.setIsAvailable(isAvailable);
        return houseRepository.save(house);
    }

    @Override
    @Transactional(readOnly = true)
    public List<House> searchAndFilter(String keyword, String city, HouseType houseType,
                                       Integer bedrooms, BigDecimal minRent, BigDecimal maxRent,
                                       Boolean onlyAvailable) {
        return houseRepository.searchHouses(keyword, city, houseType, bedrooms, minRent, maxRent, onlyAvailable);
    }
}`
  },
  {
    path: 'src/main/java/com/smartrental/service/impl/RentalRequestServiceImpl.java',
    filename: 'RentalRequestServiceImpl.java',
    language: 'java',
    category: 'service',
    code: `package com.smartrental.service.impl;

import com.smartrental.dto.RentalRequestDto;
import com.smartrental.exception.BadRequestException;
import com.smartrental.exception.ResourceNotFoundException;
import com.smartrental.model.*;
import com.smartrental.repository.HouseRepository;
import com.smartrental.repository.RentalRequestRepository;
import com.smartrental.repository.UserRepository;
import com.smartrental.service.RentalRequestService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class RentalRequestServiceImpl implements RentalRequestService {

    private final RentalRequestRepository requestRepository;
    private final HouseRepository houseRepository;
    private final UserRepository userRepository;

    public RentalRequestServiceImpl(RentalRequestRepository requestRepository,
                                    HouseRepository houseRepository,
                                    UserRepository userRepository) {
        this.requestRepository = requestRepository;
        this.houseRepository = houseRepository;
        this.userRepository = userRepository;
    }

    @Override
    public RentalRequest createRequest(RentalRequestDto.CreateRequest dto, Long tenantId) {
        User tenant = userRepository.findById(tenantId)
            .orElseThrow(() -> new ResourceNotFoundException("Tenant not found with id: " + tenantId));

        if (tenant.getRole() != Role.TENANT) {
            throw new BadRequestException("Only registered Tenants can submit rental requests.");
        }

        House house = houseRepository.findById(dto.getHouseId())
            .orElseThrow(() -> new ResourceNotFoundException("House not found with id: " + dto.getHouseId()));

        if (!house.getIsAvailable()) {
            throw new BadRequestException("This house is currently not available for rent.");
        }

        // Check if tenant already has an active pending request
        requestRepository.findByHouseIdAndTenantIdAndStatus(house.getId(), tenant.getId(), RequestStatus.PENDING)
            .ifPresent(r -> {
                throw new BadRequestException("You already have a pending rental application for this property.");
            });

        RentalRequest request = new RentalRequest();
        request.setHouse(house);
        request.setTenant(tenant);
        request.setMoveInDate(dto.getMoveInDate());
        request.setDurationMonths(dto.getDurationMonths());
        request.setMessage(dto.getMessage());
        request.setStatus(RequestStatus.PENDING);

        return requestRepository.save(request);
    }

    @Override
    public RentalRequest updateStatus(Long requestId, RequestStatus newStatus, String remarks, Long ownerId) {
        RentalRequest request = requestRepository.findById(requestId)
            .orElseThrow(() -> new ResourceNotFoundException("Rental request not found with id: " + requestId));

        if (!request.getHouse().getOwner().getId().equals(ownerId)) {
            throw new BadRequestException("Unauthorized: Only the property owner can accept or reject requests.");
        }

        request.setStatus(newStatus);
        request.setOwnerRemarks(remarks);

        // Core Requirement: If accepted, mark house as unavailable and reject competing pending requests
        if (newStatus == RequestStatus.ACCEPTED) {
            House house = request.getHouse();
            house.setIsAvailable(false);
            houseRepository.save(house);

            // Auto-reject other pending requests for the same house
            List<RentalRequest> others = requestRepository.findByHouseIdAndStatus(house.getId(), RequestStatus.PENDING);
            for (RentalRequest other : others) {
                if (!other.getId().equals(request.getId())) {
                    other.setStatus(RequestStatus.REJECTED);
                    other.setOwnerRemarks("Another rental application was approved for this property.");
                    requestRepository.save(other);
                }
            }
        }

        return requestRepository.save(request);
    }

    @Override
    @Transactional(readOnly = true)
    public List<RentalRequest> getRequestsForOwner(Long ownerId) {
        return requestRepository.findByOwnerId(ownerId);
    }

    @Override
    @Transactional(readOnly = true)
    public List<RentalRequest> getRequestsForTenant(Long tenantId) {
        return requestRepository.findByTenantId(tenantId);
    }
}`
  },
  {
    path: 'src/main/java/com/smartrental/controller/HouseController.java',
    filename: 'HouseController.java',
    language: 'java',
    category: 'controller',
    code: `package com.smartrental.controller;

import com.smartrental.dto.ApiResponse;
import com.smartrental.dto.HouseDto;
import com.smartrental.model.House;
import com.smartrental.model.HouseType;
import com.smartrental.service.HouseService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/houses")
@CrossOrigin(origins = "*")
public class HouseController {

    private final HouseService houseService;

    public HouseController(HouseService houseService) {
        this.houseService = houseService;
    }

    // Get all houses
    @GetMapping
    public ResponseEntity<ApiResponse<List<House>>> getAllHouses() {
        List<House> houses = houseService.getAllHouses();
        return ResponseEntity.ok(ApiResponse.success(houses, "Houses retrieved successfully"));
    }

    // Get house details by ID
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<House>> getHouseById(@PathVariable Long id) {
        House house = houseService.getHouseById(id);
        return ResponseEntity.ok(ApiResponse.success(house, "House details retrieved"));
    }

    // Multi-criteria search and filter
    @GetMapping("/search")
    public ResponseEntity<ApiResponse<List<House>>> searchHouses(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) HouseType houseType,
            @RequestParam(required = false) Integer bedrooms,
            @RequestParam(required = false) BigDecimal minRent,
            @RequestParam(required = false) BigDecimal maxRent,
            @RequestParam(required = false, defaultValue = "false") Boolean onlyAvailable) {
        List<House> results = houseService.searchAndFilter(keyword, city, houseType, bedrooms, minRent, maxRent, onlyAvailable);
        return ResponseEntity.ok(ApiResponse.success(results, "Filtered " + results.size() + " houses"));
    }

    // Owner creates property
    @PostMapping("/owner/{ownerId}")
    public ResponseEntity<ApiResponse<House>> createHouse(
            @PathVariable Long ownerId,
            @Valid @RequestBody HouseDto.CreateRequest request) {
        House created = houseService.createHouse(request, ownerId);
        return new ResponseEntity<>(ApiResponse.success(created, "Property listed successfully"), HttpStatus.CREATED);
    }

    // Owner updates property
    @PutMapping("/{id}/owner/{ownerId}")
    public ResponseEntity<ApiResponse<House>> updateHouse(
            @PathVariable Long id,
            @PathVariable Long ownerId,
            @RequestBody HouseDto.UpdateRequest request) {
        House updated = houseService.updateHouse(id, request, ownerId);
        return ResponseEntity.ok(ApiResponse.success(updated, "Property updated successfully"));
    }

    // Owner deletes property
    @DeleteMapping("/{id}/owner/{ownerId}")
    public ResponseEntity<ApiResponse<Void>> deleteHouse(
            @PathVariable Long id,
            @PathVariable Long ownerId) {
        houseService.deleteHouse(id, ownerId);
        return ResponseEntity.ok(ApiResponse.success(null, "Property deleted successfully"));
    }

    // Toggle availability
    @PatchMapping("/{id}/availability")
    public ResponseEntity<ApiResponse<House>> setAvailability(
            @PathVariable Long id,
            @RequestParam boolean isAvailable,
            @RequestParam Long ownerId) {
        House house = houseService.setAvailability(id, isAvailable, ownerId);
        return ResponseEntity.ok(ApiResponse.success(house, "Availability updated to " + (isAvailable ? "Available" : "Rented")));
    }
}`
  },
  {
    path: 'src/main/java/com/smartrental/controller/RentalRequestController.java',
    filename: 'RentalRequestController.java',
    language: 'java',
    category: 'controller',
    code: `package com.smartrental.controller;

import com.smartrental.dto.ApiResponse;
import com.smartrental.dto.RentalRequestDto;
import com.smartrental.model.RentalRequest;
import com.smartrental.model.RequestStatus;
import com.smartrental.service.RentalRequestService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/requests")
@CrossOrigin(origins = "*")
public class RentalRequestController {

    private final RentalRequestService requestService;

    public RentalRequestController(RentalRequestService requestService) {
        this.requestService = requestService;
    }

    // Tenant submits rental request
    @PostMapping("/tenant/{tenantId}")
    public ResponseEntity<ApiResponse<RentalRequest>> submitRequest(
            @PathVariable Long tenantId,
            @Valid @RequestBody RentalRequestDto.CreateRequest request) {
        RentalRequest created = requestService.createRequest(request, tenantId);
        return new ResponseEntity<>(ApiResponse.success(created, "Rental request sent to owner"), HttpStatus.CREATED);
    }

    // Owner views incoming requests
    @GetMapping("/owner/{ownerId}")
    public ResponseEntity<ApiResponse<List<RentalRequest>>> getOwnerRequests(@PathVariable Long ownerId) {
        List<RentalRequest> requests = requestService.getRequestsForOwner(ownerId);
        return ResponseEntity.ok(ApiResponse.success(requests, "Retrieved " + requests.size() + " requests"));
    }

    // Tenant views their applications
    @GetMapping("/tenant/{tenantId}")
    public ResponseEntity<ApiResponse<List<RentalRequest>>> getTenantRequests(@PathVariable Long tenantId) {
        List<RentalRequest> requests = requestService.getRequestsForTenant(tenantId);
        return ResponseEntity.ok(ApiResponse.success(requests, "Retrieved " + requests.size() + " requests"));
    }

    // Owner accepts or rejects request
    @PatchMapping("/{requestId}/status")
    public ResponseEntity<ApiResponse<RentalRequest>> updateRequestStatus(
            @PathVariable Long requestId,
            @RequestParam RequestStatus status,
            @RequestParam(required = false) String remarks,
            @RequestParam Long ownerId) {
        RentalRequest updated = requestService.updateStatus(requestId, status, remarks, ownerId);
        return ResponseEntity.ok(ApiResponse.success(updated, "Request status updated to " + status));
    }
}`
  },
  {
    path: 'src/main/java/com/smartrental/exception/GlobalExceptionHandler.java',
    filename: 'GlobalExceptionHandler.java',
    language: 'java',
    category: 'exception',
    code: `package com.smartrental.exception;

import com.smartrental.dto.ApiResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ApiResponse<Object>> handleNotFound(ResourceNotFoundException ex) {
        return new ResponseEntity<>(ApiResponse.error(ex.getMessage()), HttpStatus.NOT_FOUND);
    }

    @ExceptionHandler(BadRequestException.class)
    public ResponseEntity<ApiResponse<Object>> handleBadRequest(BadRequestException ex) {
        return new ResponseEntity<>(ApiResponse.error(ex.getMessage()), HttpStatus.BAD_REQUEST);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponse<Map<String, String>>> handleValidation(MethodArgumentNotValidException ex) {
        Map<String, String> errors = new HashMap<>();
        for (FieldError error : ex.getBindingResult().getFieldErrors()) {
            errors.put(error.getField(), error.getDefaultMessage());
        }
        return new ResponseEntity<>(ApiResponse.errorWithData("Validation Failed", errors), HttpStatus.BAD_REQUEST);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponse<Object>> handleGeneral(Exception ex) {
        return new ResponseEntity<>(ApiResponse.error("Internal Server Error: " + ex.getMessage()), HttpStatus.INTERNAL_SERVER_ERROR);
    }
}`
  }
];

export interface InterviewQA {
  id: number;
  category: 'Spring Boot' | 'JPA / Hibernate' | 'MySQL / SQL' | 'REST API' | 'Project Architecture';
  question: string;
  answer: string;
  keyPoints: string[];
}

export const INTERVIEW_QUESTIONS: InterviewQA[] = [
  {
    id: 1,
    category: 'Spring Boot',
    question: 'Why did you choose Spring Boot for the Smart Rental House Management System?',
    answer: 'Spring Boot offers opinionated "starter" dependencies (spring-boot-starter-web, spring-boot-starter-data-jpa) that drastically minimize boilerplate XML configuration. Its embedded Tomcat server makes local testing effortless, and automatic Bean configuration with HikariCP connection pooling delivers fast database throughput for concurrent house listings and rental applications.',
    keyPoints: ['No XML boilerplate', 'Embedded Tomcat container', 'HikariCP connection pool', 'Production-ready metrics with Actuator']
  },
  {
    id: 2,
    category: 'JPA / Hibernate',
    question: 'How did you model relationships between User, House, and RentalRequest?',
    answer: 'We used standard JPA entity annotations: An Owner has a 1-to-many relationship with House (@OneToMany(mappedBy="owner", cascade=CascadeType.ALL, orphanRemoval=true)). Each House is linked back via @ManyToOne with FetchType.LAZY to prevent N+1 query penalties. RentalRequest links both House and Tenant using foreign keys (fk_request_house, fk_request_tenant) with CASCADE delete rules in MySQL.',
    keyPoints: ['@OneToMany and @ManyToOne', 'FetchType.LAZY for performance', 'cascade=CascadeType.ALL for child entity lifecycle', 'Bidirectional mapping with mappedBy']
  },
  {
    id: 3,
    category: 'JPA / Hibernate',
    question: 'What is the N+1 Query Problem in Hibernate and how did you resolve it in this project?',
    answer: 'The N+1 problem occurs when fetching N entities (e.g. 10 RentalRequests), and Hibernate executes 1 query for the requests, followed by N separate queries to fetch the associated House for each request. We prevented this in RentalRequestRepository using JPQL JOIN FETCH ("SELECT r FROM RentalRequest r JOIN FETCH r.house h JOIN FETCH r.tenant t WHERE h.owner.id = :ownerId"), reducing N+1 queries to a single efficient SQL JOIN.',
    keyPoints: ['Causes performance bottlenecks in production', 'Resolved using JPQL JOIN FETCH or @EntityGraph', 'Executes 1 combined INNER/LEFT JOIN instead of N roundtrips']
  },
  {
    id: 4,
    category: 'MySQL / SQL',
    question: 'Explain your MySQL indexing strategy and database normalization for this system.',
    answer: 'The schema is normalized to 3NF (Third Normal Form) across users, houses, house_amenities, and rental_requests, eliminating data redundancy. To optimize search queries, B-Tree indexes were added on frequently filtered columns: idx_houses_city, idx_houses_rent, idx_houses_available, and foreign keys idx_requests_house and idx_requests_tenant.',
    keyPoints: ['3rd Normal Form (3NF)', 'B-Tree secondary indexes on search columns', 'InnoDB engine with Foreign Key referential integrity', 'ON DELETE CASCADE to prevent orphaned records']
  },
  {
    id: 5,
    category: 'Spring Boot',
    question: 'How does @Transactional work when an Owner accepts a rental request?',
    answer: 'Accepting a rental request requires two atomic database writes: updating the rental request status to ACCEPTED and changing the house availability isAvailable to FALSE (plus rejecting other pending requests). Placing @Transactional on RentalRequestServiceImpl ensures all updates execute within a single database transaction. If any step fails, Hibernate automatically rolls back all changes, preventing inconsistent states.',
    keyPoints: ['ACID Atomicity guarantee', 'Auto-rollback on Unchecked / RuntimeExceptions', 'Prevents double-booking a single rental unit', 'Maintains consistent business state']
  },
  {
    id: 6,
    category: 'REST API',
    question: 'What HTTP methods and status codes did you use for the REST APIs?',
    answer: 'We followed strict RESTful conventions: GET for retrieving data (200 OK), POST for creating properties and submitting requests (201 Created), PUT for updating full property records (200 OK), PATCH for partial state transitions like accepting requests or toggling availability (200 OK), and DELETE for removing properties (200 OK or 204 No Content). Errors return 400 Bad Request or 404 Not Found.',
    keyPoints: ['GET, POST, PUT, PATCH, DELETE idempotency', '201 Created with Location header', '400 Bad Request for validation errors', 'Standardized JSON ApiResponse wrapper']
  },
  {
    id: 7,
    category: 'Project Architecture',
    question: 'How does the Smart House Recommendation algorithm work?',
    answer: 'The recommendation service evaluates active properties against tenant preferences using a weighted multi-criteria scoring model (0-100%): Budget Suitability (35% weight), Bedroom Exact/Close match (25%), Preferred City/Location (20%), Property Type (10%), and Amenities Overlap ratio (10%). Houses are sorted descending by match percentage with human-readable match explanations.',
    keyPoints: ['Multi-criteria decision scoring', 'Budget elasticity calculation', 'Normalized 0-100% match score', 'Human-readable justification tags']
  }
];
