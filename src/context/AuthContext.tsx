import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  apiRequest,
  AUTH_TOKEN_KEY,
  AUTH_USER_KEY,
  AuthUser,
} from '../lib/api';

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  isAuthenticated: boolean;
  isAdminRole: boolean;
  login: (identifier: string, password: string, adminOnly?: boolean) => Promise<AuthUser>;
  register: (payload: { fullName: string; identifier: string; password: string }) => Promise<AuthUser>;
  logout: () => void;
  updateProfile: (payload: Partial<AuthUser>) => Promise<AuthUser>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function readInitialUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(AUTH_USER_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(() => {
    try {
      return localStorage.getItem(AUTH_TOKEN_KEY);
    } catch {
      return null;
    }
  });
  const [user, setUser] = useState<AuthUser | null>(readInitialUser);
  const [loading, setLoading] = useState<boolean>(Boolean(token));

  const persistSession = useCallback((nextToken: string | null, nextUser: AuthUser | null) => {
    setToken(nextToken);
    setUser(nextUser);
    try {
      if (nextToken && nextUser) {
        localStorage.setItem(AUTH_TOKEN_KEY, nextToken);
        localStorage.setItem(AUTH_USER_KEY, JSON.stringify(nextUser));
      } else {
        localStorage.removeItem(AUTH_TOKEN_KEY);
        localStorage.removeItem(AUTH_USER_KEY);
      }
    } catch {
      // Bỏ qua lỗi bộ nhớ trình duyệt riêng tư
    }
  }, []);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    let active = true;
    apiRequest<{ user: AuthUser }>('/api/auth/me')
      .then((res) => {
        if (active) {
          persistSession(token, res.user);
        }
      })
      .catch((err: Error) => {
        if (active && err.message !== 'API_UNAVAILABLE') {
          persistSession(null, null);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token, persistSession]);

  const login = useCallback(
    async (identifier: string, password: string, adminOnly = false): Promise<AuthUser> => {
      try {
        const res = await apiRequest<{ token: string; user: AuthUser }>('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify({ identifier, password, adminOnly }),
        });
        persistSession(res.token, res.user);
        return res.user;
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Đăng nhập thất bại';
        // Dự phòng khi mở giao diện tĩnh không chạy server API
        if (msg === 'API_UNAVAILABLE' || msg.includes('Failed to fetch')) {
          const idLower = identifier.trim().toLowerCase();
          const isDemoAdmin =
            idLower === 'admin@coviet.vn' || idLower === 'minhanh@coviet.vn';
          if (adminOnly && !isDemoAdmin) {
            throw new Error('Tài khoản quản trị mẫu: admin@coviet.vn / CoViet@2026');
          }
          const fallbackUser: AuthUser = isDemoAdmin
            ? {
                id: 1,
                fullName: 'Minh Anh',
                email: 'admin@coviet.vn',
                phone: '0901 234 888',
                birthday: '1994-08-15',
                gender: 'female',
                role: 'admin',
                roleLabel: 'Quản trị viên',
                storeScope: 'all',
                status: 'active',
                tier: 'Nội bộ',
              }
            : {
                id: 8,
                fullName: 'Nguyễn Thu Hà',
                email: idLower.includes('@') ? idLower : 'khachhang@coviet.vn',
                phone: idLower.includes('@') ? '0908 234 567' : identifier.trim(),
                birthday: '1996-09-12',
                gender: 'female',
                role: 'customer',
                roleLabel: 'Khách hàng',
                storeScope: 'all',
                status: 'active',
                tier: 'VIP',
              };
          persistSession('local-fallback-jwt', fallbackUser);
          return fallbackUser;
        }
        throw err;
      }
    },
    [persistSession]
  );

  const register = useCallback(
    async (payload: { fullName: string; identifier: string; password: string }): Promise<AuthUser> => {
      try {
        const res = await apiRequest<{ token: string; user: AuthUser }>('/api/auth/register', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        persistSession(res.token, res.user);
        return res.user;
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Đăng ký thất bại';
        if (msg === 'API_UNAVAILABLE' || msg.includes('Failed to fetch')) {
          const isEmail = payload.identifier.includes('@');
          const fallbackUser: AuthUser = {
            id: Date.now(),
            fullName: payload.fullName.trim(),
            email: isEmail ? payload.identifier.trim().toLowerCase() : `${payload.identifier.trim()}@khach.coviet.vn`,
            phone: isEmail ? '' : payload.identifier.trim(),
            birthday: '',
            gender: 'female',
            role: 'customer',
            roleLabel: 'Khách hàng',
            storeScope: 'all',
            status: 'active',
            tier: 'Thành viên',
          };
          persistSession('local-fallback-jwt', fallbackUser);
          return fallbackUser;
        }
        throw err;
      }
    },
    [persistSession]
  );

  const logout = useCallback(() => {
    persistSession(null, null);
  }, [persistSession]);

  const updateProfile = useCallback(
    async (payload: Partial<AuthUser>): Promise<AuthUser> => {
      try {
        const res = await apiRequest<{ user: AuthUser }>('/api/account/profile', {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        persistSession(token, res.user);
        return res.user;
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : '';
        if ((msg === 'API_UNAVAILABLE' || msg.includes('Failed to fetch')) && user) {
          const merged = { ...user, ...payload };
          persistSession(token, merged);
          return merged;
        }
        throw err;
      }
    },
    [token, user, persistSession]
  );

  const changePassword = useCallback(
    async (currentPassword: string, newPassword: string): Promise<void> => {
      await apiRequest('/api/account/password', {
        method: 'PUT',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
    },
    []
  );

  const isAdminRole = Boolean(
    user && ['admin', 'editor', 'manager', 'staff'].includes(user.role)
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user),
        isAdminRole,
        login,
        register,
        logout,
        updateProfile,
        changePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth phải được sử dụng bên trong AuthProvider');
  }
  return ctx;
}
