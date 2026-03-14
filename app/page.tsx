
'use client';

import { useRouter } from 'next/navigation';
import { Repository } from '@/types/Repository';
import { useInfiniteScroll } from '@/hooks/useInfiniteScroll';
import { useRepositorySearch } from '@/hooks/useRepositorySearch';
import { SearchInput } from '@/components/SearchInput';
import { SearchResultInfo } from '@/components/SearchResultInfo';
import { RepositoryList } from '@/components/RepositoryList';
import { LoadMoreIndicator } from '@/components/LoadMoreIndicator';
import {SearchErrorMessage} from "@/components/SearchErrorMessage";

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
    threshold: 100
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

        <SearchErrorMessage type={error} />

        <SearchResultInfo
            totalCount={totalCount}
            currentResults={results.length}
        />

        <RepositoryList
            repositories={results}
            onRepositoryClick={handleRepositoryClick}
        />

        <div ref={observerTarget}>
          <LoadMoreIndicator
              loading={loadingMore || loading}
              hasMore={currentPage < totalPages}
              totalResults={results.length}
          />
        </div>
      </div>
  );
}