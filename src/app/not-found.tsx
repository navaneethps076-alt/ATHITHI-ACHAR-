import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center px-gutter-md text-center">
      <p className="font-label text-label-lg uppercase tracking-[0.2em] text-primary">404</p>
      <h1 className="mt-gutter-sm font-headline text-headline-lg">This pickle jar is missing</h1>
      <p className="mt-gutter-sm font-body text-body-lg text-on-surface-variant">The page or product you were looking for could not be found.</p>
      <Link href="/shop" className="mt-gutter-lg rounded-full bg-primary px-7 py-3 font-label text-label-lg text-on-primary hover:bg-primary-deep">Browse All Pickles</Link>
    </div>
  );
}
