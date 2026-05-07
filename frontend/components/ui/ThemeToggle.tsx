'use client';

import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';
import { Sun, Moon, Leaf, Sunset } from 'lucide-react';

const themes = [
  { name: 'light', icon: Sun, label: 'Light' },
  { name: 'dark', icon: Moon, label: 'Dark' },
  { name: 'nature', icon: Leaf, label: 'Nature' },
  { name: 'sunset', icon: Sunset, label: 'Sunset' },
];

export function ThemeToggle() {
  const [mounted, setMounted] = useState(false);
  const { theme, setTheme } = useTheme();

  useEffect(() => setMounted(true), []);

  if (!mounted) return null;

  return (
    <div className="flex gap-2 p-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
      {themes.map((t) => {
        const Icon = t.icon;
        return (
          <button
            key={t.name}
            onClick={() => setTheme(t.name)}
            className={`p-2 rounded-md transition-all ${
              theme === t.name
                ? 'bg-primary-500 text-white shadow-lg'
                : 'hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
            title={t.label}
          >
            <Icon className="w-5 h-5" />
          </button>
        );
      })}
    </div>
  );
}