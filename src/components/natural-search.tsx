'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface ContractResult {
  id: number;
  opportunity_id: string;
  title: string;
  issued_by_organization: string;
  successful_vendor: string;
  award_total: number;
  date_awarded: string;
  category: string;
  similarity: number;
}

interface PCardResult {
  id: number;
  merchant: string;
  ministry: string;
  city: string;
  amount: number;
  category: string;
  similarity: number;
}

interface SearchResults {
  contracts: ContractResult[];
  pcard: PCardResult[];
  summary: string;
  query: string;
}

function formatCurrency(amount: number | null): string {
  if (amount === null) return '-';
  return new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: 'CAD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function NaturalSearch() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResults | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async () => {
    if (!query.trim()) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      });

      if (!response.ok) {
        throw new Error('Search failed');
      }

      const data = await response.json();
      setResults(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed');
    } finally {
      setIsLoading(false);
    }
  };

  const exampleQueries = [
    'wildfire contracts over $1 million',
    'IT consulting spending by ministry',
    'food and dining expenses',
    'construction projects in 2026',
    'largest vendors by total awarded',
  ];

  return (
    <div className="space-y-6">
      {/* Search Input */}
      <Card>
        <CardHeader>
          <CardTitle>Natural Language Search</CardTitle>
          <CardDescription>
            Ask questions about BC government spending in plain English
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Input
              placeholder="e.g., Show me wildfire contracts over $500k"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              className="flex-1"
            />
            <Button onClick={handleSearch} disabled={isLoading}>
              {isLoading ? 'Searching...' : 'Search'}
            </Button>
          </div>

          {/* Example queries */}
          <div className="mt-4">
            <p className="text-sm text-muted-foreground mb-2">Try these:</p>
            <div className="flex flex-wrap gap-2">
              {exampleQueries.map((q) => (
                <Button
                  key={q}
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setQuery(q);
                  }}
                  className="text-xs"
                >
                  {q}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Error */}
      {error && (
        <Card className="border-destructive">
          <CardContent className="pt-6">
            <p className="text-destructive">{error}</p>
          </CardContent>
        </Card>
      )}

      {/* Results */}
      {results && (
        <div className="space-y-6">
          {/* AI Summary */}
          {results.summary && (
            <Card className="bg-muted/50">
              <CardHeader>
                <CardTitle className="text-lg">Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed">{results.summary}</p>
              </CardContent>
            </Card>
          )}

          {/* Results Tabs */}
          <Tabs defaultValue="contracts">
            <TabsList>
              <TabsTrigger value="contracts">
                Contracts ({results.contracts.length})
              </TabsTrigger>
              <TabsTrigger value="pcard">
                P-Card ({results.pcard.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="contracts" className="mt-4">
              {results.contracts.length === 0 ? (
                <p className="text-muted-foreground">No contracts found</p>
              ) : (
                <div className="space-y-3">
                  {results.contracts.map((contract) => (
                    <Card key={contract.id}>
                      <CardContent className="pt-4">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <Link
                              href={`/contract/${encodeURIComponent(contract.opportunity_id)}`}
                              className="font-medium hover:underline line-clamp-2"
                            >
                              {contract.title}
                            </Link>
                            <div className="flex flex-wrap items-center gap-2 mt-2 text-sm text-muted-foreground">
                              <Link
                                href={`/vendor/${encodeURIComponent(contract.successful_vendor)}`}
                                className="hover:underline"
                              >
                                {contract.successful_vendor}
                              </Link>
                              <span>•</span>
                              <Link
                                href={`/ministry/${encodeURIComponent(contract.issued_by_organization)}`}
                                className="hover:underline"
                              >
                                {contract.issued_by_organization}
                              </Link>
                              {contract.category && (
                                <>
                                  <span>•</span>
                                  <Badge variant="outline" className="text-xs">
                                    {contract.category}
                                  </Badge>
                                </>
                              )}
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <div className="font-bold text-green-600">
                              {formatCurrency(contract.award_total)}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {Math.round(contract.similarity * 100)}% match
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="pcard" className="mt-4">
              {results.pcard.length === 0 ? (
                <p className="text-muted-foreground">No P-Card transactions found</p>
              ) : (
                <div className="space-y-3">
                  {results.pcard.map((transaction) => (
                    <Card key={transaction.id}>
                      <CardContent className="pt-4">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="font-medium">{transaction.merchant}</div>
                            <div className="flex flex-wrap items-center gap-2 mt-1 text-sm text-muted-foreground">
                              <Link
                                href={`/ministry/${encodeURIComponent(transaction.ministry)}`}
                                className="hover:underline"
                              >
                                {transaction.ministry}
                              </Link>
                              {transaction.city && (
                                <>
                                  <span>•</span>
                                  <span>{transaction.city}</span>
                                </>
                              )}
                              {transaction.category && (
                                <>
                                  <span>•</span>
                                  <Badge variant="outline" className="text-xs">
                                    {transaction.category}
                                  </Badge>
                                </>
                              )}
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <div className={`font-bold ${transaction.amount < 0 ? 'text-red-600' : ''}`}>
                              {formatCurrency(transaction.amount)}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {Math.round(transaction.similarity * 100)}% match
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      )}
    </div>
  );
}
