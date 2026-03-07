import { render, screen, waitFor } from '@testing-library/react';
import RepositoryDetailPage from '@/app/repository/[owner]/[repo]/page';
import { githubService } from '@/services/githubService';
import { RepositoryDetail } from '@/types/RepositoryDetail';

// モックの設定
jest.mock('@/services/githubService', () => ({
    githubService: {
        searchRepositories: jest.fn(),
        getRepositoryDetail: jest.fn(), // この行を追加
    },
}));
jest.mock('next/navigation', () => ({
    useParams: jest.fn(),
    useRouter: () => ({
        push: jest.fn(),
        back: jest.fn(),
    }),
}));

const mockUseParams = require('next/navigation').useParams;

describe('RepositoryDetailPage', () => {
    const mockRepositoryData = {
        full_name: 'facebook/react',
        owner: {
            avatar_url: 'https://avatars.githubusercontent.com/u/69631?v=4',
        },
        language: 'JavaScript',
        stargazers_count: 220000,
        watchers_count: 22000,
        forks_count: 45000,
        open_issues_count: 1200,
    };

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('paramsのowner, repoが正しく表示される', async () => {
        // paramsをモック
        mockUseParams.mockReturnValue({
            owner: 'facebook',
            repo: 'react',
        });

        // API呼び出しをモック
        (githubService.getRepositoryDetail as jest.Mock).mockResolvedValue(
            new RepositoryDetail(mockRepositoryData)
        );

        render(<RepositoryDetailPage />);

        // ローディングが終わるまで待つ
        await waitFor(() => {
            expect(screen.queryByText('読み込み中...')).not.toBeInTheDocument();
        });

        // リポジトリ名が表示されているか確認
        expect(screen.getByText('facebook/react')).toBeInTheDocument();
    });

    it('異なるowner, repoのparamsでも正しく表示される', async () => {
        mockUseParams.mockReturnValue({
            owner: 'vuejs',
            repo: 'vue',
        });

        const vueRepositoryData = {
            ...mockRepositoryData,
            full_name: 'vuejs/vue',
        };

        (githubService.getRepositoryDetail as jest.Mock).mockResolvedValue(
            new RepositoryDetail(vueRepositoryData)
        );

        render(<RepositoryDetailPage />);

        await waitFor(() => {
            expect(screen.queryByText('読み込み中...')).not.toBeInTheDocument();
        });

        expect(screen.getByText('vuejs/vue')).toBeInTheDocument();
    });

    it('リポジトリの詳細情報が正しく表示される', async () => {
        mockUseParams.mockReturnValue({
            owner: 'facebook',
            repo: 'react',
        });

        (githubService.getRepositoryDetail as jest.Mock).mockResolvedValue(
            new RepositoryDetail(mockRepositoryData)
        );

        render(<RepositoryDetailPage />);

        await waitFor(() => {
            expect(screen.queryByText('読み込み中...')).not.toBeInTheDocument();
        });

        // リポジトリ名
        expect(screen.getByText('facebook/react')).toBeInTheDocument();

        // 言語
        expect(screen.getByText(/JavaScript/i)).toBeInTheDocument();

        // 統計情報（数値を含むテキストを確認）
        expect(screen.getByText(/220,000/)).toBeInTheDocument(); // stars
        expect(screen.getByText(/22,000/)).toBeInTheDocument(); // watchers
        expect(screen.getByText(/45,000/)).toBeInTheDocument(); // forks
        expect(screen.getByText(/1,200/)).toBeInTheDocument(); // issues
    });

    it('ローディング中はLoadingStateが表示される', () => {
        mockUseParams.mockReturnValue({
            owner: 'facebook',
            repo: 'react',
        });

        // API呼び出しを遅延させる
        (githubService.getRepositoryDetail as jest.Mock).mockImplementation(
            () => new Promise(() => {}) // 永遠に解決しないPromise
        );

        render(<RepositoryDetailPage />);

        expect(screen.getByText('読み込み中...')).toBeInTheDocument();
    });

    it('エラー時はErrorStateが表示される', async () => {
        mockUseParams.mockReturnValue({
            owner: 'facebook',
            repo: 'react',
        });

        (githubService.getRepositoryDetail as jest.Mock).mockRejectedValue(
            new Error('API Error')
        );

        render(<RepositoryDetailPage />);

        await waitFor(() => {
            expect(screen.getByText('リポジトリ情報の取得に失敗しました')).toBeInTheDocument();
        });
    });

    it('githubServiceが正しいowner, repoで呼ばれる', async () => {
        mockUseParams.mockReturnValue({
            owner: 'microsoft',
            repo: 'typescript',
        });

        (githubService.getRepositoryDetail as jest.Mock).mockResolvedValue(
            new RepositoryDetail({
                ...mockRepositoryData,
                full_name: 'microsoft/typescript',
            })
        );

        render(<RepositoryDetailPage />);

        await waitFor(() => {
            expect(githubService.getRepositoryDetail).toHaveBeenCalledWith(
                'microsoft',
                'typescript'
            );
        });
    });

    it('言語がnullの場合も正しく表示される', async () => {
        mockUseParams.mockReturnValue({
            owner: 'facebook',
            repo: 'react',
        });

        const dataWithoutLanguage = {
            ...mockRepositoryData,
            language: null,
        };

        (githubService.getRepositoryDetail as jest.Mock).mockResolvedValue(
            new RepositoryDetail(dataWithoutLanguage)
        );

        render(<RepositoryDetailPage />);

        await waitFor(() => {
            expect(screen.queryByText('読み込み中...')).not.toBeInTheDocument();
        });

        // 言語が表示されていないことを確認
        expect(screen.queryByText(/JavaScript/i)).not.toBeInTheDocument();
    });
});