import { BadgeCheck, CookingPot, Leaf } from 'lucide-react';

const features = [
  { icon: Leaf, title: 'Quality Ingredients', subtitle: 'No Preservatives' },
  { icon: BadgeCheck, title: 'Authentic Kerala Taste', subtitle: 'Handcrafted' },
  { icon: CookingPot, title: 'Carefully Prepared', subtitle: 'Traditional Recipe' },
];

export default function TrustFeatures() {
  return (
    <section className="relative z-20 -mt-10 px-gutter-md sm:px-gutter-lg">
      <div className="mx-auto max-w-5xl rounded-2xl border border-dark-surface bg-brand-black px-gutter-lg py-5 text-on-brand-black shadow-2xl">
        <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-3 sm:divide-x sm:divide-dark-surface">
          {features.map(({ icon: Icon, title, subtitle }) => (
            <div key={title} className="flex items-center justify-center gap-gutter-sm px-gutter-sm">
              <Icon className="h-8 w-8 shrink-0 text-on-brand-black" aria-hidden="true" />
              <div>
                <p className="font-title text-title-md text-on-brand-black">{title}</p>
                <p className="font-body text-body-md text-outline-variant">{subtitle}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
