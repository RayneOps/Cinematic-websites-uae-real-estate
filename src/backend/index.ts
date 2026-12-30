import express from 'express';
import cors from 'cors';
import { getDatabase } from './db/database';
import { v4 as uuidv4 } from 'uuid';
import { z } from 'zod';
import { 
  PropertyType, 
  TransactionType, 
  PropertyStatus, 
  LeadStatus, 
  ViewingStatus,
  type PropertyListing,
  type Prospect,
  type Lead,
  type ViewingRequest,
  type QualificationResult,
  type PropertyMatch,
  type PipelineMetrics,
  type IntegrationConfig,
  DEMO_AGENCY_ID,
  DEMO_AGENT_ID
} from '../shared/types';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

let dbPromise: Promise<any> = getDatabase();

async function getDb() {
  return dbPromise;
}

// Initialize database
getDb().then(db => {
  console.log('Database initialized');
}).catch(console.error);

// Wrapper for async route handlers
const asyncHandler = (fn: Function) => (req: express.Request, res: express.Response, next: express.NextFunction) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// Helper functions
function rowToListing(row: any): PropertyListing {
  return {
    id: row.id,
    title: row.title,
    propertyType: row.property_type as PropertyType,
    transactionType: row.transaction_type as TransactionType,
    price: row.price,
    currency: row.currency,
    location: row.location,
    bedrooms: row.bedrooms,
    bathrooms: row.bathrooms,
    features: JSON.parse(row.features),
    status: row.status as PropertyStatus,
    photos: JSON.parse(row.photos),
    description: row.description,
    areaSqft: row.area_sqft,
    lastVerifiedDate: new Date(row.last_verified_date),
    source: row.source,
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at)
  };
}

function rowToProspect(row: any): Prospect {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    intent: row.intent as TransactionType,
    preferredLocations: JSON.parse(row.preferred_locations),
    budgetMin: row.budget_min,
    budgetMax: row.budget_max,
    propertyTypes: JSON.parse(row.property_types) as PropertyType[],
    minBedrooms: row.min_bedrooms,
    minBathrooms: row.min_bathrooms,
    timing: row.timing,
    requirements: JSON.parse(row.requirements),
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at)
  };
}

function rowToLead(row: any): Lead {
  return {
    id: row.id,
    prospectId: row.prospect_id,
    status: row.status as LeadStatus,
    assignedAgentId: row.assigned_agent_id,
    matchedListingIds: JSON.parse(row.matched_listing_ids),
    viewingRequestIds: JSON.parse(row.viewing_request_ids),
    notes: JSON.parse(row.notes),
    nextAction: row.next_action,
    nextActionDue: row.next_action_due ? new Date(row.next_action_due) : undefined,
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at)
  };
}

function rowToViewingRequest(row: any): ViewingRequest {
  return {
    id: row.id,
    leadId: row.lead_id,
    listingId: row.listing_id,
    prospectId: row.prospect_id,
    preferredDates: JSON.parse(row.preferred_dates).map((d: string) => new Date(d)),
    preferredTimes: JSON.parse(row.preferred_times),
    status: row.status as ViewingStatus,
    confirmedDate: row.confirmed_date ? new Date(row.confirmed_date) : undefined,
    confirmedTime: row.confirmed_time,
    agentId: row.agent_id,
    notes: row.notes,
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at)
  };
}

// Validation schemas
const prospectSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  phone: z.string().optional(),
  intent: z.enum(['sale', 'rent']),
  preferredLocations: z.array(z.string()).min(1),
  budgetMin: z.number().min(0),
  budgetMax: z.number().min(0),
  propertyTypes: z.array(z.enum(['apartment', 'house', 'townhouse', 'condo', 'land', 'commercial'])).min(1),
  minBedrooms: z.number().min(0),
  minBathrooms: z.number().min(0),
  timing: z.enum(['immediate', '1-3_months', '3-6_months', '6-12_months', 'flexible']),
  requirements: z.array(z.string())
});

const viewingRequestSchema = z.object({
  leadId: z.string().uuid(),
  listingId: z.string().uuid(),
  prospectId: z.string().uuid(),
  preferredDates: z.array(z.string().datetime()).min(1),
  preferredTimes: z.array(z.string()).min(1)
});

const listingSchema = z.object({
  title: z.string().min(1),
  propertyType: z.enum(['apartment', 'house', 'townhouse', 'condo', 'land', 'commercial']),
  transactionType: z.enum(['sale', 'rent']),
  price: z.number().positive(),
  currency: z.string().default('USD'),
  location: z.string().min(1),
  bedrooms: z.number().int().min(0),
  bathrooms: z.number().int().min(0),
  features: z.array(z.string()),
  status: z.enum(['available', 'pending', 'sold', 'let', 'archived']).default('available'),
  photos: z.array(z.string()),
  description: z.string().optional(),
  areaSqft: z.number().int().positive().optional(),
  source: z.enum(['manual', 'csv_import', 'api']).default('manual')
});

