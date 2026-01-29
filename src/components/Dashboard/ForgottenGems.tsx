'use client';

import { motion } from 'framer-motion';
import { Bookmark } from '@/types';
import BookmarkCard from './BookmarkCard';

interface Props {
  bookmarks: Bookmark[];
}

export default function ForgottenGems({ bookmarks }: Props) {
  const forgottenItems = bookmarks
    .filter((bm) => !bm.is_read)
    .sort(() => 0.5 - Math.random())
    .slice(0, 3);

  if (forgottenItems.length === 0) return null;

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="mb-12 p-6 bg-[var(--card)] rounded-2xl border border-[var(--border)]"
    >
      <div className="flex items-center gap-3 mb-6">
        <span className="text-2xl">💡</span>
        <div>
          <h2 className="text-lg font-semibold text-[var(--foreground)]">Forgotten Gems</h2>
          <p className="text-[var(--muted)] text-sm">
            You saved these but never looked back.
          </p>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {forgottenItems.map((bm, index) => (
          <BookmarkCard key={bm.id} bookmark={bm} index={index} />
        ))}
      </div>
    </motion.section>
  );
}
