'use client';

import { useState, useCallback } from 'react';
import { Repository } from '@/types/Repository';
import { githubService } from '@/services/githubService';

export function useRepositorySearch() {
    const [searchQuery, setSearchQuery] = useState('');
    const [results, setResults] = useState<Repository[]>([]);
    const [totalCount, setTotalCount] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [currentPage, setCurrentPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [error, setError] = useState('');

    // 初期検索
    const handleSearch = useCallback(async (query: string) => {
        if (!query.trim()) {
            setError('検索キーワードを入力してください');
            return;
        }

        setLoading(true);
        setError('');
        setResults([]);
        setCurrentPage(1);

        try {
            const { repositories, totalCount, totalPages } = await githubService.searchRepositories(
                query,
                1,
                10
            );

            setTotalCount(totalCount);
            setTotalPages(Math.min(totalPages, 30));
            setResults(repositories);

            console.log(`総件数: ${totalCount}件、ページ数: ${totalPages}ページ`);
        } catch (error) {
            console.error('Search error:', error);
            setError('検索に失敗しました');
        } finally {
            setLoading(false);
        }
    }, []);

    // 追加読み込み
    const loadMore = useCallback(async () => {
        if (loadingMore || currentPage >= totalPages || totalPages === 0) {
            return;
        }

        setLoadingMore(true);

        try {
            const nextPage = currentPage + 1;
            const { repositories } = await githubService.searchRepositories(
                searchQuery,
                nextPage,
                10
            );

            setResults((prev) => [...prev, ...repositories]);
            setCurrentPage(nextPage);

            console.log(`${nextPage}ページ目を読み込みました`);
        } catch (error) {
            console.error('Load more error:', error);
        } finally {
            setLoadingMore(false);
        }
    }, [currentPage, totalPages, searchQuery, loadingMore]);

    return {
        searchQuery,
        setSearchQuery,
        results,
        totalCount,
        totalPages,
        currentPage,
        loading,
        loadingMore,
        error,
        handleSearch,
        loadMore
    };
}