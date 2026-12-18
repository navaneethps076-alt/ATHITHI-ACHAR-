import Link from 'next/link';
import { ArrowRight, Leaf } from 'lucide-react';

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-primary-deep text-on-primary">
      <img
        src="/images/hero-banner.png"
        alt="Athithi Achar luxury Kerala pickle jar surrounded by fresh mangoes, wooden bowl of pickle, and red chillies"
        className="absolute inset-0 h-full w-full object-cover object-right"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-brand-black/80 via-primary-deep/65 to-transparent" aria-hidden="true" />

      <div className="hidden h-28 w-28 rounded-full border border-on-primary/60 bg-brand-black/85 p-1.5 shadow-xl sm:absolute sm:right-8 sm:top-8 sm:flex sm:flex-col lg:right-14">
        <div className="flex h-full w-full flex-col items-center justify-center rounded-full border border-on-primary/50 text-center">
          <Leaf className="h-5 w-5 text-on-primary" aria-hidden="true" />
          <span className="mt-0.5 font-headline text-title-lg leading-none text-on-primary">100%</span>
          <span className="font-label text-label-sm leading-tight text-on-primary/90">Natural</span>
        </div>
      </div>

      <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center px-gutter-md pb-24 pt-14 sm:px-gutter-lg lg:grid-cols-12 lg:pb-28 lg:pt-20">
        <div className="flex flex-col items-center gap-gutter-sm text-center lg:col-span-6">
          <Leaf className="h-9 w-9 text-on-primary/85" aria-hidden="true" />
          <div className="flex w-full max-w-md items-center justify-center gap-gutter-sm">
            <span className="h-px flex-1 bg-on-primary/40" aria-hidden="true" />
            <span className="whitespace-nowrap font-label text-label-sm uppercase tracking-widest text-on-primary">TRADITIONAL • HOMEMADE • PREMIUM</span>
            <span className="h-px flex-1 bg-on-primary/40" aria-hidden="true" />
          </div>
          <h1 className="mt-1 font-display text-display-lg-mobile tracking-wide leading-none text-on-primary lg:text-display-lg">
            ATHITHI
            <span className="mt-1 block text-primary-container">ACHAR</span>
          </h1>
          <p className="mt-1 font-headline italic text-headline-md text-on-primary">Taste Beyond Tradition</p>
          <p className="mt-1 max-w-sm text-pretty font-body text-body-md text-on-primary/90">
            Pure. Natural. Delicious.<br />
            Experience the authentic taste of Kerala in every bite.
          </p>
          <div className="mt-gutter-md flex flex-wrap items-center justify-center gap-gutter-sm">
            <Link
              href="/shop"
              className="inline-flex items-center justify-center gap-gutter-sm rounded-full border border-on-primary/25 bg-primary px-8 py-3 text-on-primary shadow-lg transition-colors duration-state-change hover:bg-primary-deep"
            >
              <span className="font-label text-label-lg">Shop Now</span>
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
