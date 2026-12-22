'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';

interface ToastContextValue {
  showToast: (message: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [message, setMessage] = useState('');
  const [topOffset, setTopOffset] = useState(96);

  useEffect(() => {
    const update = () => {
      const header = document.querySelector('header');
      const headerHeight = header?.getBoundingClientRect().height ?? 80;
      setTopOffset(headerHeight + 12);
    };

    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  const showToast = useCallback((text: string) => {
    setMessage(text);
    window.setTimeout(() => setMessage((current) => (current === text ? '' : current)), 2400);
  }, []);

  const value = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {message && (
        <div
          role="status"
          style={{ top: topOffset }}
          className="fixed right-4 z-50 flex items-center gap-gutter-sm rounded-full border border-primary bg-brand-black px-5 py-3 text-on-brand-black shadow-lg sm:right-6"
        >
          <CheckCircle2 className="h-5 w-5 text-primary" aria-hidden="true" />
          <span className="font-label text-label-lg">{message}</span>
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used within a ToastProvider.');
  return context;
}
