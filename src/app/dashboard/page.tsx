'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '@/lib/supabaseClient';
import type { Bookmark, Platform } from '@/types';
import BookmarkCard from '@/components/Dashboard/BookmarkCard';
import FilterBar from '@/components/Dashboard/FilterBar';
import ForgottenGems from '@/components/Dashboard/ForgottenGems';

export default function DashboardPage() {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activePlatform, setActivePlatform] = useState<Platform | 'all'>('all');
  const [newUrl, setNewUrl] = useState('');
  const [adding, setAdding] = useState(false);

  const fetchBookmarks = async () => {
    const { data, error } = await supabase
      .from('bookmarks')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setBookmarks(data as Bookmark[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchBookmarks();

    const channel = supabase
      .channel('schema-db-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'bookmarks' },
        () => {
          fetchBookmarks();
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleAddBookmark = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUrl.trim()) return;

    setAdding(true);
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        alert('Please login first');
        return;
      }

      const urlLower = newUrl.toLowerCase();
      let platform: Platform = 'web';
      if (urlLower.includes('twitter.com') || urlLower.includes('x.com')) platform = 'twitter';
      else if (urlLower.includes('youtube.com') || urlLower.includes('youtu.be')) platform = 'youtube';
      else if (urlLower.includes('instagram.com')) platform = 'instagram';

      const { data, error } = await supabase
        .from('bookmarks')
        .insert([
          {
            user_id: session.user.id,
            url: newUrl.trim(),
            source_platform: platform,
          },
        ])
        .select('id')
        .single();

      if (error) throw error;

      await fetch('/api/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: newUrl.trim(), bookmarkId: data.id }),
      });

      setNewUrl('');
      fetchBookmarks();
    } catch (err: any) {
      console.error('Error adding bookmark:', err);
      alert('Failed to add bookmark. Please try again.');
    } finally {
      setAdding(false);
    }
  };

  const filteredBookmarks = useMemo(() => {
    return bookmarks.filter((bm) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        (bm.title && bm.title.toLowerCase().includes(q)) ||
        (bm.ai_summary && bm.ai_summary.toLowerCase().includes(q)) ||
        (bm.ai_tags && bm.ai_tags.some((tag) => tag.toLowerCase().includes(q)));

      const matchesPlatform = activePlatform === 'all' || bm.source_platform === activePlatform;

      return matchesSearch && matchesPlatform;
    });
  }, [bookmarks, searchQuery, activePlatform]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--background)] flex items-center justify-center">
        <motion.div
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className="text-[var(--muted)]"
        >
          Loading...
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--background)] p-6">
      <div className="max-w-6xl mx-auto">
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10"
        >
          <h1 className="text-3xl font-bold text-[var(--foreground)]">MindShelf</h1>
          <p className="text-[var(--muted)]">Your digital brain, organized by AI.</p>
        </motion.header>

        {/* Add Bookmark Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8 bg-[var(--card)] rounded-xl p-6 border border-[var(--border)]"
        >
          <form onSubmit={handleAddBookmark} className="flex gap-3">
            <input
              type="url"
              placeholder="Paste URL here..."
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              className="flex-1 px-4 py-3 bg-[var(--background)] border border-[var(--border)] rounded-lg text-[var(--foreground)] placeholder:text-[var(--muted)]"
              required
            />
            <motion.button
              type="submit"
              disabled={adding}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="px-6 py-3 bg-[var(--foreground)] text-[var(--background)] rounded-lg font-medium disabled:opacity-50"
            >
              {adding ? 'Adding...' : 'Add'}
            </motion.button>
          </form>
        </motion.div>

        <ForgottenGems bookmarks={bookmarks} />

        <FilterBar
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          activePlatform={activePlatform}
          setActivePlatform={setActivePlatform}
        />

        <main>
          {filteredBookmarks.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-20 bg-[var(--card)] rounded-2xl border border-dashed border-[var(--border)]"
            >
              <p className="text-[var(--muted)]">No bookmarks yet.</p>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredBookmarks.map((bm, index) => (
                <BookmarkCard key={bm.id} bookmark={bm} index={index} />
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
