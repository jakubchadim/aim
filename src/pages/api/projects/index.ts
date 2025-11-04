// src/pages/api/projects/index.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { projects } from '@/lib/mockData';
import type { Project } from '@/types';

export default function handler(
    req: NextApiRequest,
    res: NextApiResponse<Project[]>
) {
    res.status(200).json(projects);
}
