import initSqlJs from 'sql.js/dist/sql-wasm.js';
import { CREATE_TABLES_SQL } from '../../shared/db-schema';
import path from 'path';
import fs from 'fs';

const DB_DIR = path.join(process.cwd(), 'data');
const DB_PATH = path.join(DB_DIR, 'real-estate.db');

let dbInstance: any = null;
let SQL: any = null;
let sqlJsInitialized = false;

async function initSqlJsModule(): Promise<any> {
  if (SQL) return SQL;
  SQL = await initSqlJs({
    locateFile: (file) => `node_modules/sql.js/dist/${file}`
  });
  return SQL;
}

async function initDatabase(): Promise<any> {
  if (dbInstance) return dbInstance;

  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }

  await initSqlJsModule();

  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    dbInstance = new SQL.Database(fileBuffer);
  } else {
    dbInstance = new SQL.Database();
    dbInstance.exec(CREATE_TABLES_SQL);
    saveDatabase();
  }

  sqlJsInitialized = true;
  return dbInstance;
}

function saveDatabase(): void {
  if (dbInstance) {
    const data = dbInstance.export();
    fs.writeFileSync(DB_PATH, Buffer.from(data));
  }
}

export async function getDatabase(): Promise<any> {
  if (dbInstance && sqlJsInitialized) return dbInstance;
  return initDatabase();
}

export function closeDatabase(): void {
  if (dbInstance) {
    saveDatabase();
    dbInstance.close();
    dbInstance = null;
    sqlJsInitialized = false;
  }
}

export async function runMigrations(): Promise<void> {
  const db = await getDatabase();
  // Future migrations would go here
  console.log('Migrations completed');
}

export async function seedDatabase(): Promise<void> {
  const db = await getDatabase();
  // Seed data will be added separately
  console.log('Database seeded');
}