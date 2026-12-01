import api from "./api";
import type {  RegisterRequest,  AuthResponse} from "../types/auth";

// REGISTER
export const registerUser = async ( data: RegisterRequest) : Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>(
        "/register",
        data
    );

    // Save authentication token
    localStorage.setItem("authToken", response.data.token);
    return response.data;
};

// LOGIN
export const loginUser = async (  data: {
  email: string;
        password: string;
    }
): Promise<AuthResponse> => {

    const response = await api.post<AuthResponse>(
        "/login",
        data
    );

    localStorage.setItem("authToken", response.data.token);
    return response.data;
};

export const googleLoginUser = async (data: {
    id_token: string;
    role: "seeker" | "employer";
}): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>("/auth/google", data);
    localStorage.setItem("authToken", response.data.token);
    return response.data;
};

// LOGOUT
export const logoutUser = async (): Promise<void> => {
    try {
        await api.post("/logout");
    } finally {
        localStorage.removeItem("authToken");
    }
};
