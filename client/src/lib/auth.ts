import { type UserWithDetails } from "@shared/schema";

export interface AuthState {
  user: UserWithDetails | null;
  isLoading: boolean;
}

export const authStorage = {
  getUser(): UserWithDetails | null {
    try {
      const user = localStorage.getItem("medicare-user");
      return user ? JSON.parse(user) : null;
    } catch {
      return null;
    }
  },

  setUser(user: UserWithDetails): void {
    localStorage.setItem("medicare-user", JSON.stringify(user));
  },

  removeUser(): void {
    localStorage.removeItem("medicare-user");
  },
};

export const useAuthContext = () => {
  return {
    user: authStorage.getUser(),
    login: (user: UserWithDetails) => authStorage.setUser(user),
    logout: () => authStorage.removeUser(),
  };
};

export const useAuth = useAuthContext;
