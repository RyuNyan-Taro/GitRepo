import { BackButton } from './BackButton';

interface ErrorStateProps {
    error: string;
}

export function ErrorState({ error }: ErrorStateProps) {
    return (
        <div className="w-full max-w-2xl mx-auto p-4">
        <BackButton />
        <div className="text-red-500 text-center py-8">{error}</div>
            </div>
    );
}