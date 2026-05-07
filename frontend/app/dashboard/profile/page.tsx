'use client';

import { useState } from 'react';
import { 
  User, Activity, Heart, Moon, Plus, Save, Edit2, 
  TrendingUp, Droplet, Wind, Thermometer, Weight, 
  Ruler, Brain, Coffee, Briefcase, AlertCircle 
} from 'lucide-react';

interface HealthMetric {
  id: string;
  label: string;
  value: string;
  unit: string;
  icon: React.ReactNode;
  placeholder: string;
  min?: number;
  max?: number;
}

interface CustomMetric {
  key: string;
  value: string;
  unit: string;
}

export default function ProfilePage() {
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState('basic');
  
  // Core health metrics with fixed units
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
    setMetrics(prev => prev.map(m => m.id === id ? { ...m, value } : m));
  };

  const addCustomMetric = () => {
    if (newMetricKey && newMetricValue) {
      setCustomMetrics(prev => [...prev, { 
        key: newMetricKey, 
        value: newMetricValue, 
        unit: newMetricUnit || '' 
      }]);
      setNewMetricKey('');
      setNewMetricValue('');
      setNewMetricUnit('');
    }
  };

  const removeCustomMetric = (index: number) => {
    setCustomMetrics(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Profile saved:', { metrics, customMetrics });
    setIsEditing(false);
  };

  const tabs = [
    { id: 'basic', label: 'Basic Info', icon: User },
    { id: 'vitals', label: 'Vital Signs', icon: Heart },
    { id: 'lifestyle', label: 'Lifestyle', icon: Coffee },
    { id: 'custom', label: 'Custom Metrics', icon: Plus },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
              Health Profile
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">
              Manage your personal health information for personalized insights
            </p>
          </div>
          <button
            onClick={() => setIsEditing(!isEditing)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
              isEditing
                ? 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300'
                : 'bg-primary-500 text-white hover:bg-primary-600 shadow-sm'
            }`}
          >
            <Edit2 className="w-4 h-4" />
            {isEditing ? 'Cancel' : 'Edit Profile'}
          </button>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 dark:border-gray-700 mb-6">
          <nav className="flex gap-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-t-lg transition-all ${
                    activeTab === tab.id
                      ? 'text-primary-600 border-b-2 border-primary-500 dark:text-primary-400'
                      : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Basic Info Tab */}
          {activeTab === 'basic' && (
            <div className="grid gap-6">
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Personal Information</h2>
                </div>
                <div className="p-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    {metrics.filter(m => ['age', 'gender', 'height', 'weight', 'bmi'].includes(m.id)).map((metric) => (
                      <div key={metric.id}>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          {metric.label}
                        </label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            {metric.icon}
                          </div>
                          {metric.id === 'gender' ? (
                            <select
                              value={metric.value}
                              onChange={(e) => handleMetricChange(metric.id, e.target.value)}
                              disabled={!isEditing || metric.disabled}
                              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white disabled:bg-gray-100 dark:disabled:bg-gray-900"
                            >
                              <option value="male">Male</option>
                              <option value="female">Female</option>
                              <option value="other">Other</option>
                              <option value="prefer_not">Prefer not to say</option>
                            </select>
                          ) : (
                            <div className="flex">
                              <input
                                type={metric.id === 'age' ? 'number' : 'text'}
                                value={metric.value}
                                onChange={(e) => handleMetricChange(metric.id, e.target.value)}
                                disabled={!isEditing || metric.disabled}
                                placeholder={metric.placeholder}
                                className="flex-1 pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white disabled:bg-gray-100 dark:disabled:bg-gray-900"
                              />
                              {metric.unit && (
                                <span className="inline-flex items-center px-3 ml-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-500 dark:text-gray-400 text-sm">
                                  {metric.unit}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                        {metric.disabled && (
                          <p className="text-xs text-gray-400 mt-1">Auto-calculated from height and weight</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Vital Signs Tab */}
          {activeTab === 'vitals' && (
            <div className="grid gap-6">
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Vital Signs</h2>
                </div>
                <div className="p-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    {metrics.filter(m => ['bloodPressureSystolic', 'bloodPressureDiastolic', 'heartRate', 'bloodSugar', 'cholesterol'].includes(m.id)).map((metric) => (
                      <div key={metric.id}>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          {metric.label}
                        </label>
                        <div className="flex">
                          <div className="relative flex-1">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                              {metric.icon}
                            </div>
                            <input
                              type="number"
                              value={metric.value}
                              onChange={(e) => handleMetricChange(metric.id, e.target.value)}
                              disabled={!isEditing}
                              placeholder={metric.placeholder}
                              min={metric.min}
                              max={metric.max}
                              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-l-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white disabled:bg-gray-100 dark:disabled:bg-gray-900"
                            />
                          </div>
                          <span className="inline-flex items-center px-3 bg-gray-100 dark:bg-gray-700 border border-l-0 border-gray-300 dark:border-gray-600 rounded-r-lg text-gray-500 dark:text-gray-400 text-sm">
                            {metric.unit}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  {/* Blood Pressure Guidance */}
                  <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-100 dark:border-blue-800">
                    <div className="flex gap-3">
                      <AlertCircle className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm text-blue-800 dark:text-blue-300 font-medium">Blood Pressure Reference</p>
                        <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                          Normal: &lt;120/80 | Elevated: 120-129/&lt;80 | Hypertension Stage 1: 130-139/80-89
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Lifestyle Tab */}
          {activeTab === 'lifestyle' && (
            <div className="grid gap-6">
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Lifestyle Factors</h2>
                </div>
                <div className="p-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    {metrics.filter(m => ['sleepHours', 'stressLevel'].includes(m.id)).map((metric) => (
                      <div key={metric.id}>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          {metric.label}
                        </label>
                        <div className="flex">
                          <div className="relative flex-1">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                              {metric.icon}
                            </div>
                            <input
                              type="number"
                              value={metric.value}
                              onChange={(e) => handleMetricChange(metric.id, e.target.value)}
                              disabled={!isEditing}
                              placeholder={metric.placeholder}
                              min={metric.min}
                              max={metric.max}
                              step={metric.id === 'sleepHours' ? 0.5 : 1}
                              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-l-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white disabled:bg-gray-100 dark:disabled:bg-gray-900"
                            />
                          </div>
                          <span className="inline-flex items-center px-3 bg-gray-100 dark:bg-gray-700 border border-l-0 border-gray-300 dark:border-gray-600 rounded-r-lg text-gray-500 dark:text-gray-400 text-sm">
                            {metric.unit}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Custom Metrics Tab */}
          {activeTab === 'custom' && (
            <div className="grid gap-6">
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Custom Health Metrics</h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Add any additional health parameters you want to track</p>
                </div>
                <div className="p-6">
                  <div className="space-y-4">
                    {customMetrics.map((metric, idx) => (
                      <div key={idx} className="flex gap-3 items-center">
                        <div className="flex-1">
                          <input
                            type="text"
                            value={metric.key}
                            readOnly
                            className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
                          />
                        </div>
                        <div className="flex-1">
                          <div className="flex">
                            <input
                              type="text"
                              value={metric.value}
                              readOnly
                              className="flex-1 px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-l-lg bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
                            />
                            {metric.unit && (
                              <span className="inline-flex items-center px-3 bg-gray-100 dark:bg-gray-600 border border-l-0 border-gray-300 dark:border-gray-600 rounded-r-lg text-gray-500 dark:text-gray-400 text-sm">
                                {metric.unit}
                              </span>
                            )}
                          </div>
                        </div>
                        {isEditing && (
                          <button
                            type="button"
                            onClick={() => removeCustomMetric(idx)}
                            className="px-3 py-2 text-danger-500 hover:bg-danger-50 dark:hover:bg-danger-900/20 rounded-lg transition-colors"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    ))}
                    
                    {isEditing && (
                      <div className="border-t border-gray-200 dark:border-gray-700 pt-4 mt-4">
                        <div className="grid md:grid-cols-3 gap-3">
                          <input
                            type="text"
                            value={newMetricKey}
                            onChange={(e) => setNewMetricKey(e.target.value)}
                            placeholder="Parameter name"
                            className="px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-gray-800"
                          />
                          <input
                            type="text"
                            value={newMetricValue}
                            onChange={(e) => setNewMetricValue(e.target.value)}
                            placeholder="Value"
                            className="px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-gray-800"
                          />
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={newMetricUnit}
                              onChange={(e) => setNewMetricUnit(e.target.value)}
                              placeholder="Unit (e.g., mg/dL)"
                              className="flex-1 px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-gray-800"
                            />
                            <button
                              type="button"
                              onClick={addCustomMetric}
                              className="px-4 py-2.5 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors whitespace-nowrap"
                            >
                              Add
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Save Button */}
          {isEditing && (
            <div className="sticky bottom-6 mt-8 flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-6 py-3 bg-primary-500 text-white rounded-lg font-medium hover:bg-primary-600 shadow-lg transition-all"
              >
                <Save className="w-4 h-4" />
                Save All Changes
              </button>
            </div>
          )}
        </form>

        {/* Disclaimer */}
        <div className="mt-8 text-center">
          <p className="text-xs text-gray-400 dark:text-gray-500">
            Your health data is encrypted and securely stored. This information helps personalize your health recommendations.
          </p>
        </div>
      </div>
    </div>
  );
}