// ==================== AGENCY WORKSPACE ====================
app.get('/api/agency', asyncHandler(async (req, res) => {
  const db = await getDb();
  const row = db.prepare('SELECT * FROM agency_profiles WHERE id = ?').get(DEMO_AGENCY_ID);
  if (!row) return res.status(404).json({ error: 'Agency not found' });
  
  res.json({
    id: row.id,
    name: row.name,
    description: row.description,
    logoUrl: row.logo_url,
    locationsServed: JSON.parse(row.locations_served),
    salesContact: JSON.parse(row.sales_contact),
    lettingsContact: JSON.parse(row.lettings_contact),
    agents: JSON.parse(row.agents),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  });
}));

app.get('/api/agents', asyncHandler(async (req, res) => {
  const db = await getDb();
  const row = db.prepare('SELECT * FROM agency_profiles WHERE id = ?').get(DEMO_AGENCY_ID);
  if (!row) return res.status(404).json({ error: 'Agency not found' });
  
  const agents = JSON.parse(row.agents).filter((a: any) => a.isActive);
  res.json(agents);
}));

// ==================== PROPERTY CATALOGUE ====================
app.get('/api/listings', asyncHandler(async (req, res) => {
  const db = await getDb();
  const { status, propertyType, transactionType, location, minPrice, maxPrice, minBedrooms, maxBedrooms, limit, offset } = req.query;
  
  let sql = 'SELECT * FROM property_listings WHERE 1=1';
  const params: any[] = [];
  
  if (status) { sql += ' AND status = ?'; params.push(status); }
  else { sql += ' AND status = ?'; params.push('available'); }
  
  if (propertyType) { sql += ' AND property_type = ?'; params.push(propertyType); }
  if (transactionType) { sql += ' AND transaction_type = ?'; params.push(transactionType); }
  if (location) { sql += ' AND location = ?'; params.push(location); }
  if (minPrice) { sql += ' AND price >= ?'; params.push(Number(minPrice)); }
  if (maxPrice) { sql += ' AND price <= ?'; params.push(Number(maxPrice)); }
  if (minBedrooms) { sql += ' AND bedrooms >= ?'; params.push(Number(minBedrooms)); }
  if (maxBedrooms) { sql += ' AND bedrooms <= ?'; params.push(Number(maxBedrooms)); }
  
  sql += ' ORDER BY last_verified_date DESC';
  
  if (limit) { sql += ' LIMIT ?'; params.push(Number(limit)); }
  if (offset) { sql += ' OFFSET ?'; params.push(Number(offset)); }
  
  const rows = db.prepare(sql).all(...params);
  res.json(rows.map(rowToListing));
}));

app.get('/api/listings/:id', asyncHandler(async (req, res) => {
  const db = await getDb();
  const row = db.prepare('SELECT * FROM property_listings WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Listing not found' });
  res.json(rowToListing(row));
}));

