'use client';

import { useState, useEffect, useRef } from 'react';
import { Cpu, ChevronDown, Zap, Gauge } from 'lucide-react';
import { api } from '@/lib/api';
import type { ModelInfo } from '@/types';

const speedColors: Record<string, string> = {
  very_fast: 'var(--color-success)',
  fast: 'var(--color-info)',
  medium: 'var(--color-warning)',
  slow: 'var(--color-danger)',
};

const speedLabels: Record<string, string> = {
  very_fast: 'Lightning',
  fast: 'Fast',
  medium: 'Moderate',
  slow: 'Slow',
};

const qualityLabels: Record<string, string> = {
  fair: 'Fair',
  good: 'Good',
  excellent: 'Excellent',
  best: 'Best',
};

const MOCK_MODELS: Record<string, ModelInfo> = {
  "phi3:mini": {
        "name": "Phi-3 Mini",
        "description": "Fast, balanced responses (3.8B parameters)",
        "speed": "fast",
        "quality": "good"
    },
    "Llama3.2:3b": {
        "name": "Llama 3.2 3B",
        "description": "Excellent all-rounder, strong general knowledge",
        "speed": "fast",
        "quality": "excellent"
    },
   
    
    "gemma2:2b": {
        "name": "Gemma 2 2B",
        "description": "Lightning fast, good for basic queries",
        "speed": "very_fast",
        "quality": "fair"
    }
};

export function ModelSelector({
  selectedModel,
  onModelChange,
}: {
  selectedModel: string;
  onModelChange: (model: string) => void;
}) {
  const [models, setModels] = useState<Record<string, ModelInfo>>(MOCK_MODELS);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchModels = async () => {
      try {
        const response = await api.getModels();
        if (response?.models && Object.keys(response.models).length > 0) {
          setModels(response.models);
        }
      } catch (error) {
        console.warn('Failed to fetch API models, utilizing intelligent fallback models.');
      } finally {
        setLoading(false);
      }
    };
    fetchModels();
  }, []);

  // Close on Escape
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center gap-2 px-4 py-2 rounded-xl" style={{ background: 'var(--bg-tertiary)' }}>
        <Cpu className="w-4 h-4" style={{ color: 'var(--text-tertiary)' }} />
        <div className="w-24 h-4 bg-gray-200/20 animate-pulse rounded" />
      </div>
    );
  }

  // Ensure currentModel never crashes if selectedModel is missing from the list.
  const currentModel = models[selectedModel] || Object.values(models)[0];
  const safeModelKey = models[selectedModel] ? selectedModel : Object.keys(models)[0];

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        id="model-selector-trigger"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl transition-all duration-200 hover:opacity-90"
        style={{
          background: 'var(--bg-primary)',
          border: '1px solid var(--border-primary)',
          boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
        }}
      >
        <div 
          className="w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0"
          style={{ background: 'color-mix(in srgb, var(--gradient-accent) 15%, transparent)' }}
        >
          <Cpu className="w-3.5 h-3.5" style={{ color: 'var(--text-link)' }} />
        </div>
        <span className="font-semibold text-sm max-w-[150px] truncate" style={{ color: 'var(--text-primary)' }}>
          {currentModel?.name || safeModelKey}
        </span>
        <ChevronDown
          className={`w-4 h-4 ml-1 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
          style={{ color: 'var(--text-tertiary)' }}
        />
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />
          <div
            className="absolute right-0 top-full mt-3 w-[340px] z-50 overflow-hidden animate-scale-in rounded-2xl"
            style={{ 
              background: 'var(--bg-primary)',
              border: '1px solid var(--border-primary)',
              boxShadow: 'var(--shadow-xl)' 
            }}
          >
            <div
              className="px-5 py-4"
              style={{ borderBottom: '1px solid var(--border-primary)', background: 'var(--bg-tertiary)' }}
            >
              <h3 className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
                Select AI Model
              </h3>
              <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                More advanced models provide deeper medical reasoning but may be slightly slower.
              </p>
            </div>
            
            <div className="max-h-80 overflow-y-auto p-3 space-y-2">
              {Object.entries(models).map(([key, model]) => {
                const isSelected = safeModelKey === key;
                return (
                  <button
                    key={key}
                    onClick={() => {
                      onModelChange(key);
                      setIsOpen(false);
                    }}
                    className="w-full text-left p-4 rounded-xl transition-all duration-200"
                    style={{
                      background: isSelected ? 'var(--sidebar-active)' : 'transparent',
                      border: isSelected
                        ? '1px solid var(--border-focus)'
                        : '1px solid transparent',
                    }}
                    onMouseEnter={(e) => {
                      if (!isSelected) e.currentTarget.style.background = 'var(--bg-tertiary)';
                    }}
                    onMouseLeave={(e) => {
                      if (!isSelected) e.currentTarget.style.background = 'transparent';
                    }}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
                        {model.name}
                      </span>
                      {isSelected && (
                        <div className="flex items-center justify-center w-5 h-5 rounded-full" style={{ background: 'var(--text-link)' }}>
                          <CheckIcon className="w-3 h-3 text-white" />
                        </div>
                      )}
                    </div>
                    <p className="text-xs mb-3 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      {model.description}
                    </p>
                    <div className="flex items-center gap-4 text-xs font-medium">
                      <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-md" style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>
                        <Zap className="w-3.5 h-3.5" style={{ color: speedColors[model.speed] || 'var(--text-tertiary)' }} />
                        {speedLabels[model.speed] || model.speed}
                      </span>
                      <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-md" style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>
                        <Gauge className="w-3.5 h-3.5" style={{ color: 'var(--text-tertiary)' }} />
                        {qualityLabels[model.quality] || model.quality}
                      </span>
                    </div>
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

function CheckIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg fill="none" strokeWidth={3} stroke="currentColor" viewBox="0 0 24 24" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
    </svg>
  )
}