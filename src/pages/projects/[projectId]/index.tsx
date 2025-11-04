import { useEffect, useState, useRef, useCallback } from 'react';
import { useRouter } from 'next/router';
import { Layout } from '@/components/Layout';
import { FeedItemCard } from '@/components/FeedItemCard';
import type { Area, AreaStat, FeedItem, PaginatedFeedResponse } from '@/types';
import {FeedItemDetail} from "@/components/FeedItemDetail";
import {MarkAllAsReadButton} from "@/components/MarkAllAsReadButton";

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

    const updateReadStatus = useCallback((feedId: string, newReadStatus: boolean) => {
        let updatedStats = false

        // Use a functional update for feedItems to get the most current state
        setFeedItems(currentItems => {
            const itemIndex = currentItems.findIndex(i => i.id === feedId);

            // If item isn't found or status is already correct, do nothing.
            if (itemIndex === -1 || currentItems[itemIndex].read === newReadStatus) {
                return currentItems;
            }

            // Get the area_id before we continue
            const areaIdToUpdate = currentItems[itemIndex].area_id;

            if (areaIdToUpdate && !updatedStats) {
                updatedStats = true // React is calling this twice

                // The amount to change the unread_count by.
                // If marking as read (true), decrement. If marking as unread (false), increment.
                const increment = newReadStatus ? -1 : 1;

                // Use a functional update for stats
                setStats(currentStats => {
                    return currentStats.map(stat =>
                        stat.area_id === areaIdToUpdate
                            ? { ...stat, unread_count: Math.max(0, stat.unread_count + increment) } // Prevent going below zero
                            : stat
                    );
                });
            }

            // Create the new array with the updated item
            const updatedItems = [...currentItems];
            updatedItems[itemIndex] = { ...updatedItems[itemIndex], read: newReadStatus };
            return updatedItems;
        });

        // Optimistically update the selected item as well
        setSelectedItem(currentItem => {
            if (currentItem?.id === feedId && currentItem.read !== newReadStatus) {
                return { ...currentItem, read: newReadStatus };
            }
            return currentItem;
        });

        // The API call happens in the background
        fetch(`/api/feed/${feedId}/status`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ read: newReadStatus }),
        })
            .then(res => {
                if (!res.ok) {
                    // If the API call fails, we should revert the state.
                    throw new Error('API update failed');
                }
                // On success, we don't need to do anything because the UI is already updated.
                // You could consider a re-sync with fetchStats() periodically or on page load.
            })
            .catch(() => {
                // Revert all optimistic updates on failure
                setFeedItems(currentItems =>
                    currentItems.map(i => (i.id === feedId ? { ...i, read: !newReadStatus } : i))
                );
            });
// We removed all dependencies by using functional updates, making this callback stable.
    }, []);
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

            // Todo: Should be mark read after content is loaded?
            updateReadStatus(selectedFeedId, true);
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

    const handleCategoryClick = (areaId: string) => {
        router.push({ pathname: `/projects/${projectId}`, query: { area: areaId } }, undefined, { shallow: true });
    };

    const getStat = (areaId: string) => stats.find(s => s.area_id === areaId)?.unread_count ?? 0;
    const totalUnread = stats.reduce((acc, curr) => acc + curr.unread_count, 0);

    const currentUnreadCount = selectedAreaId === 'all'
        ? totalUnread
        : getStat(selectedAreaId);

    const currentCategoryName = selectedAreaId === 'all'
        ? 'All'
        : areas.find(a => a.id === selectedAreaId)?.short_name ?? '';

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

                            <MarkAllAsReadButton
                                className="mt-3"
                                unreadCount={currentUnreadCount}
                                categoryName={currentCategoryName}
                                onMarkAllRead={() => {}}
                                onUndo={() => {}}
                            />
                        </header>
                        <div className="space-y-3">
                            {feedItems.map((item, index) => {
                                const isLastItem = feedItems.length === index + 1;
                                return (
                                    <FeedItemCard
                                        ref={isLastItem ? lastItemRef : null}
                                        key={item.id}
                                        item={item}
                                        area={areas.find((a) => a.id === item.area_id)?.short_name}
                                        isSelected={item.id === selectedFeedId}
                                        onClick={() => handleItemSelect(item.id)}
                                        onToggleRead={() => {
                                            updateReadStatus(item.id, !item.read);
                                        }}
                                        onToggleFavorite={() => {
                                            console.log(`Toggling favorite for ${item.id}`);
                                        }}
                                        onShare={() => {
                                            console.log(`Sharing ${item.id}`);
                                        }}
                                        onDelete={() => {
                                            console.log(`Deleting ${item.id}`);
                                        }}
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
                        <FeedItemDetail {...selectedItem} o />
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
