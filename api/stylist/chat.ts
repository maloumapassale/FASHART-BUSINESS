import type { VercelRequest, VercelResponse } from '@vercel/node';
import { generateStylistReply, type StylistChatBody } from '../../server/stylist.ts';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }
  const result = await generateStylistReply(req.body as StylistChatBody | undefined);
  res.status(result.status).json(result.json);
}
