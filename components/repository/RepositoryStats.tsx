import { StatCard } from './StatCard';

interface RepositoryStatsProps {
    stars: number;
    watchers: number;
    forks: number;
    issues: number;
}

export function RepositoryStats({ stars, watchers, forks, issues }: RepositoryStatsProps) {
    return (
        <div className="grid grid-cols-2 gap-4">
            <StatCard label="Star" value={stars} icon="⭐" />
            <StatCard label="Watcher" value={watchers} icon="👁" />
            <StatCard label="Fork" value={forks} icon="🔱" />
            <StatCard label="Issue" value={issues} icon="⚠️" />
        </div>
    );
}