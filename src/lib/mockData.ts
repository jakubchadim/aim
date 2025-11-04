// src/lib/mockData.ts
import type { Project, Area, FeedItem } from '@/types';

export const projects: Project[] = [
    { id: 'proj-1', name: 'Project Phoenix' },
    { id: 'proj-2', name: 'Project Titan' },
];

export const areas: Area[] = [
    { id: 'area-1', project_id: 'proj-1', short_name: 'Finance' },
    { id: 'area-2', project_id: 'proj-1', short_name: 'Technology' },
    { id: 'area-3', project_id: 'proj-1', short_name: 'Strategy' },
    { id: 'area-4', project_id: 'proj-2', short_name: 'Marketing' },
];

// Helper to generate a list of feed items
const generateFeedItems = (projectId: string, areaId: string, count: number, startIdx: number): FeedItem[] => {
    const items: FeedItem[] = [];
    const area = areas.find(a => a.id === areaId);
    for (let i = 0; i < count; i++) {
        const id = startIdx + i;
        items.push({
            id: `feed-${id}`,
            project_id: projectId,
            area_id: areaId,
            timestamp: new Date(Date.now() - i * 3600000).toISOString(),
            content: `This is the full content for item ${id} in the ${area?.short_name} area. It's a detailed explanation.`,
            title: `${area?.short_name} Update #${id}: An Important Development`,
            summary: `Summary for feed item ${id}. The quick brown fox jumps over the lazy dog.`,
            imageUrl: `https://picsum.photos/seed/${id}/400/200`,
            read: Math.random() > 0.5, // Randomly mark as read or unread
        });
    }
    return items;
};

export const feedItems: FeedItem[] = [
    ...generateFeedItems('proj-1', 'area-1', 20, 1),
    ...generateFeedItems('proj-1', 'area-2', 20, 21),
    ...generateFeedItems('proj-1', 'area-3', 20, 41),
    ...generateFeedItems('proj-2', 'area-4', 20, 61),
];
