'use client';

import { motion } from 'framer-motion';
import { Bookmark } from '@/types';
import { supabase } from '@/lib/supabaseClient';
import { MouseEvent } from 'react';

interface Props {
  bookmark: Bookmark;
  index: number;
}

export default function BookmarkCard({ bookmark, index }: Props) {
  const markAsReadAndOpen = async (e: MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    try {
      await supabase.from('bookmarks').update({ is_read: true }).eq('id', bookmark.id);
    } catch (error) { console.error('Error marking bookmark as read', error); }
    window.open(bookmark.url, '_blank', 'noopener,noreferrer');
  };

  const getFavicon = (url: string) => {
    try {
      return `https://www.google.com/s2/favicons?domain=${new URL(url).hostname}&sz=32`;
    } catch {
      return '';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.03 }}
      whileHover={{ y: -2, boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
      onClick={markAsReadAndOpen}
      className="group bg-[var(--background)] border border-[var(--border)] rounded-xl p-4 cursor-pointer hover:border-[var(--muted)] transition-all h-full flex flex-col relative"
    >
      {/* Top Row: Favicon & Date */}
      <div className="flex justify-between items-center mb-3">
        {/* Replaced generic icon with actual Favicon */}
        <div className="flex items-center gap-2">
          <img
            src={getFavicon(bookmark.url)}
            alt="icon"
            className="w-4 h-4 rounded-sm"
            onError={(e) => (e.currentTarget.style.display = 'none')}
          />
          <span className="text-[10px] uppercase font-bold text-[var(--muted)] tracking-wider">
            {bookmark.source_platform || 'Web'}
          </span>
        </div>
      </div>

      {/* Main Content */}
      <h3 className="text-sm font-semibold text-[var(--foreground)] leading-tight mb-1.5 line-clamp-2 group-hover:text-blue-600 transition-colors">
        {bookmark.title || 'Untitled Bookmark'}
      </h3>

      <p className="text-xs text-[var(--muted)] line-clamp-2 mb-3 leading-relaxed">
        {bookmark.ai_summary || new URL(bookmark.url).hostname}
      </p>

      {/* Tags (Bottom) */}
      <div className="mt-auto flex flex-wrap gap-1.5">
        {bookmark.ai_tags?.slice(0, 2).map((tag) => (
          <span key={tag} className="text-[10px] px-1.5 py-0.5 bg-[var(--card)] border border-[var(--border)] rounded text-[var(--muted)]">
            #{tag}
          </span>
        ))}
      </div>
    </motion.div>
  );
}
