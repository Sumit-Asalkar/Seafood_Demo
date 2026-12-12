import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../../hooks/useStore';
import { getAvailablePacks } from '../../utils/units';
import Card from '../../components/common/Card';
import SafeImage from '../../components/common/SafeImage';

export default function CategoriesPage() {
  const { state } = useStore();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <div className="border-b border-border pb-5">
        <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-ocean">
          {state.categories.length} Curated Aisles
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-ink mt-1">
          Browse by Seafood Category
        </h1>
        <p className="text-sm text-muted mt-1 max-w-2xl">
          Select any category to jump directly into filtered seafood packs, steaks, prawns, crabs, shellfish, and value combos.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {state.categories.map((cat) => {
          const catProducts = state.products.filter((p) => p.categoryId === cat.id);
          const inStockCount = catProducts.filter(
            (p) => p.available && getAvailablePacks(p.baseStock, p.unit) > 0
          ).length;

          return (
            <Link key={cat.id} to={`/shop?category=${cat.slug}`} className="group">
              <Card hover padding="none" className="overflow-hidden h-full flex flex-col">
                <div className="aspect-[16/10] bg-page overflow-hidden">
                  <SafeImage
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-lg font-extrabold text-ink group-hover:text-ocean transition-colors">
                        {cat.name}
                      </h2>
                      <span className="text-xs font-bold text-muted tabular-nums">
                        {catProducts.length} items
                      </span>
                    </div>
                    <p className="text-sm text-muted mt-2 leading-relaxed">{cat.description}</p>
                  </div>
                  <div className="pt-3 border-t border-border flex items-center justify-between text-xs font-semibold">
                    <span className="text-success">{inStockCount} in stock now</span>
                    <span className="inline-flex items-center gap-1 text-ocean">
                      Explore <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
