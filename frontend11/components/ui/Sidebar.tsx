'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import {
  LayoutDashboard,
  MessageCircle,
  User,
  Settings,
  LogOut,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Plus,
  Search,
  Trash2,
  Edit2,
  X,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import type { Conversation } from '@/types';

const navItems = [
  { href: '/dashboard/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/dashboard/chat', icon: MessageCircle, label: 'Chat' },
  { href: '/dashboard/profile', icon: User, label: 'Profile' },
  { href: '/dashboard/settings', icon: Settings, label: 'Settings' },
];

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  conversations?: Conversation[];
  activeConversationId?: string | null;
  onSelectConversation?: (id: string) => void;
  onNewConversation?: () => void;
  onDeleteConversation?: (id: string) => void;
  onRenameConversation?: (id: string, title: string) => void;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
}

export function Sidebar({
  isOpen,
  onToggle,
  conversations = [],
  activeConversationId,
  onSelectConversation,
  onNewConversation,
  onDeleteConversation,
  onRenameConversation,
  searchQuery = '',
  onSearchChange,
}: SidebarProps) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [showSearch, setShowSearch] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const isChatPage = pathname?.startsWith('/dashboard/chat');

  const handleRenameSubmit = (convId: string) => {
    if (editingTitle.trim() && onRenameConversation) {
      onRenameConversation(convId, editingTitle.trim());
    }
    setEditingId(null);
  };

  const userInitials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'U';

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - new Date(date).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days < 7) return `${days}d ago`;
    return new Date(date).toLocaleDateString();
  };

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-20 lg:hidden"
          style={{ background: 'var(--bg-overlay)' }}
          onClick={onToggle}
        />
      )}

      <aside
        className={`fixed left-0 top-0 h-full z-30 flex flex-col sidebar-transition ${
          isOpen ? 'w-72' : 'w-[4.5rem]'
        } ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
        style={{
          background: 'var(--sidebar-bg)',
          borderRight: '1px solid var(--sidebar-border)',
        }}
      >
        {/* Header: Logo + Toggle */}
        <div
          className={`flex items-center h-16 flex-shrink-0 transition-all duration-300 ${
            isOpen ? 'justify-between px-4' : 'justify-center px-0'
          }`}
          style={{ borderBottom: '1px solid var(--sidebar-border)' }}
        >
          <div
            className={`flex items-center gap-2.5 overflow-hidden transition-all duration-300 ${
              isOpen ? 'opacity-100 w-auto' : 'opacity-0 w-0'
            }`}
          >
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: 'var(--gradient-primary)' }}
            >
              <Sparkles className="w-[18px] h-[18px] text-white" />
            </div>
            {isOpen && (
              <span className="font-bold text-lg whitespace-nowrap" style={{ color: 'var(--text-primary)' }}>
                AyuraMind
              </span>
            )}
          </div>

          {/* Mobile close */}
          <button
            onClick={onToggle}
            className="btn-icon-sm rounded-lg lg:hidden"
            style={{ color: 'var(--text-secondary)' }}
          >
            <X className="w-5 h-5" />
          </button>

          {/* Desktop toggle */}
          <button
            onClick={onToggle}
            className="btn-icon-sm rounded-lg hidden lg:flex items-center justify-center"
            title={isOpen ? 'Collapse sidebar' : 'Expand sidebar'}
            style={{ color: 'var(--text-tertiary)', background: 'transparent' }}
          >
            {isOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>
        </div>

        {/* New Chat button */}
        {isOpen && isChatPage && (
          <div className="px-3 pt-3">
            <button
              onClick={onNewConversation}
              className="btn btn-primary w-full"
            >
              <Plus className="w-4 h-4" />
              New Chat
            </button>
          </div>
        )}

        {/* Chat history (visible when expanded & on chat page) */}
        {isOpen && isChatPage && (
          <div className="flex flex-col flex-1 min-h-0 px-3 pt-3">
            {/* Search toggle */}
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-tertiary)' }}>
                History
              </span>
              <button
                onClick={() => setShowSearch(!showSearch)}
                className="p-1 rounded-md hover:opacity-80"
                style={{ color: 'var(--text-tertiary)', background: 'transparent' }}
              >
                <Search className="w-3.5 h-3.5" />
              </button>
            </div>

            {showSearch && (
              <input
                type="text"
                placeholder="Search conversations..."
                value={searchQuery}
                onChange={(e) => onSearchChange?.(e.target.value)}
                className="input mb-2 text-xs"
                style={{ padding: '0.375rem 0.625rem', fontSize: '0.8125rem' }}
                autoFocus
              />
            )}

            <div className="flex-1 overflow-y-auto space-y-0.5 -mx-1 px-1">
              {conversations.length === 0 ? (
                <p className="text-xs text-center py-4" style={{ color: 'var(--text-tertiary)' }}>
                  No conversations yet
                </p>
              ) : (
                conversations.map((conv) => (
                  <div
                    key={conv.id}
                    className={`group flex items-center gap-2 px-2.5 py-2 rounded-lg cursor-pointer transition-colors ${
                      activeConversationId === conv.id ? '' : ''
                    }`}
                    style={{
                      background:
                        activeConversationId === conv.id
                          ? 'var(--sidebar-active)'
                          : 'transparent',
                      color:
                        activeConversationId === conv.id
                          ? 'var(--sidebar-active-text)'
                          : 'var(--text-secondary)',
                    }}
                    onMouseEnter={(e) => {
                      if (activeConversationId !== conv.id) {
                        e.currentTarget.style.background = 'var(--sidebar-hover)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (activeConversationId !== conv.id) {
                        e.currentTarget.style.background = 'transparent';
                      }
                    }}
                    onClick={() => onSelectConversation?.(conv.id)}
                  >
                    <MessageCircle className="w-3.5 h-3.5 flex-shrink-0 opacity-60" />
                    <div className="flex-1 min-w-0">
                      {editingId === conv.id ? (
                        <input
                          type="text"
                          className="w-full text-sm font-medium bg-transparent border-b border-[var(--sidebar-border)] outline-none"
                          style={{ color: 'var(--text-primary)' }}
                          value={editingTitle}
                          autoFocus
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) => setEditingTitle(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleRenameSubmit(conv.id);
                            if (e.key === 'Escape') setEditingId(null);
                          }}
                          onBlur={() => handleRenameSubmit(conv.id)}
                        />
                      ) : (
                        <p className="text-sm truncate font-medium">{conv.title}</p>
                      )}
                      <p className="text-xs truncate" style={{ color: 'var(--text-tertiary)' }}>
                        {formatTime(conv.updatedAt)}
                      </p>
                    </div>
                    <div className="opacity-0 group-hover:opacity-100 flex items-center transition-opacity">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingId(conv.id);
                          setEditingTitle(conv.title);
                        }}
                        className="p-1 rounded-md transition-opacity hover:opacity-80"
                        style={{ color: 'var(--text-secondary)', background: 'transparent' }}
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteConversation?.(conv.id);
                        }}
                        className="p-1 rounded-md transition-opacity hover:opacity-80"
                        style={{ color: 'var(--color-danger)', background: 'transparent' }}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Navigation (always visible) */}
        <nav
          className={`px-2 py-3 space-y-0.5 ${isOpen && isChatPage ? '' : 'flex-1'}`}
          style={{ borderTop: isOpen && isChatPage ? '1px solid var(--sidebar-border)' : 'none' }}
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href ||
              (item.href !== '/dashboard/dashboard' && pathname?.startsWith(item.href));
            return (
              <div key={item.href} className="relative sidebar-nav-item group">
                <Link
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                    !isOpen ? 'justify-center' : ''
                  }`}
                  style={{
                    background: isActive ? 'var(--sidebar-active)' : 'transparent',
                    color: isActive ? 'var(--sidebar-active-text)' : 'var(--text-secondary)',
                    borderLeft: isActive ? '3px solid var(--sidebar-active-border)' : '3px solid transparent',
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) e.currentTarget.style.background = 'var(--sidebar-hover)';
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) e.currentTarget.style.background = 'transparent';
                  }}
                >
                  <Icon className="w-5 h-5 flex-shrink-0" />
                  {isOpen && (
                    <span className="text-sm font-medium whitespace-nowrap">{item.label}</span>
                  )}
                </Link>
                {/* Collapsed tooltip */}
                {!isOpen && (
                  <div
                    className="sidebar-tooltip absolute left-16 top-1/2 -translate-y-1/2 px-2 py-1 text-xs rounded-md whitespace-nowrap z-50"
                    style={{
                      background: 'var(--text-primary)',
                      color: 'var(--bg-primary)',
                    }}
                  >
                    {item.label}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* User Footer */}
        <div className="px-2 py-3 flex-shrink-0" style={{ borderTop: '1px solid var(--sidebar-border)' }}>
          <div className={`flex items-center gap-3 px-3 py-2 mb-1 ${!isOpen ? 'justify-center' : ''}`}>
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold text-white"
              style={{ background: 'var(--gradient-accent)' }}
            >
              {userInitials}
            </div>
            {isOpen && (
              <div className="min-w-0">
                <p className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                  {user?.name || 'User'}
                </p>
                <p className="text-xs truncate" style={{ color: 'var(--text-tertiary)' }}>
                  {user?.email || 'user@example.com'}
                </p>
              </div>
            )}
          </div>

          <div className="relative sidebar-nav-item group">
            <button
              onClick={logout}
              className={`flex items-center gap-3 w-full px-3 py-2 rounded-lg transition-colors ${
                !isOpen ? 'justify-center' : ''
              }`}
              style={{ color: 'var(--text-secondary)', background: 'transparent' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = 'var(--color-danger)';
                e.currentTarget.style.background = 'var(--sidebar-hover)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = 'var(--text-secondary)';
                e.currentTarget.style.background = 'transparent';
              }}
            >
              <LogOut className="w-5 h-5 flex-shrink-0" />
              {isOpen && <span className="text-sm font-medium">Logout</span>}
            </button>
            {!isOpen && (
              <div
                className="sidebar-tooltip absolute left-16 top-1/2 -translate-y-1/2 px-2 py-1 text-xs rounded-md whitespace-nowrap z-50"
                style={{
                  background: 'var(--text-primary)',
                  color: 'var(--bg-primary)',
                }}
              >
                Logout
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
