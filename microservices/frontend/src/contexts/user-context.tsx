'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';

export interface User {
  id: string;
  email: string;
  name?: string;
  roles: string[];
  subscription: {
    type: string;
    startDate: Date;
    status: string;
  };
}

interface UserContextType {
  user: User | null;
  isLoading: boolean;
  refreshUser: () => Promise<void>;
  clearUser: () => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

const CACHE_TTL_MS = 30000;
const DEBOUNCE_MS = 100;

interface UserProviderProps {
  children: ReactNode;
  initialUser: User | null;
}

export function UserProvider({ children, initialUser }: UserProviderProps) {
  const [user, setUser] = useState<User | null>(initialUser);
  const [isLoading, setIsLoading] = useState(false);

  const lastFetchTime = useRef<number>(0);
  const isFetching = useRef<boolean>(false);
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);

  const clearUser = useCallback(() => {
    setUser(null);
    lastFetchTime.current = 0;
  }, []);

  const refreshUser = useCallback(async () => {
    const now = Date.now();

    if (isFetching.current) {
      return;
    }

    if (lastFetchTime.current && now - lastFetchTime.current < CACHE_TTL_MS) {
      return;
    }

    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    return new Promise<void>((resolve) => {
      debounceTimer.current = setTimeout(async () => {
        if (isFetching.current) {
          resolve();
          return;
        }

        isFetching.current = true;
        setIsLoading(true);

        try {
          const response = await fetch('/api/auth/me', {
            method: 'GET',
            credentials: 'include',
          });

          lastFetchTime.current = Date.now();

          if (response.ok) {
            const data = await response.json();
            setUser(data.user);
          } else {
            setUser(null);
          }
        } catch {
          lastFetchTime.current = 0;
        } finally {
          isFetching.current = false;
          setIsLoading(false);
          resolve();
        }
      }, DEBOUNCE_MS);
    });
  }, []);

  useEffect(() => {
    if (initialUser) {
      lastFetchTime.current = Date.now();
    }

    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
    };
  }, []);

  return (
    <UserContext.Provider value={{ user, isLoading, refreshUser, clearUser }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}
