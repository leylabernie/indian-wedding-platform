import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import client from '@/client';
import { Input } from '@/components/ui/input';

type Results = {
  vendors: any[];
  products: any[];
  inspiration: any[];
};

const MobileSearch: React.FC<{ onResultClick: () => void }> = ({ onResultClick }) => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<Results>({ vendors: [], products: [], inspiration: [] });
  const [recent, setRecent] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('recent-searches');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const navigate = useNavigate();
  const timer = useRef<number | null>(null);

  const saveRecent = (q: string) => {
    const list = [q, ...recent.filter((r) => r !== q)].slice(0, 5);
    setRecent(list);
    localStorage.setItem('recent-searches', JSON.stringify(list));
  };

  const clearQuery = () => {
    setQuery('');
    setResults({ vendors: [], products: [], inspiration: [] });
  };

  useEffect(() => {
    if (timer.current) window.clearTimeout(timer.current);
    if (!query.trim()) {
      setResults({ vendors: [], products: [], inspiration: [] });
      return;
    }
    setLoading(true);
    timer.current = window.setTimeout(async () => {
      try {
        const q = query.trim();
        const [vendors, products, inspo] = await Promise.all([
          client.vendor.searchVendors({ search: q, limit: 5 }),
          client.product.searchProducts({ search: q, limit: 5 }),
          client.inspiration.searchInspiration({ search: q, limit: 5 }),
        ]);
        setResults({ vendors: vendors.items ?? vendors, products: products.items ?? products, inspiration: inspo.items ?? inspo });
      } catch {
        setResults({ vendors: [], products: [], inspiration: [] });
      } finally {
        setLoading(false);
      }
    }, 250);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const hasResults = useMemo(() =>
    results.vendors.length + results.products.length + results.inspiration.length > 0,
  [results]);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    saveRecent(q);
    navigate(`/products?search=${encodeURIComponent(q)}`);
    onResultClick();
  };

  return (
    <div className="w-full" role="search" aria-label="Search">
      <form onSubmit={onSubmit} className="relative w-full">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
        <Input
          aria-label="Search vendors, products, and inspiration"
          className="pl-10 pr-10 h-12 text-base"
          placeholder="Search vendors, products, inspiration"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {query && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={clearQuery}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 hover:bg-gray-100"
          >
            <X className="h-5 w-5 text-gray-500" />
          </button>
        )}
      </form>

      {!query && recent.length > 0 && (
        <div className="mt-3">
          <div className="text-sm font-medium text-gray-600 mb-2">Recent searches</div>
          <div className="flex flex-wrap gap-2">
            {recent.map((r) => (
              <button
                key={r}
                onClick={() => setQuery(r)}
                className="px-3 py-1.5 rounded-full bg-gray-100 text-gray-700 text-sm"
              >
                {r}
              </button>
            ))}
            <button
              onClick={() => { setRecent([]); localStorage.removeItem('recent-searches'); }}
              className="ml-auto text-sm text-gray-500 underline"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {!query && (
        <div className="mt-4">
          <div className="text-sm font-medium text-gray-600 mb-2">Quick suggestions</div>
          <div className="flex flex-wrap gap-2">
            {['Bridal Wear','Photographers','Venues','Decorations','Jewelry'].map((s) => (
              <button key={s} onClick={() => setQuery(s)} className="px-3 py-1.5 rounded-full bg-sage-50 text-sage-700 text-sm">
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {query && (
        <div className="mt-4 space-y-4" aria-live="polite">
          {loading && <div className="text-sm text-gray-500">Searching…</div>}
          {!loading && !hasResults && (
            <div className="text-sm text-gray-500">No results found</div>
          )}

          {results.vendors.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="text-sm font-semibold">Vendors</div>
                <Link to={`/vendors?search=${encodeURIComponent(query)}`} onClick={() => { saveRecent(query); onResultClick(); }} className="text-sm text-sage-600">See all</Link>
              </div>
              <ul className="divide-y divide-gray-100 rounded-md border">
                {results.vendors.slice(0,5).map((v: any) => (
                  <li key={v.id}>
                    <Link to={`/vendors/${v.id}`} onClick={() => { saveRecent(query); onResultClick(); }} className="flex items-center justify-between p-3 hover:bg-gray-50">
                      <div>
                        <div className="font-medium">{v.name ?? 'Vendor'}</div>
                        <div className="text-xs text-gray-500">{v.city ?? v.category ?? ''}</div>
                      </div>
                      <span className="text-xs text-gray-400">›</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {results.products.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="text-sm font-semibold">Products</div>
                <Link to={`/products?search=${encodeURIComponent(query)}`} onClick={() => { saveRecent(query); onResultClick(); }} className="text-sm text-dusty-rose-600">See all</Link>
              </div>
              <ul className="divide-y divide-gray-100 rounded-md border">
                {results.products.slice(0,5).map((p: any) => (
                  <li key={p.id}>
                    <Link to={`/products/${p.id}`} onClick={() => { saveRecent(query); onResultClick(); }} className="flex items-center justify-between p-3 hover:bg-gray-50">
                      <div>
                        <div className="font-medium">{p.name ?? 'Product'}</div>
                        <div className="text-xs text-gray-500">{p.category ?? ''}</div>
                      </div>
                      <span className="text-xs text-gray-400">›</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {results.inspiration.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="text-sm font-semibold">Inspiration</div>
                <Link to={`/inspiration?search=${encodeURIComponent(query)}`} onClick={() => { saveRecent(query); onResultClick(); }} className="text-sm text-sage-600">See all</Link>
              </div>
              <ul className="divide-y divide-gray-100 rounded-md border">
                {results.inspiration.slice(0,5).map((i: any) => (
                  <li key={i.id ?? i.title}>
                    <Link to={`/inspiration`} onClick={() => { saveRecent(query); onResultClick(); }} className="flex items-center justify-between p-3 hover:bg-gray-50">
                      <div>
                        <div className="font-medium">{i.title ?? 'Idea'}</div>
                        <div className="text-xs text-gray-500">{i.tags?.join(', ') ?? ''}</div>
                      </div>
                      <span className="text-xs text-gray-400">›</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default React.memo(MobileSearch);
