import type { SVGProps } from 'react';

export const WHATSAPP_NUMBER = '+91 89432 83711';
export const WHATSAPP_DIRECT_LINK = 'https://wa.me/918943283711';
export const WHATSAPP_MESSAGE = 'Hello ATHITHI ACHAR! I would like to know more about your products.';
export const WHATSAPP_CHAT_URL = `${WHATSAPP_DIRECT_LINK}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;

export function WhatsAppIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" {...props}>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347M12.051 21.785h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.426-20.888C18.778 1.252 15.582 0 12.222 0 5.468 0 0 5.466 0 12.222c0 2.157.567 4.263 1.641 6.112L0 24l6.022-1.576a12.18 12.18 0 0 0 5.972 1.524h.005c6.756 0 12.224-5.466 12.224-12.224 0-3.266-1.268-6.335-3.573-8.641" />
    </svg>
  );
}

export default function WhatsAppButton({ variant = 'floating', className = '' }: { variant?: 'floating' | 'inline'; className?: string }) {
  if (variant === 'inline') {
    return (
      <a
        href={WHATSAPP_CHAT_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 font-label text-label-md text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#20BD5A] hover:shadow-md ${className}`}
      >
        <WhatsAppIcon className="h-4 w-4 text-white" />
        Click to Chat
      </a>
    );
  }

  return (
    <a
      href={WHATSAPP_CHAT_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Chat with ATHITHI ACHAR on WhatsApp at ${WHATSAPP_NUMBER}`}
      title={`Chat on WhatsApp: ${WHATSAPP_NUMBER}`}
      className={`fixed bottom-5 right-5 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] shadow-[0_8px_24px_rgba(0,0,0,0.25)] transition-all duration-200 hover:-translate-y-1 hover:scale-105 hover:bg-[#20BD5A] active:scale-95 sm:bottom-8 sm:right-8 sm:h-14 sm:w-14 ${className}`}
    >
      <WhatsAppIcon className="h-6 w-6 text-white sm:h-7 sm:w-7" />
    </a>
  );
}
