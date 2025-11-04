// src/types/index.ts

// The base Project entity
export type Project = {
    id: string;
    name: string;
};

// The Area (Category) entity
export type Area = {
    id: string;
    project_id: string;
    short_name: string;
};

// The FeedItem entity, extended with UI properties
export type FeedItem = {
    id: string;
    project_id: string;
    area_id: string;
    timestamp: string; // ISO date
    content: string;
    // Additional properties for the UI
    title: string;
    summary: string;
    imageUrl: string;
    read: boolean;
};

// Type for the statistics endpoint for each area
export type AreaStat = {
    area_id: string;
    unread_count: number;
    total_count: number;
};

// Type for the paginated feed response from the API
export type PaginatedFeedResponse = {
    items: FeedItem[];
    hasNextPage: boolean;
};
