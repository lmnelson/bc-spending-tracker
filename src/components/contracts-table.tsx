'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ContractAward } from '@/lib/types';

interface ContractsTableProps {
  contracts: ContractAward[];
  isLoading?: boolean;
}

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

type SortField = 'vendor' | 'ministry' | 'title' | 'method' | 'amount' | 'date';
type SortDirection = 'asc' | 'desc';

export function ContractsTable({ contracts, isLoading }: ContractsTableProps) {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [sortField, setSortField] = useState<SortField>('amount');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const pageSize = 20;

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
    setPage(0);
  };

  const SortIndicator = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <span className="ml-1 text-muted-foreground/50">↕</span>;
    return <span className="ml-1">{sortDirection === 'asc' ? '↑' : '↓'}</span>;
  };

  const filtered = contracts.filter(
    (c) =>
      c.successfulVendor.toLowerCase().includes(search.toLowerCase()) ||
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.issuedByOrganization.toLowerCase().includes(search.toLowerCase())
  );

  const sorted = [...filtered].sort((a, b) => {
    const mult = sortDirection === 'asc' ? 1 : -1;
    switch (sortField) {
      case 'vendor':
        return mult * a.successfulVendor.localeCompare(b.successfulVendor);
      case 'ministry':
        return mult * a.issuedByOrganization.localeCompare(b.issuedByOrganization);
      case 'title':
        return mult * a.title.localeCompare(b.title);
      case 'method':
        return mult * a.procurementMethod.localeCompare(b.procurementMethod);
      case 'amount':
        return mult * (a.awardTotal - b.awardTotal);
      case 'date':
        return mult * (new Date(a.dateAwarded || 0).getTime() - new Date(b.dateAwarded || 0).getTime());
      default:
        return 0;
    }
  });

  const paginated = sorted.slice(page * pageSize, (page + 1) * pageSize);
  const totalPages = Math.ceil(sorted.length / pageSize);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-pulse text-muted-foreground">
          Loading contracts...
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <Input
          placeholder="Search vendors, titles, or ministries..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(0);
          }}
          className="max-w-md"
        />
        <span className="text-sm text-muted-foreground">
          {filtered.length.toLocaleString()} contracts
        </span>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead
                className="w-[250px] cursor-pointer hover:bg-muted/50"
                onClick={() => handleSort('vendor')}
              >
                Vendor <SortIndicator field="vendor" />
              </TableHead>
              <TableHead
                className="cursor-pointer hover:bg-muted/50"
                onClick={() => handleSort('ministry')}
              >
                Ministry <SortIndicator field="ministry" />
              </TableHead>
              <TableHead
                className="w-[300px] cursor-pointer hover:bg-muted/50"
                onClick={() => handleSort('title')}
              >
                Title <SortIndicator field="title" />
              </TableHead>
              <TableHead
                className="cursor-pointer hover:bg-muted/50"
                onClick={() => handleSort('method')}
              >
                Method <SortIndicator field="method" />
              </TableHead>
              <TableHead
                className="text-right cursor-pointer hover:bg-muted/50"
                onClick={() => handleSort('amount')}
              >
                Amount <SortIndicator field="amount" />
              </TableHead>
              <TableHead
                className="cursor-pointer hover:bg-muted/50"
                onClick={() => handleSort('date')}
              >
                Awarded <SortIndicator field="date" />
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginated.map((contract, idx) => (
              <TableRow key={`${contract.opportunityId}-${idx}`} className="hover:bg-muted/50">
                <TableCell className="font-medium">
                  <Link
                    href={`/vendor/${encodeURIComponent(contract.successfulVendor)}`}
                    className="hover:underline"
                  >
                    {contract.successfulVendor}
                  </Link>
                  {contract.successfulVendorCountry !== 'Canada' && (
                    <Badge variant="outline" className="ml-2 text-xs">
                      {contract.successfulVendorCountry}
                    </Badge>
                  )}
                </TableCell>
                <TableCell className="text-sm">
                  <Link
                    href={`/ministry/${encodeURIComponent(contract.issuedByOrganization)}`}
                    className="hover:underline"
                  >
                    {contract.issuedByOrganization}
                  </Link>
                </TableCell>
                <TableCell
                  className="text-sm truncate max-w-[300px]"
                  title={contract.title}
                >
                  <Link
                    href={`/contract/${encodeURIComponent(contract.opportunityId)}`}
                    className="hover:underline"
                  >
                    {contract.title}
                  </Link>
                </TableCell>
                <TableCell>
                  <Badge variant="secondary" className="text-xs">
                    {contract.procurementMethod}
                  </Badge>
                </TableCell>
                <TableCell className="text-right font-mono">
                  <Link
                    href={`/contract/${encodeURIComponent(contract.opportunityId)}`}
                    className="hover:underline"
                  >
                    {formatCurrency(contract.awardTotal)}
                  </Link>
                </TableCell>
                <TableCell className="text-sm">
                  {formatDate(contract.dateAwarded)}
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
  );
}
