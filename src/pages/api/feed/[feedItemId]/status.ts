import type { NextApiRequest, NextApiResponse } from 'next';
import { feedItems } from '@/lib/mockData';

type ApiResponse = {
    success: boolean;
    message: string;
};

export default function handler(
    req: NextApiRequest,
    res: NextApiResponse<ApiResponse>
) {
    if (req.method !== 'POST') {
        res.setHeader('Allow', 'POST');
        return res.status(405).json({ success: false, message: 'Method Not Allowed' });
    }

    const { feedItemId } = req.query;

    // Get the new read status from the request body
    const { read } = req.body;

    // Validate the input: ensure 'read' is a boolean
    if (typeof read !== 'boolean') {
        return res.status(400).json({ success: false, message: "Request body must include a 'read' property of type boolean." });
    }

    const itemToUpdate = feedItems.find(item => item.id === feedItemId);

    if (!itemToUpdate) {
        return res.status(404).json({ success: false, message: `Feed item with ID ${feedItemId} not found.` });
    }

    // Update the item's read status based on the payload
    itemToUpdate.read = read;

    const statusText = read ? 'read' : 'unread';
    console.log(`[Mock API] Marked item '${feedItemId}' as ${statusText}.`);

    return res.status(200).json({ success: true, message: `Item ${feedItemId} has been marked as ${statusText}.` });
}
