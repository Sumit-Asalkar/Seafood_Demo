import { useState } from 'react';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import { useStore } from '../../hooks/useStore';
import { IMAGE_PATHS } from '../../utils/imageHelper';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import Input from '../../components/common/Input';
import Modal from '../../components/common/Modal';
import SafeImage from '../../components/common/SafeImage';
import Select from '../../components/common/Select';

const CATEGORY_IMAGES = Object.entries(IMAGE_PATHS.categories).map(([k, v]) => ({
  label: k,
  value: v,
}));

export default function AdminCategoriesPage() {
  const { state, upsertCategory, deleteCategory } = useStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState({
    id: '',
    name: '',
    slug: '',
    description: '',
    image: IMAGE_PATHS.categories['fresh-fish'],
  });
  const [error, setError] = useState('');

  const openNew = () => {
    setForm({
      id: '',
      name: '',
      slug: '',
      description: '',
      image: IMAGE_PATHS.categories['fresh-fish'],
    });
    setError('');
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setForm({ ...cat });
    setError('');
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError('Category name is required.');
      return;
    }
    const slug =
      form.slug.trim() ||
      form.name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

    upsertCategory({
      ...form,
      name: form.name.trim(),
      slug,
      description: form.description.trim(),
    });
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">Categories</h1>
          <p className="text-sm text-muted">
            Organize storefront navigation and shop filters.
          </p>
        </div>
        <Button variant="primary" leftIcon={Plus} onClick={openNew}>
          Add Category
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {state.categories.map((cat) => {
          const prodCount = state.products.filter((p) => p.categoryId === cat.id).length;
          return (
            <Card key={cat.id} padding="none" className="overflow-hidden flex flex-col">
              <div className="h-36 bg-mint-soft">
                <SafeImage
                  src={cat.image}
                  alt={cat.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base font-bold text-ink">{cat.name}</h2>
                    <Badge variant="mint">{prodCount} products</Badge>
                  </div>
                  <p className="text-xs text-muted mt-1">{cat.description}</p>
                  <p className="text-[11px] text-muted/80 mt-1">Slug: /{cat.slug}</p>
                </div>
                <div className="pt-3 border-t border-border flex items-center justify-end gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    leftIcon={Edit3}
                    onClick={() => openEdit(cat)}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={prodCount > 0}
                    title={
                      prodCount > 0
                        ? 'Reassign products before deleting this category'
                        : 'Delete category'
                    }
                    onClick={() => setDeleteTarget(cat)}
                    className="text-danger"
                    leftIcon={Trash2}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? 'Edit Category' : 'New Category'}
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="cat-form" variant="primary">
              Save Category
            </Button>
          </>
        }
      >
        <form id="cat-form" onSubmit={handleSave} className="space-y-4">
          <Input
            label="Category Name"
            required
            value={form.name}
            error={error}
            onChange={(e) => {
              setForm((f) => ({ ...f, name: e.target.value }));
              if (error) setError('');
            }}
          />
          <Input
            label="URL Slug"
            hint="Used in /shop?category=<slug>"
            value={form.slug}
            onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
          />
          <Input
            label="Description"
            multiline
            rows={2}
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          />
          <Select
            label="Category Illustration"
            value={form.image}
            onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))}
            options={CATEGORY_IMAGES}
          />
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteCategory(deleteTarget.id);
          setDeleteTarget(null);
        }}
        title="Delete Category"
        message={`Delete "${deleteTarget?.name}"?`}
        confirmLabel="Delete"
      />
    </div>
  );
}
