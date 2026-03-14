'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { Repository } from '@/types/Repository';
import { githubService } from '@/services/githubService';
import { SearchErrorType } from "@/types/RepositorySearchError";

const STORAGE_KEY = 'repository_search_state';
const API_TIMEOUT = 10000;

interface SearchState {
    searchQuery: string;
    results: Repository[];
    totalCount: number;
    totalPages: number;
    currentPage: number;
}

export function useRepositorySearch() {
    const [searchQuery, setSearchQuery] = useState('');
    const [results, setResults] = useState<Repository[]>([]);
    const [totalCount, setTotalCount] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [currentPage, setCurrentPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [error, setError] = useState<SearchErrorType>(SearchErrorType.NONE);
    const [isInitialized, setIsInitialized] = useState(false);
    const hasRestoredRef = useRef(false);
    const canLoadMoreRef = useRef(false);

    useEffect(() => {
        const _setRestoredState = (savedState: string) => {
            const state: SearchState = JSON.parse(savedState);
            setSearchQuery(state.searchQuery);
            const repositories = state.results.map((repo: any) =>
                new Repository(
                    repo.id,
                    repo.name,
                    repo.iconUrl,
                    repo.ownerName,
                    repo.url
                )
            );
            setResults(repositories);
            setTotalCount(state.totalCount);
            setTotalPages(state.totalPages);
            setCurrentPage(state.currentPage);

            return state;
        }
        if (typeof window !== 'undefined' && !hasRestoredRef.current) {
            hasRestoredRef.current = true;
            try {
                const savedState = sessionStorage.getItem(STORAGE_KEY);
                if (savedState) {
                    const state = _setRestoredState(savedState);
                    console.log('検索状態を復元しました:', state);
                    canLoadMoreRef.current = true;
                }
            } catch (error) {
                console.error('状態の復元に失敗しました:', error);
            } finally {
                setIsInitialized(true);
            }
        }
    }, []);

    useEffect(() => {
        if (isInitialized && results.length > 0) {
            try {
                const state: SearchState = {
                    searchQuery,
                    results,
                    totalCount,
                    totalPages,
                    currentPage
                };
                sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
            } catch (error) {
                console.error('状態の保存に失敗しました:', error);
            }
        }
    }, [searchQuery, results, totalCount, totalPages, currentPage, isInitialized]);

    const handleSearch = useCallback(async (query: string) => {
        if (!query.trim()) {
            setError(SearchErrorType.EMPTY_QUERY);
            return;
        }

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT);
        canLoadMoreRef.current = false;
        setLoading(true);
        setError(SearchErrorType.NONE);
        setResults([]);
        setCurrentPage(1);
        setError(SearchErrorType.NONE);

        try {
            const { repositories, totalCount, totalPages } = await githubService.searchRepositories(
                query,
                1,
                50,　
                controller.signal
            );

            clearTimeout(timeoutId);

            setTotalCount(totalCount);
            setTotalPages(totalPages);
            setResults(repositories);

            console.log(`総件数: ${totalCount}件、ページ数: ${totalPages}ページ`);

            await new Promise(resolve => setTimeout(resolve, 1000));
            canLoadMoreRef.current = true;
            console.log('canLoadMoreRef.current:', canLoadMoreRef.current);
        } catch (error: any) {
            clearTimeout(timeoutId);
            console.error('Search error:', error);

            if (error.name === 'AbortError') {
                setError(SearchErrorType.TIMEOUT);
            } else {
                setError(SearchErrorType.INITIAL_SEARCH_FAILED);
            }
        } finally {
            setLoading(false);
        }
    }, []);

    const loadMore = useCallback(async () => {
        if (!canLoadMoreRef.current || loadingMore || currentPage >= totalPages || totalPages === 0) {
            return;
        }
        console.log('loadMore called');

        setError(SearchErrorType.NONE);
        setLoadingMore(true);

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT);

        try {
            const nextPage = currentPage + 1;
            const { repositories } = await githubService.searchRepositories(
                searchQuery,
                nextPage,
                30,
                controller.signal
            );

            clearTimeout(timeoutId);

            setResults((prev) => [...prev, ...repositories]);
            setCurrentPage(nextPage);

            console.log(`${nextPage}ページ目を読み込みました`);
        } catch (error: any) {
            clearTimeout(timeoutId);
            console.error('Search error:', error);

            if (error.name === 'AbortError') {
                setError(SearchErrorType.TIMEOUT);
            } else {
                setError(SearchErrorType.LOAD_MORE_FAILED);
            }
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