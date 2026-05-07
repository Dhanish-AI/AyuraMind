'use client';

import { useState, useEffect } from 'react';
import {
  User, Activity, Heart, Moon, Plus, Save, Edit2,
  TrendingUp, Droplet, Brain, Coffee, AlertCircle, Trash2,
  Ruler, Weight,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { api } from '@/lib/api';

interface HealthMetric {
  id: string;
  label: string;
  value: string;
  unit: string;
  icon: React.ReactNode;
  placeholder: string;
  disabled?: boolean;
  min?: number;
  max?: number;
}

interface CustomMetric {
  key: string;
  value: string;
  unit: string;
}

const tabs = [
  { id: 'basic', label: 'Basic Info', icon: User },
  { id: 'vitals', label: 'Vital Signs', icon: Heart },
  { id: 'medical', label: 'Medical History', icon: AlertCircle },
  { id: 'lifestyle', label: 'Lifestyle', icon: Coffee },
  { id: 'custom', label: 'Custom Metrics', icon: Plus },
];

export default function ProfilePage() {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState('basic');
  const [allergies, setAllergies] = useState('');
  const [conditions, setConditions] = useState('');

  const userInitials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U';

  const [metrics, setMetrics] = useState<HealthMetric[]>([
    { id: 'age', label: 'Age', value: '32', unit: 'years', icon: <User className="w-4 h-4" />, placeholder: 'e.g., 32', min: 0, max: 120 },
    { id: 'gender', label: 'Gender', value: 'male', unit: '', icon: <User className="w-4 h-4" />, placeholder: 'Select gender' },
    { id: 'height', label: 'Height', value: '175', unit: 'cm', icon: <Ruler className="w-4 h-4" />, placeholder: 'e.g., 175', min: 50, max: 250 },
    { id: 'weight', label: 'Weight', value: '70', unit: 'kg', icon: <Weight className="w-4 h-4" />, placeholder: 'e.g., 70', min: 20, max: 300 },
    { id: 'bmi', label: 'BMI', value: '22.9', unit: 'kg/m²', icon: <TrendingUp className="w-4 h-4" />, placeholder: 'Auto-calculated', disabled: true },
    { id: 'bloodPressureSystolic', label: 'Systolic BP', value: '120', unit: 'mmHg', icon: <Activity className="w-4 h-4" />, placeholder: 'e.g., 120', min: 70, max: 250 },
    { id: 'bloodPressureDiastolic', label: 'Diastolic BP', value: '80', unit: 'mmHg', icon: <Activity className="w-4 h-4" />, placeholder: 'e.g., 80', min: 40, max: 150 },
    { id: 'heartRate', label: 'Heart Rate', value: '72', unit: 'bpm', icon: <Heart className="w-4 h-4" />, placeholder: 'e.g., 72', min: 40, max: 200 },
    { id: 'bloodSugar', label: 'Blood Sugar', value: '95', unit: 'mg/dL', icon: <Droplet className="w-4 h-4" />, placeholder: 'e.g., 95', min: 50, max: 500 },
    { id: 'cholesterol', label: 'Total Cholesterol', value: '180', unit: 'mg/dL', icon: <Activity className="w-4 h-4" />, placeholder: 'e.g., 180', min: 100, max: 400 },
    { id: 'sleepHours', label: 'Sleep', value: '7.5', unit: 'hours/night', icon: <Moon className="w-4 h-4" />, placeholder: 'e.g., 7.5', min: 0, max: 24 },
    { id: 'stressLevel', label: 'Stress Level', value: '3', unit: '/10', icon: <Brain className="w-4 h-4" />, placeholder: '1-10', min: 1, max: 10 },
  ]);

  const [customMetrics, setCustomMetrics] = useState<CustomMetric[]>([
    { key: 'Cholesterol (HDL)', value: '55', unit: 'mg/dL' },
    { key: 'Cholesterol (LDL)', value: '110', unit: 'mg/dL' },
  ]);

  const [newMetricKey, setNewMetricKey] = useState('');
  const [newMetricValue, setNewMetricValue] = useState('');
  const [newMetricUnit, setNewMetricUnit] = useState('');

  const handleMetricChange = (id: string, value: string) => {
    setMetrics((prev) => prev.map((m) => (m.id === id ? { ...m, value } : m)));
  };

  const addCustomMetric = () => {
    if (newMetricKey && newMetricValue) {
      setCustomMetrics((prev) => [...prev, { key: newMetricKey, value: newMetricValue, unit: newMetricUnit || '' }]);
      setNewMetricKey('');
      setNewMetricValue('');
      setNewMetricUnit('');
    }
  };

  const removeCustomMetric = (index: number) => {
    setCustomMetrics((prev) => prev.filter((_, i) => i !== index));
  };

  useEffect(() => {
    if (user?.id) {
      const loadProfile = async () => {
        try {
          const data = await api.getProfile(user.id);
          if (data) {
            setAllergies(data.allergies?.join(', ') || '');
            setConditions(data.conditions?.join(', ') || '');
            if (data.metrics) {
              setMetrics(prev => prev.map(m => 
                data.metrics[m.id] !== undefined ? { ...m, value: data.metrics[m.id] } : m
              ));
            }
          }
        } catch (error) {
          console.error("Failed to load profile", error);
        }
      };
      loadProfile();
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id) return;
    
    try {
      await api.updateProfile(user.id, {
        allergies: allergies.split(',').map(s => s.trim()).filter(Boolean),
        conditions: conditions.split(',').map(s => s.trim()).filter(Boolean),
        metrics: metrics.reduce((acc, m) => ({...acc, [m.id]: m.value}), {}),
      });
      toast.success('Profile saved successfully');
      setIsEditing(false);
    } catch (error) {
      toast.error('Failed to save profile');
      console.error(error);
    }
  };

  const getMetricsByTab = (tab: string) => {
    switch (tab) {
      case 'basic': return metrics.filter((m) => ['age', 'gender', 'height', 'weight', 'bmi'].includes(m.id));
      case 'vitals': return metrics.filter((m) => ['bloodPressureSystolic', 'bloodPressureDiastolic', 'heartRate', 'bloodSugar', 'cholesterol'].includes(m.id));
      case 'lifestyle': return metrics.filter((m) => ['sleepHours', 'stressLevel'].includes(m.id));
      default: return [];
    }
  };

  const renderMetricField = (metric: HealthMetric) => (
    <div key={metric.id}>
      <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-primary)' }}>
        {metric.label}
      </label>
      <div className="relative flex">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none" style={{ color: 'var(--text-tertiary)' }}>
          {metric.icon}
        </div>
        {metric.id === 'gender' ? (
          <select
            value={metric.value}
            onChange={(e) => handleMetricChange(metric.id, e.target.value)}
            disabled={!isEditing}
            className="input pl-10"
          >
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
            <option value="prefer_not">Prefer not to say</option>
          </select>
        ) : (
          <>
            <input
              type={metric.id === 'age' ? 'number' : 'text'}
              value={metric.value}
              onChange={(e) => handleMetricChange(metric.id, e.target.value)}
              disabled={!isEditing || metric.disabled}
              placeholder={metric.placeholder}
              className="input pl-10 flex-1"
              style={{
                borderTopRightRadius: metric.unit ? 0 : undefined,
                borderBottomRightRadius: metric.unit ? 0 : undefined,
              }}
            />
            {metric.unit && (
              <span
                className="inline-flex items-center px-3 text-xs font-medium rounded-r-lg"
                style={{
                  background: 'var(--bg-tertiary)',
                  color: 'var(--text-tertiary)',
                  border: '1px solid var(--input-border)',
                  borderLeft: 'none',
                }}
              >
                {metric.unit}
              </span>
            )}
          </>
        )}
      </div>
      {metric.disabled && (
        <p className="text-xs mt-1" style={{ color: 'var(--text-tertiary)' }}>Auto-calculated from height and weight</p>
      )}
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto">
      {/* Profile Header */}
      <div className="card p-6 mb-6">
        <div className="flex items-center gap-4">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center text-xl font-bold text-white flex-shrink-0"
            style={{ background: 'var(--gradient-accent)' }}
          >
            {userInitials}
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-bold truncate" style={{ color: 'var(--text-primary)' }}>
              {user?.name || 'User'}
            </h1>
            <p className="text-sm truncate" style={{ color: 'var(--text-tertiary)' }}>
              {user?.email || 'user@example.com'}
            </p>
          </div>
          <button
            onClick={() => setIsEditing(!isEditing)}
            className={isEditing ? 'btn btn-secondary' : 'btn btn-primary'}
          >
            <Edit2 className="w-4 h-4" />
            {isEditing ? 'Cancel' : 'Edit Profile'}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div
        className="flex gap-1 mb-6 overflow-x-auto pb-1"
        style={{ borderBottom: '1px solid var(--border-primary)' }}
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-colors"
              style={{
                color: isActive ? 'var(--text-link)' : 'var(--text-tertiary)',
                borderBottom: isActive ? '2px solid var(--border-focus)' : '2px solid transparent',
                marginBottom: '-1px',
              }}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSubmit}>
        {/* Metric fields for basic/vitals/lifestyle tabs */}
        {activeTab !== 'custom' && (
          <div className="card">
            <div
              className="px-6 py-4"
              style={{ borderBottom: '1px solid var(--card-border)', background: 'var(--bg-tertiary)' }}
            >
              <h2 className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                {tabs.find((t) => t.id === activeTab)?.label}
              </h2>
            </div>
            <div className="p-6">
              <div className="grid md:grid-cols-2 gap-5">
                {getMetricsByTab(activeTab).map(renderMetricField)}
              </div>

              {activeTab === 'vitals' && (
                <div
                  className="mt-6 p-4 rounded-xl flex gap-3"
                  style={{
                    background: 'color-mix(in srgb, var(--color-info) 8%, transparent)',
                    border: '1px solid color-mix(in srgb, var(--color-info) 20%, transparent)',
                  }}
                >
                  <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: 'var(--color-info)' }} />
                  <div>
                    <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>Blood Pressure Reference</p>
                    <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                      Normal: &lt;120/80 | Elevated: 120-129/&lt;80 | Hypertension Stage 1: 130-139/80-89
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Medical History Tab */}
        {activeTab === 'medical' && (
          <div className="card">
            <div
              className="px-6 py-4"
              style={{ borderBottom: '1px solid var(--card-border)', background: 'var(--bg-tertiary)' }}
            >
              <h2 className="font-semibold" style={{ color: 'var(--text-primary)' }}>Medical History</h2>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-tertiary)' }}>
                Track your allergies and pre-existing conditions. These help AyuraMind provide safe recommendations.
              </p>
            </div>
            <div className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-primary)' }}>
                  Allergies (comma-separated)
                </label>
                <input
                  type="text"
                  value={allergies}
                  onChange={(e) => setAllergies(e.target.value)}
                  disabled={!isEditing}
                  placeholder="e.g., peanuts, penicillin, pollen"
                  className="input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-primary)' }}>
                  Conditions (comma-separated)
                </label>
                <input
                  type="text"
                  value={conditions}
                  onChange={(e) => setConditions(e.target.value)}
                  disabled={!isEditing}
                  placeholder="e.g., asthma, hypertension, diabetes"
                  className="input"
                />
              </div>
            </div>
          </div>
        )}

        {/* Custom Metrics Tab */}
        {activeTab === 'custom' && (
          <div className="card">
            <div
              className="px-6 py-4"
              style={{ borderBottom: '1px solid var(--card-border)', background: 'var(--bg-tertiary)' }}
            >
              <h2 className="font-semibold" style={{ color: 'var(--text-primary)' }}>Custom Health Metrics</h2>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-tertiary)' }}>
                Add any additional health parameters you want to track
              </p>
            </div>
            <div className="p-6 space-y-3">
              {customMetrics.map((metric, idx) => (
                <div key={idx} className="flex gap-3 items-center">
                  <div className="flex-1">
                    <input type="text" value={metric.key} readOnly className="input text-sm" style={{ background: 'var(--bg-tertiary)' }} />
                  </div>
                  <div className="flex-1 flex">
                    <input type="text" value={metric.value} readOnly className="input text-sm flex-1" style={{ background: 'var(--bg-tertiary)', borderTopRightRadius: metric.unit ? 0 : undefined, borderBottomRightRadius: metric.unit ? 0 : undefined }} />
                    {metric.unit && (
                      <span className="inline-flex items-center px-3 text-xs rounded-r-lg" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-tertiary)', border: '1px solid var(--input-border)', borderLeft: 'none' }}>
                        {metric.unit}
                      </span>
                    )}
                  </div>
                  {isEditing && (
                    <button type="button" onClick={() => removeCustomMetric(idx)} className="btn btn-ghost btn-icon-sm" style={{ color: 'var(--color-danger)' }}>
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}

              {isEditing && (
                <div className="pt-4 mt-4" style={{ borderTop: '1px solid var(--card-border)' }}>
                  <div className="grid md:grid-cols-3 gap-3">
                    <input type="text" value={newMetricKey} onChange={(e) => setNewMetricKey(e.target.value)} placeholder="Parameter name" className="input text-sm" />
                    <input type="text" value={newMetricValue} onChange={(e) => setNewMetricValue(e.target.value)} placeholder="Value" className="input text-sm" />
                    <div className="flex gap-2">
                      <input type="text" value={newMetricUnit} onChange={(e) => setNewMetricUnit(e.target.value)} placeholder="Unit" className="input text-sm flex-1" />
                      <button type="button" onClick={addCustomMetric} className="btn btn-primary btn-sm whitespace-nowrap">
                        <Plus className="w-4 h-4" /> Add
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Save Button */}
        {isEditing && (
          <div className="sticky bottom-6 mt-6 flex justify-end">
            <button type="submit" className="btn btn-primary btn-lg shadow-lg">
              <Save className="w-4 h-4" />
              Save All Changes
            </button>
          </div>
        )}
      </form>

      {/* Disclaimer */}
      <p className="text-xs text-center mt-8" style={{ color: 'var(--text-tertiary)' }}>
        🔒 Your health data is encrypted and securely stored. This information helps personalize your health recommendations.
      </p>
    </div>
  );
}