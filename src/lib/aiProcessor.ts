/**
 * Analyzes the scraped content using Google Gemini API via REST (v1 endpoint).
 * Server-side only (called from API route).
 * Uses direct REST API to avoid v1beta issues.
 */
export async function analyzeContent(text: string, url: string) {
  // Ensure API key is present
  const apiKey = process.env.GOOGLE_GEMINI_API_KEY;
  if (!apiKey) {
    console.warn('GOOGLE_GEMINI_API_KEY not set, using fallback');
    return {
      title: text.substring(0, 80) || url,
      summary: text.substring(0, 280),
      category: 'Web',
      tags: [],
      platform: 'web',
    };
  }

  // Try models in order: latest -> stable -> alternative format
  const modelsToTry = ['gemini-1.5-flash-latest', 'gemini-pro', 'models/gemini-1.5-flash'];

  const prompt = `Analyze the following content from this URL and respond ONLY with valid JSON. Be specific about the category (e.g., Software, Finance, Health, Cooking, News, Technology, Design, Business).

URL: ${url}
Content (truncated to 4000 chars):
${text.substring(0, 4000)}

Return JSON in this exact shape:
{
  "title": "A concise, descriptive title",
  "summary": "A 2-3 sentence summary of the main points",
  "category": "One word category (e.g., Software, Finance, Health, Cooking, News, Technology, Design, Business)",
  "tags": ["tag1", "tag2", "tag3", "tag4", "tag5"],
  "platform": "The platform name (e.g., Twitter, YouTube, Medium, Blog, Instagram)"
}`;

  // Try each model until one works
  try {
    for (const modelName of modelsToTry) {
      try {
        // Use REST API directly with v1 endpoint (not v1beta)
        const apiUrl = `https://generativelanguage.googleapis.com/v1/models/${modelName}:generateContent?key=${apiKey}`;

        const response = await fetch(apiUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: prompt,
                  },
                ],
              },
            ],
          }),
        });

        if (!response.ok) {
          const errorText = await response.text();
          // If 404, try next model
          if (response.status === 404) {
            console.log(`⚠️ Model ${modelName} not found, trying next...`);
            continue;
          }
          throw new Error(`Gemini API error: ${response.status} ${errorText}`);
        }

        const data = await response.json();
        const textResponse = data.candidates?.[0]?.content?.parts?.[0]?.text;

        if (!textResponse || textResponse.trim().length === 0) {
          throw new Error('Gemini returned empty response');
        }

        // Parse JSON response from Gemini
        let parsed;
        try {
          parsed = JSON.parse(textResponse);
        } catch (parseError) {
          // If JSON parsing fails, try to extract JSON from markdown code blocks
          const jsonMatch = textResponse.match(/```(?:json)?\s*(\{[\s\S]*\})\s*```/);
          if (jsonMatch) {
            parsed = JSON.parse(jsonMatch[1]);
          } else {
            // Try to find JSON object in the text
            const jsonObjectMatch = textResponse.match(/\{[\s\S]*\}/);
            if (jsonObjectMatch) {
              parsed = JSON.parse(jsonObjectMatch[0]);
            } else {
              throw new Error('Failed to parse Gemini response as JSON');
            }
          }
        }

        // Validate and return REAL Gemini results
        if (!parsed.title || !parsed.summary) {
          throw new Error('Gemini response missing required fields');
        }

        console.log(`✅ Gemini API success (${modelName}) - Real AI results:`, {
          title: parsed.title,
          category: parsed.category,
          tagsCount: parsed.tags?.length || 0,
        });

        return {
          title: parsed.title,
          summary: parsed.summary,
          category: parsed.category || 'Web',
          tags: Array.isArray(parsed.tags) ? parsed.tags : [],
          platform: parsed.platform?.toLowerCase() || 'web',
        };
      } catch (err: any) {
        // If this is the last model, throw to trigger fallback
        if (modelName === modelsToTry[modelsToTry.length - 1]) {
          throw err;
        }
        // Otherwise, continue to next model
        continue;
      }
    }

    // If we get here, all models failed - this shouldn't happen but just in case
    throw new Error('All Gemini models failed');
  } catch (err: any) {
    console.error('❌ Gemini analyzeContent error:', err.message || err);

    // Smart fallback: Generate mock summary based on URL and content
    const urlLower = url.toLowerCase();
    let smartCategory = 'Web';
    let smartTags: string[] = [];
    let smartPlatform: string = 'web';

    // Detect platform and category from URL
    if (urlLower.includes('twitter.com') || urlLower.includes('x.com')) {
      smartPlatform = 'twitter';
      smartCategory = 'Social';
      smartTags = ['twitter', 'social-media'];
    } else if (urlLower.includes('youtube.com') || urlLower.includes('youtu.be')) {
      smartPlatform = 'youtube';
      smartCategory = 'Video';
      smartTags = ['youtube', 'video'];
    } else if (urlLower.includes('instagram.com')) {
      smartPlatform = 'instagram';
      smartCategory = 'Social';
      smartTags = ['instagram', 'social-media'];
    } else if (urlLower.includes('github.com')) {
      smartPlatform = 'web';
      smartCategory = 'Software';
      smartTags = ['github', 'code', 'development'];
    } else if (urlLower.includes('react') || urlLower.includes('nextjs') || urlLower.includes('javascript')) {
      smartPlatform = 'web';
      smartCategory = 'Software';
      smartTags = ['react', 'javascript', 'web-development'];
    }

    // Generate smart summary
    const smartTitle = text.substring(0, 80).trim() || url.split('/').pop() || 'Untitled';
    const smartSummary =
      text.substring(0, 280).trim() || `Content from ${new URL(url).hostname}. Summary pending AI analysis.`;

    console.log('📝 Using smart fallback (Gemini unavailable):', {
      title: smartTitle,
      category: smartCategory,
      platform: smartPlatform,
    });

    return {
      title: smartTitle,
      summary: smartSummary,
      category: smartCategory,
      tags: smartTags,
      platform: smartPlatform,
    };
  }
}
