import {
  User,
  House,
  RentalRequest,
  RequestStatus,
  HouseFilter,
  RecommendationPreferences,
  RecommendedHouse,
} from '../types';
import { INITIAL_USERS, INITIAL_HOUSES, INITIAL_REQUESTS } from '../data/initialData';

const USERS_KEY = 'smart_rental_users';
const HOUSES_KEY = 'smart_rental_houses';
const REQUESTS_KEY = 'smart_rental_requests';
const CURRENT_USER_KEY = 'smart_rental_current_user';

// Safe in-memory fallback in case iframe environment blocks localStorage
const memoryStore: Record<string, string> = {};

function safeGet(key: string): string | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(key);
    }
  } catch (e) {
    // blocked or unavailable
  }
  return memoryStore[key] || null;
}

function safeSet(key: string, value: string): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, value);
      return;
    }
  } catch (e) {
    // blocked or unavailable
  }
  memoryStore[key] = value;
}

function safeRemove(key: string): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(key);
      return;
    }
  } catch (e) {
    // blocked or unavailable
  }
  delete memoryStore[key];
}

export class StorageService {
  // Initialize default data if not present
  static init() {
    try {
      if (!safeGet(USERS_KEY)) {
        safeSet(USERS_KEY, JSON.stringify(INITIAL_USERS));
      }
      if (!safeGet(HOUSES_KEY)) {
        safeSet(HOUSES_KEY, JSON.stringify(INITIAL_HOUSES));
      }
      if (!safeGet(REQUESTS_KEY)) {
        safeSet(REQUESTS_KEY, JSON.stringify(INITIAL_REQUESTS));
      }
      if (!safeGet(CURRENT_USER_KEY)) {
        // Default logged in as Tenant Priya Verma for instant exploration
        safeSet(CURRENT_USER_KEY, JSON.stringify(INITIAL_USERS[1] || INITIAL_USERS[0]));
      }
    } catch (e) {
      console.warn('StorageService init fallback warning', e);
    }
  }

  static initStorage() {
    this.init();
  }

  static logout() {
    this.setCurrentUser(null);
  }

  static resetToSampleData() {
    safeSet(USERS_KEY, JSON.stringify(INITIAL_USERS));
    safeSet(HOUSES_KEY, JSON.stringify(INITIAL_HOUSES));
    safeSet(REQUESTS_KEY, JSON.stringify(INITIAL_REQUESTS));
    safeSet(CURRENT_USER_KEY, JSON.stringify(INITIAL_USERS[1] || INITIAL_USERS[0]));
  }

  // --- Auth APIs ---
  static getCurrentUser(): User | null {
    this.init();
    try {
      const data = safeGet(CURRENT_USER_KEY);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      return INITIAL_USERS[1] || null;
    }
  }

  static setCurrentUser(user: User | null) {
    if (user) {
      safeSet(CURRENT_USER_KEY, JSON.stringify(user));
    } else {
      safeRemove(CURRENT_USER_KEY);
    }
  }

  static getUsers(): User[] {
    this.init();
    try {
      const data = safeGet(USERS_KEY);
      return data ? JSON.parse(data) : INITIAL_USERS;
    } catch (e) {
      return INITIAL_USERS;
    }
  }

  static updateUser(id: number, updates: Partial<User>): User | null {
    const users = this.getUsers();
    const index = users.findIndex((u) => u.id === id);
    if (index === -1) return null;

    users[index] = {
      ...users[index],
      ...updates,
    };
    safeSet(USERS_KEY, JSON.stringify(users));

    // Update active currentUser if it matches
    const current = this.getCurrentUser();
    if (current && current.id === id) {
      this.setCurrentUser(users[index]);
    }

    // Cascade update owner details in houses
    if (updates.name || updates.email || updates.phone) {
      const houses = this.getHouses();
      let housesChanged = false;
      houses.forEach((h) => {
        if (h.ownerId === id) {
          if (updates.name) h.ownerName = updates.name;
          if (updates.email) h.ownerEmail = updates.email;
          if (updates.phone) h.ownerPhone = updates.phone;
          housesChanged = true;
        }
      });
      if (housesChanged) {
        safeSet(HOUSES_KEY, JSON.stringify(houses));
      }

      // Cascade update tenant details in rental requests
      const requests = this.getRequests();
      let reqsChanged = false;
      requests.forEach((r) => {
        if (r.tenantId === id) {
          if (updates.name) r.tenantName = updates.name;
          if (updates.email) r.tenantEmail = updates.email;
          if (updates.phone) r.tenantPhone = updates.phone;
          reqsChanged = true;
        }
      });
      if (reqsChanged) {
        safeSet(REQUESTS_KEY, JSON.stringify(requests));
      }
    }

    return users[index];
  }

