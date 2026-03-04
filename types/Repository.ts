/**
 * GitHubリポジトリの情報を格納するカスタムクラス
 */
export class Repository {
    readonly id: number;
    readonly name: string;
    readonly iconUrl: string;
    readonly ownerName: string;
    readonly url?: string; // リポジトリのURL

    constructor(
        id: number,
        name: string,
        iconUrl: string,
        ownerName: string,
        url?: string
    ) {
        this.id = id;
        this.name = name;
        this.iconUrl = iconUrl;
        this.ownerName = ownerName;
        this.url = url;
    }

    /**
     * GitHub APIレスポンスから Repository インスタンスを生成
     */
    static fromApiResponse(data: any): Repository {
        return new Repository(
            data.id,
            data.name,
            data.owner.avatar_url,
            data.owner.login,
            data.html_url
        );
    }

    /**
     * 表示用のフルネーム（オーナー/リポジトリ名）
     */
    get fullName(): string {
        return `${this.ownerName}/${this.name}`;
    }
}