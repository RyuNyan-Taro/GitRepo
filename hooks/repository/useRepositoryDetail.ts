'use client';

import { useState, useEffect } from 'react';
import { RepositoryDetail } from '@/types/RepositoryDetail';
import {githubService} from "@/services/githubService";

export function useRepositoryDetail(owner: string, repo: string) {
    const [detail, setDetail] = useState<RepositoryDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchDetail = async () => {
            try {
                const repositoryDetail = await githubService.getRepositoryDetail(owner, repo);
                setDetail(repositoryDetail);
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