import type { PropertyType, TransactionType, PropertyStatus, LeadStatus, ViewingStatus } from './types';

export const SCHEMA_VERSION = 1;

export const CREATE_TABLES_SQL = `
-- Agency workspace
CREATE TABLE IF NOT EXISTS agency_profiles (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  logo_url TEXT,
  locations_served TEXT NOT NULL, -- JSON array
  sales_contact TEXT NOT NULL, -- JSON
  lettings_contact TEXT NOT NULL, -- JSON
  agents TEXT NOT NULL, -- JSON array
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- Property catalogue
CREATE TABLE IF NOT EXISTS property_listings (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  property_type TEXT NOT NULL CHECK (property_type IN ('apartment', 'house', 'townhouse', 'condo', 'land', 'commercial')),
  transaction_type TEXT NOT NULL CHECK (transaction_type IN ('sale', 'rent')),
  price REAL NOT NULL,
  currency TEXT NOT NULL DEFAULT 'USD',
  location TEXT NOT NULL,
  bedrooms INTEGER NOT NULL,
  bathrooms INTEGER NOT NULL,
  features TEXT NOT NULL, -- JSON array
  status TEXT NOT NULL CHECK (status IN ('available', 'pending', 'sold', 'let', 'archived')) DEFAULT 'available',
  photos TEXT NOT NULL, -- JSON array
  description TEXT,
  area_sqft INTEGER,
  last_verified_date TEXT NOT NULL,
  source TEXT NOT NULL CHECK (source IN ('manual', 'csv_import', 'api')) DEFAULT 'manual',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- Prospect intake
CREATE TABLE IF NOT EXISTS prospects (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  intent TEXT NOT NULL CHECK (intent IN ('sale', 'rent')),
  preferred_locations TEXT NOT NULL, -- JSON array
  budget_min REAL NOT NULL,
  budget_max REAL NOT NULL,
  property_types TEXT NOT NULL, -- JSON array
  min_bedrooms INTEGER NOT NULL,
  min_bathrooms INTEGER NOT NULL,
  timing TEXT NOT NULL CHECK (timing IN ('immediate', '1-3_months', '3-6_months', '6-12_months', 'flexible')),
  requirements TEXT NOT NULL, -- JSON array
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- Lead pipeline
CREATE TABLE IF NOT EXISTS leads (
  id TEXT PRIMARY KEY,
  prospect_id TEXT NOT NULL REFERENCES prospects(id),
  status TEXT NOT NULL CHECK (status IN ('new', 'qualifying', 'matched', 'viewing_requested', 'assigned', 'follow_up', 'closed_won', 'closed_lost')) DEFAULT 'new',
  assigned_agent_id TEXT,
  matched_listing_ids TEXT NOT NULL, -- JSON array
  viewing_request_ids TEXT NOT NULL, -- JSON array
  notes TEXT NOT NULL, -- JSON array
  next_action TEXT,
  next_action_due TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- Viewing requests
CREATE TABLE IF NOT EXISTS viewing_requests (
  id TEXT PRIMARY KEY,
  lead_id TEXT NOT NULL REFERENCES leads(id),
  listing_id TEXT NOT NULL REFERENCES property_listings(id),
  prospect_id TEXT NOT NULL REFERENCES prospects(id),
  preferred_dates TEXT NOT NULL, -- JSON array of ISO dates
  preferred_times TEXT NOT NULL, -- JSON array
  status TEXT NOT NULL CHECK (status IN ('pending', 'confirmed', 'rescheduled', 'cancelled', 'completed')) DEFAULT 'pending',
  confirmed_date TEXT,
  confirmed_time TEXT,
  agent_id TEXT,
  notes TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- Integration configs
CREATE TABLE IF NOT EXISTS integration_configs (
  id TEXT PRIMARY KEY DEFAULT 'default',
  crm_enabled INTEGER NOT NULL DEFAULT 0,
  crm_config TEXT, -- JSON
  whatsapp_enabled INTEGER NOT NULL DEFAULT 0,
  whatsapp_config TEXT, -- JSON
  email_enabled INTEGER NOT NULL DEFAULT 0,
  email_config TEXT, -- JSON
  calendar_enabled INTEGER NOT NULL DEFAULT 0,
  calendar_config TEXT, -- JSON
  updated_at TEXT NOT NULL
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_listings_status ON property_listings(status);
CREATE INDEX IF NOT EXISTS idx_listings_type_transaction ON property_listings(property_type, transaction_type);
CREATE INDEX IF NOT EXISTS idx_listings_location ON property_listings(location);
CREATE INDEX IF NOT EXISTS idx_listings_price ON property_listings(price);
CREATE INDEX IF NOT EXISTS idx_listings_bedrooms ON property_listings(bedrooms);
CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status);
CREATE INDEX IF NOT EXISTS idx_leads_prospect ON leads(prospect_id);
CREATE INDEX IF NOT EXISTS idx_viewings_lead ON viewing_requests(lead_id);
CREATE INDEX IF NOT EXISTS idx_viewings_listing ON viewing_requests(listing_id);
CREATE INDEX IF NOT EXISTS idx_viewings_status ON viewing_requests(status);
`;

export const DROP_TABLES_SQL = `
DROP TABLE IF EXISTS viewing_requests;
DROP TABLE IF EXISTS leads;
DROP TABLE IF EXISTS prospects;
DROP TABLE IF EXISTS property_listings;
DROP TABLE IF EXISTS agency_profiles;
DROP TABLE IF EXISTS integration_configs;
`;