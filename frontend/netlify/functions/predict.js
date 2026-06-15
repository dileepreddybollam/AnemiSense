/**
 * Netlify serverless function to proxy /predict to private HuggingFace Space.
 * Keeps the HF token secure on the server side.
 */

const HF_SPACE_URL = process.env.HF_SPACE_URL;
const HF_TOKEN = process.env.HF_TOKEN;

exports.handler = async (event) => {
  // Handle OPTIONS preflight
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ detail: 'Method not allowed' }),
    };
  }

  if (!HF_TOKEN || !HF_SPACE_URL) {
    console.error('[predict] Missing env vars - HF_TOKEN:', !!HF_TOKEN, 'HF_SPACE_URL:', !!HF_SPACE_URL);
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ detail: 'Server configuration error' }),
    };
  }

  try {
    // Forward the multipart body as-is
    const body = event.isBase64Encoded
      ? Buffer.from(event.body, 'base64')
      : event.body;

    const response = await fetch(`${HF_SPACE_URL}/predict`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${HF_TOKEN}`,
        'Content-Type': event.headers['content-type'] || 'multipart/form-data',
      },
      body: body,
    });

    const responseBody = await response.text();

    console.log(`[predict] Response: ${response.status} (${responseBody.substring(0, 200)})`);

    return {
      statusCode: response.status,
      headers: {
        'Content-Type': response.headers.get('content-type') || 'application/json',
      },
      body: responseBody,
    };
  } catch (error) {
    console.error('[predict] Proxy error:', error.message);
    return {
      statusCode: 502,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ detail: 'Failed to reach backend', message: error.message }),
    };
  }
};
