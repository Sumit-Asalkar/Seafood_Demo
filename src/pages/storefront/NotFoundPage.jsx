import { Link } from 'react-router-dom';
import { Fish, ArrowLeft } from 'lucide-react';
import Button from '../../components/common/Button';

export default function NotFoundPage() {
  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
      <div className="w-16 h-16 rounded-2xl bg-mint text-ocean mx-auto flex items-center justify-center">
        <Fish className="w-8 h-8" aria-hidden="true" />
      </div>
      <h1 className="text-3xl font-extrabold text-ink">Page Not Found</h1>
      <p className="text-sm text-muted">
        We could not find that route in the NS Brother Seafood demo.
      </p>
      <div className="flex justify-center gap-3 pt-2">
        <Link to="/">
          <Button variant="primary" leftIcon={ArrowLeft}>
            Go Home
          </Button>
        </Link>
        <Link to="/shop">
          <Button variant="outline">Browse Shop</Button>
        </Link>
      </div>
    </div>
  );
}
