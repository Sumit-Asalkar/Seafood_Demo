import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { AlertTriangle, Edit3, Plus, Search, Trash2, Upload } from 'lucide-react';
import { useStore } from '../../hooks/useStore';
import { formatINR } from '../../utils/formatters';
import {
  IMAGE_PATHS,
  compressImageToDataUrl,
  getLocalStorageUsage,
} from '../../utils/imageHelper';
import {
  SELLING_UNITS,
  formatBaseStock,
  getAvailablePacks,
  getStockStatus,
  toBaseUnits,
} from '../../utils/units';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import EmptyState from '../../components/common/EmptyState';
import Input from '../../components/common/Input';
import Modal from '../../components/common/Modal';
import SafeImage from '../../components/common/SafeImage';
import Select from '../../components/common/Select';

const PRESET_IMAGES = Object.entries(IMAGE_PATHS.products).map(([key, path]) => ({
  label: key.charAt(0).toUpperCase() + key.slice(1),
  value: path,
}));

export default function AdminProductsPage() {
  const { state, upsertProduct, deleteProduct } = useStore();
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [lsUsage, setLsUsage] = useState(() => getLocalStorageUsage());

  const [form, setForm] = useState({
    name: '',
    sku: '',
    categoryId: state.categories[0]?.id || 'fresh-fish',
    description: '',
    cutNote: '',
    image: IMAGE_PATHS.products.pomfret,
    price: '',
    unit: '500 g',
    stockPacks: '10',
    minPacks: '4',
    available: true,
    featured: false,
    bestSeller: false,
  });
  const [errors, setErrors] = useState({});

  const categoryMap = useMemo(
    () => Object.fromEntries(state.categories.map((c) => [c.id, c.name])),
    [state.categories]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.products.filter((p) => {
      if (catFilter !== 'all' && p.categoryId !== catFilter) return false;
      if (q) {
        const hay = `${p.name} ${p.sku} ${categoryMap[p.categoryId] || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [state.products, catFilter, search, categoryMap]);

  const openAddModal = () => {
    setEditingId(null);
    setErrors({});
    setLsUsage(getLocalStorageUsage());
    setForm({
      name: '',
      sku: `NSB-${String(state.products.length + 1).padStart(3, '0')}`,
      categoryId: state.categories[0]?.id || 'fresh-fish',
      description: '',
      cutNote: '',
      image: IMAGE_PATHS.products.pomfret,
      price: '',
      unit: '500 g',
      stockPacks: '12',
      minPacks: '4',
      available: true,
      featured: false,
      bestSeller: false,
    });
    setModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingId(product.id);
    setErrors({});
    setLsUsage(getLocalStorageUsage());
    setForm({
      name: product.name,
      sku: product.sku,
      categoryId: product.categoryId,
      description: product.description || '',
      cutNote: product.cutNote || '',
      image: product.image || IMAGE_PATHS.products.pomfret,
      price: String(product.price),
      unit: product.unit,
      stockPacks: String(getAvailablePacks(product.baseStock, product.unit)),
      minPacks: String(getAvailablePacks(product.minBaseStock, product.unit)),
      available: Boolean(product.available),
      featured: Boolean(product.featured),
      bestSeller: Boolean(product.bestSeller),
    });
    setModalOpen(true);
  };

  const handleImageFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const dataUrl = await compressImageToDataUrl(file, { maxDim: 800, quality: 0.78 });
      setForm((f) => ({ ...f, image: dataUrl }));
      setLsUsage(getLocalStorageUsage());
      toast.success('Image compressed & ready');
    } catch (err) {
      toast.error(err.message || 'Image upload failed');
    } finally {
      setUploading(false);
    }
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Product name is required.';
    if (!form.sku.trim()) errs.sku = 'SKU is required.';
    const priceNum = Number(form.price);
    if (!Number.isFinite(priceNum) || priceNum <= 0) errs.price = 'Price must be greater than 0.';
    const stockNum = Number(form.stockPacks);
    if (!Number.isFinite(stockNum) || stockNum < 0) errs.stockPacks = 'Stock cannot be negative.';
    const minNum = Number(form.minPacks);
    if (!Number.isFinite(minNum) || minNum < 0) errs.minPacks = 'Minimum stock cannot be negative.';
    return errs;
  };

  const handleSave = (e) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    upsertProduct({
      id: editingId || undefined,
      name: form.name.trim(),
      sku: form.sku.trim().toUpperCase(),
      categoryId: form.categoryId,
      description: form.description.trim(),
      cutNote: form.cutNote.trim(),
      image: form.image || IMAGE_PATHS.products.pomfret,
      price: Math.round(Number(form.price)),
      unit: form.unit,
      baseStock: toBaseUnits(Math.max(0, Number(form.stockPacks)), form.unit),
      minBaseStock: toBaseUnits(Math.max(0, Number(form.minPacks)), form.unit),
      available: form.available,
      featured: form.featured,
      bestSeller: form.bestSeller,
    });

    toast.success(editingId ? 'Product updated on storefront' : 'Product added to catalogue');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">Products</h1>
          <p className="text-sm text-muted">
            Manage seafood items, units, prices, and images. Changes reflect on the storefront immediately.
          </p>
        </div>
        <Button variant="primary" leftIcon={Plus} onClick={openAddModal}>
          Add Product
        </Button>
      </div>

      {/* Filters */}
      <Card padding="sm" className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
        <div className="sm:col-span-7">
          <Input
            label="Search products"
            type="search"
            placeholder="Search by name, SKU, or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="sm:col-span-5">
          <Select
            label="Filter by category"
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            options={[
              { value: 'all', label: `All Categories (${state.products.length})` },
              ...state.categories.map((c) => ({ value: c.id, label: c.name })),
            ]}
          />
        </div>
      </Card>

      {/* Table */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No products match your filter"
          description="Clear your search or add a new seafood product."
          actionLabel="Reset Filters"
          onAction={() => {
            setSearch('');
            setCatFilter('all');
          }}
        />
      ) : (
        <Card padding="none" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <caption className="visually-hidden">Seafood product catalogue</caption>
              <thead>
                <tr className="border-b border-border bg-page text-xs font-bold uppercase tracking-wider text-muted">
                  <th scope="col" className="px-4 py-3.5">Product</th>
                  <th scope="col" className="px-4 py-3.5">Category</th>
                  <th scope="col" className="px-4 py-3.5">Price / Unit</th>
                  <th scope="col" className="px-4 py-3.5">Stock</th>
                  <th scope="col" className="px-4 py-3.5">Status</th>
                  <th scope="col" className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((p) => {
                  const st = getStockStatus(p);
                  return (
                    <tr key={p.id} className="hover:bg-mint-soft/40 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3 min-w-[220px]">
                          <SafeImage
                            src={p.image}
                            alt={p.name}
                            className="w-12 h-12 rounded-xl object-cover border border-border shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-bold text-ink truncate max-w-[240px]">{p.name}</p>
                            <p className="text-xs text-muted">{p.sku}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-muted whitespace-nowrap">
                        {categoryMap[p.categoryId] || p.categoryId}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="font-bold text-ink">{formatINR(p.price)}</span>
                        <span className="text-xs text-muted"> / {p.unit}</span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-xs font-semibold text-ink">
                        {formatBaseStock(p.baseStock, p.unit)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex flex-wrap gap-1.5">
                          {!p.available ? (
                            <Badge variant="neutral">Hidden</Badge>
                          ) : st === 'out' ? (
                            <Badge variant="danger">Out of Stock</Badge>
                          ) : st === 'low' ? (
                            <Badge variant="warning">Low Stock</Badge>
                          ) : (
                            <Badge variant="success">Available</Badge>
                          )}
                          {p.featured && <Badge variant="ocean">Featured</Badge>}
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            leftIcon={Edit3}
                            onClick={() => openEditModal(p)}
                          >
                            Edit
                          </Button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(p)}
                            aria-label={`Delete ${p.name}`}
                            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl text-danger hover:bg-danger-bg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Add/Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Product' : 'Add New Product'}
        subtitle="Changes sync instantly with the customer storefront"
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="product-form" variant="primary">
              {editingId ? 'Save Changes' : 'Create Product'}
            </Button>
          </>
        }
      >
        <form id="product-form" onSubmit={handleSave} noValidate className="space-y-4">
          {lsUsage.isNearFull && (
            <div className="rounded-xl border border-warning-border bg-warning-bg px-3.5 py-2.5 text-xs text-warning flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                LocalStorage is {lsUsage.percentUsed}% full. Prefer preset SVG icons or smaller uploaded photos.
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Product Name"
              required
              value={form.name}
              error={errors.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            />
            <Input
              label="SKU"
              required
              value={form.sku}
              error={errors.sku}
              onChange={(e) => setForm((f) => ({ ...f, sku: e.target.value }))}
            />
            <Select
              label="Category"
              value={form.categoryId}
              onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))}
              options={state.categories.map((c) => ({ value: c.id, label: c.name }))}
            />
            <Select
              label="Selling Unit"
              value={form.unit}
              onChange={(e) => setForm((f) => ({ ...f, unit: e.target.value }))}
              options={SELLING_UNITS.map((u) => ({ value: u, label: u }))}
            />
            <Input
              label="Price (INR)"
              type="number"
              min="1"
              required
              value={form.price}
              error={errors.price}
              onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
            />
            <div className="grid grid-cols-2 gap-3">
              <Input
                label={`Stock (${form.unit})`}
                type="number"
                min="0"
                required
                value={form.stockPacks}
                error={errors.stockPacks}
                onChange={(e) => setForm((f) => ({ ...f, stockPacks: e.target.value }))}
              />
              <Input
                label={`Min Alert (${form.unit})`}
                type="number"
                min="0"
                required
                value={form.minPacks}
                error={errors.minPacks}
                onChange={(e) => setForm((f) => ({ ...f, minPacks: e.target.value }))}
              />
            </div>
          </div>

          <Input
            label="Cleaning & Cut Note"
            placeholder="e.g. Scaled, gutted, curry cut"
            value={form.cutNote}
            onChange={(e) => setForm((f) => ({ ...f, cutNote: e.target.value }))}
          />

          <Input
            label="Description"
            multiline
            rows={2}
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          />

          {/* Image Upload + Preset */}
          <div className="rounded-xl border border-border bg-page p-4 space-y-3">
            <div className="flex flex-wrap items-center gap-4">
              <SafeImage
                src={form.image}
                alt="Product preview"
                className="w-20 h-16 rounded-xl object-cover border border-border bg-surface shrink-0"
              />
              <div className="flex-1 min-w-[200px] space-y-2">
                <label className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-surface border border-border text-sm font-semibold text-ink hover:bg-mint-soft cursor-pointer">
                  <Upload className="w-4 h-4 text-ocean" aria-hidden="true" />
                  <span>{uploading ? 'Compressing...' : 'Upload Image (Max 800px)'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageFile}
                    className="visually-hidden"
                  />
                </label>
                <p className="text-[11px] text-muted">
                  Uploaded photos are automatically resized to ≤800px and saved as compressed Data URLs ({lsUsage.percentUsed}% storage used).
                </p>
              </div>
              <div className="w-full sm:w-48">
                <Select
                  label="Or pick demo image"
                  value={PRESET_IMAGES.some((p) => p.value === form.image) ? form.image : ''}
                  onChange={(e) => {
                    if (e.target.value) setForm((f) => ({ ...f, image: e.target.value }));
                  }}
                  placeholder="Custom / Uploaded"
                  options={PRESET_IMAGES}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-5 pt-1">
            <label className="inline-flex items-center gap-2 text-sm font-semibold text-ink cursor-pointer min-h-[40px]">
              <input
                type="checkbox"
                checked={form.available}
                onChange={(e) => setForm((f) => ({ ...f, available: e.target.checked }))}
                className="w-4 h-4 accent-ocean rounded"
              />
              Available on storefront
            </label>
            <label className="inline-flex items-center gap-2 text-sm font-semibold text-ink cursor-pointer min-h-[40px]">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm((f) => ({ ...f, featured: e.target.checked }))}
                className="w-4 h-4 accent-ocean rounded"
              />
              Featured
            </label>
            <label className="inline-flex items-center gap-2 text-sm font-semibold text-ink cursor-pointer min-h-[40px]">
              <input
                type="checkbox"
                checked={form.bestSeller}
                onChange={(e) => setForm((f) => ({ ...f, bestSeller: e.target.checked }))}
                className="w-4 h-4 accent-ocean rounded"
              />
              Best Seller
            </label>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteProduct(deleteTarget.id);
          setDeleteTarget(null);
        }}
        title="Delete Product"
        message={`Remove "${deleteTarget?.name}" from the catalogue? Historical orders keep their line-item records.`}
        confirmLabel="Delete Product"
      />
    </div>
  );
}
