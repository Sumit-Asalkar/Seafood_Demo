import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, Fish } from 'lucide-react';
import { useStore } from '../../hooks/useStore';
import { getAvailablePacks } from '../../utils/units';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import { ProductCardSkeleton } from '../../components/common/Skeleton';
import ProductCard from '../../components/storefront/ProductCard';

export default function ShopPage() {
  const { state } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const [loadingBrief, setLoadingBrief] = useState(true);

  const query = searchParams.get('q') || '';
  const category = searchParams.get('category') || 'all';
  const availability = searchParams.get('availability') || 'all';
  const sort = searchParams.get('sort') || 'popular';

  useEffect(() => {
    const timer = setTimeout(() => setLoadingBrief(false), 120);
    return () => clearTimeout(timer);
  }, []);

  const updateFilter = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all' || (key === 'sort' && value === 'popular')) {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  };

  const resetFilters = () => {
    setSearchParams({}, { replace: true });
  };

  const categoryMap = useMemo(
    () => Object.fromEntries(state.categories.map((c) => [c.id, c])),
    [state.categories]
  );

  // Popularity score from order items
  const popularityMap = useMemo(() => {
    const counts = {};
    for (const order of state.orders) {
      if (order.status === 'Cancelled') continue;
      for (const item of order.items || []) {
        counts[item.productId] = (counts[item.productId] || 0) + (Number(item.quantity) || 0);
      }
    }
    return counts;
  }, [state.orders]);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();

    const list = state.products.filter((prod) => {
      if (category !== 'all') {
        const catObj = state.categories.find((c) => c.slug === category || c.id === category);
        if (!catObj || prod.categoryId !== catObj.id) return false;
      }

      const packs = getAvailablePacks(prod.baseStock, prod.unit);
      const inStock = prod.available && packs > 0;
      if (availability === 'in_stock' && !inStock) return false;
      if (availability === 'out_of_stock' && inStock) return false;

      if (q) {
        const catName = categoryMap[prod.categoryId]?.name || '';
        const haystack = `${prod.name} ${prod.description} ${prod.cutNote || ''} ${catName} ${prod.sku}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sort === 'price_asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sort === 'price_desc') {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sort === 'name_asc') {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      sorted.sort((a, b) => {
        const popDiff = (popularityMap[b.id] || 0) - (popularityMap[a.id] || 0);
        if (popDiff !== 0) return popDiff;
        return Number(b.bestSeller) - Number(a.bestSeller);
      });
    }

    return sorted;
  }, [state.products, state.categories, categoryMap, popularityMap, query, category, availability, sort]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-ocean">
            Demo Seafood Catalogue
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-ink mt-1">
            Explore Fresh Seafood
          </h1>
          <p className="text-sm text-muted mt-1">
            Showing {filteredProducts.length} of {state.products.length} items · Live inventory &amp; pricing synced with Admin.
          </p>
        </div>

        {(query || category !== 'all' || availability !== 'all' || sort !== 'popular') && (
          <Button variant="outline" size="sm" onClick={resetFilters}>
            Reset All Filters
          </Button>
        )}
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => updateFilter('category', 'all')}
          className={[
            'min-h-[44px] px-4 rounded-xl text-sm font-semibold whitespace-nowrap border transition-colors',
            category === 'all'
              ? 'bg-ocean text-surface border-ocean'
              : 'bg-surface text-ink border-border hover:bg-mint-soft',
          ].join(' ')}
        >
          All Categories ({state.products.length})
        </button>
        {state.categories.map((cat) => {
          const count = state.products.filter((p) => p.categoryId === cat.id).length;
          const active = category === cat.slug || category === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => updateFilter('category', cat.slug)}
              className={[
                'min-h-[44px] px-4 rounded-xl text-sm font-semibold whitespace-nowrap border transition-colors',
                active
                  ? 'bg-ocean text-surface border-ocean'
                  : 'bg-surface text-ink border-border hover:bg-mint-soft',
              ].join(' ')}
            >
              {cat.name} ({count})
            </button>
          );
        })}
      </div>

      {/* Filter Toolbar */}
      <search>
        <div className="bg-surface border border-border rounded-card-lg p-4 shadow-soft grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
          <div className="lg:col-span-5">
            <Input
              label="Search seafood"
              type="search"
              placeholder="Search Pomfret, Surmai, Prawns, Crab, Squid..."
              value={query}
              onChange={(e) => updateFilter('q', e.target.value)}
            />
          </div>
          <div className="lg:col-span-3">
            <Select
              label="Category"
              value={category}
              onChange={(e) => updateFilter('category', e.target.value)}
              options={[
                { value: 'all', label: 'All Categories' },
                ...state.categories.map((c) => ({ value: c.slug, label: c.name })),
              ]}
            />
          </div>
          <div className="lg:col-span-2">
            <Select
              label="Availability"
              value={availability}
              onChange={(e) => updateFilter('availability', e.target.value)}
              options={[
                { value: 'all', label: 'All Items' },
                { value: 'in_stock', label: 'In Stock Only' },
                { value: 'out_of_stock', label: 'Out of Stock' },
              ]}
            />
          </div>
          <div className="lg:col-span-2">
            <Select
              label="Sort by"
              value={sort}
              onChange={(e) => updateFilter('sort', e.target.value)}
              options={[
                { value: 'popular', label: 'Popularity' },
                { value: 'price_asc', label: 'Price: Low to High' },
                { value: 'price_desc', label: 'Price: High to Low' },
                { value: 'name_asc', label: 'Name: A to Z' },
              ]}
            />
          </div>
        </div>
      </search>

      {/* Product Grid */}
      {loadingBrief ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, idx) => (
            <ProductCardSkeleton key={idx} />
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <EmptyState
          icon={query ? Search : SlidersHorizontal}
          title="No seafood matches these filters"
          description="Try clearing your search term or switching back to all categories."
          actionLabel="Reset Filters"
          onAction={resetFilters}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filteredProducts.map((prod) => (
            <ProductCard
              key={prod.id}
              product={prod}
              categoryName={categoryMap[prod.categoryId]?.name}
            />
          ))}
        </div>
      )}

      {!state.settings.storeOpen && (
        <div className="rounded-xl border border-warning-border bg-warning-bg px-4 py-3 text-sm text-warning flex items-center gap-2">
          <Fish className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            Store ordering is currently paused in Admin Settings. You can still browse the catalogue.
          </span>
        </div>
      )}
    </div>
  );
}
