import { forwardRef } from 'react';
import type { FeedItem } from '@/types';

// Extend the props to accept new handlers and state
type FeedItemCardProps = {
    item: FeedItem & { isFavorite?: boolean }; // Add isFavorite state
    area?: string;
    isSelected?: boolean;
    className?: string;
    onClick: () => void;
    // Add new handlers for the actions
    onToggleRead: (e: MouseEvent) => void;
    onToggleFavorite: (e: MouseEvent) => void;
    onShare: (e: MouseEvent) => void;
    onDelete: (e: MouseEvent) => void;
};

// Use forwardRef to pass the ref needed for the intersection observer
export const FeedItemCard = forwardRef<HTMLDivElement, FeedItemCardProps>(
    function FeedItemCard(props, ref) {
        const { item, area, isSelected, className, onClick, onToggleRead, onToggleFavorite, onShare, onDelete } = props;

        // The entire card is now a clickable div
        return (
            <div ref={ref} onClick={onClick} className={`block ${className}`}>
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
                        {area ?? item.area_id}
                    </span>
                            </div>
                        </div>
                    </div>
                    {!item.read && <span aria-label="New" className="absolute top-2 left-2 w-2.5 h-2.5 rounded-full bg-orange-500"></span>}
                    <div
                        aria-label="Quick actions"
                        className="absolute left-2 bottom-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                        onClick={(e) => {e.stopPropagation()}}
                    >
                        <div className="inline-flex items-center gap-1 bg-background/80 backdrop-blur-sm border border-gray-400 rounded-full px-2 py-1 shadow-sm">
                            <ActionButton label="Share" onClick={onShare}>
                                <Icon><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><line x1="8.59" y1="13.51" x2="15.42" y2="17.49" /><line x1="15.41" y1="6.51" x2="8.59" y2="10.49" /></Icon>
                            </ActionButton>

                            <ActionButton label={item.isFavorite ? "Un-favorite" : "Favorite"} onClick={onToggleFavorite}>
                                <Icon className={item.isFavorite ? 'fill-red-500 stroke-red-500' : ''}>
                                    <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                                </Icon>
                            </ActionButton>

                            {/* This separator is a nice touch */}
                            <div className="h-4 w-px bg-gray-600 mx-1" />

                            <ActionButton label={item.read ? "Mark as unread" : "Mark as read"} onClick={onToggleRead}>
                                <Icon className={item.read ? 'stroke-orange-500' : ''}>
                                    {item.read
                                        ? <path d="M20 6 9 17l-5-5" />
                                        : <><path d="M18 6 7 17l-5-5" /><path d="m22 10-7.5 7.5L13 16" /></>
                                    }
                                </Icon>
                            </ActionButton>

                            <ActionButton label="Delete" onClick={onDelete}>
                                <Icon className="hover:stroke-destructive">
                                    <path d="M3 6h18" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><line x1="10" x2="10" y1="11" y2="17" /><line x1="14" x2="14" y1="11" y2="17" />
                                </Icon>
                            </ActionButton>
                        </div>
                    </div>
                </article>
            </div>
        );
    }
);

// A generic Icon component to wrap SVGs
const Icon = (props: { children: React.ReactNode, className?: string }) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={props.className}
        aria-hidden="true"
    >
        {props.children}
    </svg>
);

// A reusable Tooltip component for the action buttons
const ActionButton = (props: {
    label: string;
    children: React.ReactNode;
    onClick: (e: React.MouseEvent) => void;
    className?: string;
}) => (
    <div className="relative group/tooltip">
        <button
            type="button"
            className={`p-1.5 rounded-full hover:bg-accent transition-colors ${props.className ?? ''}`}
            aria-label={props.label}
            onClick={props.onClick}
        >
            {props.children}
        </button>
        <div
            role="tooltip"
            className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max pointer-events-none opacity-0 group-hover/tooltip:opacity-100 transition-opacity"
        >
            <div className="px-2 py-1 rounded bg-foreground text-background text-xs shadow-lg">
                {props.label}
            </div>
            <div className="w-0 h-0 border-l-4 border-r-4 border-t-4 border-l-transparent border-r-transparent border-t-foreground mx-auto" />
        </div>
    </div>
);
