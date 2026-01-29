'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '@/lib/supabaseClient';
import type { Bookmark, Platform } from '@/types';
import BookmarkCard from '@/components/Dashboard/BookmarkCard';
import Sidebar from '@/components/Dashboard/Sidebar';
import { Plus, Search, SlidersHorizontal, ArrowDownAZ } from 'lucide-react';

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
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bookmarks' }, () => {
        fetchBookmarks();
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  const handleAddBookmark = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUrl.trim()) return;
    setAdding(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { alert('Please login first'); return; }
      const urlLower = newUrl.toLowerCase();
      let platform: Platform = 'web';
      if (urlLower.includes('twitter.com') || urlLower.includes('x.com')) platform = 'twitter';
      else if (urlLower.includes('youtube.com') || urlLower.includes('youtu.be')) platform = 'youtube';
      else if (urlLower.includes('instagram.com')) platform = 'instagram';
      const { data, error } = await supabase.from('bookmarks').insert([{ user_id: session.user.id, url: newUrl.trim(), source_platform: platform }]).select('id').single();
      if (error) throw error;
      await fetch('/api/process', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url: newUrl.trim(), bookmarkId: data.id }) });
      setNewUrl(''); fetchBookmarks();
    } catch (err: any) { console.error('Error adding bookmark:', err); } finally { setAdding(false); }
  };

  const filteredBookmarks = useMemo(() => {
    return bookmarks.filter((bm) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch = (bm.title && bm.title.toLowerCase().includes(q)) || (bm.ai_summary && bm.ai_summary.toLowerCase().includes(q));
      const matchesPlatform = activePlatform === 'all' || bm.source_platform === activePlatform;
      return matchesSearch && matchesPlatform;
    });
  }, [bookmarks, searchQuery, activePlatform]);

  if (loading) return <div className="min-h-screen bg-[var(--background)] flex items-center justify-center text-[var(--muted)]">Loading...</div>;

  return (
    <div className="flex bg-[var(--background)] min-h-[calc(100vh-60px)]">
      {/* Sidebar */}
      <Sidebar activePlatform={activePlatform} setActivePlatform={setActivePlatform} />

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-8 overflow-y-auto">

        {/* Top Bar: Search & Page Title */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-[var(--foreground)] capitalize">
              {activePlatform === 'all' ? 'All Bookmarks' : activePlatform}
            </h1>
            <p className="text-sm text-[var(--muted)]">{filteredBookmarks.length} items</p>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:w-72">
              <Search size={16} className="absolute left-3 top-3 text-[var(--muted)]" />
              <input
                type="text"
                placeholder="Search bookmarks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 bg-[var(--card)] border border-[var(--border)] rounded-lg text-sm focus:ring-1 focus:ring-[var(--foreground)]"
              />
            </div>
            <button className="p-2.5 bg-[var(--card)] border border-[var(--border)] rounded-lg text-[var(--muted)] hover:text-[var(--foreground)]">
              <SlidersHorizontal size={18} />
            </button>
            <button className="p-2.5 bg-[var(--card)] border border-[var(--border)] rounded-lg text-[var(--muted)] hover:text-[var(--foreground)]">
              <ArrowDownAZ size={18} />
            </button>
          </div>
        </div>

        {/* Dense Grid */}
        {filteredBookmarks.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-center border-2 border-dashed border-[var(--border)] rounded-xl bg-[var(--card)]">
            <p className="text-[var(--muted)] mb-2">No bookmarks found in this collection.</p>
            <form onSubmit={handleAddBookmark} className="flex gap-2">
              <input type="url" placeholder="Paste URL..." value={newUrl} onChange={(e) => setNewUrl(e.target.value)} className="px-3 py-1.5 border border-[var(--border)] rounded-md text-sm" required />
              <button type="submit" className="px-3 py-1.5 bg-[var(--foreground)] text-[var(--background)] rounded-md text-sm">Add</button>
            </form>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredBookmarks.map((bm, index) => (
              <BookmarkCard key={bm.id} bookmark={bm} index={index} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