app.post('/api/listings', asyncHandler(async (req, res) => {
  const db = await getDb();
  const result = listingSchema.safeParse(req.body);
  if (!result.success) return res.status(400).json({ error: result.error.flatten() });
  
  const id = uuidv4();
  const now = new Date().toISOString();
  const data = result.data;
  
  db.prepare(`
    INSERT INTO property_listings (id, title, property_type, transaction_type, price, currency, location, bedrooms, bathrooms, features, status, photos, description, area_sqft, last_verified_date, source, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id, data.title, data.propertyType, data.transactionType, data.price, data.currency,
    data.location, data.bedrooms, data.bathrooms, JSON.stringify(data.features),
    data.status, JSON.stringify(data.photos), data.description ?? null,
    data.areaSqft ?? null, now, data.source, now, now
  );
  
  const row = db.prepare('SELECT * FROM property_listings WHERE id = ?').get(id);
  res.status(201).json(rowToListing(row!));
}));

app.patch('/api/listings/:id', asyncHandler(async (req, res) => {
  const db = await getDb();
  const existing = db.prepare('SELECT * FROM property_listings WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Listing not found' });
  
  const result = listingSchema.partial().safeParse(req.body);
  if (!result.success) return res.status(400).json({ error: result.error.flatten() });
  
  const data = result.data;
  const updates: string[] = [];
  const params: any[] = [];
  
  Object.entries(data).forEach(([key, value]) => {
    if (value !== undefined) {
      const col = key.replace(/([A-Z])/g, '_$1').toLowerCase();
      updates.push(`${col} = ?`);
      if (typeof value === 'object') params.push(JSON.stringify(value));
      else params.push(value);
    }
  });
  
  if (updates.length === 0) return res.status(400).json({ error: 'No valid fields to update' });
  
  updates.push('updated_at = ?');
  params.push(new Date().toISOString());
  params.push(req.params.id);
  
  db.prepare(`UPDATE property_listings SET ${updates.join(', ')} WHERE id = ?`).run(...params);
  
  const row = db.prepare('SELECT * FROM property_listings WHERE id = ?').get(req.params.id);
  res.json(rowToListing(row!));
}));

app.delete('/api/listings/:id', asyncHandler(async (req, res) => {
  const db = await getDb();
  const result = db.prepare('UPDATE property_listings SET status = ?, updated_at = ? WHERE id = ?').run('archived', new Date().toISOString(), req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Listing not found' });
  res.json({ success: true });
}));

// CSV Import
app.post('/api/listings/import', asyncHandler(async (req, res) => {
  const db = await getDb();
  const { csvData } = req.body;
  if (!csvData || !Array.isArray(csvData)) {
    return res.status(400).json({ error: 'csvData must be an array of objects' });
  }
  
  const results = { created: 0, updated: 0, errors: [] as string[] };
  const now = new Date().toISOString();
  
  for (let i = 0; i < csvData.length; i++) {
    const row = csvData[i];
    const result = listingSchema.safeParse(row);
    if (!result.success) {
      results.errors.push(`Row ${i + 1}: ${result.error.message}`);
      continue;
    }
    
    const data = result.data;
    const existing = db.prepare('SELECT id FROM property_listings WHERE title = ? AND location = ? AND price = ?').get(data.title, data.location, data.price);
    
    if (existing) {
      db.prepare(`
        UPDATE property_listings SET property_type=?, transaction_type=?, price=?, currency=?, bedrooms=?, bathrooms=?, features=?, status=?, photos=?, description=?, area_sqft=?, last_verified_date=?, source=?, updated_at=? WHERE id=?
      `).run(data.propertyType, data.transactionType, data.price, data.currency, data.bedrooms, data.bathrooms, JSON.stringify(data.features), data.status, JSON.stringify(data.photos), data.description ?? null, data.areaSqft ?? null, now, 'csv_import', now, existing.id);
      results.updated++;
    } else {
      const id = uuidv4();
      db.prepare(`
        INSERT INTO property_listings (id, title, property_type, transaction_type, price, currency, location, bedrooms, bathrooms, features, status, photos, description, area_sqft, last_verified_date, source, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(id, data.title, data.propertyType, data.transactionType, data.price, data.currency, data.location, data.bedrooms, data.bathrooms, JSON.stringify(data.features), data.status, JSON.stringify(data.photos), data.description ?? null, data.areaSqft ?? null, now, 'csv_import', now, now);
      results.created++;
    }
  }
  
  res.json(results);
});

// ==================== PROSPECT INTAKE ====================
app.post('/api/prospects', asyncHandler(async (req, res) => {
  const db = await getDb();
  const result = prospectSchema.safeParse(req.body);
  if (!result.success) return res.status(400).json({ error: result.error.flatten() });
  
  const data = result.data;
  const id = uuidv4();
  const now = new Date().toISOString();
  
  db.prepare(`
    INSERT INTO prospects (id, name, email, phone, intent, preferred_locations, budget_min, budget_max, property_types, min_bedrooms, min_bathrooms, timing, requirements, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id, data.name, data.email, data.phone ?? null, data.intent,
    JSON.stringify(data.preferredLocations), data.budgetMin, data.budgetMax,
    JSON.stringify(data.propertyTypes), data.minBedrooms, data.minBathrooms,
    data.timing, JSON.stringify(data.requirements), now, now
  );
  
  // Create lead automatically
  const leadId = uuidv4();
  db.prepare(`
    INSERT INTO leads (id, prospect_id, status, matched_listing_ids, viewing_request_ids, notes, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(leadId, id, 'new', '[]', '[]', '[]', now, now);
  
  const prospectRow = db.prepare('SELECT * FROM prospects WHERE id = ?').get(id);
  const leadRow = db.prepare('SELECT * FROM leads WHERE id = ?').get(leadId);
  
  res.status(201).json({ prospect: rowToProspect(prospectRow!), lead: rowToLead(leadRow!) });
}));

app.get('/api/prospects/:id', asyncHandler(async (req, res) => {
  const db = await getDb();
  const row = db.prepare('SELECT * FROM prospects WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Prospect not found' });
  res.json(rowToProspect(row));
}));

// ==================== AI QUALIFICATION ====================
function generateQualificationQuestions(prospect: Prospect): string[] {
  const questions: string[] = [];
  
  if (prospect.preferredLocations.length === 0) {
    questions.push('Which neighborhoods or areas are you most interested in?');
  }
  if (prospect.budgetMin === 0 && prospect.budgetMax === 0) {
    questions.push('What is your monthly budget range (for rent) or purchase price range (for sale)?');
  }
  if (prospect.propertyTypes.length === 0) {
    questions.push('What type of property are you looking for (apartment, house, condo, townhouse)?');
  }
  if (prospect.minBedrooms === 0) {
    questions.push('How many bedrooms do you need at minimum?');
  }
  if (prospect.minBathrooms === 0) {
    questions.push('How many bathrooms do you need at minimum?');
  }
  if (prospect.timing === 'flexible') {
    questions.push('What is your ideal move-in timeline?');
  }
  if (prospect.requirements.length === 0) {
    questions.push('Are there any specific features or requirements that are must-haves (e.g., parking, pet-friendly, gym, balcony)?');
  }
  
  return questions;
}

function generateQualificationSummary(prospect: Prospect): string {
  const parts: string[] = [];
  parts.push(`${prospect.name} is looking to ${prospect.intent === 'rent' ? 'rent' : 'buy'}`);
  if (prospect.propertyTypes.length > 0) {
    parts.push(`${prospect.propertyTypes.join(', ')}`);
  }
  if (prospect.minBedrooms > 0) {
    parts.push(`${prospect.minBedrooms}+ bedrooms`);
  }
  if (prospect.preferredLocations.length > 0) {
    parts.push(`in ${prospect.preferredLocations.join(', ')}`);
  }
  if (prospect.budgetMax > 0) {
    parts.push(`with a budget up to ${prospect.currency || '$'}${prospect.budgetMax.toLocaleString()}${prospect.intent === 'rent' ? '/month' : ''}`);
  }
  if (prospect.timing !== 'flexible') {
    parts.push(`looking to move ${prospect.timing.replace('_', ' ')}`);
  }
  return parts.join(' ') + '.';
}

app.post('/api/qualification/:prospectId', asyncHandler(async (req, res) => {
  const db = await getDb();
  const prospectRow = db.prepare('SELECT * FROM prospects WHERE id = ?').get(req.params.prospectId);
  if (!prospectRow) return res.status(404).json({ error: 'Prospect not found' });
  
  const prospect = rowToProspect(prospectRow);
  const missingCriteria: string[] = [];
  
  if (prospect.preferredLocations.length === 0) missingCriteria.push('preferred locations');
  if (prospect.budgetMin === 0 && prospect.budgetMax === 0) missingCriteria.push('budget range');
  if (prospect.propertyTypes.length === 0) missingCriteria.push('property type');
  if (prospect.minBedrooms === 0) missingCriteria.push('minimum bedrooms');
  if (prospect.minBathrooms === 0) missingCriteria.push('minimum bathrooms');
  if (prospect.timing === 'flexible') missingCriteria.push('move-in timing');
  if (prospect.requirements.length === 0) missingCriteria.push('specific requirements');
  
  const result: QualificationResult = {
    isComplete: missingCriteria.length === 0,
    missingCriteria,
    summary: generateQualificationSummary(prospect),
    suggestedQuestions: generateQualificationQuestions(prospect)
  };
  
  // Update lead status if qualifying
  const leadRow = db.prepare('SELECT * FROM leads WHERE prospect_id = ?').get(prospect.id);
  if (leadRow && (leadRow.status === 'new' || leadRow.status === 'qualifying')) {
    db.prepare('UPDATE leads SET status = ?, updated_at = ? WHERE id = ?').run('qualifying', new Date().toISOString(), leadRow.id);
  }
  
  res.json(result);
}));

// ==================== PROPERTY MATCHING ====================
function calculateMatchScore(listing: PropertyListing, prospect: Prospect): { score: number; reasons: string[]; mismatches: string[] } {
  let score = 0;
  const reasons: string[] = [];
  const mismatches: string[] = [];
  
  // Transaction type match (required)
  if (listing.transactionType !== prospect.intent) {
    return { score: 0, reasons: [], mismatches: [`Listing is for ${listing.transactionType}, but you want to ${prospect.intent}`] };
  }
  
  // Location match
  if (prospect.preferredLocations.includes(listing.location)) {
    score += 30;
    reasons.push(`Located in your preferred area: ${listing.location}`);
  } else {
    mismatches.push(`Location is ${listing.location}, not in your preferred areas`);
  }
  
  // Property type match
  if (prospect.propertyTypes.includes(listing.propertyType)) {
    score += 20;
    reasons.push(`Property type matches: ${listing.propertyType}`);
  } else {
    mismatches.push(`Property type is ${listing.propertyType}, not in your preferred types`);
  }
  
  // Bedrooms
  if (listing.bedrooms >= prospect.minBedrooms) {
    score += 15;
    reasons.push(`${listing.bedrooms} bedrooms meets your minimum of ${prospect.minBedrooms}`);
  } else {
    mismatches.push(`Only ${listing.bedrooms} bedrooms, you need at least ${prospect.minBedrooms}`);
  }
  
  // Bathrooms
  if (listing.bathrooms >= prospect.minBathrooms) {
    score += 10;
    reasons.push(`${listing.bathrooms} bathrooms meets your minimum of ${prospect.minBathrooms}`);
  } else {
    mismatches.push(`Only ${listing.bathrooms} bathrooms, you need at least ${prospect.minBathrooms}`);
  }
  
  // Budget
  if (listing.price >= prospect.budgetMin && listing.price <= prospect.budgetMax) {
    score += 20;
    reasons.push(`Price $${listing.price.toLocaleString()} fits your budget`);
  } else if (listing.price < prospect.budgetMin) {
    mismatches.push(`Price $${listing.price.toLocaleString()} is below your minimum budget`);
  } else {
    mismatches.push(`Price $${listing.price.toLocaleString()} exceeds your maximum budget of $${prospect.budgetMax.toLocaleString()}`);
  }
  
  // Features bonus
  const matchedFeatures = listing.features.filter(f => 
    prospect.requirements.some(r => r.toLowerCase().includes(f.toLowerCase()) || f.toLowerCase().includes(r.toLowerCase()))
  );
  if (matchedFeatures.length > 0) {
    score += Math.min(matchedFeatures.length * 5, 15);
    reasons.push(`Includes desired features: ${matchedFeatures.join(', ')}`);
  }
  
  // Status bonus
  if (listing.status === 'available') {
    score += 5;
    reasons.push('Currently available');
  } else {
    mismatches.push(`Status is ${listing.status}, not available`);
  }
  
  return { score, reasons, mismatches };
}

app.get('/api/matches/:prospectId', asyncHandler(async (req, res) => {
  const db = await getDb();
  const prospectRow = db.prepare('SELECT * FROM prospects WHERE id = ?').get(req.params.prospectId);
  if (!prospectRow) return res.status(404).json({ error: 'Prospect not found' });
  
  const prospect = rowToProspect(prospectRow);
  
  // Get available listings matching basic criteria
  let sql = 'SELECT * FROM property_listings WHERE status = ? AND transaction_type = ?';
  const params: any[] = ['available', prospect.intent];
  
  if (prospect.minBedrooms > 0) { sql += ' AND bedrooms >= ?'; params.push(prospect.minBedrooms); }
  if (prospect.budgetMax > 0) { sql += ' AND price <= ?'; params.push(prospect.budgetMax); }
  if (prospect.preferredLocations.length > 0) { sql += ` AND location IN (${prospect.preferredLocations.map(() => '?').join(',')})`; params.push(...prospect.preferredLocations); }
  
  sql += ' ORDER BY last_verified_date DESC LIMIT 50';
  
  const rows = db.prepare(sql).all(...params);
  const listings = rows.map(rowToListing);
  
  const matches: PropertyMatch[] = listings
    .map(listing => {
      const { score, reasons, mismatches } = calculateMatchScore(listing, prospect);
      return { listing, matchScore: score, matchReasons: reasons, mismatches };
    })
    .filter(m => m.matchScore > 0)
    .sort((a, b) => b.matchScore - a.matchScore);
  
  // Update lead with matched listings
  const leadRow = db.prepare('SELECT * FROM leads WHERE prospect_id = ?').get(prospect.id);
  if (leadRow) {
    const matchedIds = matches.map(m => m.listing.id);
    db.prepare('UPDATE leads SET status = ?, matched_listing_ids = ?, updated_at = ? WHERE id = ?')
      .run('matched', JSON.stringify(matchedIds), new Date().toISOString(), leadRow.id);
  }
  
  res.json(matches);
}));

// ==================== LEAD PIPELINE ====================
app.get('/api/leads', asyncHandler(async (req, res) => {
  const db = await getDb();
  const { status, agentId, limit, offset } = req.query;
  
  let sql = 'SELECT * FROM leads WHERE 1=1';
  const params: any[] = [];
  
  if (status) { sql += ' AND status = ?'; params.push(status); }
  if (agentId) { sql += ' AND assigned_agent_id = ?'; params.push(agentId); }
  
  sql += ' ORDER BY created_at DESC';
  
  if (limit) { sql += ' LIMIT ?'; params.push(Number(limit)); }
  if (offset) { sql += ' OFFSET ?'; params.push(Number(offset)); }
  
  const rows = db.prepare(sql).all(...params);
  res.json(rows.map(rowToLead));
}));

app.get('/api/leads/:id', asyncHandler(async (req, res) => {
  const db = await getDb();
  const row = db.prepare('SELECT * FROM leads WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Lead not found' });
  res.json(rowToLead(row));
}));

app.patch('/api/leads/:id', asyncHandler(async (req, res) => {
  const db = await getDb();
  const row = db.prepare('SELECT * FROM leads WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Lead not found' });
  
  const { status, assignedAgentId, nextAction, nextActionDue, note } = req.body;
  const updates: string[] = [];
  const params: any[] = [];
  
  if (status && Object.values(LeadStatus).includes(status)) {
    updates.push('status = ?');
    params.push(status);
  }
  if (assignedAgentId) {
    updates.push('assigned_agent_id = ?');
    params.push(assignedAgentId);
  }
  if (nextAction) {
    updates.push('next_action = ?');
    params.push(nextAction);
  }
  if (nextActionDue) {
    updates.push('next_action_due = ?');
    params.push(nextActionDue);
  }
  if (note) {
    const lead = rowToLead(row);
    const newNote = {
      id: uuidv4(),
      leadId: lead.id,
      authorId: req.body.authorId || 'system',
      authorType: req.body.authorType || 'system',
      content: note,
      createdAt: new Date()
    };
    lead.notes.push(newNote);
    updates.push('notes = ?');
    params.push(JSON.stringify(lead.notes));
  }
  
  if (updates.length === 0) return res.status(400).json({ error: 'No valid fields to update' });
  
  updates.push('updated_at = ?');
  params.push(new Date().toISOString());
  params.push(req.params.id);
  
  db.prepare(`UPDATE leads SET ${updates.join(', ')} WHERE id = ?`).run(...params);
  
  const updated = db.prepare('SELECT * FROM leads WHERE id = ?').get(req.params.id);
  res.json(rowToLead(updated!));
}));

