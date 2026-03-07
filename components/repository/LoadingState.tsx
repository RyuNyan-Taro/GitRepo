export function LoadingState() {
    return (
        <div className="w-full max-w-2xl mx-auto p-4 text-center">
            <div className="animate-spin text-2xl">⏳</div>
            <p className="text-gray-500 mt-2">読み込み中...</p>
        </div>
    );
}