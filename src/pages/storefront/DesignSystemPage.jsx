import { useState } from 'react';
import toast from 'react-hot-toast';
import { Fish, Plus, ShieldCheck } from 'lucide-react';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import Drawer from '../../components/common/Drawer';
import EmptyState from '../../components/common/EmptyState';
import Input from '../../components/common/Input';
import Modal from '../../components/common/Modal';
import SafeImage from '../../components/common/SafeImage';
import Select from '../../components/common/Select';
import Skeleton, { ProductCardSkeleton } from '../../components/common/Skeleton';

const TOKENS = [
  { name: 'Ocean (Primary)', cls: 'bg-ocean text-surface', code: 'bg-ocean' },
  { name: 'Mint', cls: 'bg-mint text-ocean-dark border border-border', code: 'bg-mint' },
  { name: 'Surface / White', cls: 'bg-surface text-ink border border-border', code: 'bg-surface' },
  { name: 'Page Bg', cls: 'bg-page text-ink border border-border', code: 'bg-page' },
  { name: 'Coral (Accent)', cls: 'bg-coral text-ink', code: 'bg-coral' },
  { name: 'Ink (Text)', cls: 'bg-ink text-surface', code: 'bg-ink' },
  { name: 'Muted', cls: 'bg-muted text-surface', code: 'bg-muted' },
];

export default function DesignSystemPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [sampleName, setSampleName] = useState('');
  const [sampleUnit, setSampleUnit] = useState('500 g');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Badge variant="ocean">Dev Reference · Phase 1</Badge>
          <h1 className="text-3xl font-extrabold text-ink mt-2">
            NS Brother Seafood Design System
          </h1>
          <p className="text-sm text-muted mt-1">
            All components use Tailwind theme tokens, 44px minimum touch targets, and accessible native controls.
          </p>
        </div>
        <Button
          variant="primary"
          leftIcon={ShieldCheck}
          onClick={() => toast.success('Toast notifications are active!')}
        >
          Trigger Sample Toast
        </Button>
      </div>

      {/* Palette */}
      <Card>
        <h2 className="text-lg font-bold text-ink mb-4">Theme Tokens</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {TOKENS.map((t) => (
            <div key={t.name} className="space-y-1.5">
              <div className={`h-16 rounded-xl p-3 flex items-end text-xs font-bold ${t.cls}`}>
                {t.code}
              </div>
              <p className="text-xs font-semibold text-ink">{t.name}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Buttons & Badges */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="space-y-4">
          <h2 className="text-lg font-bold text-ink">Buttons</h2>
          <div className="flex flex-wrap gap-2.5">
            <Button variant="primary" leftIcon={Plus}>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="coral">Coral Accent</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Danger</Button>
            <Button variant="primary" loading>Loading</Button>
          </div>
        </Card>

        <Card className="space-y-4">
          <h2 className="text-lg font-bold text-ink">Badges</h2>
          <div className="flex flex-wrap gap-2">
            <Badge variant="ocean">Ocean</Badge>
            <Badge variant="mint">Mint</Badge>
            <Badge variant="coral">Offer / Demo</Badge>
            <Badge variant="success">In Stock</Badge>
            <Badge variant="warning">Low Stock</Badge>
            <Badge variant="danger">Out of Stock</Badge>
            <Badge variant="neutral">Neutral</Badge>
          </div>
        </Card>
      </div>

      {/* Forms */}
      <Card className="space-y-4">
        <h2 className="text-lg font-bold text-ink">Form Controls</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Input
            label="Product Name"
            hint="Enter item title as shown to customers"
            placeholder="e.g. Silver Pomfret"
            value={sampleName}
            onChange={(e) => setSampleName(e.target.value)}
            required
          />
          <Select
            label="Selling Unit"
            value={sampleUnit}
            onChange={(e) => setSampleUnit(e.target.value)}
            options={[
              { value: 'kg', label: '1 kg' },
              { value: '500 g', label: '500 g' },
              { value: 'piece', label: 'Piece' },
              { value: 'combo', label: 'Combo' },
            ]}
          />
          <Input
            label="Validation Error State"
            defaultValue="123"
            error="Pincode must be 6 digits"
          />
        </div>
      </Card>

      {/* Overlays & SafeImage */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="space-y-4">
          <h2 className="text-lg font-bold text-ink">Modals, Drawers & Confirmations</h2>
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" onClick={() => setModalOpen(true)}>
              Open Modal
            </Button>
            <Button variant="outline" onClick={() => setDrawerOpen(true)}>
              Open Drawer
            </Button>
            <Button variant="danger" onClick={() => setConfirmOpen(true)}>
              Open Confirm Dialog
            </Button>
          </div>
        </Card>

        <Card className="space-y-4">
          <h2 className="text-lg font-bold text-ink">SafeImage (Valid vs Fallback)</h2>
          <div className="grid grid-cols-2 gap-4">
            <SafeImage
              src="/images/prod-pomfret.jpg"
              alt="Silver Pomfret sample"
              className="h-36 w-full rounded-xl object-cover border border-border"
            />
            <SafeImage
              src="/images/does-not-exist.png"
              alt="Fallback example"
              fallbackLabel="Styled Mint Fallback"
              className="h-36 w-full rounded-xl border border-border"
            />
          </div>
        </Card>
      </div>

      {/* Skeleton & EmptyState */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-3">
          <h2 className="text-lg font-bold text-ink">Skeletons</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ProductCardSkeleton />
            <div className="space-y-3 bg-surface border border-border rounded-card-lg p-5">
              <Skeleton className="h-5 w-1/2" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-4/5" />
            </div>
          </div>
        </div>
        <div className="space-y-3">
          <h2 className="text-lg font-bold text-ink">Empty State</h2>
          <EmptyState
            icon={Fish}
            title="No matching catch found"
            description="Try clearing your search filter or picking another category."
            actionLabel="Reset Filters"
            onAction={() => toast('Reset clicked')}
          />
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Sample Native Modal"
        subtitle="Built with native <dialog> showModal()"
        footer={<Button onClick={() => setModalOpen(false)}>Close</Button>}
      >
        <p className="text-sm text-muted">
          Native modal dialogs handle focus containment, Escape dismissal, and backdrop scrolling cleanly.
        </p>
      </Modal>

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Sample Slide Drawer"
        subtitle="Right-aligned drawer"
      >
        <p className="text-sm text-muted">
          Used for cart preview, mobile menu, and admin order/customer detail views.
        </p>
      </Drawer>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false);
          toast.success('Confirmed!');
        }}
        title="Confirm Sample Action"
        message="Cancel button receives initial focus as the safe default."
        confirmLabel="Yes, Proceed"
      />
    </div>
  );
}
