/**
 * Data Ingestion Script
 *
 * This script loads contract and P-Card data from CSV files,
 * generates embeddings, and uploads to Supabase.
 *
 * Usage:
 *   npx tsx scripts/ingest-data.ts
 *
 * Environment variables required:
 *   - NEXT_PUBLIC_SUPABASE_URL
 *   - SUPABASE_SERVICE_ROLE_KEY
 *   - OPENAI_API_KEY
 */

import { createClient } from '@supabase/supabase-js';
import OpenAI from 'openai';
import * as fs from 'fs';
import * as path from 'path';

// Initialize clients
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Parse CSV
function parseCSV(csvText: string): Record<string, string>[] {
  const lines = csvText.trim().split('\n');
  if (lines.length < 2) return [];

  const parseCSVLine = (line: string): string[] => {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    result.push(current.trim());
    return result;
  };

  const headers = parseCSVLine(lines[0]);
  const rows: Record<string, string>[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);
    const row: Record<string, string> = {};
    headers.forEach((header, index) => {
      row[header] = values[index] || '';
    });
    rows.push(row);
  }

  return rows;
}

// Parse currency
function parseCurrency(value: string): number {
  if (!value) return 0;
  const cleaned = value.replace(/[$,]/g, '').replace(/\((.+)\)/, '-$1').trim();
  return parseFloat(cleaned) || 0;
}

// Generate embeddings in batches
async function generateEmbeddings(texts: string[]): Promise<number[][]> {
  const batchSize = 2000;
  const embeddings: number[][] = [];

  for (let i = 0; i < texts.length; i += batchSize) {
    const batch = texts.slice(i, i + batchSize).map(t => t.slice(0, 8000));
    console.log(`  Generating embeddings ${i + 1}-${Math.min(i + batchSize, texts.length)} of ${texts.length}...`);

    const response = await openai.embeddings.create({
      model: 'text-embedding-3-small',
      input: batch,
    });

    embeddings.push(...response.data.map(d => d.embedding));

    // Rate limit delay
    if (i + batchSize < texts.length) {
      await new Promise(resolve => setTimeout(resolve, 500));
    }
  }

  return embeddings;
}

// Categorize contract
function categorizeContract(title: string): string {
  const patterns: [string, RegExp[]][] = [
    ['Construction & Infrastructure', [/construct/i, /building/i, /bridge/i, /road/i, /highway/i]],
    ['IT & Technology', [/software/i, /hardware/i, /computer/i, /network/i, /digital/i, /cyber/i]],
    ['Environmental', [/environment/i, /wildlife/i, /habitat/i, /climate/i, /wildfire/i, /forest/i]],
    ['Healthcare', [/health/i, /medical/i, /hospital/i, /clinic/i]],
    ['Professional Services', [/consult/i, /advisory/i, /professional/i]],
    ['Transportation', [/transport/i, /vehicle/i, /fleet/i, /ferry/i]],
    ['Emergency Services', [/emergency/i, /disaster/i, /rescue/i, /fire\s/i]],
  ];

  for (const [category, regexes] of patterns) {
    if (regexes.some(r => r.test(title))) {
      return category;
    }
  }
  return 'Other';
}

// Categorize merchant
function categorizeMerchant(merchant: string): string {
  const patterns: [string, RegExp[]][] = [
    ['Food & Dining', [/tim horton/i, /mcdonald/i, /starbucks/i, /restaurant/i, /cafe/i, /pizza/i]],
    ['Transportation', [/taxi/i, /cab/i, /uber/i, /transit/i, /parking/i, /ferry/i]],
    ['Travel & Lodging', [/air\s*can/i, /westjet/i, /hotel/i, /marriott/i, /hilton/i]],
    ['Fuel & Gas', [/petro/i, /shell/i, /esso/i, /chevron/i, /gas/i, /fuel/i]],
    ['Office Supplies', [/staples/i, /office/i, /paper/i]],
    ['Technology', [/apple/i, /microsoft/i, /best\s*buy/i, /computer/i]],
    ['Retail', [/walmart/i, /costco/i, /canadian\s*tire/i, /amazon/i]],
  ];

  for (const [category, regexes] of patterns) {
    if (regexes.some(r => r.test(merchant))) {
      return category;
    }
  }
  return 'Other';
}

