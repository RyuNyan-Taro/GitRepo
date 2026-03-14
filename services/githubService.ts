// services/githubService.ts
import { Octokit } from 'octokit';
import { Repository } from '@/types/Repository';
import { RepositoryDetail } from '@/types/RepositoryDetail';

class GithubService {
    private octokit: Octokit;

    constructor() {
        this.octokit = new Octokit({
            auth: process.env.NEXT_PUBLIC_GITHUB_TOKEN
        });
    }

    async searchRepositories(query: string, page: number = 1, perPage: number = 10, signal?: AbortSignal) {
        try {
            const response = await this.octokit.request('GET /search/repositories', {
                q: query,
                per_page: perPage,
                page,
                headers: {
                    'X-GitHub-Api-Version': '2022-11-28'
                },
                request: {
                    signal
                }
            });

        const repositories = response.data.items.map((item: any) =>
            Repository.fromApiResponse(item)
        );

        return {
            repositories,
            totalCount: response.data.total_count,
            totalPages: Math.ceil(response.data.total_count / perPage)
        };

        } catch (error: any) {
            if (error.name === 'AbortError') {
                console.error('Request was timed out');
            }
            throw error;
        }
    }

    async getRepositoryDetail(owner: string, repo: string): Promise<RepositoryDetail> {
        const response = await this.octokit.request('GET /repos/{owner}/{repo}', {
            owner,
            repo,
            headers: {
                'X-GitHub-Api-Version': '2022-11-28'
            }
        });

        return new RepositoryDetail(response.data);
    }
}

export const githubService = new GithubService();