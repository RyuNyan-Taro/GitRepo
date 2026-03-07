'use client';

import { useState, useCallback } from 'react';
import { Octokit } from 'octokit';
import { Repository } from '@/types/Repository';

export function useRepositorySearch() {
    const [searchQuery, setSearchQuery] = useState('');
    const [results, setResults] = useState<Repository[]>([]);
    const [totalCount, setTotalCount] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [currentPage, setCurrentPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [error, setError] = useState('');
    const [octokit, setOctokit] = useState<Octokit | null>(null);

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
            const newOctokit = new Octokit({
                auth: process.env.NEXT_PUBLIC_GITHUB_TOKEN
            });
            setOctokit(newOctokit);

            const firstResponse = await newOctokit.request(
                'GET /search/repositories',
                {
                    q: query,
                    per_page: 10,
                    page: 1,
                    headers: {
                        'X-GitHub-Api-Version': '2022-11-28'
                    }
                }
            );

            const total = firstResponse.data.total_count;
            const pages = Math.ceil(total / 10);

            setTotalCount(total);
            setTotalPages(Math.min(pages, 30));

            const repositories = firstResponse.data.items.map((item: any) =>
                Repository.fromApiResponse(item)
            );
            setResults(repositories);

            console.log(`総件数: ${total}件、ページ数: ${pages}ページ`);
        } catch (error) {
            console.error('Search error:', error);
            setError('検索に失敗しました');
        } finally {
            setLoading(false);
        }
    }, []);

    // 追加読み込み
    const loadMore = useCallback(async () => {
        if (loadingMore || currentPage >= totalPages || totalPages === 0 || !octokit) {
            return;
        }

        setLoadingMore(true);

        try {
            const nextPage = currentPage + 1;

            const response = await octokit.request('GET /search/repositories', {
                q: searchQuery,
                per_page: 10,
                page: nextPage,
                headers: {
                    'X-GitHub-Api-Version': '2022-11-28'
                }
            });

            const newRepositories = response.data.items.map((item: any) =>
                Repository.fromApiResponse(item)
            );

            setResults((prev) => [...prev, ...newRepositories]);
            setCurrentPage(nextPage);

            console.log(`${nextPage}ページ目を読み込みました`);
        } catch (error) {
            console.error('Load more error:', error);
        } finally {
            setLoadingMore(false);
        }
    }, [currentPage, totalPages, octokit, searchQuery, loadingMore]);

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