  static login(email: string, role?: string): { success: boolean; user?: User; message: string } {
    const users = this.getUsers();
    const found = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!found) {
      return { success: false, message: 'Invalid credentials. User with this email does not exist.' };
    }
    if (role && found.role !== role) {
      return { success: false, message: `Account exists, but registered role is ${found.role}, not ${role}.` };
    }
    this.setCurrentUser(found);
    return { success: true, user: found, message: 'Login successful' };
  }

  static register(data: {
    name: string;
    email: string;
    phone: string;
    role: 'OWNER' | 'TENANT';
    password?: string;
  }): { success: boolean; user?: User; message: string } {
    const users = this.getUsers();
    if (users.some((u) => u.email.toLowerCase() === data.email.toLowerCase())) {
      return { success: false, message: 'An account with this email address already exists.' };
    }
    const newUser: User = {
      id: Date.now(),
      name: data.name,
      email: data.email,
      phone: data.phone,
      role: data.role,
      avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(data.name)}`,
      createdAt: new Date().toISOString(),
    };
    users.push(newUser);
    safeSet(USERS_KEY, JSON.stringify(users));
    this.setCurrentUser(newUser);
    return { success: true, user: newUser, message: 'Registration successful' };
  }

  // --- House Management APIs ---
  static getHouses(): House[] {
    this.init();
    try {
      const data = safeGet(HOUSES_KEY);
      return data ? JSON.parse(data) : INITIAL_HOUSES;
    } catch (e) {
      return INITIAL_HOUSES;
    }
  }

  static getHouseById(id: number): House | undefined {
    return this.getHouses().find((h) => h.id === id);
  }

  static getHousesByOwner(ownerId: number): House[] {
    return this.getHouses().filter((h) => h.ownerId === ownerId);
  }

  static addHouse(
    houseData: Omit<House, 'id' | 'createdAt' | 'updatedAt' | 'ownerName' | 'ownerEmail' | 'ownerPhone'>,
    owner: User
  ): House {
    const houses = this.getHouses();
    const newHouse: House = {
      ...houseData,
      id: Date.now(),
      ownerId: owner.id,
      ownerName: owner.name,
      ownerEmail: owner.email,
      ownerPhone: owner.phone,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    houses.unshift(newHouse);
    safeSet(HOUSES_KEY, JSON.stringify(houses));
    return newHouse;
  }

  static updateHouse(id: number, updates: Partial<House>): House | null {
    const houses = this.getHouses();
    const index = houses.findIndex((h) => h.id === id);
    if (index === -1) return null;

    houses[index] = {
      ...houses[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    safeSet(HOUSES_KEY, JSON.stringify(houses));

    // Cascade changes to rental requests referencing this house
    if (updates.title || updates.city || updates.rent || updates.imageUrl) {
      const requests = this.getRequests();
      let reqsChanged = false;
      requests.forEach((r) => {
        if (r.houseId === id) {
          if (updates.title) r.houseTitle = updates.title;
          if (updates.city) r.houseCity = updates.city;
          if (updates.rent) r.houseRent = updates.rent;
          if (updates.imageUrl) r.houseImageUrl = updates.imageUrl;
          reqsChanged = true;
        }
      });
      if (reqsChanged) {
        safeSet(REQUESTS_KEY, JSON.stringify(requests));
      }
    }

    return houses[index];
  }

  static deleteHouse(id: number): boolean {
    let houses = this.getHouses();
    const initialLength = houses.length;
    houses = houses.filter((h) => h.id !== id);
    if (houses.length !== initialLength) {
      safeSet(HOUSES_KEY, JSON.stringify(houses));
      // Also delete or cancel related requests (Cascade behavior in MySQL)
      let requests = this.getRequests();
      requests = requests.filter((r) => r.houseId !== id);
      safeSet(REQUESTS_KEY, JSON.stringify(requests));
      return true;
    }
    return false;
  }

  static toggleHouseAvailability(id: number, isAvailable: boolean): House | null {
    return this.updateHouse(id, { isAvailable });
  }

  // --- House Search & Filter API ---
  static searchHouses(filter: HouseFilter): House[] {
    let houses = this.getHouses();

    // Only Available toggle
    if (filter.onlyAvailable) {
      houses = houses.filter((h) => h.isAvailable);
    }

    // Keyword (title, description, address, city)
    if (filter.keyword.trim()) {
      const q = filter.keyword.toLowerCase().trim();
      houses = houses.filter(
        (h) =>
          h.title.toLowerCase().includes(q) ||
          h.city.toLowerCase().includes(q) ||
          h.address.toLowerCase().includes(q) ||
          h.description.toLowerCase().includes(q)
      );
    }

    // City
    if (filter.city && filter.city !== 'ALL') {
      houses = houses.filter((h) => h.city.toLowerCase() === filter.city.toLowerCase());
    }

    // House Type
    if (filter.houseType && filter.houseType !== 'ALL') {
      houses = houses.filter((h) => h.houseType === filter.houseType);
    }

    // Bedrooms
    if (filter.bedrooms && filter.bedrooms !== 'all') {
      if (filter.bedrooms === '4+') {
        houses = houses.filter((h) => h.bedrooms >= 4);
      } else {
        const beds = parseInt(filter.bedrooms, 10);
        houses = houses.filter((h) => h.bedrooms === beds);
      }
    }

    // Rent Range
    if (filter.minRent > 0) {
      houses = houses.filter((h) => h.rent >= filter.minRent);
    }
    if (filter.maxRent > 0) {
      houses = houses.filter((h) => h.rent <= filter.maxRent);
    }

    // Furnishing
    if (filter.furnishing && filter.furnishing !== 'ALL') {
      houses = houses.filter((h) => h.furnishing === filter.furnishing);
    }

    // Required Amenities (must have all selected)
    if (filter.amenities && filter.amenities.length > 0) {
      houses = houses.filter((h) =>
        filter.amenities.every((reqAmenity) => h.amenities.includes(reqAmenity))
      );
    }

    // Sorting
    switch (filter.sortBy) {
      case 'rent_asc':
        houses.sort((a, b) => a.rent - b.rent);
        break;
      case 'rent_desc':
        houses.sort((a, b) => b.rent - a.rent);
        break;
      case 'newest':
        houses.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
      case 'recommended':
      default:
        // Default sort: available first, then newest
        houses.sort((a, b) => {
          if (a.isAvailable === b.isAvailable) {
            return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
          }
          return a.isAvailable ? -1 : 1;
        });
        break;
    }

    return houses;
  }

  // --- Rental Requests APIs ---
  static getRequests(): RentalRequest[] {
    this.init();
    try {
      const data = safeGet(REQUESTS_KEY);
      return data ? JSON.parse(data) : INITIAL_REQUESTS;
    } catch (e) {
      return INITIAL_REQUESTS;
    }
  }

  static getRequestsByOwner(ownerId: number): RentalRequest[] {
    return this.getRequests().filter((r) => r.ownerId === ownerId);
  }

  static getRequestsByTenant(tenantId: number): RentalRequest[] {
    return this.getRequests().filter((r) => r.tenantId === tenantId);
  }

  static createRentalRequest(
    data: {
      houseId: number;
      moveInDate: string;
      durationMonths: number;
      message: string;
    },
    tenant: User
  ): { success: boolean; request?: RentalRequest; message: string } {
    const house = this.getHouseById(data.houseId);
    if (!house) {
      return { success: false, message: 'Property not found.' };
    }
    if (!house.isAvailable) {
      return { success: false, message: 'This property is currently not available for rental.' };
    }

    const requests = this.getRequests();

    // Check if tenant already has an active pending request for this house
    const existing = requests.find(
      (r) => r.houseId === data.houseId && r.tenantId === tenant.id && r.status === 'PENDING'
    );
    if (existing) {
      return {
        success: false,
        message: 'You already have an active pending request for this house. Please wait for the owner to respond.',
      };
    }

    const newRequest: RentalRequest = {
      id: Date.now(),
      houseId: house.id,
      houseTitle: house.title,
      houseCity: house.city,
      houseRent: house.rent,
      houseImageUrl: house.imageUrl,
      tenantId: tenant.id,
      tenantName: tenant.name,
      tenantEmail: tenant.email,
      tenantPhone: tenant.phone,
      ownerId: house.ownerId,
      moveInDate: data.moveInDate,
      durationMonths: data.durationMonths,
      message: data.message,
      status: 'PENDING',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    requests.unshift(newRequest);
    safeSet(REQUESTS_KEY, JSON.stringify(requests));
    return { success: true, request: newRequest, message: 'Rental request submitted successfully!' };
  }

  static updateRequestStatus(
    requestId: number,
    status: RequestStatus,
    ownerRemarks?: string
  ): { success: boolean; request?: RentalRequest; message: string } {
    const requests = this.getRequests();
    const index = requests.findIndex((r) => r.id === requestId);
    if (index === -1) {
      return { success: false, message: 'Request not found' };
    }

    const targetReq = requests[index];
    targetReq.status = status;
    if (ownerRemarks !== undefined) {
      targetReq.ownerRemarks = ownerRemarks;
    }
    targetReq.updatedAt = new Date().toISOString();

    // Crucial Business Rule: If an owner ACCEPTS a rental request,
    // the house is automatically marked as rented out (isAvailable = false)!
    if (status === 'ACCEPTED') {
      this.toggleHouseAvailability(targetReq.houseId, false);

      // Optionally auto-reject other pending requests for the same house
      requests.forEach((r) => {
        if (r.houseId === targetReq.houseId && r.id !== targetReq.id && r.status === 'PENDING') {
          r.status = 'REJECTED';
          r.ownerRemarks = 'Another rental request was accepted for this property.';
          r.updatedAt = new Date().toISOString();
        }
      });
    }

    safeSet(REQUESTS_KEY, JSON.stringify(requests));
    return { success: true, request: targetReq, message: `Request has been marked as ${status}` };
  }

  // --- Smart House Recommendation Engine ---
  /**
   * Evaluates properties using a multi-criteria scoring algorithm:
   * 1. Budget Suitability (Weight: 35%)
   * 2. Bedroom Exact Match vs Proximity (Weight: 25%)
   * 3. Preferred Location Match (Weight: 20%)
   * 4. House Type Match (Weight: 10%)
   * 5. Amenities Overlap Score (Weight: 10%)
   */
  static getRecommendations(prefs: RecommendationPreferences): RecommendedHouse[] {
    const houses = this.getHouses().filter((h) => h.isAvailable); // only available

    const scored: RecommendedHouse[] = houses.map((house) => {
      let score = 0;
      const reasons: string[] = [];

      // 1. Budget Score (35 max)
      if (house.rent <= prefs.maxBudget) {
        // Rent is comfortably within budget
        const savingsRatio = (prefs.maxBudget - house.rent) / prefs.maxBudget;
        if (savingsRatio <= 0.3) {
          score += 35; // Perfect sweet spot
          reasons.push(`Well within budget (₹${house.rent.toLocaleString('en-IN')}/mo)`);
        } else {
          score += 30; // Very affordable
          reasons.push(`Great value - saves ₹${(prefs.maxBudget - house.rent).toLocaleString('en-IN')}/mo`);
        }
      } else {
        // Slightly above budget penalty
        const excessRatio = (house.rent - prefs.maxBudget) / prefs.maxBudget;
        if (excessRatio <= 0.15) {
          score += 15;
          reasons.push(`Only slightly above target budget (+${Math.round(excessRatio * 100)}%)`);
        } else {
          score += 0;
        }
      }

      // 2. Bedrooms Match (25 max)
      if (house.bedrooms === prefs.preferredBedrooms) {
        score += 25;
        reasons.push(`Exact match: ${house.bedrooms} BHK`);
      } else if (Math.abs(house.bedrooms - prefs.preferredBedrooms) === 1) {
        score += 12;
        reasons.push(`Close bedroom configuration (${house.bedrooms} BHK)`);
      }

      // 3. Location Match (20 max)
      if (!prefs.preferredLocation || prefs.preferredLocation === 'ALL') {
        score += 15; // neutral
      } else {
        const locLower = prefs.preferredLocation.toLowerCase();
        if (
          house.city.toLowerCase().includes(locLower) ||
          house.address.toLowerCase().includes(locLower)
        ) {
          score += 20;
          reasons.push(`Desired location: ${house.city}`);
        }
      }

      // 4. House Type Match (10 max)
      if (!prefs.preferredType || prefs.preferredType === 'ANY') {
        score += 10;
      } else if (house.houseType === prefs.preferredType) {
        score += 10;
        reasons.push(`Preferred property type: ${house.houseType.replace('_', ' ')}`);
      }

      // 5. Amenities Score (10 max)
      if (prefs.requiredAmenities && prefs.requiredAmenities.length > 0) {
        const matches = prefs.requiredAmenities.filter((a) => house.amenities.includes(a));
        const ratio = matches.length / prefs.requiredAmenities.length;
        score += Math.round(ratio * 10);
        if (matches.length > 0) {
          reasons.push(`Has ${matches.length}/${prefs.requiredAmenities.length} required amenities`);
        }
      } else {
        score += 10;
      }

      // Normalize score to 0-100
      const finalScore = Math.min(100, Math.max(0, Math.round(score)));

      return {
        ...house,
        matchScore: finalScore,
        matchReasons: reasons,
      };
    });

    // Sort descending by match score
    return scored.sort((a, b) => b.matchScore - a.matchScore);
  }

  // --- Custom Database & SQL Dump Generators ---
  static getCustomBackendUrl(): string {
    return safeGet('smart_rental_custom_backend_url') || 'http://localhost:8080/api';
  }

  static setCustomBackendUrl(url: string) {
    safeSet('smart_rental_custom_backend_url', url);
  }

  static isCustomBackendActive(): boolean {
    return safeGet('smart_rental_use_custom_backend') === 'true';
  }

  static setCustomBackendActive(active: boolean) {
    safeSet('smart_rental_use_custom_backend', String(active));
  }

  static exportJson(): string {
    const data = {
      exportedAt: new Date().toISOString(),
      database: 'smart_rental_db',
      users: this.getUsers(),
      houses: this.getHouses(),
      rental_requests: this.getRequests(),
    };
    return JSON.stringify(data, null, 2);
  }

  static generateSqlDump(): string {
    const users = this.getUsers();
    const houses = this.getHouses();
    const requests = this.getRequests();

    let sql = `-- ==========================================================\n`;
    sql += `-- Smart Rental House Management System - MySQL Database Dump\n`;
    sql += `-- Exported on: ${new Date().toISOString()}\n`;
    sql += `-- Compatible with: MySQL 8.0+ / MariaDB / XAMPP / phpMyAdmin\n`;
    sql += `-- ==========================================================\n\n`;

    sql += `CREATE DATABASE IF NOT EXISTS \`smart_rental_db\` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;\n`;
    sql += `USE \`smart_rental_db\`;\n\n`;

    sql += `-- --------------------------------------------------------\n`;
    sql += `-- 1. Table structure for table \`users\`\n`;
    sql += `-- --------------------------------------------------------\n`;
    sql += `DROP TABLE IF EXISTS \`rental_requests\`;\n`;
    sql += `DROP TABLE IF EXISTS \`houses\`;\n`;
    sql += `DROP TABLE IF EXISTS \`users\`;\n\n`;

    sql += `CREATE TABLE \`users\` (\n`;
    sql += `  \`id\` BIGINT NOT NULL AUTO_INCREMENT,\n`;
    sql += `  \`name\` VARCHAR(100) NOT NULL,\n`;
    sql += `  \`email\` VARCHAR(120) NOT NULL UNIQUE,\n`;
    sql += `  \`password\` VARCHAR(255) NOT NULL DEFAULT '$2a$10$e8wB69a2zJv7K...',\n`;
    sql += `  \`phone\` VARCHAR(20) NOT NULL,\n`;
    sql += `  \`role\` ENUM('OWNER', 'TENANT') NOT NULL,\n`;
    sql += `  \`avatar_url\` VARCHAR(255) DEFAULT NULL,\n`;
    sql += `  \`created_at\` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,\n`;
    sql += `  PRIMARY KEY (\`id\`)\n`;
    sql += `) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;\n\n`;

    sql += `-- Dumping data for table \`users\`\n`;
    users.forEach((u) => {
      const esc = (s: string) => s.replace(/'/g, "''");
      sql += `INSERT INTO \`users\` (\`id\`, \`name\`, \`email\`, \`phone\`, \`role\`, \`avatar_url\`) VALUES (${u.id}, '${esc(u.name)}', '${esc(u.email)}', '${esc(u.phone)}', '${u.role}', '${esc(u.avatarUrl || '')}');\n`;
    });
    sql += `\n`;

    sql += `-- --------------------------------------------------------\n`;
    sql += `-- 2. Table structure for table \`houses\`\n`;
    sql += `-- --------------------------------------------------------\n`;
    sql += `CREATE TABLE \`houses\` (\n`;
    sql += `  \`id\` BIGINT NOT NULL AUTO_INCREMENT,\n`;
    sql += `  \`title\` VARCHAR(150) NOT NULL,\n`;
    sql += `  \`description\` TEXT NOT NULL,\n`;
    sql += `  \`address\` VARCHAR(255) NOT NULL,\n`;
    sql += `  \`city\` VARCHAR(60) NOT NULL,\n`;
    sql += `  \`rent\` DECIMAL(10,2) NOT NULL,\n`;
    sql += `  \`security_deposit\` DECIMAL(10,2) NOT NULL DEFAULT 0.00,\n`;
    sql += `  \`bedrooms\` INT NOT NULL DEFAULT 1,\n`;
    sql += `  \`bathrooms\` INT NOT NULL DEFAULT 1,\n`;
    sql += `  \`area_sqft\` INT NOT NULL DEFAULT 600,\n`;
    sql += `  \`house_type\` VARCHAR(40) NOT NULL,\n`;
    sql += `  \`furnishing\` VARCHAR(40) NOT NULL,\n`;
    sql += `  \`image_url\` TEXT DEFAULT NULL,\n`;
    sql += `  \`amenities\` JSON DEFAULT NULL,\n`;
    sql += `  \`is_available\` BOOLEAN NOT NULL DEFAULT TRUE,\n`;
    sql += `  \`owner_id\` BIGINT NOT NULL,\n`;
    sql += `  \`created_at\` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,\n`;
    sql += `  \`updated_at\` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,\n`;
    sql += `  PRIMARY KEY (\`id\`),\n`;
    sql += `  KEY \`idx_houses_city\` (\`city\`),\n`;
    sql += `  KEY \`idx_houses_rent\` (\`rent\`),\n`;
    sql += `  CONSTRAINT \`fk_houses_owner\` FOREIGN KEY (\`owner_id\`) REFERENCES \`users\` (\`id\`) ON DELETE CASCADE\n`;
    sql += `) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;\n\n`;

    sql += `-- Dumping data for table \`houses\`\n`;
    houses.forEach((h) => {
      const esc = (s: string) => (s ? s.replace(/'/g, "''") : '');
      const amenitiesJson = JSON.stringify(h.amenities || []).replace(/'/g, "''");
      sql += `INSERT INTO \`houses\` (\`id\`, \`title\`, \`description\`, \`address\`, \`city\`, \`rent\`, \`security_deposit\`, \`bedrooms\`, \`bathrooms\`, \`area_sqft\`, \`house_type\`, \`furnishing\`, \`image_url\`, \`amenities\`, \`is_available\`, \`owner_id\`) VALUES (${h.id}, '${esc(h.title)}', '${esc(h.description)}', '${esc(h.address)}', '${esc(h.city)}', ${h.rent}, ${h.securityDeposit || 0}, ${h.bedrooms}, ${h.bathrooms}, ${h.squareFeet || 1000}, '${h.houseType}', '${h.furnishing}', '${esc(h.imageUrl)}', '${amenitiesJson}', ${h.isAvailable ? 1 : 0}, ${h.ownerId});\n`;
    });
    sql += `\n`;

    sql += `-- --------------------------------------------------------\n`;
    sql += `-- 3. Table structure for table \`rental_requests\`\n`;
    sql += `-- --------------------------------------------------------\n`;
    sql += `CREATE TABLE \`rental_requests\` (\n`;
    sql += `  \`id\` BIGINT NOT NULL AUTO_INCREMENT,\n`;
    sql += `  \`house_id\` BIGINT NOT NULL,\n`;
    sql += `  \`tenant_id\` BIGINT NOT NULL,\n`;
    sql += `  \`owner_id\` BIGINT NOT NULL,\n`;
    sql += `  \`move_in_date\` DATE NOT NULL,\n`;
    sql += `  \`duration_months\` INT NOT NULL DEFAULT 11,\n`;
    sql += `  \`message\` TEXT DEFAULT NULL,\n`;
    sql += `  \`status\` ENUM('PENDING', 'ACCEPTED', 'REJECTED', 'CANCELLED') NOT NULL DEFAULT 'PENDING',\n`;
    sql += `  \`owner_remarks\` TEXT DEFAULT NULL,\n`;
    sql += `  \`created_at\` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,\n`;
    sql += `  \`updated_at\` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,\n`;
    sql += `  PRIMARY KEY (\`id\`),\n`;
    sql += `  CONSTRAINT \`fk_requests_house\` FOREIGN KEY (\`house_id\`) REFERENCES \`houses\` (\`id\`) ON DELETE CASCADE,\n`;
    sql += `  CONSTRAINT \`fk_requests_tenant\` FOREIGN KEY (\`tenant_id\`) REFERENCES \`users\` (\`id\`) ON DELETE CASCADE,\n`;
    sql += `  CONSTRAINT \`fk_requests_owner\` FOREIGN KEY (\`owner_id\`) REFERENCES \`users\` (\`id\`) ON DELETE CASCADE\n`;
    sql += `) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;\n\n`;

    sql += `-- Dumping data for table \`rental_requests\`\n`;
    requests.forEach((r) => {
      const esc = (s: string) => (s ? s.replace(/'/g, "''") : '');
      sql += `INSERT INTO \`rental_requests\` (\`id\`, \`house_id\`, \`tenant_id\`, \`owner_id\`, \`move_in_date\`, \`duration_months\`, \`message\`, \`status\`, \`owner_remarks\`) VALUES (${r.id}, ${r.houseId}, ${r.tenantId}, ${r.ownerId}, '${r.moveInDate}', ${r.durationMonths}, '${esc(r.message)}', '${r.status}', '${esc(r.ownerRemarks || '')}');\n`;
    });

    sql += `\n-- Database Setup Complete!\n`;
    return sql;
  }
}
