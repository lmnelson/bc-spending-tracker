'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { StatsCard } from '@/components/stats-card';
import { ContractAward } from '@/lib/types';
import { loadContractAwards } from '@/lib/data-loaders';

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

export default function VendorPage() {
  const params = useParams();
  const slug = decodeURIComponent(params.slug as string);

  const [contracts, setContracts] = useState<ContractAward[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const allContracts = await loadContractAwards('/api/data/contracts-q1-2026');
        const vendorContracts = allContracts.filter(
          (c) => c.successfulVendor.toLowerCase() === slug.toLowerCase()
        );
        setContracts(vendorContracts);
      } catch (err) {
        console.error('Failed to load data:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [slug]);

  const totalAwarded = contracts.reduce((sum, c) => sum + c.awardTotal, 0);
  const ministries = [...new Set(contracts.map((c) => c.issuedByOrganization))];
  const procurementMethods = [...new Set(contracts.map((c) => c.procurementMethod))];
  const vendorAddress = contracts[0]?.successfulVendorAddress || 'Unknown';
  const vendorCountry = contracts[0]?.successfulVendorCountry || 'Unknown';

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse">Loading vendor data...</div>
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
          <h1 className="text-2xl font-bold tracking-tight mt-2">
            {contracts[0]?.successfulVendor || slug}
          </h1>
          <p className="text-sm text-muted-foreground">
            Vendor Profile
          </p>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Vendor Info */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Vendor Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <div className="text-sm text-muted-foreground">Address</div>
                <div className="font-medium">{vendorAddress}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Country</div>
                <div className="font-medium">
                  {vendorCountry}
                  {vendorCountry !== 'Canada' && (
                    <Badge variant="outline" className="ml-2">International</Badge>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-4 mb-8">
          <StatsCard
            title="Total Awarded"
            value={formatCurrency(totalAwarded)}
            description="Q1 2026"
          />
          <StatsCard
            title="Contracts Won"
            value={contracts.length}
            description="Q1 2026"
          />
          <StatsCard
            title="Ministries Served"
            value={ministries.length}
            description="Unique ministries"
          />
          <StatsCard
            title="Avg Contract Value"
            value={formatCurrency(totalAwarded / contracts.length || 0)}
            description="Per contract"
          />
        </div>

        {/* Ministries served */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Ministries Served</CardTitle>
            <CardDescription>Government organizations this vendor has contracts with</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {ministries.map((ministry) => (
                <Link key={ministry} href={`/ministry/${encodeURIComponent(ministry)}`}>
                  <Badge variant="secondary" className="cursor-pointer hover:bg-secondary/80">
                    {ministry}
                  </Badge>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Contracts table */}
        <Card>
          <CardHeader>
            <CardTitle>Contract Awards ({contracts.length})</CardTitle>
            <CardDescription>All contracts awarded to this vendor in Q1 2026</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border overflow-x-auto">
              <Table className="table-fixed w-full">
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[35%]">Title</TableHead>
                    <TableHead className="w-[25%]">Ministry</TableHead>
                    <TableHead className="w-[12%]">Method</TableHead>
                    <TableHead className="w-[12%] text-right">Amount</TableHead>
                    <TableHead className="w-[10%]">Awarded</TableHead>
                    <TableHead className="w-[6%]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {contracts.map((contract, idx) => (
                    <TableRow key={`${contract.opportunityId}-${idx}`}>
                      <TableCell className="font-medium truncate" title={contract.title}>
                        <Link
                          href={`/contract/${encodeURIComponent(contract.opportunityId)}`}
                          className="hover:underline"
                        >
                          {contract.title}
                        </Link>
                      </TableCell>
                      <TableCell className="truncate" title={contract.issuedByOrganization}>
                        <Link
                          href={`/ministry/${encodeURIComponent(contract.issuedByOrganization)}`}
                          className="hover:underline text-sm"
                        >
                          {contract.issuedByOrganization}
                        </Link>
                      </TableCell>
                      <TableCell className="truncate">
                        <Badge variant="outline" className="text-xs whitespace-nowrap">
                          {contract.procurementMethod}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-mono whitespace-nowrap">
                        {formatCurrency(contract.awardTotal)}
                      </TableCell>
                      <TableCell className="text-sm whitespace-nowrap">
                        {formatDate(contract.dateAwarded)}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        <Link href={`/contract/${encodeURIComponent(contract.opportunityId)}`}>
                          <Button variant="ghost" size="sm">View</Button>
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
