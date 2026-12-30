import { getDatabase } from './database';
import { DEMO_AGENCY_ID, DEMO_AGENT_ID } from '../../shared/types';
import { v4 as uuidv4 } from 'uuid';

async function main() {
  const db = await getDatabase();

  console.log('Seeding database with demo data...');

// Seed Agency Profile
const agencyProfile = {
  id: DEMO_AGENCY_ID,
  name: 'RayneOps Realty (Demo)',
  description: 'Premier real estate agency serving the metropolitan area with expertise in residential sales and lettings.',
  logoUrl: '/logo.png',
  locationsServed: ['Downtown', 'Midtown', 'Uptown', 'Brooklyn Heights', 'Park Slope', 'Williamsburg', 'Long Island City'],
  salesContact: { phone: '+1-555-0100', email: 'sales@rayneops.demo', address: '123 Main St, Downtown' },
  lettingsContact: { phone: '+1-555-0101', email: 'lettings@rayneops.demo', address: '123 Main St, Downtown' },
  agents: [
    { id: DEMO_AGENT_ID, name: 'Alex Morgan', email: 'alex.morgan@rayneops.demo', phone: '+1-555-0102', role: 'both', avatarUrl: '/agents/alex.jpg', isActive: true },
    { id: 'demo-agent-002', name: 'Jordan Chen', email: 'jordan.chen@rayneops.demo', phone: '+1-555-0103', role: 'sales', avatarUrl: '/agents/jordan.jpg', isActive: true },
    { id: 'demo-agent-003', name: 'Taylor Rivera', email: 'taylor.rivera@rayneops.demo', phone: '+1-555-0104', role: 'lettings', avatarUrl: '/agents/taylor.jpg', isActive: true }
  ],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
};

const insertAgency = db.prepare(`
  INSERT OR REPLACE INTO agency_profiles (id, name, description, logo_url, locations_served, sales_contact, lettings_contact, agents, created_at, updated_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);
insertAgency.run(
  agencyProfile.id,
  agencyProfile.name,
  agencyProfile.description,
  agencyProfile.logoUrl,
  JSON.stringify(agencyProfile.locationsServed),
  JSON.stringify(agencyProfile.salesContact),
  JSON.stringify(agencyProfile.lettingsContact),
  JSON.stringify(agencyProfile.agents),
  agencyProfile.createdAt,
  agencyProfile.updatedAt
);

// Demo Property Listings
const demoListings = [
  {
    id: 'listing-001',
    title: 'Modern 2BR Apartment in Downtown',
    propertyType: 'apartment',
    transactionType: 'rent',
    price: 3200,
    currency: 'USD',
    location: 'Downtown',
    bedrooms: 2,
    bathrooms: 2,
    features: ['in_unit_laundry', 'gym', 'rooftop_deck', 'concierge', 'pet_friendly'],
    status: 'available',
    photos: ['/listings/downtown-2br-1.jpg', '/listings/downtown-2br-2.jpg'],
    description: 'Stunning modern 2-bedroom apartment with floor-to-ceiling windows, hardwood floors, and building amenities.',
    areaSqft: 1100,
    lastVerifiedDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    source: 'manual',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'listing-002',
    title: 'Charming 2BR Brownstone in Park Slope',
    propertyType: 'house',
    transactionType: 'rent',
    price: 4500,
    currency: 'USD',
    location: 'Park Slope',
    bedrooms: 2,
    bathrooms: 1,
    features: ['garden', 'fireplace', 'original_details', 'near_park'],
    status: 'available',
    photos: ['/listings/parkslope-2br-1.jpg', '/listings/parkslope-2br-2.jpg'],
    description: 'Beautiful brownstone apartment with original details, private garden, and steps from Prospect Park.',
    areaSqft: 1300,
    lastVerifiedDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    source: 'manual',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'listing-003',
    title: 'Luxury 2BR Condo in Williamsburg',
    propertyType: 'condo',
    transactionType: 'sale',
    price: 850000,
    currency: 'USD',
    location: 'Williamsburg',
    bedrooms: 2,
    bathrooms: 2,
    features: ['balcony', 'smart_home', 'gym', 'pool', 'parking'],
    status: 'available',
    photos: ['/listings/williamsburg-2br-1.jpg', '/listings/williamsburg-2br-2.jpg'],
    description: 'Luxury condo with private balcony, smart home features, and full building amenities.',
    areaSqft: 1200,
    lastVerifiedDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    source: 'manual',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'listing-004',
    title: 'Spacious 3BR Apartment in Midtown',
    propertyType: 'apartment',
    transactionType: 'rent',
    price: 4800,
    currency: 'USD',
    location: 'Midtown',
    bedrooms: 3,
    bathrooms: 2,
    features: ['doorman', 'laundry_room', 'central_air', 'city_views'],
    status: 'available',
    photos: ['/listings/midtown-3br-1.jpg'],
    description: 'Large 3-bedroom apartment with city views and full-service building.',
    areaSqft: 1600,
    lastVerifiedDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    source: 'manual',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'listing-005',
    title: 'Cozy 1BR in Long Island City',
    propertyType: 'apartment',
    transactionType: 'rent',
    price: 2400,
    currency: 'USD',
    location: 'Long Island City',
    bedrooms: 1,
    bathrooms: 1,
    features: ['balcony', 'gym', 'rooftop', 'near_subway'],
    status: 'available',
    photos: ['/listings/lic-1br-1.jpg'],
    description: 'Modern 1-bedroom with balcony and quick subway access to Manhattan.',
    areaSqft: 750,
    lastVerifiedDate: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    source: 'manual',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'listing-006',
    title: 'Elegant 2BR Townhouse in Brooklyn Heights',
    propertyType: 'townhouse',
    transactionType: 'sale',
    price: 1250000,
    currency: 'USD',
    location: 'Brooklyn Heights',
    bedrooms: 2,
    bathrooms: 2,
    features: ['private_entrance', 'garden', 'fireplace', 'historic_district'],
    status: 'pending',
    photos: ['/listings/bkheights-2br-1.jpg'],
    description: 'Historic townhouse with private entrance, garden, and original architectural details.',
    areaSqft: 1800,
    lastVerifiedDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    source: 'manual',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

const insertListing = db.prepare(`
  INSERT OR REPLACE INTO property_listings (id, title, property_type, transaction_type, price, currency, location, bedrooms, bathrooms, features, status, photos, description, area_sqft, last_verified_date, source, created_at, updated_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

for (const listing of demoListings) {
  insertListing.run(
    listing.id,
    listing.title,
    listing.propertyType,
    listing.transactionType,
    listing.price,
    listing.currency,
    listing.location,
    listing.bedrooms,
    listing.bathrooms,
    JSON.stringify(listing.features),
    listing.status,
    JSON.stringify(listing.photos),
    listing.description,
    listing.areaSqft ?? null,
    listing.lastVerifiedDate,
    listing.source,
    listing.createdAt,
    listing.updatedAt
  );
}

// Seed Integration Configs (all disabled by default - demo mode)
const insertIntegrations = db.prepare(`
  INSERT OR REPLACE INTO integration_configs (id, crm_enabled, crm_config, whatsapp_enabled, whatsapp_config, email_enabled, email_config, calendar_enabled, calendar_config, updated_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);
insertIntegrations.run(
  'default',
  0, null,
  0, null,
  0, null,
  0, null,
  new Date().toISOString()
);

console.log('Demo data seeded successfully!');
console.log(`- Agency: ${agencyProfile.name}`);
console.log(`- Agents: ${agencyProfile.agents.length}`);
console.log(`- Listings: ${demoListings.length}`);
console.log('- Integrations: All in demo/unconfigured mode');
}

main().catch(console.error);