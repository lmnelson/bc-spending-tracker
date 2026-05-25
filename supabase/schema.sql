-- BC Spending Tracker - Supabase Schema
-- Run this in your Supabase SQL Editor to set up the database

-- Enable the vector extension
create extension if not exists vector;

-- Contracts table with embeddings
create table if not exists contracts (
  id bigserial primary key,
  opportunity_id text unique not null,
  title text not null,
  issued_by_organization text,
  issued_for_organization text,
  procurement_method text,
  issued_date date,
  closing_date date,
  date_awarded date,
  successful_vendor text,
  successful_vendor_address text,
  successful_vendor_country text,
  award_total numeric,
  amendments integer default 0,
  category text,
  -- Concatenated searchable text
  search_text text,
  -- Vector embedding (1536 dimensions for OpenAI text-embedding-3-small)
  embedding vector(1536),
  created_at timestamptz default now()
);

-- P-Card transactions table with embeddings
create table if not exists pcard_transactions (
  id bigserial primary key,
  merchant text not null,
  ministry text,
  city text,
  province text,
  count integer default 1,
  amount numeric,
  category text,
  -- Concatenated searchable text
  search_text text,
  -- Vector embedding
  embedding vector(1536),
  created_at timestamptz default now(),
  -- Composite unique to avoid duplicates
  unique(merchant, ministry, city, amount)
);

-- Create indexes for fast vector similarity search
create index if not exists contracts_embedding_idx
  on contracts using ivfflat (embedding vector_cosine_ops)
  with (lists = 100);

create index if not exists pcard_embedding_idx
  on pcard_transactions using ivfflat (embedding vector_cosine_ops)
  with (lists = 100);

-- Full text search indexes
create index if not exists contracts_search_idx
  on contracts using gin (to_tsvector('english', search_text));

create index if not exists pcard_search_idx
  on pcard_transactions using gin (to_tsvector('english', search_text));

-- Function to search contracts by semantic similarity
create or replace function search_contracts(
  query_embedding vector(1536),
  match_threshold float default 0.7,
  match_count int default 20
)
returns table (
  id bigint,
  opportunity_id text,
  title text,
  issued_by_organization text,
  successful_vendor text,
  award_total numeric,
  date_awarded date,
  category text,
  similarity float
)
language plpgsql
as $$
begin
  return query
  select
    c.id,
    c.opportunity_id,
    c.title,
    c.issued_by_organization,
    c.successful_vendor,
    c.award_total,
    c.date_awarded,
    c.category,
    1 - (c.embedding <=> query_embedding) as similarity
  from contracts c
  where 1 - (c.embedding <=> query_embedding) > match_threshold
  order by c.embedding <=> query_embedding
  limit match_count;
end;
$$;

-- Function to search P-Card transactions by semantic similarity
create or replace function search_pcard(
  query_embedding vector(1536),
  match_threshold float default 0.7,
  match_count int default 20
)
returns table (
  id bigint,
  merchant text,
  ministry text,
  city text,
  amount numeric,
  category text,
  similarity float
)
language plpgsql
as $$
begin
  return query
  select
    p.id,
    p.merchant,
    p.ministry,
    p.city,
    p.amount,
    p.category,
    1 - (p.embedding <=> query_embedding) as similarity
  from pcard_transactions p
  where 1 - (p.embedding <=> query_embedding) > match_threshold
  order by p.embedding <=> query_embedding
  limit match_count;
end;
$$;

-- Aggregation view for quick stats
create or replace view spending_summary as
select
  'contracts' as source,
  count(*) as record_count,
  sum(award_total) as total_amount,
  count(distinct successful_vendor) as unique_entities,
  count(distinct issued_by_organization) as unique_ministries
from contracts
union all
select
  'pcard' as source,
  count(*) as record_count,
  sum(amount) as total_amount,
  count(distinct merchant) as unique_entities,
  count(distinct ministry) as unique_ministries
from pcard_transactions;

-- Row Level Security (optional but recommended)
alter table contracts enable row level security;
alter table pcard_transactions enable row level security;

-- Allow public read access (data is already public)
create policy "Public read access for contracts"
  on contracts for select
  using (true);

create policy "Public read access for pcard"
  on pcard_transactions for select
  using (true);
