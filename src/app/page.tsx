'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { StatsCard } from '@/components/stats-card';
import { ContractsTable } from '@/components/contracts-table';
import { PCardTable } from '@/components/pcard-table';
import { SpendingChart } from '@/components/spending-chart';
import { ContractAward, PCardTransaction, SpendingStats } from '@/lib/types';
import { loadContractAwards, loadPCardTransactions, calculateStats } from '@/lib/data-loaders';

function formatCurrency(amount: number): string {
  if (amount >= 1_000_000_000) {
    return `$${(amount / 1_000_000_000).toFixed(2)}B`;
  }
  if (amount >= 1_000_000) {
    return `$${(amount / 1_000_000).toFixed(1)}M`;
  }
  if (amount >= 1_000) {
    return `$${(amount / 1_000).toFixed(0)}K`;
  }
  return `$${amount.toFixed(0)}`;
}

export default function Home() {
  const [contracts, setContracts] = useState<ContractAward[]>([]);
  const [pcard, setPCard] = useState<PCardTransaction[]>([]);
  const [stats, setStats] = useState<SpendingStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      setError(null);

      try {
        // Load both datasets via local API proxy (to avoid CORS)
        // Limiting contracts to first 10k for demo performance
        const [contractData, pcardData] = await Promise.all([
          loadContractAwards('/api/data/contracts-q1-2026', 10000),
          loadPCardTransactions('/api/data/pcard-q1-2026'),
        ]);

        setContracts(contractData);
        setPCard(pcardData);
        setStats(calculateStats(contractData, pcardData));
      } catch (err) {
        console.error('Failed to load data:', err);
        setError(err instanceof Error ? err.message : 'Failed to load data');
      } finally {
        setIsLoading(false);
      }
    }

    loadData();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">
                BC Spending Tracker
              </h1>
              <p className="text-sm text-muted-foreground">
                Government spending transparency for British Columbia
              </p>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/search">
                <Button variant="outline">
                  AI Search
                </Button>
              </Link>
              <div className="text-right text-sm text-muted-foreground">
                <div>Data: Q1 2026</div>
                <div>Source: BC Data Catalogue</div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {error && (
          <Card className="mb-8 border-destructive">
            <CardContent className="pt-6">
              <p className="text-destructive">Error: {error}</p>
              <p className="text-sm text-muted-foreground mt-2">
                This may be due to CORS restrictions. The data will need to be
                fetched server-side in production.
              </p>
            </CardContent>
          </Card>
        )}

        {/* Stats Overview */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
          <StatsCard
            title="Total Contracts"
            value={isLoading ? '...' : stats?.totalContracts.toLocaleString() || '0'}
            description="Q1 2026 awards"
          />
          <StatsCard
            title="Contract Value"
            value={isLoading ? '...' : formatCurrency(stats?.totalContractValue || 0)}
            description="Total awarded"
          />
          <StatsCard
            title="P-Card Transactions"
            value={isLoading ? '...' : stats?.totalPCardTransactions.toLocaleString() || '0'}
            description="Q1 2026"
          />
          <StatsCard
            title="P-Card Spending"
            value={isLoading ? '...' : formatCurrency(stats?.totalPCardValue || 0)}
            description="Net amount"
          />
        </div>

        {/* Charts Section */}
        {stats && !isLoading && (
          <div className="grid gap-6 md:grid-cols-2 mb-8">
            <Card>
              <CardHeader>
                <CardTitle>Top Ministries by Contract Spending</CardTitle>
                <CardDescription>
                  Highest spending ministries in Q1 2026
                </CardDescription>
              </CardHeader>
              <CardContent>
                <SpendingChart
                  data={stats.topMinistries.slice(0, 8)}
                  color="#2563eb"
                />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Top Vendors</CardTitle>
                <CardDescription>
                  Largest contract recipients in Q1 2026
                </CardDescription>
              </CardHeader>
              <CardContent>
                <SpendingChart
                  data={stats.topVendors.slice(0, 8)}
                  color="#16a34a"
                />
              </CardContent>
            </Card>
          </div>
        )}

        <Separator className="my-8" />

        {/* Data Tables */}
        <Tabs defaultValue="contracts" className="space-y-6">
          <TabsList>
            <TabsTrigger value="contracts">
              Contract Awards ({contracts.length.toLocaleString()})
            </TabsTrigger>
            <TabsTrigger value="pcard">
              P-Card Transactions ({pcard.length.toLocaleString()})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="contracts">
            <Card>
              <CardHeader>
                <CardTitle>Ministry Contract Awards</CardTitle>
                <CardDescription>
                  Contracts awarded through BC Bid procurement system
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ContractsTable contracts={contracts} isLoading={isLoading} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="pcard">
            <Card>
              <CardHeader>
                <CardTitle>Purchasing Card Transactions</CardTitle>
                <CardDescription>
                  Government purchasing card (P-Card) spending by merchant
                </CardDescription>
              </CardHeader>
              <CardContent>
                <PCardTable transactions={pcard} isLoading={isLoading} />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Footer */}
        <footer className="mt-16 pt-8 border-t text-center text-sm text-muted-foreground">
          <p>
            Data sourced from the{' '}
            <a
              href="https://catalogue.data.gov.bc.ca"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-foreground"
            >
              BC Data Catalogue
            </a>
            {' '}under the Open Government Licence - British Columbia.
          </p>
          <p className="mt-2">
            This is a demonstration of government spending transparency.
          </p>
        </footer>
      </main>
    </div>
  );
}
