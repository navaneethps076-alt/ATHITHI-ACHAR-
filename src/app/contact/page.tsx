'use client';

import { FormEvent, useState } from 'react';
import { Clock, Mail, MapPin, MessageSquareText, Phone, Send } from 'lucide-react';
import WhatsAppButton, { WhatsAppIcon, WHATSAPP_DIRECT_LINK, WHATSAPP_NUMBER } from '@/components/WhatsAppButton';
import { useToast } from '@/context/ToastContext';
import { isRequired, isValidEmail, isValidPhone } from '@/lib/validations';

export default function ContactPage() {
  const { showToast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [error, setError] = useState('');

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isRequired(form.name, 2) || !isValidEmail(form.email) || !isValidPhone(form.phone) || !isRequired(form.subject, 3) || !isRequired(form.message, 10)) {
      setError('Please complete all fields with valid details.');
      return;
    }
    setError('');
    showToast('Message received. We will get back to you soon!');
    setForm({ name: '', email: '', phone: '', subject: '', message: '' });
  }

  return (
    <>
      <section className="bg-primary py-14 text-on-primary sm:py-16">
        <div className="mx-auto max-w-7xl px-gutter-md sm:px-gutter-lg">
          <span className="font-label text-label-lg uppercase tracking-[0.2em] text-primary-container">We’d Love to Hear From You</span>
          <h1 className="mt-2 font-headline text-display-md">Get in Touch</h1>
          <p className="mt-gutter-sm max-w-2xl font-body text-body-lg text-primary-container">
            Questions about an order, a recipe, or bulk purchases? Drop us a note.
          </p>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-gutter-xl px-gutter-md py-section sm:px-gutter-lg lg:grid-cols-12">
        <div className="flex flex-col gap-gutter-lg lg:col-span-5">
          <div className="rounded-lg border border-outline-variant bg-surface p-gutter-lg">
            <h2 className="mb-gutter-md font-headline text-title-lg">Contact Information</h2>
            <div className="flex flex-col gap-gutter-md">
              {[
                { icon: MapPin, title: 'Address', value: 'Configure in Admin Settings' },
                { icon: Phone, title: 'Phone', value: 'Configure in Admin Settings' },
                { icon: Mail, title: 'Email', value: 'Configure in Admin Settings' },
                { icon: Clock, title: 'Business Hours', value: 'Mon – Sat, 9:00 AM – 6:00 PM' },
              ].map(({ icon: Icon, title, value }) => (
                <div key={title} className="flex gap-gutter-sm">
                  <Icon className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                  <div>
                    <p className="font-label text-label-md uppercase tracking-wider text-outline">{title}</p>
                    <p className="font-body text-body-md">{value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div id="whatsapp-contact" className="rounded-lg border border-outline-variant bg-surface p-gutter-lg">
            <h2 className="mb-gutter-md font-headline text-title-lg">WhatsApp</h2>
            <div className="flex gap-gutter-sm">
              <WhatsAppIcon className="mt-0.5 h-5 w-5 shrink-0 text-[#25D366]" />
              <div className="min-w-0">
                <p className="font-label text-label-md uppercase tracking-wider text-outline">WhatsApp</p>
                <p className="font-body text-body-md">{WHATSAPP_NUMBER}</p>
                <a
                  href={WHATSAPP_DIRECT_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="break-all font-body text-body-sm text-primary hover:underline"
                >
                  {WHATSAPP_DIRECT_LINK}
                </a>
                <div className="mt-gutter-md">
                  <WhatsAppButton variant="inline" />
                </div>
              </div>
            </div>
          </div>
          <div className="rounded-lg bg-primary-container p-gutter-lg">
            <MessageSquareText className="mb-gutter-sm h-7 w-7 text-primary" aria-hidden="true" />
            <h3 className="font-headline text-title-md text-primary-deep">Bulk & Gifting Orders</h3>
            <p className="mt-1 font-body text-body-md text-on-surface-variant">For corporate gifting or large orders, mention the quantity in your message and we’ll get back with a custom quote.</p>
          </div>
        </div>

        <form onSubmit={submit} className="rounded-lg border border-outline-variant bg-surface p-gutter-lg lg:col-span-7">
          <h2 className="mb-gutter-md font-headline text-title-lg">Send a Message</h2>
          <div className="grid gap-gutter-md sm:grid-cols-2">
            <label>
              <span className="mb-1 block font-label text-label-md uppercase tracking-wider text-outline">Name</span>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded border border-outline-variant px-4 py-2.5 font-body text-body-md" />
            </label>
            <label>
              <span className="mb-1 block font-label text-label-md uppercase tracking-wider text-outline">Email</span>
              <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded border border-outline-variant px-4 py-2.5 font-body text-body-md" />
            </label>
            <label>
              <span className="mb-1 block font-label text-label-md uppercase tracking-wider text-outline">Phone</span>
              <input inputMode="numeric" maxLength={10} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, '') })} className="w-full rounded border border-outline-variant px-4 py-2.5 font-body text-body-md" />
            </label>
            <label>
              <span className="mb-1 block font-label text-label-md uppercase tracking-wider text-outline">Subject</span>
              <input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="w-full rounded border border-outline-variant px-4 py-2.5 font-body text-body-md" />
            </label>
            <label className="sm:col-span-2">
              <span className="mb-1 block font-label text-label-md uppercase tracking-wider text-outline">Message</span>
              <textarea rows={6} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="w-full rounded border border-outline-variant px-4 py-2.5 font-body text-body-md" />
            </label>
          </div>
          {error && <p role="alert" className="mt-gutter-md font-body text-body-sm text-primary">{error}</p>}
          <button type="submit" className="mt-gutter-lg inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3 font-label text-label-lg text-on-primary hover:bg-primary-deep">
            <Send className="h-4 w-4" aria-hidden="true" /> Send Message
          </button>
        </form>
      </div>
    </>
  );
}
