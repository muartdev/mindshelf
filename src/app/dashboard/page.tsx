'use client';

import { useEffect, useMemo, useState } from 'react';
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

    // Realtime subscription for bookmarks changes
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

      // Detect platform from URL
      const urlLower = newUrl.toLowerCase();
      let platform: Platform = 'web';
      if (urlLower.includes('twitter.com') || urlLower.includes('x.com')) platform = 'twitter';
      else if (urlLower.includes('youtube.com') || urlLower.includes('youtu.be')) platform = 'youtube';
      else if (urlLower.includes('instagram.com')) platform = 'instagram';
      else if (urlLower.includes('linkedin.com')) platform = 'web'; // LinkedIn not in our Platform type yet

      // Save bookmark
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

      // Trigger AI processing
      await fetch('/api/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: newUrl.trim(), bookmarkId: data.id }),
      });

      setNewUrl('');
      fetchBookmarks(); // Refresh list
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
    return <div className="p-10 text-center animate-pulse text-black">Organizing your shelf...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        <header className="mb-10">
          <h1 className="text-3xl font-extrabold text-gray-900">MindShelf</h1>
          <p className="text-gray-500">Your digital brain, organized by AI.</p>
        </header>

        {/* Add Bookmark Form */}
        <div className="mb-8 bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <form onSubmit={handleAddBookmark} className="flex gap-3">
            <input
              type="url"
              placeholder="Paste URL here (Twitter, YouTube, blog, etc.)..."
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-black"
              required
            />
            <button
              type="submit"
              disabled={adding}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition font-semibold"
            >
              {adding ? 'Adding...' : 'Add Bookmark'}
            </button>
          </form>
        </div>

        <ForgottenGems bookmarks={bookmarks} />

        <FilterBar
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          activePlatform={activePlatform}
          setActivePlatform={setActivePlatform}
        />

        <main>
          {filteredBookmarks.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-2xl border-2 border-dashed">
              <p className="text-gray-400">No bookmarks found matching your criteria.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredBookmarks.map((bm) => (
                <BookmarkCard key={bm.id} bookmark={bm} />
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

