import { NextResponse } from 'next/server';
import * as cheerio from 'cheerio';
import { analyzeContent } from '@/lib/aiProcessor';
import { supabaseAdmin } from '@/lib/supabaseAdmin';

// Detect platform from URL
function detectPlatform(url: string): string {
  const urlLower = url.toLowerCase();
  if (urlLower.includes('twitter.com') || urlLower.includes('x.com')) return 'twitter';
  if (urlLower.includes('youtube.com') || urlLower.includes('youtu.be')) return 'youtube';
  if (urlLower.includes('instagram.com')) return 'instagram';
  if (urlLower.includes('linkedin.com')) return 'linkedin';
  return 'web';
}

export async function POST(req: Request) {
  try {
    const { url, bookmarkId } = await req.json();

    // Detect platform from URL first
    const detectedPlatform = detectPlatform(url);

    // 1. Fetch the HTML content
    const response = await fetch(url);
    const html = await response.text();
    const $ = cheerio.load(html);

    // 2. Simple scraping (Extracting main title and visible text)
    const pageTitle =
      $('title').text() || $('meta[property="og:title"]').attr('content') || url;
    const bodyText = $('p').text().replace(/\s+/g, ' ').trim().substring(0, 5000);

    // 3. AI Analysis via Gemini (server-side)
    const aiResult = await analyzeContent(bodyText, url);

    // Use detected platform if AI didn't detect it correctly
    const finalPlatform = aiResult.platform && aiResult.platform !== 'web' 
      ? aiResult.platform 
      : detectedPlatform;

    // 4. Update the record in Supabase (server-side, bypassing RLS with service role)
    const { error } = await supabaseAdmin
      .from('bookmarks')
      .update({
        title: aiResult.title || pageTitle,
        ai_summary: aiResult.summary || null,
        ai_tags: aiResult.tags || [],
        source_platform: finalPlatform,
        content_raw: bodyText,
      })
      .eq('id', bookmarkId);

    if (error) throw error;

    return NextResponse.json({ success: true, data: aiResult });
  } catch (error: any) {
    console.error('Processing Error:', error.message);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 },
    );
  }
}

