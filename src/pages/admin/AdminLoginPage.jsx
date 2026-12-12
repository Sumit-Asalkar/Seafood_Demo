import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  AlertTriangle,
  ArrowLeft,
  Eye,
  EyeOff,
  Fish,
  KeyRound,
  Lock,
  ShieldAlert,
} from 'lucide-react';
import { DEMO_AUTH_CONFIG } from '../../config/demoAuth';
import { useAuth, useStore } from '../../hooks/useStore';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import Input from '../../components/common/Input';

export default function AdminLoginPage() {
  const { isAuthenticated, login } = useAuth();
  const { state } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/admin/dashboard';

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setError('Enter both demo Admin ID and Password.');
      return;
    }
    const res = login({ username, password, rememberMe });
    if (!res.ok) {
      setError(res.error);
      return;
    }
    toast.success('Signed in to Demo Admin');
    navigate(redirectTo, { replace: true });
  };

  const fillDemo = () => {
    setUsername(DEMO_AUTH_CONFIG.username);
    setPassword(DEMO_AUTH_CONFIG.password);
    setError('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-mint via-page to-page flex flex-col justify-center px-4 py-10">
      <div className="max-w-md w-full mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-ocean hover:underline min-h-[44px]"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to Storefront
          </Link>
          <Badge variant="coral">Demo Admin</Badge>
        </div>

        <Card padding="lg" className="space-y-6">
          <div className="flex items-center gap-3">
            <span className="w-12 h-12 rounded-2xl bg-ocean text-surface flex items-center justify-center shrink-0">
              <Fish className="w-6 h-6" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-xl font-extrabold text-ink">
                {state.business.name} Admin
              </h1>
              <p className="text-xs text-muted">
                Sign in to manage products, orders, inventory, and analytics.
              </p>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-danger-border bg-danger-bg px-3.5 py-2.5 text-xs font-medium text-danger flex items-start gap-2"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <Input
              label="Admin ID"
              name="username"
              autocomplete="username"
              autoCapitalize="none"
              spellCheck={false}
              required
              placeholder="Enter admin ID"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                if (error) setError('');
              }}
            />

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="admin-password" className="text-sm font-semibold text-ink">
                  Password <span className="text-danger" aria-hidden="true">*</span>
                </label>
                <button
                  type="button"
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((s) => !s)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-ocean hover:underline min-h-[36px] px-1"
                >
                  {showPassword ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" aria-hidden="true" /> Hide
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5" aria-hidden="true" /> Show
                    </>
                  )}
                </button>
              </div>
              <input
                id="admin-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autocomplete="current-password"
                required
                placeholder="Enter demo password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError('');
                }}
                className="w-full min-h-[44px] rounded-xl border border-border bg-surface px-3.5 py-2.5 text-base sm:text-sm text-ink placeholder:text-muted/75 hover:border-ocean/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean focus-visible:border-ocean"
              />
            </div>

            <label className="inline-flex items-center gap-2.5 text-sm text-ink cursor-pointer min-h-[44px]">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 accent-ocean rounded"
              />
              <span>Remember me on this browser</span>
            </label>

            <Button type="submit" variant="primary" size="lg" fullWidth leftIcon={Lock}>
              Sign In to Dashboard
            </Button>
          </form>

          {/* Demo Access Box */}
          <div className="rounded-xl border border-border bg-mint-soft p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-ocean-dark">
                <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                Demo access
              </span>
              <button
                type="button"
                onClick={fillDemo}
                className="text-xs font-bold text-ocean hover:underline min-h-[32px] px-2"
              >
                Auto-fill
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-lg bg-surface border border-border px-3 py-2">
                <span className="block text-muted">ID</span>
                <code className="font-bold text-ink">{DEMO_AUTH_CONFIG.username}</code>
              </div>
              <div className="rounded-lg bg-surface border border-border px-3 py-2">
                <span className="block text-muted">Password</span>
                <code className="font-bold text-ink">{DEMO_AUTH_CONFIG.password}</code>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-warning-border bg-warning-bg px-3.5 py-3 text-xs text-warning flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{DEMO_AUTH_CONFIG.securityDisclaimer}</span>
          </div>
        </Card>
      </div>
    </div>
  );
}
