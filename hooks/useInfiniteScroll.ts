
import { useEffect, useRef, useCallback } from 'react';

interface UseInfiniteScrollOptions {
    onLoadMore: () => void;
    threshold?: number; // ページ下部からの距離（px）
}

/**
 * スクロール時に自動的にデータを読み込むカスタムフック
 */
export function useInfiniteScroll({
                                      onLoadMore,
                                      threshold = 200
                                  }: UseInfiniteScrollOptions) {
    const observerTarget = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!observerTarget.current) return;

        const observer = new IntersectionObserver(
            (entries) => {
                // observerTargetが画面に見えたら onLoadMore を実行
                if (entries[0].isIntersecting) {
                    onLoadMore();
                }
            },
            {
                rootMargin: `${threshold}px`
            }
        );

        observer.observe(observerTarget.current);

        return () => {
            observer.disconnect();
        };
    }, [onLoadMore, threshold]);

    return observerTarget;
}