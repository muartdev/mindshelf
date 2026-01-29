'use client';

import { Bookmark } from '@/types';
import BookmarkCard from './BookmarkCard';

interface Props {
  bookmarks: Bookmark[];
}

/**
 * Displays 3 random unread bookmarks to encourage discovery.
 * Studio Tip: Re-surfacing old content increases app value.
 */
export default function ForgottenGems({ bookmarks }: Props) {
  // Filter for unread items and pick 3 random ones
  const forgottenItems = bookmarks
    .filter((bm) => !bm.is_read)
    .sort(() => 0.5 - Math.random())
    .slice(0, 3);

  if (forgottenItems.length === 0) return null;

  return (
    <section className="mb-12 p-6 bg-amber-50 rounded-2xl border border-amber-100">
      <div className="flex items-center gap-2 mb-6">
        <span className="text-2xl">💡</span>
        <div>
          <h2 className="text-xl font-bold text-amber-900">Zihin Rafından Tozlu Raflar</h2>
          <p className="text-amber-700 text-sm">
            Bunları kaydetmiştin ama henüz bakmadın abi, bir göz atmak ister misin?
          </p>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {forgottenItems.map((bm) => (
          <BookmarkCard key={bm.id} bookmark={bm} />
        ))}
      </div>
    </section>
  );
}

