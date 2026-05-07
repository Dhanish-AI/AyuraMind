'use client';

import { Activity, Heart, Brain, TrendingUp, MessageCircle, User } from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
  const stats = [
    { label: 'Health Score', value: '85%', change: '+5%', icon: Activity, color: 'text-primary-600' },
    { label: 'Heart Rate', value: '72 bpm', change: '-2%', icon: Heart, color: 'text-rose-500' },
    { label: 'Stress Level', value: 'Low', change: '-15%', icon: Brain, color: 'text-emerald-500' },
    { label: 'Wellness', value: '+12%', change: '+12%', icon: TrendingUp, color: 'text-primary-600' },
  ];

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">Welcome back! Here's your health overview</p>
      </div>

      {/* Stats Grid */}
      <div className="grid md:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div key={idx} className="bg-white border border-gray-200 rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 bg-gray-50 rounded-lg flex items-center justify-center">
                  <Icon className={`w-5 h-5 ${stat.color}`} />
                </div>
                <span className={`text-sm font-medium ${
                  stat.change.startsWith('+') ? 'text-emerald-600' : 'text-rose-600'
                }`}>
                  {stat.change}
                </span>
              </div>
              <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
              <div className="text-sm text-gray-600 mt-1">{stat.label}</div>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <Link
          href="/dashboard/chat"
          className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-md transition-all"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Start New Chat</h3>
            <div className="w-8 h-8 bg-primary-50 rounded-lg flex items-center justify-center">
              <MessageCircle className="w-4 h-4 text-primary-600" />
            </div>
          </div>
          <p className="text-gray-600">Describe your symptoms or ask any health question</p>
        </Link>

        <Link
          href="/dashboard/profile"
          className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-md transition-all"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Update Profile</h3>
            <div className="w-8 h-8 bg-primary-50 rounded-lg flex items-center justify-center">
              <User className="w-4 h-4 text-primary-600" />
            </div>
          </div>
          <p className="text-gray-600">Keep your health metrics up to date for better insights</p>
        </Link>
      </div>

      {/* Recent Activity */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Recent Conversations</h2>
        </div>
        <div className="divide-y divide-gray-200">
          {[1, 2, 3].map((i) => (
            <div key={i} className="px-6 py-4 hover:bg-gray-50 transition-colors">
              <div className="flex justify-between items-start mb-1">
                <span className="font-medium text-gray-900">Health Checkup Query</span>
                <span className="text-sm text-gray-500">2 hours ago</span>
              </div>
              <p className="text-sm text-gray-600">I've been experiencing headaches for the past few days...</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}