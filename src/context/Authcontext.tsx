import {
    createContext,
    useCallback,
    useContext,
    useMemo,
    useState,
    type ReactNode,
} from "react";

const AUTH_TOKEN_KEY = "authToken";
const AUTH_USER_KEY = "authUser";

// Match Laravel roles
export type UserRole = "jobseeker" | "employer" | "admin";

// User structure returned by Laravel
export interface AuthUser {
    id: number;
    name: string;
    email: string;
    role: UserRole;
    phone?: string | null;
    profile_image_url?: string | null;
}

interface AuthContextValue {
    authToken: string | null;
    user: AuthUser | null;
    isAuthenticated: boolean;

    login: (token: string, user: AuthUser) => void;
    updateUser: (updates: Partial<AuthUser>) => void;
    logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(
    undefined
);

interface AuthProviderProps {
    children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {

    // Restore token from localStorage
    const [authToken, setAuthToken] = useState<string | null>(() => {
        const token = window.localStorage.getItem(AUTH_TOKEN_KEY);
        return token?.trim() || null;
    });

    // Restore user from localStorage
    const [user, setUser] = useState<AuthUser | null>(() => {

        const storedUser = window.localStorage.getItem(AUTH_USER_KEY);

        if (!storedUser) return null;

        try {
            const parsedUser: unknown = JSON.parse(storedUser);

            if (
                typeof parsedUser === "object" &&
                parsedUser !== null &&
                "id" in parsedUser &&
                typeof parsedUser.id === "number" &&
                "name" in parsedUser &&
                typeof parsedUser.name === "string" &&
                "email" in parsedUser &&
                typeof parsedUser.email === "string" &&
                "role" in parsedUser &&
                (
                    parsedUser.role === "jobseeker" ||
                    parsedUser.role === "employer" ||
                    parsedUser.role === "admin"
                )
            ) {
                return {
                    id: parsedUser.id,
                    name: parsedUser.name,
                    email: parsedUser.email,
                    role: parsedUser.role,
                    phone: "phone" in parsedUser && typeof parsedUser.phone === "string"
                        ? parsedUser.phone
                        : null,
                    profile_image_url: "profile_image_url" in parsedUser && typeof parsedUser.profile_image_url === "string"
                        ? parsedUser.profile_image_url
                        : null,
                };
            }

        } catch (error) {
            console.error("Could not read saved user session.", error);
        }

        window.localStorage.removeItem(AUTH_USER_KEY);

        return null;
    });

    // Login: Save token and user
    const login = useCallback(
        (token: string, authenticatedUser: AuthUser) => {

            const normalizedToken = token.trim();

            if (!normalizedToken) {
                throw new Error("Authentication token is required.");
            }

            window.localStorage.setItem(
                AUTH_TOKEN_KEY,
                normalizedToken
            );

            window.localStorage.setItem(
                AUTH_USER_KEY,
                JSON.stringify(authenticatedUser)
            );

            setAuthToken(normalizedToken);
            setUser(authenticatedUser);
        },
        []
    );

    const updateUser = useCallback((updates: Partial<AuthUser>) => {
        setUser((currentUser) => {
            if (!currentUser) return currentUser;

            const updatedUser = { ...currentUser, ...updates };
            window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(updatedUser));

            return updatedUser;
        });
    }, []);

    // Logout: Clear authentication
    const logout = useCallback(() => {

        window.localStorage.removeItem(AUTH_TOKEN_KEY);
        window.localStorage.removeItem(AUTH_USER_KEY);

        setAuthToken(null);
        setUser(null);

    }, []);

    const value = useMemo(
        () => ({
            authToken,
            user,
            isAuthenticated: authToken !== null && user !== null,
            login,
            updateUser,
            logout,
        }),
        [authToken, user, login, updateUser, logout]
    );

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

// Custom hook
export function useAuth(): AuthContextValue {

    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            "useAuth must be used within an AuthProvider."
        );
    }

    return context;
}
