import { useState } from 'react';
import toast from 'react-hot-toast';
import { Clock, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { InstagramIcon } from '../../components/common/BrandIcons';
import { useStore } from '../../hooks/useStore';
import { buildWhatsAppQuickUrl } from '../../utils/whatsapp';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import Input from '../../components/common/Input';

export default function ContactPage() {
  const { state } = useStore();
  const { business } = state;

  const [form, setForm] = useState({ name: '', phone: '', message: '' });
  const [errors, setErrors] = useState({});

  const validate = (nextForm = form) => {
    const errs = {};
    if (!nextForm.name.trim()) errs.name = 'Please enter your name.';
    if (!/^\d{10}$/.test(nextForm.phone.replace(/\D/g, ''))) {
      errs.phone = 'Enter a valid 10-digit mobile number.';
    }
    if (nextForm.message.trim().length < 6) {
      errs.message = 'Please enter a brief message (at least 6 characters).';
    }
    return errs;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const text = `Hi ${business.name}!\nEnquiry from: ${form.name.trim()} (${form.phone.trim()})\nMessage: ${form.message.trim()}\n(Demo Contact Form)`;
    const url = buildWhatsAppQuickUrl(text, business.whatsappNumber);
    toast.success('Opening WhatsApp enquiry...');
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
      <div>
        <Badge variant="coral">Demo Contact Details</Badge>
        <h1 className="text-3xl font-extrabold text-ink mt-2">Contact {business.name}</h1>
        <p className="text-sm text-muted mt-1 max-w-2xl">
          {business.demoNotice}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-4">
          <Card className="space-y-4">
            <h2 className="text-lg font-bold text-ink">Store Information (Demo)</h2>
            <ul className="space-y-3 text-sm text-ink/85">
              <li className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-ocean shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <p className="font-semibold">Phone</p>
                  <p className="text-muted">{business.phoneDisplay}</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-ocean shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <p className="font-semibold">Email</p>
                  <p className="text-muted">{business.email}</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-ocean shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <p className="font-semibold">Address</p>
                  <p className="text-muted">{business.address}</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-ocean shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <p className="font-semibold">Hours</p>
                  <p className="text-muted">{business.hours}</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <InstagramIcon className="w-4 h-4 text-ocean shrink-0 mt-1" />
                <div>
                  <p className="font-semibold">Instagram</p>
                  <a
                    href={business.social.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-ocean font-semibold hover:underline"
                  >
                    {business.social.instagramHandle}
                  </a>
                </div>
              </li>
            </ul>

            <a
              href={buildWhatsAppQuickUrl(
                `Hi ${business.name}! Quick question from your demo website.`,
                business.whatsappNumber
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="block pt-2"
            >
              <Button variant="secondary" fullWidth leftIcon={MessageCircle}>
                Message Directly on WhatsApp
              </Button>
            </a>
          </Card>
        </div>

        <div className="lg:col-span-7">
          <Card>
            <h2 className="text-lg font-bold text-ink mb-1">Send a WhatsApp Enquiry</h2>
            <p className="text-xs text-muted mb-5">
              This static demo formats your message and opens WhatsApp — no backend database or SMS is triggered.
            </p>
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <Input
                label="Your Name"
                name="name"
                autocomplete="name"
                required
                value={form.name}
                error={errors.name}
                onChange={(e) => {
                  const val = e.target.value;
                  setForm((f) => ({ ...f, name: val }));
                  if (errors.name) setErrors((err) => ({ ...err, name: '' }));
                }}
              />
              <Input
                label="Mobile Number"
                name="phone"
                type="tel"
                inputMode="numeric"
                autocomplete="tel"
                required
                hint="10-digit Indian mobile number"
                value={form.phone}
                error={errors.phone}
                onChange={(e) => {
                  const val = e.target.value;
                  setForm((f) => ({ ...f, phone: val }));
                  if (errors.phone) setErrors((err) => ({ ...err, phone: '' }));
                }}
              />
              <Input
                label="Enquiry / Custom Cut Request"
                name="message"
                multiline
                rows={4}
                required
                placeholder="Ask about today's catch, bulk party trays, or delivery areas..."
                value={form.message}
                error={errors.message}
                onChange={(e) => {
                  const val = e.target.value;
                  setForm((f) => ({ ...f, message: val }));
                  if (errors.message) setErrors((err) => ({ ...err, message: '' }));
                }}
              />
              <Button type="submit" variant="primary" size="lg" rightIcon={Send}>
                Send via WhatsApp
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
