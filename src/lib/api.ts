// BC Data Catalogue API Client

const BC_DATA_CATALOGUE_API = 'https://catalogue.data.gov.bc.ca/api/3/action';

// Known dataset IDs
export const DATASETS = {
  CONTRACT_AWARDS: '9bff5da9-fced-4671-8ff3-f6117e5c8266',
  PCARD_TRANSACTIONS: '8d1df6c4-a342-4b4d-aca7-1daff643ed0f',
  BTA_AIRFARE: '51c09d0f-fbc1-4491-9f54-9a48d87976c5',
} as const;

interface CKANResource {
  id: string;
  name: string;
  format: string;
  url: string;
  created: string;
  last_modified: string;
  size: number;
}

interface CKANPackage {
  id: string;
  name: string;
  title: string;
  notes: string;
  organization: { name: string };
  resources: CKANResource[];
  tags: { name: string }[];
  metadata_created: string;
  metadata_modified: string;
}

interface CKANResponse<T> {
  success: boolean;
  result: T;
}

// Fetch dataset metadata
export async function getDataset(datasetId: string): Promise<CKANPackage> {
  const response = await fetch(
    `${BC_DATA_CATALOGUE_API}/package_show?id=${datasetId}`
  );
  const data: CKANResponse<CKANPackage> = await response.json();

  if (!data.success) {
    throw new Error(`Failed to fetch dataset: ${datasetId}`);
  }

  return data.result;
}

// Search datasets
export async function searchDatasets(
  query: string,
  rows: number = 20,
  organization?: string
): Promise<CKANPackage[]> {
  let url = `${BC_DATA_CATALOGUE_API}/package_search?q=${encodeURIComponent(query)}&rows=${rows}`;

  if (organization) {
    url += `&fq=organization:${organization}`;
  }

  const response = await fetch(url);
  const data: CKANResponse<{ results: CKANPackage[] }> = await response.json();

  if (!data.success) {
    throw new Error(`Failed to search datasets`);
  }

  return data.result.results;
}

// Get latest resource URL for a dataset
export async function getLatestResourceUrl(
  datasetId: string,
  format: 'csv' | 'xlsx' = 'csv'
): Promise<string | null> {
  const dataset = await getDataset(datasetId);

  // Sort resources by date (newest first) and filter by format
  const resources = dataset.resources
    .filter(r => r.format.toLowerCase() === format)
    .sort((a, b) =>
      new Date(b.last_modified || b.created).getTime() -
      new Date(a.last_modified || a.created).getTime()
    );

  return resources[0]?.url || null;
}

// Get all resource URLs for a dataset
export async function getAllResourceUrls(datasetId: string): Promise<CKANResource[]> {
  const dataset = await getDataset(datasetId);
  return dataset.resources;
}

// Parse CSV from URL (for client-side processing of smaller datasets)
export async function fetchCSV(url: string): Promise<string> {
  const response = await fetch(url);
  return response.text();
}

// Parse currency string to number
export function parseCurrency(value: string): number {
  if (!value) return 0;
  // Remove $, commas, and handle negative values in parentheses
  const cleaned = value
    .replace(/[$,]/g, '')
    .replace(/\((.+)\)/, '-$1')
    .trim();
  return parseFloat(cleaned) || 0;
}

// Parse CSV text into array of objects
export function parseCSV<T>(
  csvText: string,
  transformRow?: (row: Record<string, string>) => T
): T[] {
  const lines = csvText.trim().split('\n');
  if (lines.length < 2) return [];

  // Parse header - handle quoted fields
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
  const rows: T[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);
    const row: Record<string, string> = {};

    headers.forEach((header, index) => {
      row[header] = values[index] || '';
    });

    if (transformRow) {
      rows.push(transformRow(row));
    } else {
      rows.push(row as T);
    }
  }

  return rows;
}
