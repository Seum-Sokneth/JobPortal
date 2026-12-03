export interface Company {
    id: number;
    employer_id: number;
    name: string;
    logo_company: string | null;
    /** Public URL appended by the Laravel Company model for stored logos. */
    logo_url?: string | null;
    title: string;
    total_employee: number;
    location: string;
    contact: string;
    contact_telegram: string | null;
    status: string;
    active_job_posts_count?: number;
    website: string;
    description: string | null;
    created_at?: string;
    updated_at?: string;
}

export interface CompanyFormData {
    employer_id: number;
    name: string;
    logo_company?: File | null;
    title: string;
    total_employee: number;
    location: string;
    contact: string;
    contact_telegram: string;
    status: string;
    website: string;
    description: string;
}
