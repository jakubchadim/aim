// src/pages/api/projects/[projectId]/areas/index.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { areas } from '@/lib/mockData';
import type { Area } from '@/types';

export default function handler(
    req: NextApiRequest,
    res: NextApiResponse<Area[]>
) {
    const { projectId } = req.query;
    const projectAreas = areas.filter(area => area.project_id === projectId);
    res.status(200).json(projectAreas);
}
