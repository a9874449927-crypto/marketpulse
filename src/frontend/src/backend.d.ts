import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface NewsArticle {
    id: bigint;
    title: string;
    source: string;
    sentiment: string;
    summary: string;
    timestamp: bigint;
    category: string;
}
export interface UserPreferences {
    voiceType: string;
    preferredLanguage: string;
    briefingSchedule: BriefingSchedule;
    userId: Principal;
    name: string;
    playbackSpeed: number;
}
export interface BriefingSchedule {
    duration: bigint;
    autoStop: boolean;
    startMinute: bigint;
    startHour: bigint;
}
export interface backendInterface {
    addNewsArticle(article: NewsArticle): Promise<bigint>;
    addSampleArticles(): Promise<void>;
    getAllNewsArticles(): Promise<Array<NewsArticle>>;
    getLastUpdatedTime(): Promise<bigint>;
    refreshNews(): Promise<void>;
    getUserPreferences(): Promise<UserPreferences | null>;
    updateUserPreferences(prefs: UserPreferences): Promise<void>;
}
