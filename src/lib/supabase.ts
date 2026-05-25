import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabase: SupabaseClient | null =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null;

// Types for our database
export interface ContractRow {
  id: number;
  opportunity_id: string;
  title: string;
  issued_by_organization: string | null;
  issued_for_organization: string | null;
  procurement_method: string | null;
  issued_date: string | null;
  closing_date: string | null;
  date_awarded: string | null;
  successful_vendor: string | null;
  successful_vendor_address: string | null;
  successful_vendor_country: string | null;
  award_total: number | null;
  amendments: number;
  category: string | null;
  search_text: string | null;
  similarity?: number;
}

export interface PCardRow {
  id: number;
  merchant: string;
  ministry: string | null;
  city: string | null;
  province: string | null;
  count: number;
  amount: number | null;
  category: string | null;
  search_text: string | null;
  similarity?: number;
}

export interface SearchResult {
  contracts: ContractRow[];
  pcard: PCardRow[];
  summary?: string;
}
