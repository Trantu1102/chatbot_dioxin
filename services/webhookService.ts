
import { WebhookResponse } from '../types';

const WEBHOOK_URL = 'https://n8n.autowf.xyz/webhook/e0324a90-fd4b-4583-92f4-c1d194e2f283';

/**
 * Sends a message to the n8n webhook and handles various potential response formats.
 */
export const sendMessageToWebhook = async (message: string): Promise<string> => {
  try {
    const response = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: message,
        chatInput: message,
        timestamp: new Date().toISOString(),
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Webhook Error (${response.status}): ${errorText || 'The server returned an error.'}`);
    }

    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      const data = await response.json();
      const result = Array.isArray(data) ? data[0] : data;

      return (
        result.output || 
        result.response || 
        result.message || 
        result.text || 
        (typeof result === 'string' ? result : JSON.stringify(result))
      );
    } else {
      // If the response is not JSON, return it as plain text
      return await response.text();
    }
  } catch (error) {
    if (error instanceof TypeError && error.message === 'Failed to fetch') {
      throw new Error('CORS_OR_NETWORK_ERROR');
    }
    throw error;
  }
};
