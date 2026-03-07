interface LanguageInfoProps {
    language: string | null;
}

export function LanguageInfo({ language }: LanguageInfoProps) {
    if (!language) return null;

    return (
        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
        <p className="text-gray-700">
        <span className="font-semibold">言語:</span> {language}
    </p>
    </div>
);
}