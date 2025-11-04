import type { Project, Area, FeedItem } from '@/types';

// Define the shape of our global cache
declare global {
    var mockDBCache: {
        projects: Project[];
        areas: Area[];
        feedItems: FeedItem[];
    }
}

// Initial data generation functions (no changes here)
const projectsData: Project[] = [
    { id: 'proj-1', name: 'Project Phoenix' },
    { id: 'proj-2', name: 'Project Titan' },
];

const areasData: Area[] = [
    { id: 'area-1', project_id: 'proj-1', short_name: 'Finance' },
    { id: 'area-2', project_id: 'proj-1', short_name: 'Technology' },
    { id: 'area-3', project_id: 'proj-1', short_name: 'Strategy' },
    { id: 'area-4', project_id: 'proj-2', short_name: 'Marketing' },
];

const generateFeedItems = (projectId: string, areaId: string, count: number, startIdx: number): FeedItem[] => {
    // ... (implementation is the same)
    const items: FeedItem[] = [];
    const area = areasData.find(a => a.id === areaId);
    for (let i = 0; i < count; i++) {
        const id = startIdx + i;
        items.push({
            id: `feed-${id}`,
            project_id: projectId,
            area_id: areaId,
            timestamp: new Date(Date.now() - i * 3600000).toISOString(),
            content: `This is the full content for item ${id} in the ${area?.short_name} area.`,
            title: `${area?.short_name} Update #${id}: An Important Development`,
            summary: `Summary for feed item ${id}.`,
            imageUrl: `https://picsum.photos/seed/${id}/400/200`,
            read: Math.random() > 0.5,
        });
    }
    return items;
};

const feedItemsData: FeedItem[] = [
    ...generateFeedItems('proj-1', 'area-1', 20, 1),
    ...generateFeedItems('proj-1', 'area-2', 20, 21),
    ...generateFeedItems('proj-1', 'area-3', 20, 41),
    ...generateFeedItems('proj-2', 'area-4', 20, 61),
];


// --- THE MAGIC ---
// This is the key part. We attach our data to the global object.
// We use `globalThis` for compatibility across environments.
let cache = globalThis.mockDBCache;

if (!cache) {
    cache = globalThis.mockDBCache = {
        projects: projectsData,
        areas: areasData,
        feedItems: feedItemsData,
    };
    console.log('✅ Mock DB Initialized on global cache.');
}

// Export the cached versions
export const projects = cache.projects;
export const areas = cache.areas;
export const feedItems = cache.feedItems;
