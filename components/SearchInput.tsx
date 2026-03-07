'use client';

interface SearchInputProps {
    value: string;
    onChange: (value: string) => void;
    onSubmit: () => void;
    disabled?: boolean;
}

export function SearchInput({ value, onChange, onSubmit, disabled }: SearchInputProps) {
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit();
    };

    return (
        <form onSubmit={handleSubmit} className="flex gap-2 mb-6">
    <input
        type="text"
    value={value}
    onChange={(e) => onChange(e.target.value)}
    placeholder="リポジトリを検索..."
    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg"
    disabled={disabled}
    />
    <button
    type="submit"
    disabled={disabled}
    className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-400"
        >
        {disabled ? '検索中...' : '検索'}
        </button>
        </form>
);
}