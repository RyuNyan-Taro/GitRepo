// hooks/useRepositoryDetail.ts
'use client';

import { useState, useEffect } from 'react';
import { Octokit } from 'octokit';
import { RepositoryDetail } from '@/types/RepositoryDetail';

export function useRepositoryDetail(owner: string, repo: string) {
    const [detail, setDetail] = useState<RepositoryDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchDetail = async () => {
            try {
                const octokit = new Octokit({
                    auth: process.env.NEXT_PUBLIC_GITHUB_TOKEN
                });

                const response = await octokit.request('GET /repos/{owner}/{repo}', {
                    owner,
                    repo,
                    headers: {
                        'X-GitHub-Api-Version': '2022-11-28'
                    }
                });

                setDetail(new RepositoryDetail(response.data));
            } catch (err) {
                console.error('Fetch error:', err);
                setError('リポジトリ情報の取得に失敗しました');
            } finally {
                setLoading(false);
            }
        };

        fetchDetail();
    }, [owner, repo]);

    return { detail, loading, error };
}