// src/pages/api/projects/[projectId]/feed/index.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { feedItems } from '@/lib/mockData';
import type { PaginatedFeedResponse } from '@/types';

export default function handler(
    req: NextApiRequest,
    res: NextApiResponse<PaginatedFeedResponse>
) {
    const { projectId, areaId, page = '1', limit = '10' } = req.query;

    let items = feedItems.filter(item => item.project_id === projectId);

    if (areaId && areaId !== 'all') {
        items = items.filter(item => item.area_id === areaId);
    }

    items.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);
    const startIndex = (pageNum - 1) * limitNum;
    const endIndex = pageNum * limitNum;
    const paginatedItems = items.slice(startIndex, endIndex);

    res.status(200).json({
        items: paginatedItems,
        hasNextPage: endIndex < items.length,
    });
}
