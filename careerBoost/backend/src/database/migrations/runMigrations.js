require('dotenv').config();
import { readFileSync } from 'fs';
import { join } from 'path';
import { connect, end } from '../../config/database.js';

async function runMigrations() {
  const client = await connect();
  
  try {
    console.log('🔄 Starting database migrations...');
    
    const migrationFile = join(__dirname, '001_initial_schema.sql');
    const sql = readFileSync(migrationFile, 'utf8');
    
    await client.query(sql);
    
    console.log('✅ Migrations completed successfully!');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    throw error;
  } finally {
    client.release();
    await end();
  }
}

runMigrations();