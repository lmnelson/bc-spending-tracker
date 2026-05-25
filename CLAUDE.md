# BC Spending Tracker

A DOGE-style government spending transparency app for British Columbia, Canada.

@AGENTS.md

## Tech Stack
- Next.js 16 with App Router
- TypeScript
- Tailwind CSS v4
- ShadCN UI
- Recharts (for data visualization)
- Supabase (vector database for semantic search)
- OpenAI (embeddings + chat for AI search)

## Project Status
- [x] Next.js project created
- [x] ShadCN components: card, table, badge, tabs, chart, input, select, separator, scroll-area, skeleton
- [x] Data fetching layer with CORS proxy API
- [x] Dashboard UI with stats cards and charts
- [x] Contracts table with sortable columns, search, pagination
- [x] P-Card transactions table with infinite scroll, sorting, categories
- [x] Top ministries and vendors bar charts
- [x] Drill-down pages: /vendor/[name], /ministry/[name], /contract/[id]
- [x] Auto-categorization of merchants and contracts
- [x] Natural language AI search with Supabase vector search
- [ ] Executive compensation data integration
- [ ] Budget data integration
- [ ] Historical trend analysis
- [ ] Data export functionality

## BC Government Data Sources

### Primary API
Base URL: `https://catalogue.data.gov.bc.ca/api/3/action/`

No authentication required for public data. Uses CKAN API.

```
# Search datasets
GET /package_search?q={query}&rows=50

# Get specific dataset
GET /package_show?id={dataset-id}

# Filter by organization
GET /package_search?fq=organization:{org-name}
```

### Key Datasets

#### 1. Ministry Contract Awards
- **ID:** `9bff5da9-fced-4671-8ff3-f6117e5c8266`
- **Format:** CSV/XLSX, quarterly updates since 2012
- **Schema:** Issued by Organization, Issued for Organization, Title, Opportunity ID, Procurement Method, Issued Date, Amendments, Closing Date, Successful Vendor, Successful Vendor Address, Successful Vendor Country, Award Total, Date Awarded
- **Latest:** Q1 2026 has 1M+ rows
- **Example URL:** `https://catalogue.data.gov.bc.ca/dataset/9bff5da9-fced-4671-8ff3-f6117e5c8266/resource/38bf5b04-0ed2-4ebd-8106-48cda5f2b929/download/ministry-contract-awards-jan-to-mar-2026.csv`

#### 2. Purchasing Card Transactions
- **ID:** `8d1df6c4-a342-4b4d-aca7-1daff643ed0f`
- **Format:** CSV (~15-18MB per year)
- **Coverage:** FY 17-18 through Q4 2026
- **Example URL:** `https://catalogue.data.gov.bc.ca/dataset/8d1df6c4-a342-4b4d-aca7-1daff643ed0f/resource/30ebeb37-47c7-48c6-aa45-6dd4d145dd53/download/pcard-qpa-report-jan-mar-2026.csv`

#### 3. BTA (Airfare) Transactions
- **ID:** `51c09d0f-fbc1-4491-9f54-9a48d87976c5`
- **Format:** CSV
- **Coverage:** FY 17-18 through Q4 2026

#### 4. Executive Compensation Disclosure
- Public sector executives earning $125K+ (top 5 decision makers per employer)
- **Format:** CSV, annual FY 2011-12 through 2024-25
- **Example URL:** `https://www2.gov.bc.ca/assets/download/1D16BDF057EF4345B544DBE306F07D53` (FY 2024-25)

#### 5. Budget & Fiscal Data
- **Budget 2026:** Fiscal plan 2026/27-2028/29 (XLSX)
- **Supplement to Estimates:** Detailed spending by category (salaries, grants, capital, travel) - CSV/XLSX
- **Quarterly Reports:** Q1-Q4 fiscal updates

#### 6. Local Government Finance
- Municipal Government Financial Statistics
- Regional District Financial Statistics

### Data Organizations
Key organizations publishing financial data:
- `procurement-services` - Contracts, P-cards, travel
- `treasury-board-staff` - Budgets, fiscal plans, quarterly reports
- `public-sector-employers-council-secretariat` - Executive compensation

## Planned Features
1. **Contract Explorer** - Search/filter contracts by ministry, vendor, amount, date
2. **Spending Dashboard** - Visualize P-card and travel expenditures over time
3. **Executive Pay Tracker** - Compare public sector salaries
4. **Budget Breakdown** - Interactive visualization of budget estimates
5. **Quarterly Trend Analysis** - Track fiscal performance vs. projections

## File Structure
```
src/
├── app/
│   ├── api/data/[dataset]/route.ts  # CORS proxy for BC Data Catalogue
│   ├── layout.tsx
│   ├── page.tsx                     # Main dashboard
│   └── globals.css
├── components/
│   ├── ui/                          # ShadCN components
│   ├── stats-card.tsx               # Stats display card
│   ├── contracts-table.tsx          # Contract awards table
│   ├── pcard-table.tsx              # P-Card transactions table
│   └── spending-chart.tsx           # Bar chart component
└── lib/
    ├── api.ts                       # BC Data Catalogue API client
    ├── data-loaders.ts              # Data parsing and loading
    ├── types.ts                     # TypeScript types
    └── utils.ts
```

## API Proxy Endpoints
The app uses local API routes to avoid CORS issues:
- `/api/data/contracts-q1-2026` - Q1 2026 contract awards
- `/api/data/pcard-q1-2026` - Q1 2026 P-Card transactions
- `/api/data/contracts-q4-2025` - Q4 2025 contract awards
- `/api/data/pcard-q3-2025` - Q3 2025 P-Card transactions

## Commands
```bash
npm run dev    # Start development server (http://localhost:3000)
npm run build  # Production build
```

## AI Search Setup (Optional)

The app includes natural language search powered by Supabase vector search and OpenAI.

### 1. Create Supabase Project
- Go to https://supabase.com and create a new project
- Run the SQL in `supabase/schema.sql` in the SQL Editor

### 2. Set Environment Variables
Create `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
OPENAI_API_KEY=sk-your-openai-key
```

### 3. Ingest Data
```bash
# Download data first
mkdir -p /tmp/bc-data
curl -o /tmp/bc-data/contracts-q1-2026.csv "https://catalogue.data.gov.bc.ca/dataset/9bff5da9-fced-4671-8ff3-f6117e5c8266/resource/38bf5b04-0ed2-4ebd-8106-48cda5f2b929/download/ministry-contract-awards-jan-to-mar-2026.csv"
curl -o /tmp/bc-data/pcard-q1-2026.csv "https://catalogue.data.gov.bc.ca/dataset/8d1df6c4-a342-4b4d-aca7-1daff643ed0f/resource/30ebeb37-47c7-48c6-aa45-6dd4d145dd53/download/pcard-qpa-report-jan-mar-2026.csv"

# Run ingestion script
npx tsx scripts/ingest-data.ts
```

### 4. Use AI Search
Navigate to `/search` to use natural language queries like:
- "wildfire contracts over $1 million"
- "IT consulting spending by ministry"
- "largest vendors for construction"
