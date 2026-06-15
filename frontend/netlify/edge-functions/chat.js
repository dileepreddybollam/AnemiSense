/**
 * Netlify Edge Function for streaming chat responses.
 * Edge Functions support streaming with no timeout,
 * unlike regular Netlify Functions (10s limit on free tier).
 *
 * Token stays server-side — never exposed to the browser.
 */
export default async (request, context) => {
  // CORS preflight
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
    });
  }

  const HF_SPACE_URL = Deno.env.get('HF_SPACE_URL');
  const HF_TOKEN = Deno.env.get('HF_TOKEN');

  if (!HF_TOKEN || !HF_SPACE_URL) {
    return new Response(JSON.stringify({ detail: 'Server configuration error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const body = await request.text();

    const response = await fetch(`${HF_SPACE_URL}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${HF_TOKEN}`,
      },
      body,
    });

    // Stream the SSE response back to the client
    return new Response(response.body, {
      status: response.status,
      headers: {
        'Content-Type': response.headers.get('content-type') || 'text/event-stream',
        'Cache-Control': 'no-cache',
      },
    });
  } catch (error) {
    return new Response(JSON.stringify({ detail: 'Failed to reach backend', message: error.message }), {
      status: 502,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};

export const config = {
  path: '/api/chat',
};
