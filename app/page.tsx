
'use client';

import { useRouter } from 'next/navigation';
import { Repository } from '@/types/Repository';
import { useInfiniteScroll } from '@/hooks/useInfiniteScroll';
import { useRepositorySearch } from '@/hooks/useRepositorySearch';
import { SearchInput } from '@/components/SearchInput';
import { SearchResultInfo } from '@/components/SearchResultInfo';
import { RepositoryList } from '@/components/RepositoryList';
import { LoadMoreIndicator } from '@/components/LoadMoreIndicator';

export default function SearchForm() {
  const router = useRouter();
  const {
    searchQuery,
    setSearchQuery,
    results,
    totalCount,
    totalPages,
    currentPage,
    loading,
    loadingMore,
    error,
    handleSearch,
    loadMore
  } = useRepositorySearch();

  const observerTarget = useInfiniteScroll({
    onLoadMore: loadMore,
    threshold: 500
  });

  const handleRepositoryClick = (repo: Repository) => {
    router.push(`/repository/${repo.ownerName}/${repo.name}`);
  };

  return (
      <div className="w-full max-w-2xl mx-auto p-4">
        <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            onSubmit={() => handleSearch(searchQuery)}
            disabled={loading}
        />

        {error && <p className="text-red-500 mb-4">{error}</p>}

        <SearchResultInfo
            totalCount={totalCount}
            totalPages={totalPages}
            currentResults={results.length}
        />

        <RepositoryList
            repositories={results}
            onRepositoryClick={handleRepositoryClick}
        />

        <div ref={observerTarget}>
          <LoadMoreIndicator
              loading={loadingMore}
              hasMore={currentPage < totalPages}
              totalResults={results.length}
          />
        </div>
      </div>
  );
}