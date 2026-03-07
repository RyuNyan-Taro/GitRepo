interface RepositoryHeaderProps {
    iconUrl: string;
    name: string;
}

export function RepositoryHeader({ iconUrl, name }: RepositoryHeaderProps) {
    return (
        <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-200">
        <img
            src={iconUrl}
    alt="owner"
    className="w-16 h-16 rounded-full"
    />
    <h1 className="text-2xl font-bold text-blue-600">{name}</h1>
        </div>
);
}