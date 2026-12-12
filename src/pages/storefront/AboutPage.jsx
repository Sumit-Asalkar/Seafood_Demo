import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Fish, ShieldCheck, Sparkles } from 'lucide-react';
import { useStore } from '../../hooks/useStore';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import SafeImage from '../../components/common/SafeImage';

export default function AboutPage() {
  const { state } = useStore();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-6 space-y-4">
          <Badge variant="ocean">About {state.business.name} (Demo)</Badge>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-ink">
            Proposed Digital Storefront for Local Fresh Seafood Delivery
          </h1>
          <p className="text-base text-muted leading-relaxed">
            This interactive demo illustrates how <strong>{state.business.name}</strong> can serve local households and regular seafood buyers with an easy online catalogue, clear cut notes, live stock awareness, and instant WhatsApp order handoff.
          </p>
          <div className="rounded-xl border border-coral/60 bg-coral-soft px-4 py-3 text-xs text-ink">
            <strong>Demo Transparency Note:</strong> {state.business.demoNotice}
          </div>
          <div className="pt-2">
            <Link to="/shop">
              <Button variant="primary" size="lg" rightIcon={ArrowRight}>
                Browse Sample Catalogue
              </Button>
            </Link>
          </div>
        </div>
        <div className="lg:col-span-6">
          <Card padding="none" className="overflow-hidden">
            <SafeImage
              src="/images/hero-seafood.jpg"
              alt="NS Brother Seafood presentation visual"
              className="w-full h-auto"
            />
          </Card>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="space-y-3">
          <Fish className="w-7 h-7 text-ocean" aria-hidden="true" />
          <h2 className="text-lg font-bold text-ink">Proposed Positioning</h2>
          <p className="text-sm text-muted leading-relaxed">
            Fresh retail seafood with convenient home delivery and personal order confirmation over WhatsApp.
          </p>
        </Card>
        <Card className="space-y-3">
          <Sparkles className="w-7 h-7 text-ocean" aria-hidden="true" />
          <h2 className="text-lg font-bold text-ink">Tailored for Regular Buyers</h2>
          <p className="text-sm text-muted leading-relaxed">
            Supports kg, 500 g, piece, and combo selling units with transparent cut &amp; cleaning instructions.
          </p>
        </Card>
        <Card className="space-y-3">
          <ShieldCheck className="w-7 h-7 text-ocean" aria-hidden="true" />
          <h2 className="text-lg font-bold text-ink">Full Operations Control</h2>
          <p className="text-sm text-muted leading-relaxed">
            Backed by a complete Admin Dashboard for product pricing, stock movements, orders, and daily analytics.
          </p>
        </Card>
      </div>

      <Card className="bg-mint-soft/70">
        <h2 className="text-lg font-bold text-ink mb-3">What We Confirm with the Owner Before Go-Live</h2>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-ink/85">
          {[
            'Final daily seafood varieties, selling units, and seasonal prices',
            'Confirmed shop address, timings, and official WhatsApp Business number',
            'Serviceable neighbourhoods, pincodes, delivery fees, and time slots',
            'Real product photography from the shop counter and custom brand story',
          ].map((point) => (
            <li key={point} className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-ocean shrink-0 mt-0.5" aria-hidden="true" />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
