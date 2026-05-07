'use client';

import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Sidebar } from '@/components/ui/Sidebar';
import { useAuth } from '@/hooks/useAuth';
import { useConversations } from '@/hooks/useConversations';
import { Menu } from 'lucide-react';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const {
    conversations,
    activeId,
    setActiveId,
    createConversation,
    deleteConversation,
    renameConversation,
    searchConversations,
  } = useConversations();
  const [searchQuery, setSearchQuery] = useState('');

  // Auth guard
  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/auth/login');
    }
  }, [user, isLoading, router]);

  // Show loading while checking auth
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen" style={{ background: 'var(--bg-secondary)' }}>
        <div className="flex flex-col items-center gap-4">
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center animate-pulse-slow"
            style={{ background: 'var(--gradient-primary)' }}
          >
            <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 3l1.912 5.813a2 2 0 001.272 1.272L21 12l-5.816 1.915a2 2 0 00-1.272 1.272L12 21l-1.912-5.813a2 2 0 00-1.272-1.272L3 12l5.816-1.915a2 2 0 001.272-1.272L12 3z" />
            </svg>
          </div>
          <p className="text-sm" style={{ color: 'var(--text-tertiary)' }}>Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  const filteredConversations = searchQuery
    ? searchConversations(searchQuery)
    : conversations;

  return (
    <div className="flex h-screen overflow-hidden w-full" style={{ background: 'var(--bg-secondary)' }}>
      <Sidebar
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        conversations={filteredConversations}
        activeConversationId={activeId}
        onSelectConversation={(id) => {
          setActiveId(id);
          if (pathname !== '/dashboard/chat') {
            router.push('/dashboard/chat');
          }
        }}
        onNewConversation={() => {
          createConversation();
          if (pathname !== '/dashboard/chat') {
            router.push('/dashboard/chat');
          }
        }}
        onDeleteConversation={deleteConversation}
        onRenameConversation={renameConversation}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {/* Main content */}
      <main
        className={`flex-1 overflow-auto transition-all duration-300 relative w-full ${
          sidebarOpen ? 'lg:pl-72' : 'lg:pl-[4.5rem]'
        }`}
      >
        {/* Mobile header */}
        <div
          className="lg:hidden sticky top-0 z-10 flex items-center gap-3 px-4 h-14"
          style={{ background: 'var(--bg-primary)', borderBottom: '1px solid var(--border-primary)' }}
        >
          <button
            onClick={() => setSidebarOpen(true)}
            className="btn-icon-sm rounded-lg"
            style={{ color: 'var(--text-secondary)', background: 'transparent' }}
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
            AyuraMind
          </span>
        </div>

        {/* Content area */}
        <div className={pathname?.startsWith('/dashboard/chat') ? 'h-full flex flex-col' : 'p-6 lg:p-8'}>
          {children}
        </div>
      </main>
    </div>
  );
}