interface SearchResultInfoProps {
    totalCount: number;
    currentResults: number;
}

export function SearchResultInfo({ totalCount, currentResults }: SearchResultInfoProps) {

    return (
        <div className="mb-4 p-3 bg-blue-50 rounded-lg">
            <p className="text-sm text-gray-700">
                <span className="font-bold">{totalCount}件</span> の検索結果
            {totalCount > 0 && (
                <>（{currentResults}件 / {totalCount}件）</>
            )}
        </p>
    </div>
);
}