import { NextRequest, NextResponse } from 'next/server';

// Server-side proxy to avoid CORS issues with BC Data Catalogue

const DATASET_URLS: Record<string, string> = {
  'contracts-q1-2026':
    'https://catalogue.data.gov.bc.ca/dataset/9bff5da9-fced-4671-8ff3-f6117e5c8266/resource/38bf5b04-0ed2-4ebd-8106-48cda5f2b929/download/ministry-contract-awards-jan-to-mar-2026.csv',
  'pcard-q1-2026':
    'https://catalogue.data.gov.bc.ca/dataset/8d1df6c4-a342-4b4d-aca7-1daff643ed0f/resource/30ebeb37-47c7-48c6-aa45-6dd4d145dd53/download/pcard-qpa-report-jan-mar-2026.csv',
  'contracts-q4-2025':
    'https://catalogue.data.gov.bc.ca/dataset/9bff5da9-fced-4671-8ff3-f6117e5c8266/resource/76e0f022-4674-4c7d-902e-5a2552c3c3c1/download/ministry-contract-awards-oct-to-dec-2025.csv',
  'pcard-q3-2025':
    'https://catalogue.data.gov.bc.ca/dataset/8d1df6c4-a342-4b4d-aca7-1daff643ed0f/resource/e3d2c5ea-0320-4787-8e87-971ad2bc191c/download/pcard-qpa-report-q3.csv',
};

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ dataset: string }> }
) {
  const { dataset } = await params;
  const url = DATASET_URLS[dataset];

  if (!url) {
    return NextResponse.json(
      { error: `Unknown dataset: ${dataset}` },
      { status: 404 }
    );
  }

  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'BC-Spending-Tracker/1.0',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch: ${response.status}`);
    }

    const csvText = await response.text();

    return new NextResponse(csvText, {
      headers: {
        'Content-Type': 'text/csv',
        'Cache-Control': 'public, max-age=3600', // Cache for 1 hour
      },
    });
  } catch (error) {
    console.error(`Error fetching ${dataset}:`, error);
    return NextResponse.json(
      { error: 'Failed to fetch dataset' },
      { status: 500 }
    );
  }
}
