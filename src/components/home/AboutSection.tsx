import Link from 'next/link';
import { ArrowRight, BookOpen, Heart, Sparkles } from 'lucide-react';

const pillars = [
  { icon: BookOpen, title: 'Traditional Recipe', subtitle: 'Passed Through Generations' },
  { icon: Sparkles, title: '100% Natural Ingredients', subtitle: 'No Chemicals' },
  { icon: Heart, title: 'Made with Love', subtitle: 'For Your Family' },
];

export default function AboutSection() {
  return (
    <section id="about" className="relative overflow-hidden bg-brand-black py-14 text-on-brand-black lg:py-20">
      <img
        src="/images/about-pickle.png"
        alt="Clay bowl of authentic Kerala pickle with red chillies and spices"
        className="absolute inset-y-0 left-0 hidden h-full w-7/12 object-cover object-left lg:block"
      />
      <div className="absolute inset-0 hidden bg-gradient-to-r from-transparent via-brand-black/90 to-brand-black lg:block" aria-hidden="true" />

      <svg className="pointer-events-none select-none absolute bottom-0 right-4 hidden h-40 w-72 text-outline-variant opacity-25 md:block" viewBox="0 0 320 180" fill="none" aria-hidden="true">
        <path d="M250 150C254 115 262 85 272 58" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M272 58C252 50 236 58 228 70M272 58C258 42 242 40 232 46M272 58C282 40 298 42 308 52M272 58C290 56 304 66 310 80" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M210 150C214 124 220 100 228 78" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M228 78C214 72 200 78 194 86M228 78C236 66 250 68 258 76" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M40 148C85 162 195 162 245 144L232 132H58L40 148Z" stroke="currentColor" strokeWidth="1.6" />
        <path d="M88 132C98 102 182 102 196 132" stroke="currentColor" strokeWidth="1.6" />
        <rect x="116" y="114" width="18" height="12" rx="2" stroke="currentColor" strokeWidth="1.2" />
        <rect x="146" y="114" width="18" height="12" rx="2" stroke="currentColor" strokeWidth="1.2" />
        <path d="M20 164H295M55 172H260" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
      </svg>

      <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-gutter-xl px-gutter-md sm:px-gutter-lg lg:grid-cols-12">
        <div className="lg:col-span-4">
          <img src="/images/about-pickle-mobile.png" alt="Clay bowl of authentic Kerala pickle with red chillies" className="mb-4 h-56 w-full rounded-xl object-cover lg:hidden" />
        </div>

        <div className="flex flex-col items-start gap-gutter-md lg:col-span-4">
          <div className="flex w-full max-w-xs items-center gap-gutter-sm">
            <span className="h-px flex-1 bg-outline" aria-hidden="true" />
            <span className="font-label text-label-sm uppercase tracking-widest text-primary-container">About Us</span>
            <span className="h-px flex-1 bg-outline" aria-hidden="true" />
          </div>
          <h2 className="text-balance font-headline text-headline-lg-mobile text-on-brand-black lg:text-headline-lg">
            A Taste of Tradition in Every Jar.
          </h2>
          <p className="text-pretty font-body text-body-md text-outline-variant">
            At Athithi Achar, we bring you the authentic flavours of Kerala with love, care and tradition.
          </p>
          <Link
            href="/contact"
            className="inline-flex items-center gap-gutter-sm rounded-full border border-on-brand-black/70 bg-brand-black/70 px-6 py-2.5 text-on-brand-black transition-colors duration-state-change hover:border-primary hover:bg-primary"
          >
            <span className="font-label text-label-lg">Know More</span>
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Link>
        </div>

        <div className="flex flex-col gap-gutter-lg lg:col-span-4 lg:border-l lg:border-dark-surface lg:pl-gutter-xl">
          {pillars.map(({ icon: Icon, title, subtitle }) => (
            <div key={title} className="flex items-center gap-gutter-md">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-primary bg-primary/30 text-primary-container">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-title text-title-md text-on-brand-black">{title}</h3>
                <p className="font-body text-body-md text-outline-variant">{subtitle}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
