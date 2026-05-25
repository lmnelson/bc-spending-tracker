// Data loaders for BC Government datasets

import {
  ContractAward,
  PCardTransaction,
  SpendingStats
} from './types';
import {
  getAllResourceUrls,
  fetchCSV,
  parseCSV,
  parseCurrency,
  DATASETS
} from './api';

// Contract Awards data loader
export async function loadContractAwards(
  resourceUrl?: string,
  limit?: number
): Promise<ContractAward[]> {
  let url = resourceUrl;

  if (!url) {
    const resources = await getAllResourceUrls(DATASETS.CONTRACT_AWARDS);
    const csvResources = resources.filter(r =>
      r.format.toLowerCase() === 'csv'
    );
    // Get the most recent
    url = csvResources[csvResources.length - 1]?.url;
  }

  if (!url) throw new Error('No contract awards data available');

  const csvText = await fetchCSV(url);

  const contracts = parseCSV<ContractAward>(csvText, (row) => ({
    issuedByOrganization: row['Issued by Organization'] || '',
    issuedForOrganization: row['Issued for Organization'] || '',
    title: row['Title'] || '',
    opportunityId: row['Opportunity ID'] || '',
    procurementMethod: row['Procurement Method'] || '',
    issuedDate: row['Issued Date'] || '',
    amendments: parseInt(row['Amendments'] || '0', 10),
    closingDate: row['Closing Date'] || '',
    successfulVendor: row['Successful Vendor'] || '',
    successfulVendorAddress: row['Successful Vendor Address'] || '',
    successfulVendorCountry: row['Successful Vendor Country'] || '',
    awardTotal: parseCurrency(row['Award Total']),
    dateAwarded: row['Date Awarded'] || '',
  }));

  return limit ? contracts.slice(0, limit) : contracts;
}

// P-Card Transactions data loader
export async function loadPCardTransactions(
  resourceUrl?: string,
  limit?: number
): Promise<PCardTransaction[]> {
  let url = resourceUrl;

  if (!url) {
    const resources = await getAllResourceUrls(DATASETS.PCARD_TRANSACTIONS);
    const csvResources = resources.filter(r =>
      r.format.toLowerCase() === 'csv'
    );
    url = csvResources[csvResources.length - 1]?.url;
  }

  if (!url) throw new Error('No P-Card data available');

  const csvText = await fetchCSV(url);

  const transactions = parseCSV<PCardTransaction>(csvText, (row) => ({
    merchant: row['Merchant'] || '',
    count: parseInt(row['Count'] || '0', 10),
    amount: parseFloat(row['Amount'] || '0'),
    city: row['City'] || '',
    province: row['Province'] || '',
    ministry: row['Ministry'] || '',
  }));

  return limit ? transactions.slice(0, limit) : transactions;
}

// Calculate spending statistics
export function calculateStats(
  contracts: ContractAward[],
  pcard: PCardTransaction[]
): SpendingStats {
  // Total contract values
  const totalContractValue = contracts.reduce((sum, c) => sum + c.awardTotal, 0);

  // Total P-Card values
  const totalPCardValue = pcard.reduce((sum, t) => sum + t.amount, 0);

  // Top ministries by contract spending
  const ministryContractTotals = new Map<string, number>();
  contracts.forEach(c => {
    const ministry = c.issuedByOrganization;
    ministryContractTotals.set(
      ministry,
      (ministryContractTotals.get(ministry) || 0) + c.awardTotal
    );
  });

  const topMinistries = Array.from(ministryContractTotals.entries())
    .map(([name, amount]) => ({ name, amount }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 10);

  // Top vendors
  const vendorTotals = new Map<string, number>();
  contracts.forEach(c => {
    const vendor = c.successfulVendor;
    vendorTotals.set(vendor, (vendorTotals.get(vendor) || 0) + c.awardTotal);
  });

  const topVendors = Array.from(vendorTotals.entries())
    .map(([name, amount]) => ({ name, amount }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 10);

  // Monthly trend (simplified - group by month from dateAwarded)
  const monthlyContracts = new Map<string, number>();
  const monthlyPCard = new Map<string, number>();

  contracts.forEach(c => {
    if (c.dateAwarded) {
      const month = c.dateAwarded.substring(0, 7); // YYYY-MM
      monthlyContracts.set(month, (monthlyContracts.get(month) || 0) + c.awardTotal);
    }
  });

  // P-Card doesn't have dates in current schema, so we'll skip for now

  const months = Array.from(new Set([
    ...monthlyContracts.keys(),
    ...monthlyPCard.keys()
  ])).sort();

  const monthlyTrend = months.map(month => ({
    month,
    contracts: monthlyContracts.get(month) || 0,
    pcard: monthlyPCard.get(month) || 0,
  }));

  return {
    totalContracts: contracts.length,
    totalContractValue,
    totalPCardTransactions: pcard.length,
    totalPCardValue,
    topMinistries,
    topVendors,
    monthlyTrend,
  };
}

// Get available data periods
export async function getAvailableDataPeriods(datasetId: string) {
  const resources = await getAllResourceUrls(datasetId);
  return resources.map(r => ({
    id: r.id,
    name: r.name,
    url: r.url,
    format: r.format,
    lastModified: r.last_modified,
  }));
}
