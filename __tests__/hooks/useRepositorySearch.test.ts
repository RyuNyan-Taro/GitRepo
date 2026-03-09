import { renderHook, act, waitFor } from '@testing-library/react';
import { useRepositorySearch } from '@/hooks/useRepositorySearch';
import { githubService } from '@/services/githubService';
import { Repository } from '@/types/Repository';
import { SearchErrorType } from "@/types/RepositorySearchError";

// githubServiceをモック化
jest.mock('@/services/githubService', () => ({
    githubService: {
        searchRepositories: jest.fn(),
    },
}));

// sessionStorageのモック
const mockSessionStorage = (() => {
    let store: Record<string, string> = {};

    return {
        getItem: (key: string) => store[key] || null,
        setItem: (key: string, value: string) => {
            store[key] = value;
        },
        removeItem: (key: string) => {
            delete store[key];
        },
        clear: () => {
            store = {};
        },
    };
})();

Object.defineProperty(window, 'sessionStorage', {
    value: mockSessionStorage,
});

describe('useRepositorySearch', () => {
    const mockRepositories = [
        new Repository(1, 'react', 'https://avatar1.com', 'facebook', 'https://github.com/facebook/react'),
        new Repository(2, 'vue', 'https://avatar2.com', 'vuejs', 'https://github.com/vuejs/vue'),
    ];

    beforeEach(() => {
        jest.clearAllMocks();
        mockSessionStorage.clear();
        (githubService.searchRepositories as jest.Mock).mockResolvedValue({
            repositories: mockRepositories,
            totalCount: 20,
            totalPages: 2,
        });
    });

    it('初期状態が正しく設定される', () => {
        const { result } = renderHook(() => useRepositorySearch());

        expect(result.current.searchQuery).toBe('');
        expect(result.current.results).toEqual([]);
        expect(result.current.totalCount).toBe(0);
        expect(result.current.totalPages).toBe(0);
        expect(result.current.currentPage).toBe(1);
        expect(result.current.loading).toBe(false);
        expect(result.current.loadingMore).toBe(false);
        expect(result.current.error).toBe('');
    });

    it('検索クエリが更新される', () => {
        const { result } = renderHook(() => useRepositorySearch());

        act(() => {
            result.current.setSearchQuery('react');
        });

        expect(result.current.searchQuery).toBe('react');
    });

    it('検索が成功するとリポジトリが取得される', async () => {
        const { result } = renderHook(() => useRepositorySearch());

        await act(async () => {
            await result.current.handleSearch('react');
        });

        expect(githubService.searchRepositories).toHaveBeenCalledWith('react', 1, 50);
        expect(result.current.results).toEqual(mockRepositories);
        expect(result.current.totalCount).toBe(20);
        expect(result.current.totalPages).toBe(2);
        expect(result.current.loading).toBe(false);
        expect(result.current.error).toBe('');
    });

    it('空の検索クエリでエラーメッセージが表示される', async () => {
        const { result } = renderHook(() => useRepositorySearch());

        await act(async () => {
            await result.current.handleSearch('  ');
        });

        expect(result.current.error).toBe('検索キーワードを入力してください');
        expect(githubService.searchRepositories).not.toHaveBeenCalled();
    });

    it('検索失敗時にエラーメッセージが表示される', async () => {
        (githubService.searchRepositories as jest.Mock).mockRejectedValueOnce(
            new Error('API Error')
        );

        const { result } = renderHook(() => useRepositorySearch());

        await act(async () => {
            await result.current.handleSearch('react');
        });

        expect(result.current.error).toBe('検索に失敗しました');
        expect(result.current.results).toEqual([]);
    });

    it('loadMoreで次のページが読み込まれる', async () => {
        const { result } = renderHook(() => useRepositorySearch());

        // 最初の検索
        await act(async () => {
            await result.current.handleSearch('react');
        });

        expect(result.current.currentPage).toBe(1);
        expect(result.current.results.length).toBe(2);

        // 追加読み込み
        const additionalRepos = [
            new Repository(3, 'angular', 'https://avatar3.com', 'angular', 'https://github.com/angular/angular'),
        ];
        (githubService.searchRepositories as jest.Mock).mockResolvedValueOnce({
            repositories: additionalRepos,
            totalCount: 20,
            totalPages: 2,
        });

        await act(async () => {
            await result.current.loadMore();
        });

        await waitFor(() => {
            expect(result.current.currentPage).toBe(2);
            expect(result.current.results.length).toBe(3);
        });
    });

    it('最終ページに達したときloadMoreが実行されない', async () => {
        const { result } = renderHook(() => useRepositorySearch());

        // 最初の検索（totalPages=2）
        await act(async () => {
            await result.current.handleSearch('react');
        });

        // ページ2に移動
        (githubService.searchRepositories as jest.Mock).mockResolvedValueOnce({
            repositories: [],
            totalCount: 20,
            totalPages: 2,
        });

        await act(async () => {
            await result.current.loadMore();
        });

        jest.clearAllMocks();

        // ページ2から更にloadMore → 呼ばれないはず
        await act(async () => {
            await result.current.loadMore();
        });

        expect(githubService.searchRepositories).not.toHaveBeenCalled();
    });
});

describe('useRepositorySearch - エラーハンドリング', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('検索失敗時にINITIAL_SEARCH_FAILEDが設定される', async () => {
        (githubService.searchRepositories as jest.Mock).mockRejectedValue(
            new Error('APIエラーが発生しました')
        );

        const { result } = renderHook(() => useRepositorySearch());

        await act(async () => {
            await result.current.handleSearch('react');
        });

        await waitFor(() => {
            expect(result.current.error).toBe(SearchErrorType.INITIAL_SEARCH_FAILED);
            expect(result.current.loading).toBe(false);
            expect(result.current.results).toEqual([]);
        });
    });

    test('空のクエリで検索した場合にEMPTY_QUERYが設定される', async () => {
        const { result } = renderHook(() => useRepositorySearch());

        await act(async () => {
            await result.current.handleSearch('');
        });

        expect(result.current.error).toBe(SearchErrorType.EMPTY_QUERY);
    });

    it('追加の読み込み失敗時にLOAD_MORE_FAILEDが設定される', async () => {
        const { result } = renderHook(() => useRepositorySearch());

        (githubService.searchRepositories as jest.Mock).mockResolvedValueOnce({
            repositories: [/* 1ページ目のデータ */],
            totalCount: 100,
            totalPages: 10
        });

        await act(async () => {
            await result.current.handleSearch('test-query');
        });

        (githubService.searchRepositories as jest.Mock).mockRejectedValueOnce(
            new Error('APIエラーが発生しました')
        );

        await act(async () => {
            await result.current.loadMore();
        });

        await waitFor(() => {
            expect(result.current.error).toBe(SearchErrorType.LOAD_MORE_FAILED);
        });
    });
});