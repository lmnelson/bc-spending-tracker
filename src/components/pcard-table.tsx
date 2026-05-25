'use client';

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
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
import { PCardTransaction } from '@/lib/types';
import { categorizeMerchant, CATEGORY_COLORS, MerchantCategory } from '@/lib/categorization';

interface PCardTableProps {
  transactions: PCardTransaction[];
  isLoading?: boolean;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: 'CAD',
    minimumFractionDigits: 2,
  }).format(amount);
}

type SortField = 'merchant' | 'ministry' | 'location' | 'count' | 'amount' | 'category';
type SortDirection = 'asc' | 'desc';

interface CategorizedTransaction extends PCardTransaction {
  category: MerchantCategory;
}

export function PCardTable({ transactions, isLoading }: PCardTableProps) {
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState<SortField>('amount');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [categoryFilter, setCategoryFilter] = useState<MerchantCategory | 'all'>('all');
  const [visibleCount, setVisibleCount] = useState(50);
  const loaderRef = useRef<HTMLDivElement>(null);

  // Categorize transactions once
  const categorized = useMemo(() =>
    transactions.map(t => ({
      ...t,
      category: categorizeMerchant(t.merchant),
    })),
    [transactions]
  );

  // Get unique categories for filter
  const categories = useMemo(() => {
    const cats = new Set(categorized.map(t => t.category));
    return Array.from(cats).sort();
  }, [categorized]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
    setVisibleCount(50);
  };

  const SortIndicator = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <span className="ml-1 text-muted-foreground/50">↕</span>;
    return <span className="ml-1">{sortDirection === 'asc' ? '↑' : '↓'}</span>;
  };

  const filtered = categorized.filter(
    (t) =>
      (categoryFilter === 'all' || t.category === categoryFilter) &&
      (t.merchant.toLowerCase().includes(search.toLowerCase()) ||
       t.ministry.toLowerCase().includes(search.toLowerCase()) ||
       t.city.toLowerCase().includes(search.toLowerCase()) ||
       t.category.toLowerCase().includes(search.toLowerCase()))
  );

  const sorted = [...filtered].sort((a, b) => {
    const mult = sortDirection === 'asc' ? 1 : -1;
    switch (sortField) {
      case 'merchant':
        return mult * a.merchant.localeCompare(b.merchant);
      case 'ministry':
        return mult * a.ministry.localeCompare(b.ministry);
      case 'location':
        return mult * `${a.city} ${a.province}`.localeCompare(`${b.city} ${b.province}`);
      case 'count':
        return mult * (a.count - b.count);
      case 'amount':
        return mult * (a.amount - b.amount);
      case 'category':
        return mult * a.category.localeCompare(b.category);
      default:
        return 0;
    }
  });

  const visible = sorted.slice(0, visibleCount);
  const hasMore = visibleCount < sorted.length;

  // Infinite scroll with Intersection Observer
  const handleObserver = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      const [entry] = entries;
      if (entry.isIntersecting && hasMore) {
        setVisibleCount((prev) => Math.min(prev + 50, sorted.length));
      }
    },
    [hasMore, sorted.length]
  );

  useEffect(() => {
    const observer = new IntersectionObserver(handleObserver, {
      root: null,
      rootMargin: '100px',
      threshold: 0,
    });

    if (loaderRef.current) {
      observer.observe(loaderRef.current);
    }

    return () => observer.disconnect();
  }, [handleObserver]);

  // Reset visible count when search changes
  useEffect(() => {
    setVisibleCount(50);
  }, [search]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-pulse text-muted-foreground">
          Loading transactions...
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4">
        <Input
          placeholder="Search merchants, ministries, categories..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-md"
        />
        <select
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value as MerchantCategory | 'all');
            setVisibleCount(50);
          }}
          className="h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-ring"
        >
          <option value="all">All Categories</option>
          {categories.map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
        <span className="text-sm text-muted-foreground">
          {filtered.length.toLocaleString()} transactions
          {visibleCount < sorted.length && (
            <span className="ml-1">
              (showing {visibleCount.toLocaleString()})
            </span>
          )}
        </span>
      </div>

      <div className="rounded-md border max-h-[600px] overflow-auto">
        <Table>
          <TableHeader className="sticky top-0 bg-background z-10">
            <TableRow>
              <TableHead
                className="w-[200px] cursor-pointer hover:bg-muted/50"
                onClick={() => handleSort('merchant')}
              >
                Merchant <SortIndicator field="merchant" />
              </TableHead>
              <TableHead
                className="w-[120px] cursor-pointer hover:bg-muted/50"
                onClick={() => handleSort('category')}
              >
                Category <SortIndicator field="category" />
              </TableHead>
              <TableHead
                className="cursor-pointer hover:bg-muted/50"
                onClick={() => handleSort('ministry')}
              >
                Ministry <SortIndicator field="ministry" />
              </TableHead>
              <TableHead
                className="w-[120px] cursor-pointer hover:bg-muted/50"
                onClick={() => handleSort('location')}
              >
                Location <SortIndicator field="location" />
              </TableHead>
              <TableHead
                className="w-[70px] text-center cursor-pointer hover:bg-muted/50"
                onClick={() => handleSort('count')}
              >
                Count <SortIndicator field="count" />
              </TableHead>
              <TableHead
                className="w-[100px] text-right cursor-pointer hover:bg-muted/50"
                onClick={() => handleSort('amount')}
              >
                Amount <SortIndicator field="amount" />
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.map((transaction, idx) => (
              <TableRow key={`${transaction.merchant}-${transaction.ministry}-${idx}`} className="hover:bg-muted/50">
                <TableCell className="font-medium truncate" title={transaction.merchant}>
                  {transaction.merchant}
                </TableCell>
                <TableCell>
                  <Badge
                    variant="outline"
                    className="text-xs whitespace-nowrap"
                    style={{
                      borderColor: CATEGORY_COLORS[transaction.category],
                      color: CATEGORY_COLORS[transaction.category],
                    }}
                  >
                    {transaction.category}
                  </Badge>
                </TableCell>
                <TableCell className="text-sm truncate" title={transaction.ministry}>
                  <Link
                    href={`/ministry/${encodeURIComponent(transaction.ministry)}`}
                    className="hover:underline"
                  >
                    {transaction.ministry}
                  </Link>
                </TableCell>
                <TableCell>
                  <span className="text-sm">
                    {transaction.city}
                    {transaction.province && (
                      <Badge variant="outline" className="ml-1 text-xs">
                        {transaction.province}
                      </Badge>
                    )}
                  </span>
                </TableCell>
                <TableCell className="text-center">{transaction.count}</TableCell>
                <TableCell
                  className={`text-right font-mono ${
                    transaction.amount < 0 ? 'text-red-600' : ''
                  }`}
                >
                  {formatCurrency(transaction.amount)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {/* Infinite scroll loader */}
        {hasMore && (
          <div
            ref={loaderRef}
            className="flex items-center justify-center py-4 text-sm text-muted-foreground"
          >
            Loading more...
          </div>
        )}
      </div>

      {!hasMore && sorted.length > 0 && (
        <div className="text-center text-sm text-muted-foreground">
          Showing all {sorted.length.toLocaleString()} transactions
        </div>
      )}
    </div>
  );
}
