export interface LogisticsSettings {
  agencyName: string;
  slogan: string;
  subSlogan: string;
  aboutTitle: string;
  aboutText: string;
  accentColor: 'white' | 'gold' | 'blue' | 'emerald';
  fontPreset: 'sans' | 'serif';
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
  seoTitle: string;
  seoDescription: string;
  baseRatePerKm: number; // Base rate multiplier for estimation
  instagramUrl: string;
  facebookUrl: string;
  linkedinUrl: string;
}

export interface VehicleType {
  id: string;
  name: string;
  tonnage: string;
  baseCost: number;
  perKmCost: number;
  imageUrl: string;
  description: string;
  isActive: boolean;
}

export interface ClientCase {
  id: string;
  title: string;
  client: string;
  category: '3PL' | 'FTL' | 'ColdChain' | 'Container';
  year: string;
  location: string;
  description: string;
  imageUrl: string;
}

export interface InboundInquiry {
  id: string;
  name: string;
  phone: string;
  email: string;
  serviceType: string;
  vehicleType: string;
  distanceKm: number;
  estimatedCost: number;
  message: string;
  createdAt: string;
  status: 'pending' | 'matched' | 'shipping' | 'completed' | 'canceled';
}

export interface ServiceDetail {
  id: string;
  title: string;
  description: string;
  iconName: string;
  points: string[];
}
