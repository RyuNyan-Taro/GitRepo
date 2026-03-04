
'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Octokit } from 'octokit';
import { Repository } from '@/types/Repository';
import { useInfiniteScroll } from '@/hooks/useInfiniteScroll';

export default function SearchForm() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState<Repository[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [octokit, setOctokit] = useState<Octokit | null>(null);

  // 初期検索
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!searchQuery.trim()) {
      setError('検索キーワードを入力してください');
      return;
    }

    setLoading(true);
    setError('');
    setResults([]);
    setCurrentPage(1);

    try {
      const newOctokit = new Octokit({
        auth: process.env.NEXT_PUBLIC_GITHUB_TOKEN
      });
      setOctokit(newOctokit);

      const firstResponse = await newOctokit.request(
          'GET /search/repositories',
          {
            q: searchQuery,
            per_page: 10,
            page: 1,
            headers: {
              'X-GitHub-Api-Version': '2022-11-28'
            }
          }
      );

      const total = firstResponse.data.total_count;
      const pages = Math.ceil(total / 10);

      setTotalCount(total);
      setTotalPages(Math.min(pages, 30));

      const repositories = firstResponse.data.items.map((item: any) =>
          Repository.fromApiResponse(item)
      );
      setResults(repositories);

      console.log(`総件数: ${total}件、ページ数: ${pages}ページ`);
    } catch (error) {
      console.error('Search error:', error);
      setError('検索に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  // スクロール時に追加データを読み込む
  const handleLoadMore = useCallback(async () => {
    if (loadingMore || currentPage >= totalPages || totalPages === 0) {
      return;
    }

    setLoadingMore(true);

    try {
      if (!octokit) return;

      const nextPage = currentPage + 1;

      const response = await octokit.request('GET /search/repositories', {
        q: searchQuery,
        per_page: 10,
        page: nextPage,
        headers: {
          'X-GitHub-Api-Version': '2022-11-28'
        }
      });

      const newRepositories = response.data.items.map((item: any) =>
          Repository.fromApiResponse(item)
      );

      setResults((prev) => [...prev, ...newRepositories]);
      setCurrentPage(nextPage);

      console.log(`${nextPage}ページ目を読み込みました`);
    } catch (error) {
      console.error('Load more error:', error);
    } finally {
      setLoadingMore(false);
    }
  }, [currentPage, totalPages, octokit, searchQuery, loadingMore]);

  const observerTarget = useInfiniteScroll({
    onLoadMore: handleLoadMore,
    threshold: 500
  });

  // ✅ 詳細ページへ遷移する関数
  const handleRepositoryClick = (repo: Repository) => {
    router.push(`/repository/${repo.ownerName}/${repo.name}`);
  };

  return (
      <div className="w-full max-w-2xl mx-auto p-4">
        <form onSubmit={handleSubmit} className="flex gap-2 mb-6">
          <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="リポジトリを検索..."
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg"
              disabled={loading}
          />
          <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-400"
          >
            {loading ? '検索中...' : '検索'}
          </button>
        </form>

        {error && <p className="text-red-500 mb-4">{error}</p>}

        {totalCount > 0 && (
            <div className="mb-4 p-3 bg-blue-50 rounded-lg">
              <p className="text-sm text-gray-700">
                <span className="font-bold">{totalCount}件</span> の検索結果
                （全<span className="font-bold">{totalPages}</span>ページ）
              </p>
              <p className="text-xs text-gray-500 mt-1">
                現在表示: {results.length}件 / {Math.min(totalCount, totalPages * 100)}件
              </p>
            </div>
        )}

        {/* ✅ クリック可能なリスト */}
        <div className="space-y-3 mb-8">
          {results.map((repo) => (
              <button
                  key={repo.id}
                  onClick={() => handleRepositoryClick(repo)}
                  className="w-full flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:bg-blue-50 hover:border-blue-300 transition cursor-pointer text-left"
              >
                <img
                    src={repo.iconUrl}
                    alt={repo.ownerName}
                    className="w-12 h-12 rounded-full"
                />
                <div>
                  <h3 className="font-bold text-lg text-blue-600">
                    {repo.fullName}
                  </h3>
                  <p className="text-sm text-gray-500">{repo.name}</p>
                </div>
              </button>
          ))}
        </div>

        {currentPage < totalPages && (
            <div ref={observerTarget} className="flex justify-center py-8">
              {loadingMore ? (
                  <div className="text-gray-500">
                    <div className="animate-spin">⏳</div>
                    読み込み中...
                  </div>
              ) : (
                  <p className="text-gray-400">下にスクロールして追加読み込み</p>
              )}
            </div>
        )}

        {currentPage >= totalPages && totalCount > 0 && (
            <div className="text-center py-8 text-gray-500">
              ✅ すべての結果を読み込みました（{results.length}件）
            </div>
        )}
      </div>
  );
}