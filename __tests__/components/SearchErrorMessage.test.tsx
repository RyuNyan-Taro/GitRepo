import { render, screen } from '@testing-library/react';
import { SearchErrorMessage } from '@/components/SearchErrorMessage';
import { SearchErrorType } from '@/types/RepositorySearchError';

describe('SearchErrorMessage', () => {

    it('NONEの時には何も表示されない', () => {
        const { container } = render(
            <SearchErrorMessage type={SearchErrorType.NONE} />
        );

        expect(container.firstChild).toBeNull();
    });

    it('EMPTY_QUERYの時に適切なエラーメッセージが表示される', () => {
        render(<SearchErrorMessage type={SearchErrorType.EMPTY_QUERY} />);

        expect(screen.getByText('検索キーワードを入力してください')).toBeInTheDocument();
    });

    it('INITIAL_SEARCH_FAILEDの時に適切なエラーメッセージが表示される', () => {
        render(<SearchErrorMessage type={SearchErrorType.INITIAL_SEARCH_FAILED} />);

        expect(screen.getByText('リポジトリの検索に失敗しました')).toBeInTheDocument();
    });

    it('LOAD_MORE_FAILEDの時に適切なエラーメッセージが表示される', () => {
        render(<SearchErrorMessage type={SearchErrorType.LOAD_MORE_FAILED} />);

        expect(screen.getByText('追加の読み込みに失敗しました')).toBeInTheDocument();
    });

    it('TIMEOUTの時に適切なエラーメッセージが表示される', () => {
        render(<SearchErrorMessage type={SearchErrorType.TIMEOUT} />);

        expect(screen.getByText('時間を置いて再度お試しください')).toBeInTheDocument();
    });
});