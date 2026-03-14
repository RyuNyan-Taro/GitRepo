import { SearchErrorType } from '@/types/RepositorySearchError';

const ERROR_MESSAGES: Record<SearchErrorType, string | null> = {
    [SearchErrorType.NONE]: null,
    [SearchErrorType.EMPTY_QUERY]: "検索キーワードを入力してください",
    [SearchErrorType.INITIAL_SEARCH_FAILED]: "リポジトリの検索に失敗しました",
    [SearchErrorType.LOAD_MORE_FAILED]: "追加の読み込みに失敗しました",
    [SearchErrorType.TIMEOUT]: "時間を置いて再度お試しください",
};

export const SearchErrorMessage = ({ type }: { type: SearchErrorType }) => {
    const message = ERROR_MESSAGES[type];

    if (!message) return null;

    return (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-4">
            <p className="text-red-700 text-sm font-bold">
                {message}
            </p>
        </div>
    );
};