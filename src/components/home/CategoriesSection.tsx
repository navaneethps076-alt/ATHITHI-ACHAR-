import Link from 'next/link';
import { Beef, Fish, Leaf, Sparkles } from 'lucide-react';

const cards = [
  { name: 'Classic Vegetarian', image: '/images/mango-pickle.png', href: '/shop?category=Vegetarian', icon: Leaf, blurb: 'Mango, Lemon, Garlic & more' },
  { name: 'Coastal Non-Veg', image: '/images/prawn-pickle.png', href: '/shop?category=Non-Vegetarian', icon: Fish, blurb: 'Prawn, Fish & Beef' },
  { name: 'Tender Mango Special', image: '/images/tender-mango-pickle.png', href: '/shop?q=Tender', icon: Sparkles, blurb: 'A seasonal favourite' },
  { name: 'Beetroot & Dates', image: '/images/beetroot-pickle.png', href: '/shop?q=Beetroot', icon: Beef, blurb: 'Sweet, earthy & tangy' },
];

export default function CategoriesSection() {
  return (
    <section className="mx-auto max-w-7xl px-gutter-md py-section sm:px-gutter-lg">
      <div className="mb-gutter-xl">
        <span className="font-label text-label-lg uppercase tracking-[0.2em] text-primary">Browse by Craving</span>
        <h2 className="mt-2 font-headline text-headline-xl text-brand-black">Find Your Flavour</h2>
      </div>
      <div className="grid grid-cols-1 gap-gutter-lg sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ name, image, href, icon: Icon, blurb }) => (
          <Link key={name} href={href} className="group overflow-hidden rounded-lg border border-outline-variant bg-surface shadow-sm transition-transform duration-surface-enter hover:-translate-y-1 hover:shadow-md">
            <div className="aspect-[4/3] overflow-hidden bg-surface-container-low">
              <img src={image} alt={name} className="h-full w-full object-cover transition-transform duration-surface-enter group-hover:scale-105" />
            </div>
            <div className="flex items-center justify-between gap-gutter-sm p-gutter-md">
              <div>
                <h3 className="font-headline text-title-md">{name}</h3>
                <p className="font-body text-body-sm text-on-surface-variant">{blurb}</p>
              </div>
              <Icon className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
