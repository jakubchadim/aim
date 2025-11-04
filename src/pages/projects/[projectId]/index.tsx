import { useEffect, useState, useRef, useCallback } from 'react';
import { useRouter } from 'next/router';
import { Layout } from '@/components/Layout';
import { FeedItemCard } from '@/components/FeedItemCard';
import type { Area, AreaStat, FeedItem, PaginatedFeedResponse } from '@/types';

export default function ProjectFeedPage() {
  const router = useRouter();
  const projectId = router.query.projectId as string;
  const selectedAreaId = (router.query.area as string) || 'all';

  const [areas, setAreas] = useState<Area[]>([]);
  const [stats, setStats] = useState<AreaStat[]>([]);
  const [feedItems, setFeedItems] = useState<FeedItem[]>([]);
  const [page, setPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const observer = useRef<IntersectionObserver>();

  // Reset feed when filters change
  useEffect(() => {
    if (!projectId) return;
    setFeedItems([]);
    setPage(1);
    setHasNextPage(true);
  }, [projectId, selectedAreaId]);

  // Fetch areas and stats
  useEffect(() => {
    if (!projectId) return;
    fetch(`/api/projects/${projectId}/areas`).then(res => res.json() as Promise<Area[]>).then(setAreas);
fetch(`/api/projects/${projectId}/areas/stats`).then(res => res.json() as Promise<AreaStat[]>).then(setStats);
}, [projectId]);

// Fetch feed items
useEffect(() => {
    if (!projectId || !hasNextPage) return;
    setIsLoading(true);
    const url = `/api/projects/${projectId}/feed?page=${page}&limit=10&areaId=${selectedAreaId}`;
    fetch(url)
        .then(res => res.json() as Promise<PaginatedFeedResponse>)
        .then(data => {
            setFeedItems(prev => [...prev, ...data.items]);
            setHasNextPage(data.hasNextPage);
            setIsLoading(false);
        });
}, [projectId, selectedAreaId, page, hasNextPage]);

// Infinite scroll observer
const lastItemRef = useCallback((node: HTMLAnchorElement | null) => {
    if (isLoading) return;
    if (observer.current) observer.current.disconnect();
    observer.current = new IntersectionObserver(entries => {
        if (entries[0].isIntersecting && hasNextPage) {
            setPage(prev => prev + 1);
        }
    });
    if (node) observer.current.observe(node);
}, [isLoading, hasNextPage]);

const handleCategoryClick = (areaId: string) => {
    const url = {
        pathname: `/projects/${projectId}`,
        query: { area: areaId }
    }
    router.push(url, undefined, { shallow: true });
};

const getStat = (areaId: string, type: 'total' | 'unread') => {
    const stat = stats.find(s => s.area_id === areaId);
    if (!stat) return 0;
    return type === 'total' ? stat.total_count : stat.unread_count;
}

const totalUnread = stats.reduce((acc, curr) => acc + curr.unread_count, 0);

return (
    <Layout>
        <section className="h-full w-full flex">
            <div className="h-full border-r border-gray-200 overflow-y-auto w-full md:w-1/3 min-w-[320px]">
                <div className="p-6">
                    <header className="mb-4">
                        <nav className="flex flex-wrap items-center gap-2">
                            <button
                                onClick={() => handleCategoryClick('all')}
                                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-sm transition-colors ${selectedAreaId === 'all' ? 'bg-blue-100 border-blue-500 text-blue-600' : 'bg-white hover:border-gray-400'}`}
                            >
                                <span>All</span>
                                <span className="bg-gray-200 text-gray-800 inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5 rounded-full text-xs font-semibold">{totalUnread}</span>
                            </button>
                            {areas.map(area => (
                                <button
                                    key={area.id}
                                    onClick={() => handleCategoryClick(area.id)}
                                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-sm transition-colors ${selectedAreaId === area.id ? 'bg-blue-100 border-blue-500 text-blue-600' : 'bg-white hover:border-gray-400'}`}
                                >
                                    <span>{area.short_name}</span>
                                    <span className="bg-gray-200 text-gray-800 inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5 rounded-full text-xs font-semibold">{getStat(area.id, 'unread')}</span>
                                </button>
                            ))}
                        </nav>
                    </header>
                    <div className="space-y-3">
                        {feedItems.map((item, index) => {
                            const isLastItem = feedItems.length === index + 1;
                            return <FeedItemCard ref={isLastItem ? lastItemRef : null} key={item.id} item={item} projectId={projectId} />;
                        })}
                        {isLoading && <p className="text-center p-4">Loading more...</p>}
                        {!hasNextPage && feedItems.length > 0 && <p className="text-center p-4 text-gray-500">You've reached the end.</p>}
                    </div>
                </div>
            </div>
            <div className="hidden md:block w-2/3 h-full bg-white p-8">
                <div className="flex items-center justify-center h-full border-2 border-dashed rounded-lg">
                    <p className="text-gray-500">Select an item from the feed to view details</p>
                </div>
            </div>
        </section>
    </Layout>
);
}
