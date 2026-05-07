'use client';

import { Activity, Heart, Brain, TrendingUp, MessageCircle, User, Sparkles, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { useConversations } from '@/hooks/useConversations';

export default function DashboardPage() {
  const { user } = useAuth();
  const { conversations } = useConversations();

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const stats = [
    { label: 'Health Score', value: '85%', change: '+5%', icon: Activity, positive: true },
    { label: 'Heart Rate', value: '72 bpm', change: '-2%', icon: Heart, positive: false },
    { label: 'Stress Level', value: 'Low', change: '-15%', icon: Brain, positive: true },
    { label: 'Wellness', value: '+12%', change: '+12%', icon: TrendingUp, positive: true },
  ];

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - new Date(date).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  return (
    <div className="max-w-6xl mx-auto">
      {/* Greeting */}
      <div className="mb-10 lg:mb-12">
        <h1 className="text-3xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
          {greeting()}, {user?.name?.split(' ')[0] || 'there'} 👋
        </h1>
        <p className="mt-2 text-base" style={{ color: 'var(--text-secondary)' }}>
          Here&apos;s your health overview for{' '}
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div
              key={idx}
              className="card card-hover p-6 animate-fade-in-up"
              style={{ animationDelay: `${idx * 0.05}s` }}
            >
              <div className="flex items-center justify-between mb-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: 'var(--bg-tertiary)' }}
                >
                  <Icon className="w-5 h-5" style={{ color: 'var(--text-link)' }} />
                </div>
                <span
                  className="text-xs font-semibold px-2 py-0.5 rounded-full"
                  style={{
                    background: stat.positive ? 'var(--badge-low-bg)' : 'var(--badge-high-bg)',
                    color: stat.positive ? 'var(--badge-low-text)' : 'var(--badge-high-text)',
                  }}
                >
                  {stat.change}
                </span>
              </div>
              <div className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
                {stat.value}
              </div>
              <div className="text-sm mt-0.5" style={{ color: 'var(--text-tertiary)' }}>
                {stat.label}
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="grid sm:grid-cols-2 gap-6 mb-12">
        <Link href="/dashboard/chat" className="card card-hover p-8 group block">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
              Start New Chat
            </h3>
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: 'var(--bg-tertiary)' }}
            >
              <MessageCircle className="w-5 h-5" style={{ color: 'var(--text-link)' }} />
            </div>
          </div>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Describe your symptoms or ask any health question
          </p>
          <div
            className="flex items-center gap-1 mt-3 text-sm font-medium group-hover:gap-2 transition-all"
            style={{ color: 'var(--text-link)' }}
          >
            Start chatting <ArrowRight className="w-4 h-4" />
          </div>
        </Link>

        <Link href="/dashboard/profile" className="card card-hover p-8 group block">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
              Update Profile
            </h3>
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: 'var(--bg-tertiary)' }}
            >
              <User className="w-5 h-5" style={{ color: 'var(--text-link)' }} />
            </div>
          </div>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Keep your health metrics updated for better insights
          </p>
          <div
            className="flex items-center gap-1 mt-3 text-sm font-medium group-hover:gap-2 transition-all"
            style={{ color: 'var(--text-link)' }}
          >
            View profile <ArrowRight className="w-4 h-4" />
          </div>
        </Link>
      </div>

      {/* Health Tip */}
      <div
        className="card p-8 mb-12"
        style={{
          background: 'var(--gradient-hero)',
          borderColor: 'var(--border-primary)',
        }}
      >
        <div className="flex items-start gap-5">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: 'var(--gradient-accent)' }}
          >
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
              💡 Ayurvedic Tip of the Day
            </h3>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              Start your morning with a glass of warm water with lemon and a pinch of turmeric. This
              ancient Ayurvedic practice helps boost digestion, kickstart metabolism, and support your
              immune system naturally.
            </p>
          </div>
        </div>
      </div>

      {/* Recent Conversations */}
      <div className="card overflow-hidden">
        <div
          className="px-8 py-5 flex items-center justify-between"
          style={{ borderBottom: '1px solid var(--card-border)' }}
        >
          <h2 className="font-semibold" style={{ color: 'var(--text-primary)' }}>
            Recent Conversations
          </h2>
          <Link
            href="/dashboard/chat"
            className="text-sm font-medium hover:underline"
            style={{ color: 'var(--text-link)' }}
          >
            View all
          </Link>
        </div>
        <div>
          {conversations.length === 0 ? (
            <div className="px-6 py-8 text-center">
              <p className="text-sm" style={{ color: 'var(--text-tertiary)' }}>
                No conversations yet. Start a chat to get personalized health guidance!
              </p>
            </div>
          ) : (
            conversations.slice(0, 5).map((conv, idx) => (
              <Link
                key={conv.id}
                href="/dashboard/chat"
                className="flex items-center justify-between px-8 py-5 transition-colors"
                style={{ borderBottom: idx < Math.min(conversations.length, 5) - 1 ? '1px solid var(--card-border)' : 'none' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'var(--bg-tertiary)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent';
                }}
              >
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-sm truncate" style={{ color: 'var(--text-primary)' }}>
                    {conv.title}
                  </p>
                  <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--text-tertiary)' }}>
                    {conv.messages.length} message{conv.messages.length !== 1 ? 's' : ''}
                  </p>
                </div>
                <span className="text-xs flex-shrink-0 ml-4" style={{ color: 'var(--text-tertiary)' }}>
                  {formatTime(conv.updatedAt)}
                </span>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}