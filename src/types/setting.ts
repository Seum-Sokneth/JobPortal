export interface Setting {
    id: number;
    title: string | null;
    logo: string | null;
    logo_url: string | null;
    website: string | null;
    telegram: string | null;
    facebook: string | null;
    github: string | null;
    linkedin: string | null;
    tiktok: string | null;
}

export interface SettingResponse {
    success: boolean;
    message: string;
    data: Setting | null;
}
