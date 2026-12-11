export type Role = 'OWNER' | 'TENANT';

export interface User {
  id: number;
  name: string;
  email: string;
  password?: string;
  phone: string;
  role: Role;
  avatarUrl?: string;
  createdAt: string;
}

export type HouseType = 'APARTMENT' | 'VILLA' | 'INDEPENDENT_HOUSE' | 'STUDIO';

export type FurnishingType = 'FURNISHED' | 'SEMI_FURNISHED' | 'UNFURNISHED';

export interface House {
  id: number;
  title: string;
  description: string;
  address: string;
  city: string;
  state: string;
  rent: number; // Monthly rent in INR (₹)
  securityDeposit: number;
  bedrooms: number;
  bathrooms: number;
  squareFeet: number;
  houseType: HouseType;
  furnishing: FurnishingType;
  amenities: string[]; // e.g. ["WiFi", "Parking", "Gym", "Security 24x7", "Power Backup", "Balcony"]
  imageUrl: string;
  additionalImages?: string[];
  isAvailable: boolean;
  ownerId: number;
  ownerName?: string;
  ownerEmail?: string;
  ownerPhone?: string;
  createdAt: string;
  updatedAt: string;
}

export type RequestStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'CANCELLED';

export interface RentalRequest {
  id: number;
  houseId: number;
  houseTitle?: string;
  houseCity?: string;
  houseRent?: number;
  houseImageUrl?: string;
  tenantId: number;
  tenantName?: string;
  tenantEmail?: string;
  tenantPhone?: string;
  ownerId: number;
  moveInDate: string;
  durationMonths: number;
  message: string;
  status: RequestStatus;
  ownerRemarks?: string;
  createdAt: string;
  updatedAt: string;
}

export interface HouseFilter {
  keyword: string;
  city: string;
  houseType: string;
  bedrooms: string; // 'all' | '1' | '2' | '3' | '4+'
  minRent: number;
  maxRent: number;
  furnishing: string;
  onlyAvailable: boolean;
  amenities: string[];
  sortBy: 'recommended' | 'rent_asc' | 'rent_desc' | 'newest';
}

export interface RecommendationPreferences {
  maxBudget: number;
  preferredLocation: string;
  preferredBedrooms: number;
  preferredType: HouseType | 'ANY';
  requiredAmenities: string[];
}

export interface RecommendedHouse extends House {
  matchScore: number; // 0 to 100
  matchReasons: string[];
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  timestamp: string;
}
