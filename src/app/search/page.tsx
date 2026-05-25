import Link from 'next/link';
import { NaturalSearch } from '@/components/natural-search';

export const metadata = {
  title: 'Search - BC Spending Tracker',
  description: 'Search BC government spending using natural language',
};

export default function SearchPage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-background/95 backdrop-blur">
        <div className="container mx-auto px-4 py-4">
          <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">
            ← Back to Dashboard
          </Link>
          <h1 className="text-2xl font-bold tracking-tight mt-2">
            AI-Powered Search
          </h1>
          <p className="text-sm text-muted-foreground">
            Ask questions about BC government spending in plain English
          </p>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <NaturalSearch />
      </main>
    </div>
  );
}