app.post('/api/leads/:id/notes', asyncHandler(async (req, res) => {
  const db = await getDb();
  const row = db.prepare('SELECT * FROM leads WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Lead not found' });
  
  const { authorId, authorType, content } = req.body;
  if (!authorId || !authorType || !content) {
    return res.status(400).json({ error: 'authorId, authorType, and content are required' });
  }
  
  const lead = rowToLead(row);
  const newNote = {
    id: uuidv4(),
    leadId: lead.id,
    authorId,
    authorType,
    content,
    createdAt: new Date()
  };
  lead.notes.push(newNote);
  
  db.prepare('UPDATE leads SET notes = ?, updated_at = ? WHERE id = ?')
    .run(JSON.stringify(lead.notes), new Date().toISOString(), req.params.id);
  
  res.status(201).json(newNote);
}));

// ==================== VIEWING REQUESTS ====================
app.post('/api/viewings', asyncHandler(async (req, res) => {
  const db = await getDb();
  const result = viewingRequestSchema.safeParse(req.body);
  if (!result.success) return res.status(400).json({ error: result.error.flatten() });
  
  const data = result.data;
  const id = uuidv4();
  const now = new Date().toISOString();
  
  // Verify lead, listing, and prospect exist
  const lead = db.prepare('SELECT * FROM leads WHERE id = ?').get(data.leadId);
  if (!lead) return res.status(404).json({ error: 'Lead not found' });
  
  const listing = db.prepare('SELECT * FROM property_listings WHERE id = ?').get(data.listingId);
  if (!listing) return res.status(404).json({ error: 'Listing not found' });
  
  const prospect = db.prepare('SELECT * FROM prospects WHERE id = ?').get(data.prospectId);
  if (!prospect) return res.status(404).json({ error: 'Prospect not found' });
  
  // Assign to an available agent (demo: first active agent)
  const agencyRow = db.prepare('SELECT agents FROM agency_profiles WHERE id = ?').get(DEMO_AGENCY_ID);
  const agents = JSON.parse(agencyRow!.agents).filter((a: any) => a.isActive);
  const assignedAgent = agents[0]?.id;
  
  db.prepare(`
    INSERT INTO viewing_requests (id, lead_id, listing_id, prospect_id, preferred_dates, preferred_times, status, agent_id, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id, data.leadId, data.listingId, data.prospectId,
    JSON.stringify(data.preferredDates), JSON.stringify(data.preferredTimes),
    'pending', assignedAgent, now, now
  );
  
  // Update lead
  const leadObj = rowToLead(lead);
  leadObj.viewingRequestIds.push(id);
  leadObj.status = 'viewing_requested';
  db.prepare('UPDATE leads SET viewing_request_ids = ?, status = ?, updated_at = ? WHERE id = ?')
    .run(JSON.stringify(leadObj.viewingRequestIds), 'viewing_requested', now, data.leadId);
  
  const viewingRow = db.prepare('SELECT * FROM viewing_requests WHERE id = ?').get(id);
  res.status(201).json(rowToViewingRequest(viewingRow!));
}));

app.get('/api/viewings', asyncHandler(async (req, res) => {
  const db = await getDb();
  const { leadId, listingId, status, agentId } = req.query;
  
  let sql = 'SELECT * FROM viewing_requests WHERE 1=1';
  const params: any[] = [];
  
  if (leadId) { sql += ' AND lead_id = ?'; params.push(leadId); }
  if (listingId) { sql += ' AND listing_id = ?'; params.push(listingId); }
  if (status) { sql += ' AND status = ?'; params.push(status); }
  if (agentId) { sql += ' AND agent_id = ?'; params.push(agentId); }
  
  sql += ' ORDER BY created_at DESC';
  
  const rows = db.prepare(sql).all(...params);
  res.json(rows.map(rowToViewingRequest));
}));

app.get('/api/viewings/:id', asyncHandler(async (req, res) => {
  const db = await getDb();
  const row = db.prepare('SELECT * FROM viewing_requests WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Viewing request not found' });
  res.json(rowToViewingRequest(row));
}));

app.patch('/api/viewings/:id', asyncHandler(async (req, res) => {
  const db = await getDb();
  const row = db.prepare('SELECT * FROM viewing_requests WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Viewing request not found' });
  
  const { status, confirmedDate, confirmedTime, agentId, notes } = req.body;
  const updates: string[] = [];
  const params: any[] = [];
  
  if (status && Object.values(ViewingStatus).includes(status)) {
    updates.push('status = ?');
    params.push(status);
    
    // If confirming, update lead status
    if (status === 'confirmed') {
      const viewing = rowToViewingRequest(row);
      const lead = db.prepare('SELECT * FROM leads WHERE id = ?').get(viewing.leadId);
      if (lead) {
        const leadObj = rowToLead(lead);
        leadObj.status = 'assigned';
        db.prepare('UPDATE leads SET status = ?, updated_at = ? WHERE id = ?')
          .run('assigned', new Date().toISOString(), viewing.leadId);
      }
    }
  }
  if (confirmedDate) {
    updates.push('confirmed_date = ?');
    params.push(confirmedDate);
  }
  if (confirmedTime) {
    updates.push('confirmed_time = ?');
    params.push(confirmedTime);
  }
  if (agentId) {
    updates.push('agent_id = ?');
    params.push(agentId);
  }
  if (notes !== undefined) {
    updates.push('notes = ?');
    params.push(notes);
  }
  
  if (updates.length === 0) return res.status(400).json({ error: 'No valid fields to update' });
  
  updates.push('updated_at = ?');
  params.push(new Date().toISOString());
  params.push(req.params.id);
  
  db.prepare(`UPDATE viewing_requests SET ${updates.join(', ')} WHERE id = ?`).run(...params);
  
  const updated = db.prepare('SELECT * FROM viewing_requests WHERE id = ?').get(req.params.id);
  res.json(rowToViewingRequest(updated!));
}));

// ==================== AGENT CONSOLE ====================
app.get('/api/agent/console/:agentId', asyncHandler(async (req, res) => {
  const db = await getDb();
  const agentId = req.params.agentId;
  
  const assignedLeads = db.prepare('SELECT * FROM leads WHERE assigned_agent_id = ? ORDER BY updated_at DESC').all(agentId);
  const pendingViewings = db.prepare('SELECT * FROM viewing_requests WHERE agent_id = ? AND status IN (?, ?) ORDER BY created_at').all(agentId, 'pending', 'confirmed');
  const followUpLeads = db.prepare('SELECT * FROM leads WHERE assigned_agent_id = ? AND (next_action_due IS NOT NULL AND next_action_due <= ?) ORDER BY next_action_due').all(agentId, new Date().toISOString());
  
  res.json({
    assignedLeads: assignedLeads.map(rowToLead),
    pendingViewings: pendingViewings.map(rowToViewingRequest),
    followUpLeads: followUpLeads.map(rowToLead)
  });
}));

app.get('/api/agent/leads/:agentId', asyncHandler(async (req, res) => {
  const db = await getDb();
  const rows = db.prepare('SELECT * FROM leads WHERE assigned_agent_id = ? ORDER BY updated_at DESC').all(req.params.agentId);
  res.json(rows.map(rowToLead));
}));

// ==================== REPORTING ====================
app.get('/api/reports/pipeline', asyncHandler(async (req, res) => {
  const db = await getDb();
  const totalEnquiries = db.prepare('SELECT COUNT(*) as count FROM prospects').get()?.count || 0;
  
  const qualifiedLeads = db.prepare('SELECT COUNT(*) as count FROM leads WHERE status != ?').get('new')?.count || 0;
  const qualificationCompletionRate = totalEnquiries > 0 ? (qualifiedLeads / totalEnquiries) * 100 : 0;
  
  const matchingActivity = db.prepare('SELECT COUNT(*) as count FROM leads WHERE matched_listing_ids != ?').get('[]')?.count || 0;
  const viewingRequests = db.prepare('SELECT COUNT(*) as count FROM viewing_requests').get()?.count || 0;
  
  // Average response time (time from lead creation to first agent assignment)
  const responseTimes = db.prepare(`
    SELECT julianday(assigned_at) - julianday(created_at) as diff_days 
    FROM (
      SELECT l.id, l.created_at, MIN(CASE WHEN json_extract(note, '$.authorType') = 'agent' THEN json_extract(note, '$.createdAt') END) as assigned_at
      FROM leads l, json_each(l.notes) note
      GROUP BY l.id
      HAVING assigned_at IS NOT NULL
    )
  `).all() as { diff_days: number }[];
  
  const avgResponseTimeHours = responseTimes.length > 0
    ? responseTimes.reduce((sum, r) => sum + r.diff_days * 24, 0) / responseTimes.length
    : 0;
  
  const statusCounts = db.prepare('SELECT status, COUNT(*) as count FROM leads GROUP BY status').all() as { status: string; count: number }[];
  const pipelineStatusCounts = {} as Record<LeadStatus, number>;
  Object.values(LeadStatus).forEach(s => pipelineStatusCounts[s] = 0);
  statusCounts.forEach(r => pipelineStatusCounts[r.status as LeadStatus] = r.count);
  
  const metrics: PipelineMetrics = {
    totalEnquiries,
    qualificationCompletionRate: Math.round(qualificationCompletionRate * 10) / 10,
    matchingActivity,
    viewingRequests,
    avgResponseTimeHours: Math.round(avgResponseTimeHours * 10) / 10,
    pipelineStatusCounts
  };
  
  res.json(metrics);
}));

app.get('/api/reports/enquiries', asyncHandler(async (req, res) => {
  const db = await getDb();
  const { startDate, endDate } = req.query;
  let sql = 'SELECT * FROM prospects WHERE 1=1';
  const params: any[] = [];
  
  if (startDate) { sql += ' AND created_at >= ?'; params.push(startDate); }
  if (endDate) { sql += ' AND created_at <= ?'; params.push(endDate); }
  
  sql += ' ORDER BY created_at DESC';
  
  const rows = db.prepare(sql).all(...params);
  res.json(rows.map(rowToProspect));
}));

// ==================== INTEGRATIONS ====================
app.get('/api/integrations', asyncHandler(async (req, res) => {
  const db = await getDb();
  const row = db.prepare('SELECT * FROM integration_configs WHERE id = ?').get('default');
  if (!row) return res.status(404).json({ error: 'Integration config not found' });
  
  const config: IntegrationConfig = {
    crm: { enabled: Boolean(row.crm_enabled), config: row.crm_config ? JSON.parse(row.crm_config) : undefined },
    whatsapp: { enabled: Boolean(row.whatsapp_enabled), config: row.whatsapp_config ? JSON.parse(row.whatsapp_config) : undefined },
    email: { enabled: Boolean(row.email_enabled), config: row.email_config ? JSON.parse(row.email_config) : undefined },
    calendar: { enabled: Boolean(row.calendar_enabled), config: row.calendar_config ? JSON.parse(row.calendar_config) : undefined }
  };
  
  res.json(config);
}));

app.patch('/api/integrations', asyncHandler(async (req, res) => {
  const db = await getDb();
  const { crm, whatsapp, email, calendar } = req.body;
  const updates: string[] = [];
  const params: any[] = [];
  
  if (crm) {
    updates.push('crm_enabled = ?', 'crm_config = ?');
    params.push(crm.enabled ? 1 : 0, crm.config ? JSON.stringify(crm.config) : null);
  }
  if (whatsapp) {
    updates.push('whatsapp_enabled = ?', 'whatsapp_config = ?');
    params.push(whatsapp.enabled ? 1 : 0, whatsapp.config ? JSON.stringify(whatsapp.config) : null);
  }
  if (email) {
    updates.push('email_enabled = ?', 'email_config = ?');
    params.push(email.enabled ? 1 : 0, email.config ? JSON.stringify(email.config) : null);
  }
  if (calendar) {
    updates.push('calendar_enabled = ?', 'calendar_config = ?');
    params.push(calendar.enabled ? 1 : 0, calendar.config ? JSON.stringify(calendar.config) : null);
  }
  
  if (updates.length === 0) return res.status(400).json({ error: 'No valid fields to update' });
  
  updates.push('updated_at = ?');
  params.push(new Date().toISOString());
  
  db.prepare(`UPDATE integration_configs SET ${updates.join(', ')} WHERE id = ?`).run(...params, 'default');
  
  const row = db.prepare('SELECT * FROM integration_configs WHERE id = ?').get('default');
  res.json({
    crm: { enabled: Boolean(row!.crm_enabled), config: row!.crm_config ? JSON.parse(row!.crm_config) : undefined },
    whatsapp: { enabled: Boolean(row!.whatsapp_enabled), config: row!.whatsapp_config ? JSON.parse(row!.whatsapp_config) : undefined },
    email: { enabled: Boolean(row!.email_enabled), config: row!.email_config ? JSON.parse(row!.email_config) : undefined },
    calendar: { enabled: Boolean(row!.calendar_enabled), config: row!.calendar_config ? JSON.parse(row!.calendar_config) : undefined }
  });
}));

// Health check
app.get('/api/health', asyncHandler(async (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
}));

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
  console.log(`API available at http://localhost:${PORT}/api`);
});

export default app;