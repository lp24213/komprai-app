// Script to run migration_features.sql
// Run with: npx wrangler d1 execute komprai-db --file=./migration_features.sql --remote

import { execSync } from 'child_process';
import { readFileSync } from 'fs';

const migrationFile = './migration_features.sql';

console.log('Running migration for new features...');
console.log('This will create tables for: reviews, referrals, analytics, loyalty, wishlist, comparison');

try {
  const migrationSQL = readFileSync(migrationFile, 'utf-8');
  
  // Split by semicolons and execute each statement
  const statements = migrationSQL
    .split(';')
    .map(s => s.trim())
    .filter(s => s.length > 0 && !s.startsWith('--'));

  console.log(`Found ${statements.length} SQL statements to execute`);

  // For now, just output the SQL - user will need to run manually
  console.log('\nTo run this migration, execute:');
  console.log('npx wrangler d1 execute komprai-db --file=./migration_features.sql --remote');
  console.log('\nOr for local development:');
  console.log('npx wrangler d1 execute komprai-db --file=./migration_features.sql --local');

} catch (error) {
  console.error('Error reading migration file:', error);
  process.exit(1);
}

