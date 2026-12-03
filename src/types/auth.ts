export type UserRole = "employer" | "seeker";

export interface RegisterRequest {
    name: string;
    email: string;
    role: UserRole;
    company_name?: string | null;
    phone?: string | null;
    password: string;
    confirm_password: string;
}

export interface User {
    id: number;
    name: string;
    email: string;
    role: UserRole;
    profile_image_url?: string | null;
}

export interface EmployerProfile {
    id: number;
    user_id: number;
    company_name: string;
    email: string;
}

export interface SeekerProfile {
    id: number;
    fullname: string;
    email: string;
    phone: string;
    profile_image_url?: string | null;
}

export interface AuthResponse {
    status: string;
    message: string;
    data: User;
    token: string;
    employer_profile?: EmployerProfile | null;
    seeker_profile?: SeekerProfile | null;
}
