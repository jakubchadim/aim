// src/components/FeedItemCard.tsx
import Link from 'next/link';
import { forwardRef } from 'react';
import type { FeedItem } from '@/types';

type FeedItemCardProps = {
    item: FeedItem;
    projectId: string;
    isSelected?: boolean;
    className?: string;
};

// Use forwardRef to pass the ref needed for the intersection observer
export const FeedItemCard = forwardRef<HTMLAnchorElement, FeedItemCardProps>(
    function FeedItemCard(props, ref) {
        const { item, projectId, isSelected, className } = props;

        return (
            <Link href={`/projects/${projectId}/feed/${item.id}`} ref={ref} className={`block ${className}`}>
                <article
                    className={`relative rounded-xl border p-4 transition-all duration-300 cursor-pointer group ${
                        isSelected
                            ? 'border-blue-500 bg-blue-50/50 shadow-md'
                            : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm'
                    }`}
                >
                    <div className="flex items-center gap-4">
                        <figure className="flex-shrink-0">
                            <img alt="Content thumbnail" className="w-20 h-20 object-cover rounded-lg" src={item.imageUrl} />
                        </figure>
                        <div className="flex-1 min-w-0">
                            <header className="mb-1">
                                <h3 className="text-base font-semibold leading-tight group-hover:text-blue-600 transition-colors truncate">
                                    {item.title}
                                </h3>
                            </header>
                            <p className="text-sm line-clamp-2 text-gray-500">{item.summary}</p>
                            <div className="mt-2 flex items-center gap-3 text-xs text-gray-500">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 border border-gray-200">
                        {item.area_id}
                    </span>
                            </div>
                        </div>
                    </div>
                    {!item.read && <span aria-label="New" className="absolute top-2 left-2 w-2.5 h-2.5 rounded-full bg-orange-500"></span>}
                </article>
            </Link>
        );
    }
);
