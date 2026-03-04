
'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Octokit } from 'octokit';
import { RepositoryDetail } from '@/types/RepositoryDetail';

export default function RepositoryDetailPage() {
    const params = useParams();
    const router = useRouter();
    const owner = params.owner as string;
    const repo = params.repo as string;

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

    if (loading) {
        return (
            <div className="w-full max-w-2xl mx-auto p-4 text-center">
                <div className="animate-spin text-2xl">⏳</div>
                <p className="text-gray-500 mt-2">読み込み中...</p>
            </div>
        );
    }

    if (error || !detail) {
        return (
            <div className="w-full max-w-2xl mx-auto p-4">
                <button
                    onClick={() => router.back()}
                    className="mb-4 px-4 py-2 bg-gray-300 rounded-lg hover:bg-gray-400"
                >
                    ← 戻る
                </button>
                <div className="text-red-500 text-center py-8">{error}</div>
            </div>
        );
    }

    return (
        <div className="w-full max-w-2xl mx-auto p-4">
            {/* ✅ 戻るボタン */}
            <button
                onClick={() => router.back()}
                className="mb-6 px-4 py-2 bg-gray-300 rounded-lg hover:bg-gray-400 transition"
            >
                ← 戻る
            </button>

            {/* ✅ リポジトリ名とオーナーアイコン */}
            <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-200">
                <img
                    src={detail.iconUrl}
                    alt="owner"
                    className="w-16 h-16 rounded-full"
                />
                <h1 className="text-2xl font-bold text-blue-600">{detail.name}</h1>
            </div>

            {/* ✅ 言語 */}
            {detail.language && (
                <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                    <p className="text-gray-700">
                        <span className="font-semibold">言語:</span> {detail.language}
                    </p>
                </div>
            )}

            {/* ✅ 統計情報 */}
            <div className="grid grid-cols-2 gap-4">
                <StatCard label="Star" value={detail.stars} icon="⭐" />
                <StatCard label="Watcher" value={detail.watchers} icon="👁" />
                <StatCard label="Fork" value={detail.forks} icon="🔱" />
                <StatCard label="Issue" value={detail.issues} icon="⚠️" />
            </div>
        </div>
    );
}

// ✅ 統計情報カード
interface StatCardProps {
    label: string;
    value: number;
    icon: string;
}

function StatCard({ label, value, icon }: StatCardProps) {
    return (
        <div className="bg-white p-4 rounded-lg border border-gray-200 text-center hover:bg-gray-50 transition">
            <div className="text-2xl mb-2">{icon}</div>
            <p className="text-gray-600 text-sm font-semibold">{label}</p>
            <p className="text-2xl font-bold text-blue-600">{value.toLocaleString()}</p>
        </div>
    );
}