// src/pages/api/projects/[projectId]/areas/stats.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { areas, feedItems } from '@/lib/mockData';
import type { AreaStat } from '@/types';

export default function handler(
    req: NextApiRequest,
    res: NextApiResponse<AreaStat[]>
) {
    const { projectId } = req.query;
    const projectAreas = areas.filter(area => area.project_id === projectId);

    const stats: AreaStat[] = projectAreas.map(area => {
        const itemsInArea = feedItems.filter(item => item.area_id === area.id);
        const unread = itemsInArea.filter(item => !item.read).length;
        return {
            area_id: area.id,
            unread_count: unread,
            total_count: itemsInArea.length,
        };
    });

    res.status(200).json(stats);
}
