export const SearchErrorType = {
    NONE: 'NONE',
    EMPTY_QUERY: 'EMPTY_QUERY',
    INITIAL_SEARCH_FAILED: 'INITIAL_SEARCH_FAILED',
    LOAD_MORE_FAILED: 'LOAD_MORE_FAILED',
} as const;

export type SearchErrorType = (typeof SearchErrorType)[keyof typeof SearchErrorType];