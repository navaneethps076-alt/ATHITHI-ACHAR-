'use client';

import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';

interface ToastContextValue {
  showToast: (message: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [message, setMessage] = useState('');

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
          className="fixed bottom-6 right-6 z-50 flex items-center gap-gutter-sm rounded-full border border-primary bg-brand-black px-5 py-3 text-on-brand-black shadow-lg"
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
