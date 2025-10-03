import { NextApiRequest, NextApiResponse } from 'next';
import { webhookHandler } from '../../src/webhook/webhook-handler';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-line-signature');

  // Handle preflight requests
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  try {
    await webhookHandler.handleWebhook(req, res);
  } catch (error) {
    console.error('Webhook handler error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to process webhook',
    });
  }
}

