'use client';

import { useState, useEffect } from 'react';
import { Cpu, Zap, Clock, ChevronDown } from 'lucide-react';
import { api } from '@/lib/api';

interface ModelInfo {
  name: string;
  description: string;
  speed: 'very_fast' | 'fast' | 'medium' | 'slow';
  quality: 'fair' | 'good' | 'excellent' | 'best';
}

const speedLabels = {
  very_fast: 'Lightning',
  fast: 'Fast',
  medium: 'Moderate',
  slow: 'Slow',
};

export function ModelSelector({ 
  selectedModel, 
  onModelChange 
}: { 
  selectedModel: string; 
  onModelChange: (model: string) => void;
}) {
  const [models, setModels] = useState<Record<string, ModelInfo>>({});
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchModels = async () => {
      try {
        const response = await api.getModels();
        setModels(response.models);
      } catch (error) {
        console.error('Failed to fetch models:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchModels();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 rounded-lg animate-pulse">
        <Cpu className="w-4 h-4" />
        <span className="text-sm">Loading...</span>
      </div>
    );
  }

  const currentModel = models[selectedModel];

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm"
      >
        <Cpu className="w-4 h-4" />
        <span>{currentModel?.name || selectedModel}</span>
        <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 mt-2 w-72 bg-white border border-gray-200 rounded-lg shadow-lg z-20 overflow-hidden">
            <div className="p-3 border-b border-gray-200 bg-gray-50">
              <h3 className="font-medium text-sm text-gray-900">Select Model</h3>
              <p className="text-xs text-gray-500 mt-0.5">Different models balance speed and quality</p>
            </div>
            <div className="max-h-80 overflow-y-auto p-2 space-y-1">
              {Object.entries(models).map(([key, model]) => {
                const isSelected = selectedModel === key;
                return (
                  <button
                    key={key}
                    onClick={() => {
                      onModelChange(key);
                      setIsOpen(false);
                    }}
                    className={`w-full text-left p-3 rounded-lg transition-colors ${
                      isSelected
                        ? 'bg-primary-50 border border-primary-200'
                        : 'hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-sm text-gray-900">{model.name}</span>
                      <span className="text-xs text-gray-500">{speedLabels[model.speed]}</span>
                    </div>
                    <p className="text-xs text-gray-500">{model.description}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}