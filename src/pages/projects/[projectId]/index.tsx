import { useEffect, useState, useRef, useCallback } from 'react';
import { useRouter } from 'next/router';
import { Layout } from '@/components/Layout';
import { FeedItemCard } from '@/components/FeedItemCard';
import type { Area, AreaStat, FeedItem, PaginatedFeedResponse } from '@/types';

export default function ProjectFeedPage() {
    const router = useRouter();
    // Read all relevant params from the router query
    const projectId = router.query.projectId as string;
    const selectedAreaId = (router.query.area as string) || 'all';
    const selectedFeedId = router.query.feedId as string | undefined;

    // State for the feed list
    const [areas, setAreas] = useState<Area[]>([]);
    const [stats, setStats] = useState<AreaStat[]>([]);
    const [feedItems, setFeedItems] = useState<FeedItem[]>([]);
    const [page, setPage] = useState(1);
    const [hasNextPage, setHasNextPage] = useState(true);
    const [isLoadingList, setIsLoadingList] = useState(false);
    const observer = useRef<IntersectionObserver>();

    // State for the detail view
    const [selectedItem, setSelectedItem] = useState<FeedItem | null>(null);
    const [isLoadingDetail, setIsLoadingDetail] = useState(false);

    // Effect to fetch the selected item's details when feedId in URL changes
    useEffect(() => {
        if (selectedFeedId) {
            setIsLoadingDetail(true);
            setSelectedItem(null); // Clear previous item
            fetch(`/api/feed/${selectedFeedId}`)
                .then(res => res.json() as Promise<FeedItem>)
                .then(data => {
                    if (data) setSelectedItem(data);
                }).finally(() => {
                setIsLoadingDetail(false);
            });
        } else {
            setSelectedItem(null); // Clear item if feedId is removed from URL
        }
    }, [selectedFeedId]);

    // Reset feed list when filters change
    useEffect(() => {
        if (!projectId) return;
        setFeedItems([]);
        setPage(1);
        setHasNextPage(true);
    }, [projectId, selectedAreaId]);

    // Fetch areas and stats (no changes here)
    useEffect(() => {
        if (!projectId) return;
        fetch(`/api/projects/${projectId}/areas`).then(res => res.json() as Promise<Area[]>).then(setAreas);
        fetch(`/api/projects/${projectId}/areas/stats`).then(res => res.json() as Promise<AreaStat[]>).then(setStats);
    }, [projectId]);

    // Fetch feed items for the list
    useEffect(() => {
        if (!projectId || !hasNextPage) return;
        setIsLoadingList(true);
        const url = `/api/projects/${projectId}/feed?page=${page}&limit=10&areaId=${selectedAreaId}`;
        fetch(url)
            .then(res => res.json() as Promise<PaginatedFeedResponse>)
            .then(data => {
                setFeedItems(prev => [...prev, ...data.items]);
                setHasNextPage(data.hasNextPage);
            }).finally(() => {
            setIsLoadingList(false);
        });
    }, [projectId, selectedAreaId, page, hasNextPage]);

    // Infinite scroll observer (no changes here)
    const lastItemRef = useCallback((node: HTMLDivElement | null) => {
        if (isLoadingList) return;
        if (observer.current) observer.current.disconnect();
        observer.current = new IntersectionObserver(entries => {
            if (entries[0].isIntersecting && hasNextPage) {
                setPage(prev => prev + 1);
            }
        });
        if (node) observer.current.observe(node);
    }, [isLoadingList, hasNextPage]);

    // Handler to update URL when an item is clicked
    const handleItemSelect = (feedId: string) => {
        router.push(
            { pathname: router.pathname, query: { ...router.query, feedId } },
            undefined,
            { shallow: true } // Use shallow routing to prevent page reload
        );
    };

    // Handler to close the detail view by removing feedId from URL
    const handleCloseDetail = () => {
        const { feedId, ...restQuery } = router.query;
        router.push(
            { pathname: router.pathname, query: restQuery },
            undefined,
            { shallow: true }
        );
    };

    const handleCategoryClick = (areaId: string) => {
        router.push({ pathname: `/projects/${projectId}`, query: { area: areaId } }, undefined, { shallow: true });
    };

    const getStat = (areaId: string) => stats.find(s => s.area_id === areaId)?.unread_count ?? 0;
    const totalUnread = stats.reduce((acc, curr) => acc + curr.unread_count, 0);

    return (
        <Layout>
            <section className="h-full w-full flex">
                {/* Left Column: Feed List */}
                <div className="h-full border-r border-gray-200 overflow-y-auto w-full md:w-1/3 min-w-[360px]">
                    <div className="p-6">
                        <header className="mb-4">
                            <nav className="flex flex-wrap items-center gap-2">
                                <button
                                    onClick={() => handleCategoryClick('all')}
                                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-sm transition-colors ${selectedAreaId === 'all' ? 'bg-blue-100 border-blue-500 text-blue-600' : 'bg-white border-gray-300 hover:border-gray-400'}`}
                                >
                                    <span>All</span>
                                    <span className="bg-gray-200 text-gray-800 inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5 rounded-full text-xs font-semibold">{totalUnread}</span>
                                </button>
                                {areas.map(area => (
                                    <button
                                        key={area.id}
                                        onClick={() => handleCategoryClick(area.id)}
                                        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-sm transition-colors ${selectedAreaId === area.id ? 'bg-blue-100 border-blue-500 text-blue-600' : 'bg-white border-gray-300 hover:border-gray-400'}`}
                                    >
                                        <span>{area.short_name}</span>
                                        <span className="bg-gray-200 text-gray-800 inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5 rounded-full text-xs font-semibold">{getStat(area.id)}</span>
                                    </button>
                                ))}
                            </nav>
                        </header>
                        <div className="space-y-3">
                            {feedItems.map((item, index) => {
                                const isLastItem = feedItems.length === index + 1;
                                return (
                                    <FeedItemCard
                                        ref={isLastItem ? lastItemRef : null}
                                        key={item.id}
                                        item={item}
                                        isSelected={item.id === selectedFeedId}
                                        onClick={() => handleItemSelect(item.id)}
                                    />
                                );
                            })}
                            {isLoadingList && <p className="text-center p-4">Loading more...</p>}
                            {!hasNextPage && feedItems.length > 0 && <p className="text-center p-4 text-gray-500">You've reached the end.</p>}
                        </div>
                    </div>
                </div>

                {/* Right Column: Detail View */}
                <div className="hidden md:block w-2/3 h-full overflow-y-auto bg-white">
                    {isLoadingDetail && <div className="p-8 text-center">Loading Details...</div>}

                    {!isLoadingDetail && selectedItem && (
                        <article className="max-w-4xl mx-auto px-8 py-8">
                            {/*<button*/}
                            {/*    onClick={handleCloseDetail}*/}
                            {/*    className="flex items-center gap-2 text-gray-500 hover:text-gray-900 transition-colors mb-4">*/}
                            {/*    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>*/}
                            {/*    <span className="font-medium">Back to Feed</span>*/}
                            {/*</button>*/}
                            <header className="mb-8">
                                <h1 className="text-2xl font-bold text-gray-900 leading-tight mb-6">{selectedItem.title}</h1>
                                <p className="text-lg text-gray-600">{selectedItem.summary}</p>
                            </header>
                            <img alt={selectedItem.title} className="w-full h-96 object-cover rounded-xl mb-8" src={selectedItem.imageUrl} />
                            <div className="prose prose-lg max-w-none">
                                <p>{selectedItem.content}</p>
                            </div>
                        </article>
                    )}

                    {!isLoadingDetail && !selectedItem && (
                        <div className="flex items-center justify-center h-[calc(100%-4rem)] border-2 border-dashed border-gray-200 rounded-lg m-8">
                            <p className="text-gray-500">Select an item from the feed to view its details</p>
                        </div>
                    )}
                </div>
            </section>
        </Layout>
    );
}
