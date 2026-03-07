
interface LoadMoreIndicatorProps {
    loading: boolean;
    hasMore: boolean;
    totalResults: number;
}

export function LoadMoreIndicator({ loading, hasMore, totalResults }: LoadMoreIndicatorProps) {
    if (!hasMore && totalResults > 0) {
        return (
            <div className="text-center py-8 text-gray-500">
                ✅ すべての結果を読み込みました（{totalResults}件）
            </div>
        );
    }

    if (!hasMore) return null;

    return (
        <div className="flex justify-center py-8">
            {loading ? (
                <div className="text-gray-500">
                    <div className="animate-spin">⏳</div>
                    読み込み中...
                </div>
            ) : (
                <p className="text-gray-400">下にスクロールして追加読み込み</p>
            )}
        </div>
    );
}