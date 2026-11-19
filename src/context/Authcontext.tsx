import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

const AUTH_TOKEN_KEY = 'authToken';
const AUTH_USER_KEY = 'authUser';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'jobseeker' | 'employer' | 'admin';
}

interface AuthContextValue {
  authToken: string | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (token: string, user: AuthUser) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [authToken, setAuthToken] = useState<string | null>(() => {
    const token = window.localStorage.getItem(AUTH_TOKEN_KEY);
    return token?.trim() || null;
  });
  const [user, setUser] = useState<AuthUser | null>(() => {
    const storedUser = window.localStorage.getItem(AUTH_USER_KEY);
    if (!storedUser) return null;

    try {
      const parsedUser: unknown = JSON.parse(storedUser);
      if (
        typeof parsedUser === 'object'
        && parsedUser !== null
        && 'name' in parsedUser
        && typeof parsedUser.name === 'string'
        && 'email' in parsedUser
        && typeof parsedUser.email === 'string'
        && 'role' in parsedUser
        && (parsedUser.role === 'jobseeker' || parsedUser.role === 'employer' || parsedUser.role === 'admin')
      ) {
        return {
          id: 'id' in parsedUser && typeof parsedUser.id === 'string'
            ? parsedUser.id
            : `user-${encodeURIComponent(parsedUser.email.toLowerCase())}`,
          name: parsedUser.name,
          email: parsedUser.email,
          role: parsedUser.role,
        };
      }
    } catch (error) {
      console.error('Could not read the saved user session.', error);
    }

    window.localStorage.removeItem(AUTH_USER_KEY);
    return null;
  });

  const login = useCallback((token: string, authenticatedUser: AuthUser) => {
    const normalizedToken = token.trim();
    if (!normalizedToken) {
      throw new Error('An authentication token is required.');
    }

    window.localStorage.setItem(AUTH_TOKEN_KEY, normalizedToken);
    window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(authenticatedUser));
    setAuthToken(normalizedToken);
    setUser(authenticatedUser);
  }, []);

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
      isAuthenticated: authToken !== null,
      login,
      logout,
    }),
    [authToken, user, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// oxlint-disable-next-line react/only-export-components
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }
  return context;
}