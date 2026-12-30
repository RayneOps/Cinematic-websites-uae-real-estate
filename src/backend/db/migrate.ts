import { getDatabase, runMigrations } from './database';

async function main() {
  console.log('Running database migrations...');
  await runMigrations();
  console.log('Migrations completed successfully');
}

main().catch(console.error);