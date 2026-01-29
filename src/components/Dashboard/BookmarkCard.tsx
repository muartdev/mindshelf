'use client';

import { motion } from 'framer-motion';
import { Bookmark } from '@/types';
import { ExternalLink, Clock } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import { MouseEvent } from 'react';

interface Props {
  bookmark: Bookmark;
  index: number;
}

export default function BookmarkCard({ bookmark, index }: Props) {
  const markAsReadAndOpen = async (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();

    try {
      await supabase
        .from('bookmarks')
        .update({ is_read: true })
        .eq('id', bookmark.id);
    } catch (error) {
      console.error('Error marking bookmark as read', error);
    }

    window.open(bookmark.url, '_blank', 'noopener,noreferrer');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ scale: 1.02 }}
      className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5 cursor-pointer"
    >
      <div className="flex justify-between items-start mb-3">
        <span className="text-xs font-medium uppercase tracking-wider text-[var(--muted)] bg-[var(--background)] px-2 py-1 rounded">
          {bookmark.source_platform || 'Web'}
        </span>
        <a
          href={bookmark.url}
          target="_blank"
          rel="noreferrer"
          onClick={markAsReadAndOpen}
          className="text-[var(--muted)] hover:text-[var(--foreground)]"
        >
          <ExternalLink size={18} />
        </a>
      </div>

      <h3 className="text-lg font-semibold text-[var(--foreground)] mb-2 line-clamp-2">
        {bookmark.title || 'Processing...'}
      </h3>

      <p className="text-[var(--muted)] text-sm mb-4 line-clamp-3">
        {bookmark.ai_summary || 'AI is summarizing this content...'}
      </p>

      <div className="flex flex-wrap gap-2 mb-4">
        {bookmark.ai_tags?.slice(0, 3).map((tag) => (
          <span
            key={tag}
            className="text-xs bg-[var(--background)] text-[var(--muted)] px-2 py-1 rounded-full border border-[var(--border)]"
          >
            {tag}
          </span>
        ))}
      </div>

      <div className="flex items-center text-[var(--muted)] text-xs">
        <Clock size={14} className="mr-1" />
        {new Date(bookmark.created_at).toLocaleDateString('en-US')}
      </div>
    </motion.div>
  );
}
