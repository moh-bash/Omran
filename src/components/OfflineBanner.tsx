'use client';

import { WifiOff } from 'lucide-react';
import { usePWA } from '@/src/hooks/usePWA';

export function OfflineBanner() {
  const { isOnline } = usePWA();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="no-print fixed bottom-20 lg:bottom-5 left-4 right-4 sm:right-auto sm:w-auto z-40 inline-flex items-center justify-center gap-2 rounded-xl bg-amber-600 text-white px-4 py-2.5 text-xs font-medium shadow-lg"
    >
      <WifiOff className="w-4 h-4 shrink-0" />
      <span>وضع عدم الاتصال — يتم عرض الصفحات والصور المحفوظة</span>
    </div>
  );
}
