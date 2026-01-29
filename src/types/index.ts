export type Platform = 'twitter' | 'youtube' | 'instagram' | 'web';

export interface Bookmark {
  id: string;
  user_id: string;
  url: string;
  title: string | null;
  description: string | null;
  thumbnail_url: string | null;
  source_platform: Platform | null;
  ai_summary: string | null;
  ai_tags: string[] | null;
  is_read: boolean;
  created_at: string;
}

