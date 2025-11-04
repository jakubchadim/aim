// src/pages/api/feed/[feedItemId].ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { feedItems } from '@/lib/mockData';
import type { FeedItem } from '@/types';

export default function handler(
    req: NextApiRequest,
    res: NextApiResponse<FeedItem | { message: string }>
) {
    const { feedItemId } = req.query;
    const item = feedItems.find(item => item.id === feedItemId);

    if (item) {
        res.status(200).json(item);
    } else {
        res.status(404).json({ message: 'Feed item not found' });
    }
}
