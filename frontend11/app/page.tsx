'use client';

import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen" style={{ background: 'var(--bg-primary)' }}>
      {/* Navigation */}
      <nav className="w-full relative z-10 px-6 py-6 lg:px-12 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center shadow-sm"
            style={{ background: 'var(--gradient-primary)' }}
          >
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span className="font-semibold text-lg tracking-tight" style={{ color: 'var(--text-primary)' }}>
            AyuraMind
          </span>
        </div>
        <div className="flex items-center gap-6">
          <Link
            href="/about"
            className="text-sm font-medium transition-colors hover:opacity-70"
            style={{ color: 'var(--text-primary)' }}
          >
            About
          </Link>
          <Link
            href="/auth/login"
            className="text-sm font-medium transition-colors hover:opacity-70"
            style={{ color: 'var(--text-secondary)' }}
          >
            Sign In
          </Link>
          <Link
            href="/auth/register"
            className="btn btn-primary btn-sm px-5"
            style={{ borderRadius: '9999px' }}
          >
            Start Free
          </Link>
        </div>
      </nav>

      {/* Main Centered Content */}
      <main className="flex-1 flex flex-col items-center justify-center w-full px-6 text-center">
        <div className="max-w-3xl w-full flex flex-col items-center animate-fade-in-up">
          <div
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide uppercase mb-8"
            style={{
              background: 'color-mix(in srgb, var(--text-link) 8%, transparent)',
              color: 'var(--text-link)',
            }}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Your AI Health Assistant
          </div>
          
          <h1
            className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight mb-8 leading-[1.1]"
            style={{ color: 'var(--text-primary)' }}
          >
            Clarity for your <br className="hidden sm:block" />
            health journey.
          </h1>
          
          <p
            className="text-lg sm:text-xl max-w-xl mx-auto mb-12 font-medium"
            style={{ color: 'var(--text-secondary)' }}
          >
            A minimal, intelligent space designed to support you with 
            modern medicine and Ayurvedic wisdom.
          </p>
          
          <div className="flex items-center gap-4">
            <Link
              href="/auth/register"
              className="btn btn-primary btn-lg px-8 shadow-md hover:shadow-lg transition-all hover:-translate-y-0.5"
              style={{ borderRadius: '9999px' }}
            >
              Get Started
              <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </div>
        </div>
      </main>

      {/* Minimal Footer */}
      <footer className="w-full px-6 py-6 lg:px-12 flex justify-between items-center text-xs" style={{ color: 'var(--text-tertiary)' }}>
        <p>© {new Date().getFullYear()} AyuraMind Inc.</p>
        <div className="flex gap-6">
          <Link href="#" className="hover:opacity-70 transition-opacity">Privacy</Link>
          <Link href="#" className="hover:opacity-70 transition-opacity">Terms</Link>
        </div>
      </footer>
    </div>
  );
}