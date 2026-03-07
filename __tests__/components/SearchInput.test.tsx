import { render, screen, fireEvent } from '@testing-library/react';
import { SearchInput } from '@/components/SearchInput';

describe('SearchInput', () => {
    const mockOnChange = jest.fn();
    const mockOnSubmit = jest.fn();

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('入力フィールドとボタンが正しくレンダリングされる', () => {
        render(
            <SearchInput
                value=""
        onChange={mockOnChange}
        onSubmit={mockOnSubmit}
        disabled={false}
        />
    );

        expect(screen.getByPlaceholderText('リポジトリを検索...')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: '検索' })).toBeInTheDocument();
    });

    it('入力値が変更されたときonChangeが呼ばれる', () => {
        render(
            <SearchInput
                value=""
        onChange={mockOnChange}
        onSubmit={mockOnSubmit}
        disabled={false}
        />
    );

        const input = screen.getByPlaceholderText('リポジトリを検索...');
        fireEvent.change(input, { target: { value: 'react' } });

        expect(mockOnChange).toHaveBeenCalledWith('react');
    });

    it('フォーム送信時にonSubmitが呼ばれる', () => {
        render(
            <SearchInput
                value="test"
        onChange={mockOnChange}
        onSubmit={mockOnSubmit}
        disabled={false}
        />
    );

        const form = screen.getByRole('button', { name: '検索' }).closest('form');
        fireEvent.submit(form!);

        expect(mockOnSubmit).toHaveBeenCalledTimes(1);
    });

    it('disabledが有効なとき、入力フィールドとボタンが無効化される', () => {
        render(
            <SearchInput
                value=""
        onChange={mockOnChange}
        onSubmit={mockOnSubmit}
        disabled={true}
        />
    );

        expect(screen.getByPlaceholderText('リポジトリを検索...')).toBeDisabled();
        expect(screen.getByRole('button', { name: '検索中...' })).toBeDisabled();
    });

    it('disabledのときボタンのテキストが「検索中...」に変わる', () => {
        render(
            <SearchInput
                value=""
        onChange={mockOnChange}
        onSubmit={mockOnSubmit}
        disabled={true}
        />
    );

        expect(screen.getByRole('button', { name: '検索中...' })).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: '検索' })).not.toBeInTheDocument();
    });
});