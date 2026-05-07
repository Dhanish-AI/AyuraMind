'use client';

import { ThemeProvider } from '@/components/ThemeProvider';
import { ConversationsProvider } from '@/hooks/useConversations';
import { Toaster } from 'sonner';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <ConversationsProvider>
        {children}
        <Toaster
          position="top-right"
          richColors
          closeButton
          toastOptions={{
            className: '!bg-[var(--card-bg)] !text-[var(--text-primary)] !border-[var(--card-border)]',
          }}
        />
      </ConversationsProvider>
    </ThemeProvider>
  );
}
