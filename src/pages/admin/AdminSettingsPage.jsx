import { useState } from 'react';
import { RotateCcw, Save, ShieldAlert } from 'lucide-react';
import { DEMO_AUTH_CONFIG } from '../../config/demoAuth';
import { useStore } from '../../hooks/useStore';
import { getLocalStorageUsage } from '../../utils/imageHelper';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import Input from '../../components/common/Input';

export default function AdminSettingsPage() {
  const { state, updateSettings, resetDemoData } = useStore();
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const [bizForm, setBizForm] = useState({
    name: state.business.name,
    tagline: state.business.tagline,
    phoneDisplay: state.business.phoneDisplay,
    whatsappNumber: state.business.whatsappNumber,
    email: state.business.email,
    address: state.business.address,
    hours: state.business.hours,
    announcementText: state.business.announcementText,
  });

  const [opsForm, setOpsForm] = useState({
    storeOpen: state.settings.storeOpen,
    minimumOrderAmount: String(state.settings.minimumOrderAmount),
    defaultDeliveryCharge: String(state.settings.defaultDeliveryCharge),
    freeDeliveryThreshold: String(state.settings.freeDeliveryThreshold),
    notifyNewOrder: state.settings.notifyNewOrder,
    notifyLowStock: state.settings.notifyLowStock,
  });

  const storageUsage = getLocalStorageUsage();

  const handleSave = (e) => {
    e.preventDefault();
    updateSettings({
      business: {
        ...bizForm,
        whatsappNumber: bizForm.whatsappNumber.replace(/\D/g, ''),
      },
      settings: {
        storeOpen: opsForm.storeOpen,
        minimumOrderAmount: Math.max(0, Number(opsForm.minimumOrderAmount) || 0),
        defaultDeliveryCharge: Math.max(0, Number(opsForm.defaultDeliveryCharge) || 0),
        freeDeliveryThreshold: Math.max(0, Number(opsForm.freeDeliveryThreshold) || 0),
        notifyNewOrder: opsForm.notifyNewOrder,
        notifyLowStock: opsForm.notifyLowStock,
      },
    });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">Settings &amp; Demo Controls</h1>
          <p className="text-sm text-muted">
            Edit business profile, store open toggle, delivery thresholds, or reset seeded demo data.
          </p>
        </div>
        <Badge variant="mint">Storage: {storageUsage.percentUsed}% used</Badge>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <Card className="space-y-4">
          <h2 className="text-lg font-bold text-ink">Business Profile (Demo Config)</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Business Name"
              value={bizForm.name}
              onChange={(e) => setBizForm((f) => ({ ...f, name: e.target.value }))}
            />
            <Input
              label="Tagline"
              value={bizForm.tagline}
              onChange={(e) => setBizForm((f) => ({ ...f, tagline: e.target.value }))}
            />
            <Input
              label="Phone Display"
              value={bizForm.phoneDisplay}
              onChange={(e) => setBizForm((f) => ({ ...f, phoneDisplay: e.target.value }))}
            />
            <Input
              label="WhatsApp Number (digits only, intl format)"
              hint="Used to build https://wa.me/<number>?text=... links"
              value={bizForm.whatsappNumber}
              onChange={(e) =>
                setBizForm((f) => ({
                  ...f,
                  whatsappNumber: e.target.value.replace(/\D/g, ''),
                }))
              }
            />
            <Input
              label="Email"
              value={bizForm.email}
              onChange={(e) => setBizForm((f) => ({ ...f, email: e.target.value }))}
            />
            <Input
              label="Operating Hours"
              value={bizForm.hours}
              onChange={(e) => setBizForm((f) => ({ ...f, hours: e.target.value }))}
            />
            <div className="sm:col-span-2">
              <Input
                label="Address"
                value={bizForm.address}
                onChange={(e) => setBizForm((f) => ({ ...f, address: e.target.value }))}
              />
            </div>
            <div className="sm:col-span-2">
              <Input
                label="Top Announcement Bar Text"
                value={bizForm.announcementText}
                onChange={(e) =>
                  setBizForm((f) => ({ ...f, announcementText: e.target.value }))
                }
              />
            </div>
          </div>
        </Card>

        <Card className="space-y-4">
          <h2 className="text-lg font-bold text-ink">Storefront &amp; Delivery Rules</h2>

          <label className="flex items-center justify-between gap-4 rounded-xl border border-border bg-page p-4 cursor-pointer">
            <div>
              <p className="text-sm font-bold text-ink">Store Open for Orders</p>
              <p className="text-xs text-muted">
                When paused, customers can browse the catalogue but checkout submission is blocked.
              </p>
            </div>
            <input
              type="checkbox"
              checked={opsForm.storeOpen}
              onChange={(e) => setOpsForm((f) => ({ ...f, storeOpen: e.target.checked }))}
              className="w-5 h-5 accent-ocean rounded"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Minimum Order (INR)"
              type="number"
              min="0"
              value={opsForm.minimumOrderAmount}
              onChange={(e) =>
                setOpsForm((f) => ({ ...f, minimumOrderAmount: e.target.value }))
              }
            />
            <Input
              label="Default Delivery Fee (INR)"
              type="number"
              min="0"
              value={opsForm.defaultDeliveryCharge}
              onChange={(e) =>
                setOpsForm((f) => ({ ...f, defaultDeliveryCharge: e.target.value }))
              }
            />
            <Input
              label="Free Delivery Above (INR)"
              type="number"
              min="0"
              value={opsForm.freeDeliveryThreshold}
              onChange={(e) =>
                setOpsForm((f) => ({ ...f, freeDeliveryThreshold: e.target.value }))
              }
            />
          </div>

          <div className="pt-2 border-t border-border space-y-2">
            <p className="text-sm font-bold text-ink">Admin Notification Bell Triggers</p>
            <div className="flex flex-wrap gap-6">
              <label className="inline-flex items-center gap-2 text-sm text-ink cursor-pointer min-h-[40px]">
                <input
                  type="checkbox"
                  checked={opsForm.notifyNewOrder}
                  onChange={(e) =>
                    setOpsForm((f) => ({ ...f, notifyNewOrder: e.target.checked }))
                  }
                  className="w-4 h-4 accent-ocean rounded"
                />
                Alert on New orders
              </label>
              <label className="inline-flex items-center gap-2 text-sm text-ink cursor-pointer min-h-[40px]">
                <input
                  type="checkbox"
                  checked={opsForm.notifyLowStock}
                  onChange={(e) =>
                    setOpsForm((f) => ({ ...f, notifyLowStock: e.target.checked }))
                  }
                  className="w-4 h-4 accent-ocean rounded"
                />
                Alert on Low / Out-of-stock SKUs
              </label>
            </div>
          </div>

          <div className="pt-2">
            <Button type="submit" variant="primary" size="lg" leftIcon={Save}>
              Save Settings
            </Button>
          </div>
        </Card>
      </form>

      {/* Reset Demo Data & Auth Disclaimer */}
      <Card className="border-danger-border bg-danger-bg/30 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-ink">Reset Demo Data</h2>
            <p className="text-xs text-muted mt-0.5">
              Restores the deterministic seeded snapshot (~252 orders, 170 customers, 30 products) and clears custom edits in LocalStorage.
            </p>
          </div>
          <Button
            variant="danger"
            leftIcon={RotateCcw}
            onClick={() => setResetConfirmOpen(true)}
          >
            Reset Demo Data
          </Button>
        </div>

        <div className="rounded-xl border border-warning-border bg-warning-bg px-3.5 py-2.5 text-xs text-warning flex items-start gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{DEMO_AUTH_CONFIG.securityDisclaimer}</span>
        </div>
      </Card>

      <ConfirmDialog
        open={resetConfirmOpen}
        onClose={() => setResetConfirmOpen(false)}
        onConfirm={() => {
          resetDemoData();
          setResetConfirmOpen(false);
        }}
        title="Reset All Demo Data?"
        message="This will erase any demo orders, product edits, or stock adjustments made in this browser and regenerate the deterministic initial dataset."
        confirmLabel="Yes, Reset Demo"
      />
    </div>
  );
}
