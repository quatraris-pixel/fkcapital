'use client';

import { Toaster } from '@/components/ui/Toaster';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { Footer } from '@/components/layout/Footer';
import { applyDensity } from '@/lib/density';
import { applyTheme } from '@/lib/theme';
import { useEffect } from 'react';
import { ShortcutsHelp } from '@/components/ui/ShortcutsHelp';

export function AppShell({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    applyDensity();
    applyTheme();
  }, []);
  return (
    <>
      <ErrorBoundary>{children}</ErrorBoundary>
      <Footer />
      <Toaster />
      <ShortcutsHelp />
    </>
  );
}
