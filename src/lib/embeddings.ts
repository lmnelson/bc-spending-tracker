import OpenAI from 'openai';

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

// Generate embedding for a single text
export async function generateEmbedding(text: string): Promise<number[]> {
  if (!openai) {
    throw new Error('OpenAI not configured. Set OPENAI_API_KEY environment variable.');
  }

  const response = await openai.embeddings.create({
    model: 'text-embedding-3-small',
    input: text.slice(0, 8000), // Limit input length
  });

  return response.data[0].embedding;
}

// Generate embeddings for multiple texts (batched)
export async function generateEmbeddings(texts: string[]): Promise<number[][]> {
  if (!openai) {
    throw new Error('OpenAI not configured. Set OPENAI_API_KEY environment variable.');
  }

  // OpenAI allows up to 2048 inputs per request
  const batchSize = 2000;
  const embeddings: number[][] = [];

  for (let i = 0; i < texts.length; i += batchSize) {
    const batch = texts.slice(i, i + batchSize).map(t => t.slice(0, 8000));

    const response = await openai.embeddings.create({
      model: 'text-embedding-3-small',
      input: batch,
    });

    embeddings.push(...response.data.map(d => d.embedding));

    // Small delay to avoid rate limits
    if (i + batchSize < texts.length) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }

  return embeddings;
}

// Create searchable text for a contract
export function createContractSearchText(contract: {
  title: string;
  issuedByOrganization: string;
  successfulVendor: string;
  procurementMethod: string;
  category?: string;
}): string {
  return [
    contract.title,
    `Ministry: ${contract.issuedByOrganization}`,
    `Vendor: ${contract.successfulVendor}`,
    `Method: ${contract.procurementMethod}`,
    contract.category ? `Category: ${contract.category}` : '',
  ].filter(Boolean).join('. ');
}

// Create searchable text for a P-Card transaction
export function createPCardSearchText(transaction: {
  merchant: string;
  ministry: string;
  city: string;
  category?: string;
}): string {
  return [
    `Merchant: ${transaction.merchant}`,
    `Ministry: ${transaction.ministry}`,
    `Location: ${transaction.city}`,
    transaction.category ? `Category: ${transaction.category}` : '',
  ].filter(Boolean).join('. ');
}
