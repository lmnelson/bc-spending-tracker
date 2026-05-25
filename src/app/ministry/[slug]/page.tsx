'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { StatsCard } from '@/components/stats-card';
import { SpendingChart } from '@/components/spending-chart';
import { ContractAward, PCardTransaction } from '@/lib/types';
import { loadContractAwards, loadPCardTransactions } from '@/lib/data-loaders';

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: 'CAD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDate(dateStr: string): string {
  if (!dateStr) return '-';
  try {
    return new Date(dateStr).toLocaleDateString('en-CA');
  } catch {
    return dateStr;
  }
}

export default function MinistryPage() {
  const params = useParams();
  const slug = decodeURIComponent(params.slug as string);

  const [contracts, setContracts] = useState<ContractAward[]>([]);
  const [pcard, setPCard] = useState<PCardTransaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const pageSize = 15;

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const [allContracts, allPCard] = await Promise.all([
          loadContractAwards('/api/data/contracts-q1-2026'),
          loadPCardTransactions('/api/data/pcard-q1-2026'),
        ]);

        const ministryContracts = allContracts.filter(
          (c) => c.issuedByOrganization.toLowerCase() === slug.toLowerCase()
        );
        const ministryPCard = allPCard.filter(
          (t) => t.ministry.toLowerCase().includes(slug.toLowerCase().replace('ministry of ', ''))
        );

        setContracts(ministryContracts);
        setPCard(ministryPCard);
      } catch (err) {
        console.error('Failed to load data:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [slug]);

  const totalContractValue = contracts.reduce((sum, c) => sum + c.awardTotal, 0);
  const totalPCardValue = pcard.reduce((sum, t) => sum + t.amount, 0);

  // Top vendors for this ministry
  const vendorTotals = new Map<string, number>();
  contracts.forEach((c) => {
    vendorTotals.set(c.successfulVendor, (vendorTotals.get(c.successfulVendor) || 0) + c.awardTotal);
  });
  const topVendors = Array.from(vendorTotals.entries())
    .map(([name, amount]) => ({ name, amount }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 8);

  // Filter contracts
  const filteredContracts = contracts.filter(
    (c) =>
      c.successfulVendor.toLowerCase().includes(search.toLowerCase()) ||
      c.title.toLowerCase().includes(search.toLowerCase())
  );
  const paginatedContracts = filteredContracts.slice(page * pageSize, (page + 1) * pageSize);
  const totalPages = Math.ceil(filteredContracts.length / pageSize);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse">Loading ministry data...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-background/95 backdrop-blur">
        <div className="container mx-auto px-4 py-4">
          <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">
            ← Back to Dashboard
          </Link>
          <h1 className="text-2xl font-bold tracking-tight mt-2">{slug}</h1>
          <p className="text-sm text-muted-foreground">Ministry Spending Profile</p>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-4 mb-8">
          <StatsCard
            title="Contract Spending"
            value={formatCurrency(totalContractValue)}
            description="Q1 2026 awards"
          />
          <StatsCard
            title="Contracts Awarded"
            value={contracts.length}
            description="Q1 2026"
          />
          <StatsCard
            title="P-Card Spending"
            value={formatCurrency(totalPCardValue)}
            description="Q1 2026"
          />
          <StatsCard
            title="Unique Vendors"
            value={vendorTotals.size}
            description="Contract recipients"
          />
        </div>

        {/* Top Vendors Chart */}
        {topVendors.length > 0 && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Top Vendors</CardTitle>
              <CardDescription>Largest contract recipients for this ministry</CardDescription>
            </CardHeader>
            <CardContent>
              <SpendingChart data={topVendors} color="#2563eb" />
            </CardContent>
          </Card>
        )}

        {/* Data Tables */}
        <Tabs defaultValue="contracts" className="space-y-6">
          <TabsList>
            <TabsTrigger value="contracts">
              Contracts ({contracts.length})
            </TabsTrigger>
            <TabsTrigger value="pcard">
              P-Card ({pcard.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="contracts">
            <Card>
              <CardHeader>
                <CardTitle>Contract Awards</CardTitle>
                <CardDescription>All contracts issued by this ministry</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Input
                    placeholder="Search vendors or titles..."
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setPage(0);
                    }}
                    className="max-w-md"
                  />

                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Vendor</TableHead>
                          <TableHead className="w-[300px]">Title</TableHead>
                          <TableHead>Method</TableHead>
                          <TableHead className="text-right">Amount</TableHead>
                          <TableHead>Awarded</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {paginatedContracts.map((contract, idx) => (
                          <TableRow key={`${contract.opportunityId}-${idx}`}>
                            <TableCell>
                              <Link
                                href={`/vendor/${encodeURIComponent(contract.successfulVendor)}`}
                                className="font-medium hover:underline"
                              >
                                {contract.successfulVendor}
                              </Link>
                            </TableCell>
                            <TableCell className="text-sm">
                              <Link
                                href={`/contract/${encodeURIComponent(contract.opportunityId)}`}
                                className="hover:underline"
                              >
                                {contract.title}
                              </Link>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline" className="text-xs">
                                {contract.procurementMethod}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right font-mono">
                              {formatCurrency(contract.awardTotal)}
                            </TableCell>
                            <TableCell className="text-sm">
                              {formatDate(contract.dateAwarded)}
                            </TableCell>
                            <TableCell>
                              <Link href={`/contract/${encodeURIComponent(contract.opportunityId)}`}>
                                <Button variant="ghost" size="sm">View</Button>
                              </Link>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>

                  {totalPages > 1 && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">
                        Page {page + 1} of {totalPages}
                      </span>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setPage((p) => Math.max(0, p - 1))}
                          disabled={page === 0}
                        >
                          Previous
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                          disabled={page >= totalPages - 1}
                        >
                          Next
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="pcard">
            <Card>
              <CardHeader>
                <CardTitle>P-Card Transactions</CardTitle>
                <CardDescription>Purchasing card spending by merchant</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Merchant</TableHead>
                        <TableHead>Location</TableHead>
                        <TableHead className="text-center">Count</TableHead>
                        <TableHead className="text-right">Amount</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {pcard.slice(0, 50).map((t, idx) => (
                        <TableRow key={`${t.merchant}-${idx}`}>
                          <TableCell className="font-medium">{t.merchant}</TableCell>
                          <TableCell>
                            {t.city}
                            {t.province && (
                              <Badge variant="outline" className="ml-2 text-xs">
                                {t.province}
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell className="text-center">{t.count}</TableCell>
                          <TableCell className={`text-right font-mono ${t.amount < 0 ? 'text-red-600' : ''}`}>
                            {formatCurrency(t.amount)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
