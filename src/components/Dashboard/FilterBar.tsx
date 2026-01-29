'use client';

import { motion } from 'framer-motion';
import { Platform } from '@/types';

interface Props {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  activePlatform: Platform | 'all';
  setActivePlatform: (platform: Platform | 'all') => void;
}

export default function FilterBar({
  searchQuery,
  setSearchQuery,
  activePlatform,
  setActivePlatform,
}: Props) {
  const platforms: (Platform | 'all')[] = ['all', 'twitter', 'youtube', 'instagram', 'web'];

  return (
    <div className="flex flex-col md:flex-row gap-4 mb-8 items-center justify-between">
      {/* Search Input */}
      <div className="relative w-full md:w-1/3">
        <input
          type="text"
          placeholder="Search..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full p-3 pl-10 bg-[var(--card)] border border-[var(--border)] rounded-lg text-[var(--foreground)] placeholder:text-[var(--muted)]"
        />
        <span className="absolute left-3 top-3.5 text-[var(--muted)]">🔍</span>
      </div>

      {/* Platform Tabs */}
      <div className="flex gap-1 bg-[var(--card)] p-1 rounded-lg border border-[var(--border)]">
        {platforms.map((p) => (
          <button
            key={p}
            onClick={() => setActivePlatform(p)}
            className={`relative px-4 py-2 rounded-md text-sm font-medium transition ${activePlatform === p
                ? 'text-[var(--foreground)]'
                : 'text-[var(--muted)] hover:text-[var(--foreground)]'
              }`}
          >
            {activePlatform === p && (
              <motion.div
                layoutId="activeTab"
                className="absolute inset-0 bg-[var(--background)] rounded-md border border-[var(--border)]"
                style={{ zIndex: -1 }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              />
            )}
            {p === 'all' ? 'All' : p.charAt(0).toUpperCase() + p.slice(1)}
          </button>
        ))}
      </div>
    </div>
  );
}