async function ingestContracts(csvPath: string) {
  console.log('\n📄 Loading contracts from:', csvPath);

  const csvText = fs.readFileSync(csvPath, 'utf-8');
  const rows = parseCSV(csvText);
  console.log(`  Found ${rows.length} contracts`);

  // Limit for testing (remove in production)
  const contracts = rows.slice(0, 5000);
  console.log(`  Processing first ${contracts.length} contracts...`);

  // Create search texts
  const searchTexts = contracts.map(row => {
    const category = categorizeContract(row['Title'] || '');
    return [
      row['Title'],
      `Ministry: ${row['Issued by Organization']}`,
      `Vendor: ${row['Successful Vendor']}`,
      `Method: ${row['Procurement Method']}`,
      `Category: ${category}`,
    ].filter(Boolean).join('. ');
  });

  // Generate embeddings
  console.log('  Generating embeddings...');
  const embeddings = await generateEmbeddings(searchTexts);

  // Prepare data for insert
  const data = contracts.map((row, i) => ({
    opportunity_id: row['Opportunity ID'] || `unknown-${i}`,
    title: row['Title'] || '',
    issued_by_organization: row['Issued by Organization'] || null,
    issued_for_organization: row['Issued for Organization'] || null,
    procurement_method: row['Procurement Method'] || null,
    issued_date: row['Issued Date'] || null,
    closing_date: row['Closing Date'] || null,
    date_awarded: row['Date Awarded'] || null,
    successful_vendor: row['Successful Vendor'] || null,
    successful_vendor_address: row['Successful Vendor Address'] || null,
    successful_vendor_country: row['Successful Vendor Country'] || null,
    award_total: parseCurrency(row['Award Total']),
    amendments: parseInt(row['Amendments'] || '0', 10),
    category: categorizeContract(row['Title'] || ''),
    search_text: searchTexts[i],
    embedding: embeddings[i],
  }));

  // Insert in batches
  console.log('  Uploading to Supabase...');
  const batchSize = 500;
  for (let i = 0; i < data.length; i += batchSize) {
    const batch = data.slice(i, i + batchSize);
    const { error } = await supabase.from('contracts').upsert(batch, {
      onConflict: 'opportunity_id',
    });

    if (error) {
      console.error(`  Error inserting batch ${i / batchSize + 1}:`, error.message);
    } else {
      console.log(`  Uploaded batch ${i / batchSize + 1} (${Math.min(i + batchSize, data.length)}/${data.length})`);
    }
  }

  console.log('✅ Contracts ingestion complete');
}

async function ingestPCard(csvPath: string) {
  console.log('\n💳 Loading P-Card transactions from:', csvPath);

  const csvText = fs.readFileSync(csvPath, 'utf-8');
  const rows = parseCSV(csvText);
  console.log(`  Found ${rows.length} transactions`);

  // Create search texts
  const searchTexts = rows.map(row => {
    const category = categorizeMerchant(row['Merchant'] || '');
    return [
      `Merchant: ${row['Merchant']}`,
      `Ministry: ${row['Ministry']}`,
      `Location: ${row['City']}, ${row['Province']}`,
      `Category: ${category}`,
    ].filter(Boolean).join('. ');
  });

  // Generate embeddings
  console.log('  Generating embeddings...');
  const embeddings = await generateEmbeddings(searchTexts);

  // Prepare data for insert
  const data = rows.map((row, i) => ({
    merchant: row['Merchant'] || '',
    ministry: row['Ministry'] || null,
    city: row['City'] || null,
    province: row['Province'] || null,
    count: parseInt(row['Count'] || '1', 10),
    amount: parseFloat(row['Amount'] || '0'),
    category: categorizeMerchant(row['Merchant'] || ''),
    search_text: searchTexts[i],
    embedding: embeddings[i],
  }));

  // Insert in batches
  console.log('  Uploading to Supabase...');
  const batchSize = 500;
  for (let i = 0; i < data.length; i += batchSize) {
    const batch = data.slice(i, i + batchSize);
    const { error } = await supabase.from('pcard_transactions').insert(batch);

    if (error) {
      console.error(`  Error inserting batch ${i / batchSize + 1}:`, error.message);
    } else {
      console.log(`  Uploaded batch ${i / batchSize + 1} (${Math.min(i + batchSize, data.length)}/${data.length})`);
    }
  }

  console.log('✅ P-Card ingestion complete');
}

async function main() {
  console.log('🚀 BC Spending Tracker - Data Ingestion\n');

  // Check environment variables
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    console.error('❌ Missing NEXT_PUBLIC_SUPABASE_URL');
    process.exit(1);
  }
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    console.error('❌ Missing SUPABASE_SERVICE_ROLE_KEY');
    process.exit(1);
  }
  if (!process.env.OPENAI_API_KEY) {
    console.error('❌ Missing OPENAI_API_KEY');
    process.exit(1);
  }

  // Find data files
  const contractsPath = '/tmp/bc-data/contracts-q1-2026.csv';
  const pcardPath = '/tmp/bc-data/pcard-q1-2026.csv';

  if (fs.existsSync(contractsPath)) {
    await ingestContracts(contractsPath);
  } else {
    console.log('⚠️  Contracts file not found at', contractsPath);
  }

  if (fs.existsSync(pcardPath)) {
    await ingestPCard(pcardPath);
  } else {
    console.log('⚠️  P-Card file not found at', pcardPath);
  }

  console.log('\n✨ Done!');
}

main().catch(console.error);
