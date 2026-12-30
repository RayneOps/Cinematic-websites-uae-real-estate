export type PropertyType = 'apartment' | 'house' | 'townhouse' | 'condo' | 'land' | 'commercial';
export type TransactionType = 'sale' | 'rent';
export type PropertyStatus = 'available' | 'pending' | 'sold' | 'let' | 'archived';
export type LeadStatus = 'new' | 'qualifying' | 'matched' | 'viewing_requested' | 'assigned' | 'follow_up' | 'closed_won' | 'closed_lost';
export type ViewingStatus = 'pending' | 'confirmed' | 'rescheduled' | 'cancelled' | 'completed';

export interface AgencyProfile {
  id: string;
  name: string;
  description: string;
  logoUrl?: string;
  locationsServed: string[];
  salesContact: ContactDetails;
  lettingsContact: ContactDetails;
  agents: Agent[];
  createdAt: Date;
  updatedAt: Date;
}

export interface ContactDetails {
  phone: string;
  email: string;
  address: string;
}

export interface Agent {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'sales' | 'lettings' | 'both';
  avatarUrl?: string;
  isActive: boolean;
}

export interface PropertyListing {
  id: string;
  title: string;
  propertyType: PropertyType;
  transactionType: TransactionType;
  price: number;
  currency: string;
  location: string;
  bedrooms: number;
  bathrooms: number;
  features: string[];
  status: PropertyStatus;
  photos: string[];
  description: string;
  areaSqft?: number;
  lastVerifiedDate: Date;
  source: 'manual' | 'csv_import' | 'api';
  createdAt: Date;
  updatedAt: Date;
}

export interface Prospect {
  id: string;
  name: string;
  email: string;
  phone?: string;
  intent: TransactionType;
  preferredLocations: string[];
  budgetMin: number;
  budgetMax: number;
  propertyTypes: PropertyType[];
  minBedrooms: number;
  minBathrooms: number;
  timing: 'immediate' | '1-3_months' | '3-6_months' | '6-12_months' | 'flexible';
  requirements: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Lead {
  id: string;
  prospectId: string;
  status: LeadStatus;
  assignedAgentId?: string;
  matchedListingIds: string[];
  viewingRequestIds: string[];
  notes: LeadNote[];
  nextAction?: string;
  nextActionDue?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface LeadNote {
  id: string;
  leadId: string;
  authorId: string;
  authorType: 'agent' | 'system' | 'ai';
  content: string;
  createdAt: Date;
}

export interface ViewingRequest {
  id: string;
  leadId: string;
  listingId: string;
  prospectId: string;
  preferredDates: Date[];
  preferredTimes: string[];
  status: ViewingStatus;
  confirmedDate?: Date;
  confirmedTime?: string;
  agentId?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface QualificationResult {
  isComplete: boolean;
  missingCriteria: string[];
  summary: string;
  suggestedQuestions: string[];
}

export interface PropertyMatch {
  listing: PropertyListing;
  matchScore: number;
  matchReasons: string[];
  mismatches: string[];
}

export interface PipelineMetrics {
  totalEnquiries: number;
  qualificationCompletionRate: number;
  matchingActivity: number;
  viewingRequests: number;
  avgResponseTimeHours: number;
  pipelineStatusCounts: Record<LeadStatus, number>;
}

export interface IntegrationConfig {
  crm: { enabled: boolean; config?: Record<string, unknown> };
  whatsapp: { enabled: boolean; config?: Record<string, unknown> };
  email: { enabled: boolean; config?: Record<string, unknown> };
  calendar: { enabled: boolean; config?: Record<string, unknown> };
}

export const DEMO_AGENCY_ID = 'demo-agency-001';
export const DEMO_AGENT_ID = 'demo-agent-001';