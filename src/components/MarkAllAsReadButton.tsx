import { useState, useRef, useEffect, useCallback } from 'react';

type MarkAllAsReadButtonProps = {
    unreadCount: number;
    categoryName: string;
    onMarkAllRead: () => void;
    onUndo: () => void;
    className?: string;
};

export function MarkAllAsReadButton(props: MarkAllAsReadButtonProps) {
    const { unreadCount, categoryName, onMarkAllRead, onUndo, className } = props;

    const [isUndoVisible, setIsUndoVisible] = useState(false);
    const undoTimerRef = useRef<NodeJS.Timeout | null>(null);

    // Clean up the timer if the component unmounts
    useEffect(() => {
        return () => {
            if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
        };
    }, []);

    // When the category changes, hide the "Undo" button from the previous action
    useEffect(() => {
        setIsUndoVisible(false);
        if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    }, [categoryName]);

    const handleMarkReadClick = useCallback(() => {
        onMarkAllRead();
        setIsUndoVisible(true);
        undoTimerRef.current = setTimeout(() => setIsUndoVisible(false), 5000); // Hide after 5s
    }, [onMarkAllRead]);

    const handleUndoClick = useCallback(() => {
        onUndo();
        setIsUndoVisible(false);
        if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    }, [onUndo]);

    // The primary visibility condition: Only render if there are unread items.
    if (unreadCount === 0) {
        return null;
    }

    return (
        <div className={`flex justify-center items-center py-2 ${className}`}>
            {isUndoVisible ? (
                <div className="text-sm">
                    <span>Items marked as read.</span>
                    <button
                        onClick={handleUndoClick}
                        className="ml-2 font-semibold text-primary hover:underline"
                    >
                        Undo
                    </button>
                </div>
            ) : (
                <button
                    onClick={handleMarkReadClick}
                    className="text-sm font-semibold text-primary hover:underline"
                >
                    Mark all {unreadCount} in {categoryName} as read
                </button>
            )}
        </div>
    );
}
