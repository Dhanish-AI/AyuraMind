'use client';

import Link from 'next/link';
import {
  Shield, Brain, Heart, Activity, ArrowRight,
  CheckCircle, Sparkles, Clock, Award, TrendingUp,
  Lock, Star, Zap,
} from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-primary)' }}>
      {/* Navigation */}
      <nav
        className="sticky top-0 z-50 glass"
        style={{ borderBottom: '1px solid var(--border-primary)', background: 'var(--bg-primary)' }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center gap-2.5">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center"
                style={{ background: 'var(--gradient-primary)' }}
              >
                <Sparkles className="w-[18px] h-[18px] text-white" />
              </div>
              <span className="font-bold text-xl" style={{ color: 'var(--text-primary)' }}>
                AyuraMind
              </span>
            </Link>
            <div className="flex items-center gap-6">
              <Link
                href="/about"
                className="text-sm font-medium"
                style={{ color: 'var(--text-primary)' }}
              >
                About
              </Link>
              <Link
                href="/auth/login"
                className="text-sm font-medium"
                style={{ color: 'var(--text-secondary)' }}
              >
                Sign In
              </Link>
              <Link
                href="/auth/register"
                className="btn btn-primary btn-sm"
              >
                Get Started
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero / Intro */}
      <section className="py-32 lg:py-48 text-center flex flex-col justify-center min-h-[70vh]">
        <div className="max-w-4xl mx-auto px-4">
          <h1
            className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-8 leading-[1.1]"
            style={{ color: 'var(--text-primary)' }}
          >
            Ancient Wisdom <br className="hidden sm:block" /> Meets Modern AI
          </h1>
          <p className="text-xl md:text-2xl leading-relaxed max-w-3xl mx-auto font-medium" style={{ color: 'var(--text-secondary)' }}>
            AyuraMind is an intelligent health companion blending the empirical rigor of 
            modern medicine with the holistic principles of Ayurveda, ensuring 5000 years of 
            validated wisdom is accessible to everyone.
          </p>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-32" style={{ background: 'var(--bg-secondary)', borderTop: '1px solid var(--border-primary)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-24">
            <h2 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight" style={{ color: 'var(--text-primary)' }}>
              Enterprise-Grade Health Intelligence
            </h2>
            <p className="max-w-2xl mx-auto text-xl" style={{ color: 'var(--text-secondary)' }}>
              Everything you need for professional health management in one platform.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-12 lg:gap-16">
            {[
              {
                icon: Brain,
                title: 'AI-Powered Insights',
                description: 'Advanced models trained on medical literature providing accurate, contextual health guidance.',
                color: 'var(--color-info)',
              },
              {
                icon: Heart,
                title: 'Personalized Care',
                description: 'Tailored recommendations based on your unique health profile and medical history.',
                color: 'var(--color-danger)',
              },
              {
                icon: Activity,
                title: 'Health Tracking',
                description: 'Monitor vital signs, symptoms, and wellness metrics with comprehensive dashboards.',
                color: 'var(--color-success)',
              },
              {
                icon: Zap,
                title: 'Instant Responses',
                description: 'Get health guidance in seconds, not hours. Available whenever you need it, day or night.',
                color: 'var(--color-warning)',
              },
              {
                icon: Shield,
                title: 'Privacy First',
                description: 'Your health data is encrypted and secure. We never share your information with third parties.',
                color: 'var(--color-accent-600)',
              },
              {
                icon: TrendingUp,
                title: 'Progress Tracking',
                description: 'Track your health journey over time with detailed analytics and improvement insights.',
                color: 'var(--color-primary-600)',
              },
            ].map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <div
                  key={idx}
                  className="card p-10 hover:-translate-y-2 transition-all duration-300 text-center flex flex-col items-center"
                  style={{ background: 'var(--bg-primary)' }}
                >
                  <div
                    className="w-16 h-16 rounded-2xl flex items-center justify-center mb-8"
                    style={{
                      background: `color-mix(in srgb, ${feature.color} 12%, transparent)`,
                    }}
                  >
                    <Icon className="w-8 h-8" style={{ color: feature.color }} />
                  </div>
                  <h3 className="text-2xl font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>
                    {feature.title}
                  </h3>
                  <p className="leading-relaxed text-lg" style={{ color: 'var(--text-secondary)' }}>
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-32 border-t" style={{ borderColor: 'var(--border-primary)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-16 text-center">
            {[
              { value: '98%', label: 'User Satisfaction', icon: TrendingUp },
              { value: '<5s', label: 'Avg Response Time', icon: Clock },
              { value: '5000+', label: 'Years of Wisdom', icon: Award },
              { value: '24/7', label: 'Always Available', icon: Clock },
            ].map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <div key={idx} className="animate-fade-in-up" style={{ animationDelay: `${idx * 0.1}s` }}>
                  <Icon className="w-8 h-8 mx-auto mb-4" style={{ color: 'var(--text-link)' }} />
                  <div className="text-4xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>{stat.value}</div>
                  <div className="text-base" style={{ color: 'var(--text-secondary)' }}>{stat.label}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="py-16" style={{ background: 'var(--bg-tertiary)', borderTop: '1px solid var(--border-primary)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 my-8">
          <div className="flex flex-wrap justify-center items-center gap-12 md:gap-16 text-sm" style={{ color: 'var(--text-secondary)' }}>
            {[
              { icon: Shield, text: 'HIPAA Compliant' },
              { icon: Lock, text: 'End-to-End Encrypted' },
              { icon: CheckCircle, text: 'Clinically Validated' },
              { icon: Star, text: '4.9/5 User Rating' },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-2.5">
                <item.icon className="w-5 h-5" style={{ color: 'var(--text-link)' }} />
                <span className="font-medium text-base">{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
}
