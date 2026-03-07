// components/RepositoryList.tsx
import { Repository } from '@/types/Repository';

interface RepositoryListProps {
    repositories: Repository[];
    onRepositoryClick: (repo: Repository) => void;
}

export function RepositoryList({ repositories, onRepositoryClick }: RepositoryListProps) {
    return (
        <div className="grid grid-cols-4 gap-4 mb-8">
            {repositories.map((repo, index) => (
                <button
                    key={index}
                    onClick={() => onRepositoryClick(repo)}
                    className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:bg-blue-50 hover:border-blue-300 transition cursor-pointer"
                    title={repo.fullName}
                >
                    <img
                        src={repo.iconUrl}
                        alt={repo.ownerName}
                        className="w-12 h-12 rounded-full"
                    />
                    <span className="text-2xl font-bold text-blue-600">
                        {repo.name.substring(0, 2)}
                    </span>
                </button>
            ))}
        </div>
    );
}