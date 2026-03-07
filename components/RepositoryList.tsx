// components/RepositoryList.tsx
import { Repository } from '@/types/Repository';

interface RepositoryListProps {
    repositories: Repository[];
    onRepositoryClick: (repo: Repository) => void;
}

export function RepositoryList({ repositories, onRepositoryClick }: RepositoryListProps) {
    return (
        <div className="space-y-3 mb-8">
            {repositories.map((repo) => (
                    <button
                        key={repo.id}
                onClick={() => onRepositoryClick(repo)}
    className="w-full flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:bg-blue-50 hover:border-blue-300 transition cursor-pointer text-left"
    >
    <img
        src={repo.iconUrl}
    alt={repo.ownerName}
    className="w-12 h-12 rounded-full"
    />
    <div>
        <h3 className="font-bold text-lg text-blue-600">
        {repo.fullName}
        </h3>
        <p className="text-sm text-gray-500">{repo.name}</p>
        </div>
        </button>
))}
    </div>
);
}