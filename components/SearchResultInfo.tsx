interface SearchResultInfoProps {
    totalCount: number;
    totalPages: number;
    currentResults: number;
}

export function SearchResultInfo({ totalCount, totalPages, currentResults }: SearchResultInfoProps) {
    if (totalCount === 0) return null;

    return (
        <div className="mb-4 p-3 bg-blue-50 rounded-lg">
            <p className="text-sm text-gray-700">
                <span className="font-bold">{totalCount}件</span> の検索結果
                （{currentResults}件 / {Math.min(totalCount, totalPages * 100)}件）
            </p>
        </div>
    );
}