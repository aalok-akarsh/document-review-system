import { AuthProvider } from "@refinedev/core";
import { axiosInstance } from "@refinedev/strapi-v4";

export const API_URL = "http://localhost:1337/api";
const AUTH_URL = "http://localhost:1337/api/auth";

interface LoginPayload {
  email?: string;
  identifier?: string;
  password: string;
}

interface User {
  id: number;
  username: string;
  email: string;
  role?: {
    id: number;
    name: string;
    permissions?: any[];
  };
}

export const authProvider: AuthProvider = {
  login: async (credentials: LoginPayload) => {
    try {
      const response = await axiosInstance.post(`${AUTH_URL}/local`, {
        identifier: credentials.email || credentials.identifier,
        password: credentials.password,
      });

      const { jwt, user } = response.data;

      localStorage.setItem("auth_token", jwt);
      localStorage.setItem("user", JSON.stringify(user));

      // Set authorization header for future requests
      axiosInstance.defaults.headers.common["Authorization"] = `Bearer ${jwt}`;

      return {
        success: true,
        redirectTo: "/documents",
      };
    } catch (error: any) {
      return {
        success: false,
        error: {
          name: "Login Error",
          message:
            error.response?.data?.error?.message ||
            "Invalid email or password",
        },
      };
    }
  },

  logout: async () => {
    localStorage.removeItem("auth_token");
    localStorage.removeItem("user");
    delete axiosInstance.defaults.headers.common["Authorization"];

    return {
      success: true,
      redirectTo: "/login",
    };
  },

  check: async () => {
    const token = localStorage.getItem("auth_token");

    if (!token) {
      return {
        authenticated: false,
        logout: true,
        redirectTo: "/login",
      };
    }

    axiosInstance.defaults.headers.common["Authorization"] = `Bearer ${token}`;

    return {
      authenticated: true,
    };
  },

  onError: async (error: any) => {
    if (error?.status === 401 || error?.response?.status === 401) {
      localStorage.removeItem("auth_token");
      localStorage.removeItem("user");
      delete axiosInstance.defaults.headers.common["Authorization"];

      return {
        logout: true,
      };
    }

    return {};
  },

  getPermissions: async () => {
    const user = localStorage.getItem("user");

    if (!user) {
      return null;
    }

    try {
      const userData: User = JSON.parse(user);
      return {
        role: userData.role?.name || "user",
        permissions: userData.role?.permissions || [],
      };
    } catch {
      return null;
    }
  },

  getIdentity: async () => {
    const user = localStorage.getItem("user");

    if (!user) {
      return null;
    }

    try {
      const userData: User = JSON.parse(user);
      return {
        id: userData.id,
        name: userData.username,
        avatar: `https://ui-avatars.com/api/?name=${userData.username}`,
      };
    } catch {
      return null;
    }
  },
};
