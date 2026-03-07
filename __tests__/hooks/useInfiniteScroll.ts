import { renderHook } from '@testing-library/react';
import { useInfiniteScroll } from '@/hooks/useInfiniteScroll';

describe('useInfiniteScroll', () => {
    const mockOnLoadMore = jest.fn();

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('observerTargetのrefオブジェクトが返される', () => {
        const { result } = renderHook(() =>
            useInfiniteScroll({ onLoadMore: mockOnLoadMore })
        );

        // refオブジェクトが返されることを確認
        expect(result.current).toBeDefined();
        expect(result.current).toHaveProperty('current');
    });

    it('observerTargetの初期値はnull', () => {
        const { result } = renderHook(() =>
            useInfiniteScroll({ onLoadMore: mockOnLoadMore })
        );

        // 初期値はnull
        expect(result.current.current).toBeNull();
    });

    it('カスタムthreshold値でフックが正常に動作する', () => {
        const { result } = renderHook(() =>
            useInfiniteScroll({ onLoadMore: mockOnLoadMore, threshold: 500 })
        );

        // refオブジェクトが正しく返される
        expect(result.current).toBeDefined();
        expect(result.current.current).toBeNull();
    });
});