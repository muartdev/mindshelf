'use client';

import { Bookmark } from '@/types';
import { ExternalLink, Clock, Tag } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import { MouseEvent } from 'react';

interface Props {
  bookmark: Bookmark;
}

/**
 * A reusable card component to display AI-enriched bookmark data.
 * It shows the platform, title, AI summary, and tags.
 */
export default function BookmarkCard({ bookmark }: Props) {
  const markAsReadAndOpen = async (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();

    try {
      await supabase
        .from('bookmarks')
        .update({ is_read: true })
        .eq('id', bookmark.id);
    } catch (error) {
      // fail silently; opening the link is still more important
      console.error('Error marking bookmark as read', error);
    }

    window.open(bookmark.url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-lg transition-shadow duration-300">
      <div className="flex justify-between items-start mb-3">
        <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-1 rounded">
          {bookmark.source_platform || 'Web'}
        </span>
        <a
          href={bookmark.url}
          target="_blank"
          rel="noreferrer"
          onClick={markAsReadAndOpen}
          className="text-gray-400 hover:text-blue-600"
        >
          <ExternalLink size={18} />
        </a>
      </div>

      <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2">
        {bookmark.title || 'Processing title...'}
      </h3>

      <p className="text-gray-600 text-sm mb-4 line-clamp-3 italic">
        {bookmark.ai_summary || 'AI is currently summarizing this content...'}
      </p>

      <div className="flex flex-wrap gap-2 mb-4">
        {bookmark.ai_tags?.map((tag) => (
          <span key={tag} className="flex items-center text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-full">
            <Tag size={10} className="mr-1" />
            {tag}
          </span>
        ))}
      </div>

      <div className="flex items-center text-gray-400 text-xs mt-auto">
        <Clock size={14} className="mr-1" />
        {new Date(bookmark.created_at).toLocaleDateString()}
      </div>
    </div>
  );
}

