'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { ContractAward } from '@/lib/types';
import { loadContractAwards } from '@/lib/data-loaders';

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: 'CAD',
    minimumFractionDigits: 2,
  }).format(amount);
}

function formatDate(dateStr: string): string {
  if (!dateStr || dateStr.trim() === '') return 'Not specified';
  try {
    return new Date(dateStr).toLocaleDateString('en-CA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

export default function ContractPage() {
  const params = useParams();
  const slug = decodeURIComponent(params.slug as string);

  const [contract, setContract] = useState<ContractAward | null>(null);
  const [relatedContracts, setRelatedContracts] = useState<ContractAward[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const allContracts = await loadContractAwards('/api/data/contracts-q1-2026');
        const found = allContracts.find(
          (c) => c.opportunityId === slug || c.opportunityId.includes(slug)
        );
        setContract(found || null);

        // Find related contracts (same vendor or same ministry)
        if (found) {
          const related = allContracts.filter(
            (c) =>
              c.opportunityId !== found.opportunityId &&
              (c.successfulVendor === found.successfulVendor ||
                c.issuedByOrganization === found.issuedByOrganization)
          ).slice(0, 5);
          setRelatedContracts(related);
        }
      } catch (err) {
        console.error('Failed to load data:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [slug]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse">Loading contract details...</div>
        </div>
      </div>
    );
  }

  if (!contract) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">
            ← Back to Dashboard
          </Link>
          <Card className="mt-8">
            <CardContent className="pt-6">
              <p>Contract not found: {slug}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const bcBidSearchUrl = `https://www.bcbid.gov.bc.ca/page.aspx/en/ctr/contract_browse_public`;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-background/95 backdrop-blur">
        <div className="container mx-auto px-4 py-4">
          <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">
            ← Back to Dashboard
          </Link>
          <h1 className="text-2xl font-bold tracking-tight mt-2">{contract.title}</h1>
          <p className="text-sm text-muted-foreground">
            Contract ID: {contract.opportunityId}
          </p>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Main Details */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Contract Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <div className="text-sm text-muted-foreground">Award Total</div>
                    <div className="text-3xl font-bold text-green-600">
                      {formatCurrency(contract.awardTotal)}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Procurement Method</div>
                    <Badge className="mt-1">{contract.procurementMethod}</Badge>
                  </div>
                </div>

                <Separator />

                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <div className="text-sm text-muted-foreground">Issued Date</div>
                    <div className="font-medium">{formatDate(contract.issuedDate)}</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Closing Date</div>
                    <div className="font-medium">{formatDate(contract.closingDate)}</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Date Awarded</div>
                    <div className="font-medium">{formatDate(contract.dateAwarded)}</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Amendments</div>
                    <div className="font-medium">{contract.amendments}</div>
                  </div>
                </div>

                <Separator />

                <div>
                  <div className="text-sm text-muted-foreground mb-2">Issuing Organization</div>
                  <div className="space-y-1">
                    <Link
                      href={`/ministry/${encodeURIComponent(contract.issuedByOrganization)}`}
                      className="font-medium hover:underline block"
                    >
                      {contract.issuedByOrganization}
                    </Link>
                    {contract.issuedForOrganization && contract.issuedForOrganization !== contract.issuedByOrganization && (
                      <div className="text-sm text-muted-foreground">
                        For: {contract.issuedForOrganization}
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* BC Bid Link */}
            <Card>
              <CardHeader>
                <CardTitle>View Full Details on BC Bid</CardTitle>
                <CardDescription>
                  Access the complete contract documentation, bid history, and attachments
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  Search for Opportunity ID <strong>{contract.opportunityId}</strong> on BC Bid
                  to view the full solicitation documents, bid submissions, and contract attachments.
                </p>
                <a href={bcBidSearchUrl} target="_blank" rel="noopener noreferrer">
                  <Button>
                    Search on BC Bid →
                  </Button>
                </a>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Vendor Card */}
            <Card>
              <CardHeader>
                <CardTitle>Winning Vendor</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Link
                    href={`/vendor/${encodeURIComponent(contract.successfulVendor)}`}
                    className="text-lg font-semibold hover:underline"
                  >
                    {contract.successfulVendor}
                  </Link>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Address</div>
                  <div className="text-sm">{contract.successfulVendorAddress}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Country</div>
                  <div className="text-sm">
                    {contract.successfulVendorCountry}
                    {contract.successfulVendorCountry !== 'Canada' && (
                      <Badge variant="destructive" className="ml-2">International</Badge>
                    )}
                  </div>
                </div>
                <Link href={`/vendor/${encodeURIComponent(contract.successfulVendor)}`}>
                  <Button variant="outline" className="w-full mt-2">
                    View Vendor Profile
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Related Contracts */}
            {relatedContracts.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Related Contracts</CardTitle>
                  <CardDescription>Same vendor or ministry</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {relatedContracts.map((rc, idx) => (
                      <Link
                        key={`${rc.opportunityId}-${idx}`}
                        href={`/contract/${encodeURIComponent(rc.opportunityId)}`}
                        className="block p-3 rounded-lg border hover:bg-muted/50 transition-colors"
                      >
                        <div className="text-sm font-medium line-clamp-2">{rc.title}</div>
                        <div className="text-sm text-muted-foreground mt-1">
                          {formatCurrency(rc.awardTotal)}
                        </div>
                      </Link>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
