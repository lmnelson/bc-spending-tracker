import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import OpenAI from 'openai';

// Check if required env vars are set
const isConfigured =
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
  process.env.SUPABASE_SERVICE_ROLE_KEY &&
  process.env.OPENAI_API_KEY;

const supabase = isConfigured
  ? createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )
  : null;

const openai = isConfigured
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

export async function POST(request: NextRequest) {
  // Return helpful error if not configured
  if (!isConfigured || !supabase || !openai) {
    return NextResponse.json(
      {
        error: 'Search not configured',
        message: 'Please set NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, and OPENAI_API_KEY environment variables.',
        contracts: [],
        pcard: [],
      },
      { status: 503 }
    );
  }
  try {
    const { query, type = 'all' } = await request.json();

    if (!query || typeof query !== 'string') {
      return NextResponse.json({ error: 'Query is required' }, { status: 400 });
    }

    // Generate embedding for the query
    const embeddingResponse = await openai.embeddings.create({
      model: 'text-embedding-3-small',
      input: query,
    });
    const queryEmbedding = embeddingResponse.data[0].embedding;

    const results: {
      contracts: unknown[];
      pcard: unknown[];
    } = {
      contracts: [],
      pcard: [],
    };

    // Search contracts
    if (type === 'all' || type === 'contracts') {
      const { data: contracts, error: contractError } = await supabase.rpc(
        'search_contracts',
        {
          query_embedding: queryEmbedding,
          match_threshold: 0.5,
          match_count: 20,
        }
      );

      if (contractError) {
        console.error('Contract search error:', contractError);
      } else {
        results.contracts = contracts || [];
      }
    }

    // Search P-Card transactions
    if (type === 'all' || type === 'pcard') {
      const { data: pcard, error: pcardError } = await supabase.rpc(
        'search_pcard',
        {
          query_embedding: queryEmbedding,
          match_threshold: 0.5,
          match_count: 20,
        }
      );

      if (pcardError) {
        console.error('P-Card search error:', pcardError);
      } else {
        results.pcard = pcard || [];
      }
    }

    // Generate a summary using Claude/OpenAI
    let summary = '';
    if (results.contracts.length > 0 || results.pcard.length > 0) {
      const summaryPrompt = buildSummaryPrompt(query, results);

      const completion = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: `You are a helpful assistant analyzing BC government spending data.
Provide concise, factual summaries based on the search results.
Highlight key findings, totals, and notable patterns.
Format amounts in Canadian dollars.
Keep responses under 200 words.`,
          },
          {
            role: 'user',
            content: summaryPrompt,
          },
        ],
        max_tokens: 300,
      });

      summary = completion.choices[0]?.message?.content || '';
    }

    return NextResponse.json({
      ...results,
      summary,
      query,
    });
  } catch (error) {
    console.error('Search error:', error);
    return NextResponse.json(
      { error: 'Search failed' },
      { status: 500 }
    );
  }
}

function buildSummaryPrompt(
  query: string,
  results: { contracts: unknown[]; pcard: unknown[] }
): string {
  const contractsSummary = results.contracts.slice(0, 10).map((c: any) =>
    `- ${c.title}: $${c.award_total?.toLocaleString()} to ${c.successful_vendor} (${c.issued_by_organization})`
  ).join('\n');

  const pcardSummary = results.pcard.slice(0, 10).map((p: any) =>
    `- ${p.merchant}: $${p.amount?.toLocaleString()} (${p.ministry}, ${p.category})`
  ).join('\n');

  return `User query: "${query}"

Found ${results.contracts.length} contracts and ${results.pcard.length} P-Card transactions.

Top Contracts:
${contractsSummary || 'None found'}

Top P-Card Transactions:
${pcardSummary || 'None found'}

Summarize the key findings for this query.`;
}
