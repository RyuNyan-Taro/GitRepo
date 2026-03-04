/**
 * GitHubリポジトリの詳細情報を格納するクラス
 */
export class RepositoryDetail {
    readonly name: string;
    readonly iconUrl: string;
    readonly language: string | null;
    readonly stars: number;
    readonly watchers: number;
    readonly forks: number;
    readonly issues: number;

    constructor(data: any) {
        this.name = data.full_name;
        this.iconUrl = data.owner.avatar_url;
        this.language = data.language;
        this.stars = data.stargazers_count;
        this.watchers = data.watchers_count;
        this.forks = data.forks_count;
        this.issues = data.open_issues_count;
    }
}