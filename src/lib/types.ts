// BC Government Spending Data Types

export interface ContractAward {
  issuedByOrganization: string;
  issuedForOrganization: string;
  title: string;
  opportunityId: string;
  procurementMethod: string;
  issuedDate: string;
  amendments: number;
  closingDate: string;
  successfulVendor: string;
  successfulVendorAddress: string;
  successfulVendorCountry: string;
  awardTotal: number;
  dateAwarded: string;
}

export interface PCardTransaction {
  merchant: string;
  count: number;
  amount: number;
  city: string;
  province: string;
  ministry: string;
}

export interface ExecutiveCompensation {
  fiscalYear: string;
  sector: string;
  employer: string;
  name: string;
  position: string;
  baseSalary: number;
  benefits: number;
  otherCompensation: number;
  totalCompensation: number;
}

export interface BudgetItem {
  ministry: string;
  category: string;
  subcategory: string;
  estimate: number;
  forecast: number;
  actual: number;
  fiscalYear: string;
}

// API Response types
export interface DatasetResource {
  id: string;
  name: string;
  format: string;
  url: string;
  created: string;
  lastModified: string;
  size: number;
}

export interface Dataset {
  id: string;
  name: string;
  title: string;
  notes: string;
  organization: string;
  resources: DatasetResource[];
  tags: string[];
  metadataCreated: string;
  metadataModified: string;
}

// Dashboard statistics
export interface SpendingStats {
  totalContracts: number;
  totalContractValue: number;
  totalPCardTransactions: number;
  totalPCardValue: number;
  topMinistries: { name: string; amount: number }[];
  topVendors: { name: string; amount: number }[];
  monthlyTrend: { month: string; contracts: number; pcard: number }[];
}

// Filter options
export interface SpendingFilters {
  ministry?: string;
  vendor?: string;
  dateFrom?: string;
  dateTo?: string;
  minAmount?: number;
  maxAmount?: number;
  procurementMethod?: string;
}

// Pagination
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
