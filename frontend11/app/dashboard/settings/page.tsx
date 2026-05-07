'use client';

import { useState } from 'react';
import { Bell, Moon, Mail, Key, Shield, ChevronRight, AlertTriangle } from 'lucide-react';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { toast } from 'sonner';

export default function SettingsPage() {
  const [pushNotifications, setPushNotifications] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
          Settings
        </h1>
        <p className="mt-1" style={{ color: 'var(--text-secondary)' }}>
          Manage your account preferences and app settings
        </p>
      </div>

      <div className="space-y-5">
        {/* Appearance */}
        <div className="card">
          <div
            className="px-6 py-4"
            style={{ borderBottom: '1px solid var(--card-border)', background: 'var(--bg-tertiary)' }}
          >
            <h2 className="font-semibold" style={{ color: 'var(--text-primary)' }}>
              Appearance
            </h2>
          </div>
          <div className="p-6">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Moon className="w-4 h-4" style={{ color: 'var(--text-tertiary)' }} />
                  <span className="font-medium text-sm" style={{ color: 'var(--text-primary)' }}>
                    Theme
                  </span>
                </div>
                <p className="text-sm" style={{ color: 'var(--text-tertiary)' }}>
                  Choose between light, dark, or system default
                </p>
              </div>
              <ThemeToggle />
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="card">
          <div
            className="px-6 py-4"
            style={{ borderBottom: '1px solid var(--card-border)', background: 'var(--bg-tertiary)' }}
          >
            <h2 className="font-semibold" style={{ color: 'var(--text-primary)' }}>
              Notifications
            </h2>
          </div>
          <div className="p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Bell className="w-4 h-4" style={{ color: 'var(--text-tertiary)' }} />
                  <span className="font-medium text-sm" style={{ color: 'var(--text-primary)' }}>
                    Push Notifications
                  </span>
                </div>
                <p className="text-sm" style={{ color: 'var(--text-tertiary)' }}>
                  Receive health insights and daily reminders
                </p>
              </div>
              <button
                onClick={() => {
                  setPushNotifications(!pushNotifications);
                  toast.success(pushNotifications ? 'Push notifications disabled' : 'Push notifications enabled');
                }}
                className={`toggle ${pushNotifications ? 'active' : ''}`}
              />
            </div>

            <div
              className="w-full h-px"
              style={{ background: 'var(--card-border)' }}
            />

            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Mail className="w-4 h-4" style={{ color: 'var(--text-tertiary)' }} />
                  <span className="font-medium text-sm" style={{ color: 'var(--text-primary)' }}>
                    Email Notifications
                  </span>
                </div>
                <p className="text-sm" style={{ color: 'var(--text-tertiary)' }}>
                  Weekly health summaries and wellness tips
                </p>
              </div>
              <button
                onClick={() => {
                  setEmailNotifications(!emailNotifications);
                  toast.success(emailNotifications ? 'Email notifications disabled' : 'Email notifications enabled');
                }}
                className={`toggle ${emailNotifications ? 'active' : ''}`}
              />
            </div>
          </div>
        </div>

        {/* Account */}
        <div className="card overflow-hidden">
          <div
            className="px-6 py-4"
            style={{ borderBottom: '1px solid var(--card-border)', background: 'var(--bg-tertiary)' }}
          >
            <h2 className="font-semibold" style={{ color: 'var(--text-primary)' }}>
              Account
            </h2>
          </div>
          <div>
            <button
              className="w-full px-6 py-4 flex items-center justify-between transition-colors"
              style={{ borderBottom: '1px solid var(--card-border)' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'var(--bg-tertiary)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'transparent';
              }}
              onClick={() => toast.info('Change password functionality coming soon')}
            >
              <div className="flex items-center gap-3">
                <Key className="w-4 h-4" style={{ color: 'var(--text-tertiary)' }} />
                <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                  Change Password
                </span>
              </div>
              <ChevronRight className="w-4 h-4" style={{ color: 'var(--text-tertiary)' }} />
            </button>

            <button
              className="w-full px-6 py-4 flex items-center justify-between transition-colors"
              style={{ borderBottom: '1px solid var(--card-border)' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'var(--bg-tertiary)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'transparent';
              }}
              onClick={() => toast.info('Email preferences coming soon')}
            >
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4" style={{ color: 'var(--text-tertiary)' }} />
                <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                  Email Preferences
                </span>
              </div>
              <ChevronRight className="w-4 h-4" style={{ color: 'var(--text-tertiary)' }} />
            </button>
          </div>
        </div>

        {/* Danger Zone */}
        <div
          className="card overflow-hidden"
          style={{ borderColor: 'rgba(239, 68, 68, 0.2)' }}
        >
          <div
            className="px-6 py-4"
            style={{
              borderBottom: '1px solid rgba(239, 68, 68, 0.15)',
              background: 'var(--badge-high-bg)',
            }}
          >
            <h2 className="font-semibold" style={{ color: 'var(--badge-high-text)' }}>
              Danger Zone
            </h2>
          </div>
          <div className="p-6">
            {!showDeleteConfirm ? (
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                    Delete Account
                  </p>
                  <p className="text-sm" style={{ color: 'var(--text-tertiary)' }}>
                    Permanently delete your account and all data
                  </p>
                </div>
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="btn btn-danger btn-sm"
                >
                  <Shield className="w-4 h-4" />
                  Delete
                </button>
              </div>
            ) : (
              <div
                className="p-4 rounded-xl"
                style={{
                  background: 'var(--badge-high-bg)',
                  border: '1px solid rgba(239, 68, 68, 0.2)',
                }}
              >
                <div className="flex items-start gap-3 mb-4">
                  <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: 'var(--color-danger)' }} />
                  <div>
                    <p className="font-medium text-sm" style={{ color: 'var(--badge-high-text)' }}>
                      Are you sure? This action is irreversible.
                    </p>
                    <p className="text-xs mt-1" style={{ color: 'var(--text-tertiary)' }}>
                      All your health data, conversations, and settings will be permanently deleted.
                    </p>
                  </div>
                </div>
                <div className="flex gap-2 justify-end">
                  <button
                    onClick={() => setShowDeleteConfirm(false)}
                    className="btn btn-secondary btn-sm"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      toast.error('Account deletion is not available in this version');
                      setShowDeleteConfirm(false);
                    }}
                    className="btn btn-danger btn-sm"
                  >
                    Delete Account
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}