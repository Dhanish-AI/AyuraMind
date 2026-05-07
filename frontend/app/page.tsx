'use client';

import Link from 'next/link';
import { Shield, Brain, Heart, Activity, ArrowRight, MessageCircle, User, CheckCircle, Sparkles, Clock, Award, TrendingUp } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-xl text-gray-900">AyuraMind</span>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/dashboard/chat" className="text-gray-600 hover:text-gray-900 transition-colors">
                Chat
              </Link>
              <Link href="/dashboard/profile" className="text-gray-600 hover:text-gray-900 transition-colors">
                Profile
              </Link>
              <Link href="/dashboard/settings" className="text-gray-600 hover:text-gray-900 transition-colors">
                Settings
              </Link>
              <Link
                href="/dashboard/chat"
                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-all shadow-sm"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-50 via-white to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-100 text-primary-700 text-sm font-medium mb-6">
              <Sparkles className="w-4 h-4" />
              AI-Powered Health Assistant
            </div>
            <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 mb-6">
              Your Personal{' '}
              <span className="text-primary-600">Health Companion</span>
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
              Combining modern medicine with 5000 years of Ayurvedic wisdom to provide personalized, 
              holistic health guidance.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/dashboard/chat"
                className="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-all shadow-sm"
              >
                <MessageCircle className="w-5 h-5" />
                Start Chatting
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/dashboard/profile"
                className="inline-flex items-center gap-2 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all"
              >
                <User className="w-5 h-5" />
                Create Profile
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Indicators */}
      <section className="border-t border-b border-gray-200 bg-gray-50 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap justify-center items-center gap-8 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-primary-600" />
              <span>HIPAA Compliant</span>
            </div>
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-primary-600" />
              <span>End-to-End Encrypted</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-primary-600" />
              <span>Clinically Validated</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Enterprise-Grade Features</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Everything you need for professional health management in one platform
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Brain,
                title: "AI-Powered Insights",
                description: "Advanced machine learning models trained on medical literature",
                color: "text-primary-600"
              },
              {
                icon: Heart,
                title: "Personalized Care",
                description: "Tailored recommendations based on your unique health profile",
                color: "text-primary-600"
              },
              {
                icon: Activity,
                title: "Health Tracking",
                description: "Monitor vital signs and health metrics over time",
                color: "text-primary-600"
              }
            ].map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <div key={idx} className="p-6 border border-gray-200 rounded-xl hover:shadow-md transition-all">
                  <div className="w-12 h-12 bg-primary-50 rounded-lg flex items-center justify-center mb-4">
                    <Icon className={`w-6 h-6 ${feature.color}`} />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{feature.title}</h3>
                  <p className="text-gray-600">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-primary-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 text-center">
            {[
              { value: "98%", label: "User Satisfaction", icon: TrendingUp },
              { value: "<5s", label: "Avg Response Time", icon: Clock },
              { value: "5000+", label: "Years of Wisdom", icon: Award },
              { value: "24/7", label: "Always Available", icon: Clock }
            ].map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <div key={idx}>
                  <Icon className="w-8 h-8 mx-auto mb-2 text-white/80" />
                  <div className="text-3xl font-bold text-white mb-1">{stat.value}</div>
                  <div className="text-white/80">{stat.label}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto text-center px-4">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Ready to transform your health journey?</h2>
          <p className="text-gray-600 text-lg mb-8">
            Join thousands of users who trust AyuraMind for personalized health guidance
          </p>
          <Link
            href="/dashboard/chat"
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-all"
          >
            Get Started Free
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}

// Lock icon component
function Lock({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
      <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
    </svg>
  );
}