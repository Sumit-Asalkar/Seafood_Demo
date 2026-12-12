import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpCircle,
  Boxes,
  History,
  Sliders,
} from 'lucide-react';
import { useStore } from '../../hooks/useStore';
import { formatDateTimeIN, formatINR } from '../../utils/formatters';
import {
  computeInventoryValuation,
  formatBaseStock,
  getAvailablePacks,
  getStockStatus,
} from '../../utils/units';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import Input from '../../components/common/Input';
import Modal from '../../components/common/Modal';
import Select from '../../components/common/Select';

export default function AdminInventoryPage() {
  const { state, adjustInventory, updateMinStock } = useStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [adjustModal, setAdjustModal] = useState(null); // { product, mode }
  const [minModal, setMinModal] = useState(null);

  const [movementType, setMovementType] = useState('Stock In');
  const [packsDelta, setPacksDelta] = useState('5');
  const [reason, setReason] = useState('');
  const [adjustError, setAdjustError] = useState('');
  const [minPacksInput, setMinPacksInput] = useState('4');

  const categoryMap = useMemo(
    () => Object.fromEntries(state.categories.map((c) => [c.id, c.name])),
    [state.categories]
  );

  const summary = useMemo(() => {
    let low = 0;
    let out = 0;
    let valuation = 0;
    for (const p of state.products) {
      const st = getStockStatus(p);
      if (st === 'low') low += 1;
      if (st === 'out') out += 1;
      valuation += computeInventoryValuation(p);
    }
    return {
      totalSkus: state.products.length,
      low,
      out,
      valuation,
    };
  }, [state.products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.products.filter((p) => {
      const st = getStockStatus(p);
      if (statusFilter !== 'all' && st !== statusFilter) return false;
      if (q) {
        const hay = `${p.name} ${p.sku} ${categoryMap[p.categoryId] || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [state.products, search, statusFilter, categoryMap]);

  const openAdjust = (product, defaultType = 'Stock In') => {
    setAdjustModal(product);
    setMovementType(defaultType);
    setPacksDelta('5');
    setReason('');
    setAdjustError('');
  };

  const handleAdjustSubmit = (e) => {
    e.preventDefault();
    if (!adjustModal) return;
    const num = Number(packsDelta);
    if (!Number.isFinite(num) || num === 0) {
      setAdjustError('Enter a non-zero pack quantity.');
      return;
    }
    if ((movementType === 'Stock In' || movementType === 'Stock Out') && num < 0) {
      setAdjustError('Use a positive number for Stock In / Stock Out.');
      return;
    }

    const res = adjustInventory({
      productId: adjustModal.id,
      movementType,
      packsDelta: num,
      reason: reason.trim() || `${movementType} update`,
    });

    if (!res.ok) {
      setAdjustError(res.error);
      return;
    }
    setAdjustModal(null);
  };

  const handleMinSubmit = (e) => {
    e.preventDefault();
    if (!minModal) return;
    const val = Math.max(0, Number(minPacksInput) || 0);
    updateMinStock(minModal.id, val);
    setMinModal(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-ink">Inventory &amp; Stock Control</h1>
        <p className="text-sm text-muted">
          Track stock across kg, 500 g, piece, and combo units. Negative stock is strictly blocked.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <p className="text-xs font-bold text-muted uppercase">Total SKUs</p>
          <p className="text-2xl font-extrabold text-ink mt-1">{summary.totalSkus}</p>
        </Card>
        <Card>
          <p className="text-xs font-bold text-muted uppercase">Stock Valuation</p>
          <p className="text-2xl font-extrabold text-ocean mt-1">{formatINR(summary.valuation)}</p>
        </Card>
        <Card className={summary.low > 0 ? 'border-warning-border bg-warning-bg/40' : ''}>
          <p className="text-xs font-bold text-warning uppercase">Low Stock Alerts</p>
          <p className="text-2xl font-extrabold text-ink mt-1">{summary.low}</p>
        </Card>
        <Card className={summary.out > 0 ? 'border-danger-border bg-danger-bg/40' : ''}>
          <p className="text-xs font-bold text-danger uppercase">Out of Stock</p>
          <p className="text-2xl font-extrabold text-ink mt-1">{summary.out}</p>
        </Card>
      </div>

      {/* Alerts Banner */}
      {(summary.low > 0 || summary.out > 0) && (
        <div className="rounded-xl border border-warning-border bg-warning-bg px-4 py-3 text-sm text-warning flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              <strong>{summary.out}</strong> out-of-stock and <strong>{summary.low}</strong> low-stock items need restocking.
            </span>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setStatusFilter(summary.out > 0 ? 'out' : 'low')}
          >
            View Alert Items
          </Button>
        </div>
      )}

      {/* Filter Bar */}
      <Card padding="sm" className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
        <div className="sm:col-span-8">
          <Input
            label="Search inventory"
            type="search"
            placeholder="Product name, SKU, or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="sm:col-span-4">
          <Select
            label="Stock Status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { value: 'all', label: 'All Stock Levels' },
              { value: 'ok', label: 'Healthy (OK)' },
              { value: 'low', label: 'Low Stock' },
              { value: 'out', label: 'Out of Stock' },
            ]}
          />
        </div>
      </Card>

      {/* Inventory Table */}
      <Card padding="none" className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <caption className="visually-hidden">Inventory stock levels</caption>
            <thead>
              <tr className="border-b border-border bg-page text-xs font-bold uppercase tracking-wider text-muted">
                <th scope="col" className="px-4 py-3.5">Product</th>
                <th scope="col" className="px-4 py-3.5">SKU</th>
                <th scope="col" className="px-4 py-3.5">Category</th>
                <th scope="col" className="px-4 py-3.5">Quantity</th>
                <th scope="col" className="px-4 py-3.5">Unit</th>
                <th scope="col" className="px-4 py-3.5">Minimum</th>
                <th scope="col" className="px-4 py-3.5">Status</th>
                <th scope="col" className="px-4 py-3.5">Last Updated</th>
                <th scope="col" className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredProducts.map((p) => {
                const st = getStockStatus(p);
                const minPacks = getAvailablePacks(p.minBaseStock, p.unit);
                return (
                  <tr key={p.id} className="hover:bg-mint-soft/40">
                    <td className="px-4 py-3 font-bold text-ink min-w-[200px]">{p.name}</td>
                    <td className="px-4 py-3 text-xs text-muted whitespace-nowrap">{p.sku}</td>
                    <td className="px-4 py-3 text-muted whitespace-nowrap">
                      {categoryMap[p.categoryId] || p.categoryId}
                    </td>
                    <td className="px-4 py-3 font-semibold text-ink whitespace-nowrap">
                      {formatBaseStock(p.baseStock, p.unit)}
                    </td>
                    <td className="px-4 py-3 text-muted whitespace-nowrap">{p.unit}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => {
                          setMinModal(p);
                          setMinPacksInput(String(minPacks));
                        }}
                        className="text-xs font-bold text-ocean hover:underline min-h-[36px] px-1"
                      >
                        {minPacks} × {p.unit} (Edit)
                      </button>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {st === 'out' ? (
                        <Badge variant="danger">Out</Badge>
                      ) : st === 'low' ? (
                        <Badge variant="warning">Low</Badge>
                      ) : (
                        <Badge variant="success">OK</Badge>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted whitespace-nowrap">
                      {formatDateTimeIN(p.updatedAt)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-1">
                        <Button
                          variant="secondary"
                          size="sm"
                          leftIcon={ArrowUpCircle}
                          onClick={() => openAdjust(p, 'Stock In')}
                        >
                          Stock In
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          leftIcon={Sliders}
                          onClick={() => openAdjust(p, 'Stock Out')}
                        >
                          Adjust
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Movement History */}
      <Card padding="none" className="overflow-hidden">
        <div className="px-5 py-4 border-b border-border flex items-center gap-2">
          <History className="w-5 h-5 text-ocean" aria-hidden="true" />
          <h2 className="text-lg font-bold text-ink">
            Stock Movement History ({state.inventoryMovements.length})
          </h2>
        </div>
        <div className="overflow-x-auto max-h-96">
          <table className="w-full text-left border-collapse text-sm">
            <caption className="visually-hidden">Inventory movement ledger</caption>
            <thead>
              <tr className="border-b border-border bg-page text-xs font-bold uppercase tracking-wider text-muted">
                <th scope="col" className="px-4 py-3">Timestamp</th>
                <th scope="col" className="px-4 py-3">Product</th>
                <th scope="col" className="px-4 py-3">Type</th>
                <th scope="col" className="px-4 py-3">Change</th>
                <th scope="col" className="px-4 py-3">Resulting Stock</th>
                <th scope="col" className="px-4 py-3">Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {state.inventoryMovements.slice(0, 60).map((m) => (
                <tr key={m.id}>
                  <td className="px-4 py-2.5 text-xs text-muted whitespace-nowrap">
                    {formatDateTimeIN(m.createdAt)}
                  </td>
                  <td className="px-4 py-2.5 font-semibold text-ink">{m.productName}</td>
                  <td className="px-4 py-2.5 whitespace-nowrap">
                    <Badge
                      variant={
                        m.deltaBase > 0
                          ? 'success'
                          : m.type === 'Order Deduction'
                          ? 'ocean'
                          : 'warning'
                      }
                    >
                      {m.type}
                    </Badge>
                  </td>
                  <td className="px-4 py-2.5 font-bold whitespace-nowrap">
                    <span className={m.deltaBase >= 0 ? 'text-success' : 'text-danger'}>
                      {m.deltaBase >= 0 ? '+' : '-'}
                      {formatBaseStock(Math.abs(m.deltaBase), m.unit)}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-xs font-semibold text-ink whitespace-nowrap">
                    {formatBaseStock(m.resultingBaseStock, m.unit)}
                  </td>
                  <td className="px-4 py-2.5 text-xs text-muted">{m.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Stock Adjustment Modal */}
      <Modal
        open={Boolean(adjustModal)}
        onClose={() => setAdjustModal(null)}
        title={`Adjust Stock — ${adjustModal?.name || ''}`}
        subtitle={
          adjustModal
            ? `Current: ${formatBaseStock(adjustModal.baseStock, adjustModal.unit)}`
            : ''
        }
        footer={
          <>
            <Button variant="outline" onClick={() => setAdjustModal(null)}>
              Cancel
            </Button>
            <Button type="submit" form="adjust-form" variant="primary" leftIcon={Boxes}>
              Apply Stock Change
            </Button>
          </>
        }
      >
        <form id="adjust-form" onSubmit={handleAdjustSubmit} className="space-y-4">
          <Select
            label="Movement Type"
            value={movementType}
            onChange={(e) => {
              setMovementType(e.target.value);
              setAdjustError('');
            }}
            options={[
              { value: 'Stock In', label: 'Stock In (Add)' },
              { value: 'Stock Out', label: 'Stock Out (Deduct)' },
              { value: 'Adjustment', label: 'Adjustment (+/-)' },
            ]}
          />
          <Input
            label={`Quantity in ${adjustModal?.unit || 'packs'}`}
            type="number"
            hint={
              movementType === 'Adjustment'
                ? 'Use positive or negative number; total cannot drop below 0.'
                : 'Enter positive pack count.'
            }
            value={packsDelta}
            error={adjustError}
            onChange={(e) => {
              setPacksDelta(e.target.value);
              if (adjustError) setAdjustError('');
            }}
          />
          <Input
            label="Reason / Batch Note"
            placeholder="e.g. Morning catch delivery, spoilage write-off, count audit"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
        </form>
      </Modal>

      {/* Min Threshold Modal */}
      <Modal
        open={Boolean(minModal)}
        onClose={() => setMinModal(null)}
        title={`Minimum Alert Threshold — ${minModal?.name || ''}`}
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setMinModal(null)}>
              Cancel
            </Button>
            <Button type="submit" form="min-form" variant="primary">
              Save Threshold
            </Button>
          </>
        }
      >
        <form id="min-form" onSubmit={handleMinSubmit} className="space-y-4">
          <Input
            label={`Alert when stock is at or below (${minModal?.unit})`}
            type="number"
            min="0"
            value={minPacksInput}
            onChange={(e) => setMinPacksInput(e.target.value)}
          />
        </form>
      </Modal>
    </div>
  );
}
