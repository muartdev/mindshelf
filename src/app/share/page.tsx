'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';

export default function ShareTargetPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [status, setStatus] = useState('Processing your link...');

  useEffect(() => {
    /**
     * Handle the incoming shared data from the mobile 'Share' menu.
     * The URL can be in the 'url' or 'text' parameter depending on the source app.
     */
    const handleSharedContent = async () => {
      const sharedUrl = searchParams.get('url') || searchParams.get('text');

      if (!sharedUrl) {
        setStatus('No link found. Please try again.');
        return;
      }

      // 1. Check if user is logged in
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        setStatus('Please login first to save bookmarks.');
        // Redirect to login but keep the URL so we can save it after login
        router.push(`/login?returnTo=${encodeURIComponent(sharedUrl)}`);
        return;
      }

      try {
        // Detect platform from URL
        const urlLower = sharedUrl.toLowerCase();
        let platform = 'web';
        if (urlLower.includes('twitter.com') || urlLower.includes('x.com')) platform = 'twitter';
        else if (urlLower.includes('youtube.com') || urlLower.includes('youtu.be')) platform = 'youtube';
        else if (urlLower.includes('instagram.com')) platform = 'instagram';
        else if (urlLower.includes('linkedin.com')) platform = 'linkedin';

        // 2. Initial save to Database and get the created bookmark id
        const { data, error } = await supabase
          .from('bookmarks')
          .insert([
            {
              user_id: session.user.id,
              url: sharedUrl,
              source_platform: platform,
            },
          ])
          .select('id')
          .single();

        if (error || !data) throw error || new Error('No bookmark id returned');

        // 3. Trigger background AI processing (scrape + Gemini summary/tags)
        try {
          await fetch('/api/process', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url: sharedUrl, bookmarkId: data.id }),
          });
        } catch (processError) {
          // Hata olsa bile kullanıcı deneyimini bozmayalım, sadece loglayalım
          console.error('Error triggering AI processing:', processError);
        }

        setStatus('Saved successfully! You can close this window.');

        // Auto-close or redirect to dashboard after 2 seconds
        setTimeout(() => router.push('/dashboard'), 2000);
      } catch (err) {
        console.error('Error saving bookmark:', err);
        setStatus('Failed to save. Technical error occurred.');
      }
    };

    handleSharedContent();
  }, [searchParams, router]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
      <h1 className="text-xl font-semibold text-gray-800">{status}</h1>
    </div>
  );
}

