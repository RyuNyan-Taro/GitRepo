'use client';

import { useParams } from 'next/navigation';
import { useRepositoryDetail } from '@/hooks/repository/useRepositoryDetail';
import { BackButton } from '@/components/repository/BackButton';
import { RepositoryHeader } from '@/components/repository/RepositoryHeader';
import { LanguageInfo } from '@/components/repository/LanguageInfo';
import { RepositoryStats } from '@/components/repository/RepositoryStats';
import { LoadingState } from '@/components/repository/LoadingState';
import { ErrorState } from '@/components/repository/ErrorState';

export default function RepositoryDetailPage() {
    const params = useParams();
    const owner = params.owner as string;
    const repo = params.repo as string;

    const { detail, loading, error } = useRepositoryDetail(owner, repo);

    if (loading) {
        return <LoadingState />;
    }

    if (error || !detail) {
        return <ErrorState error={error} />;
    }

    return (
        <div className="w-full max-w-2xl mx-auto p-4">
            <BackButton />
            <RepositoryHeader iconUrl={detail.iconUrl} name={detail.name} />
            <LanguageInfo language={detail.language} />
            <RepositoryStats
                stars={detail.stars}
                watchers={detail.watchers}
                forks={detail.forks}
                issues={detail.issues}
            />
        </div>
    );
}