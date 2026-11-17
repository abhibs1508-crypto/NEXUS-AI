import axios, {
  AxiosError,
  AxiosInstance,
  AxiosRequestConfig,
  InternalAxiosRequestConfig,
} from 'axios';
import { useAuthStore } from '../stores/useAuthStore';
import { useTenantStore } from '../stores/useTenantStore';
import { ApiErrorPayload, ApiErrorResponse, ApiSuccessResponse } from './types';

export const apiClient: AxiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || '/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

// Request Interceptor: Attach Access Token, Organization Context, Correlation ID
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const { accessToken } = useAuthStore.getState();
    const { activeTenant } = useTenantStore.getState();

    if (accessToken && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }

    if (activeTenant?.id) {
      config.headers['X-Organization-Id'] = activeTenant.id;
    }

    if (!config.headers['X-Request-Id']) {
      config.headers['X-Request-Id'] =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `req-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    }

    return config;
  },
  (error: unknown) => Promise.reject(error)
);

// Single Refresh Token Queue Mutex
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (error: unknown) => void;
}> = [];

const processQueue = (error: unknown, token: string | null = null): void => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else if (token) {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// Response Interceptor: Mutex Refresh & Envelope Unwrapping
apiClient.interceptors.response.use(
  (response) => {
    // Automatically unwrap standard backend envelope
    const data = response.data as ApiSuccessResponse<unknown>;
    return (data && data.success && data.data !== undefined ? data.data : data) as unknown as never;
  },
  async (error: AxiosError<ApiErrorResponse>) => {
    const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };

    // Detect 401 Unauthorized for token refresh
    if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
      const refreshToken = useAuthStore.getState().refreshToken;

      // If no refresh token is available, logout and reject
      if (!refreshToken) {
        useAuthStore.getState().logout();
        return Promise.reject(normalizeApiError(error));
      }

      // If another refresh call is in flight, queue this request
      if (isRefreshing) {
        return new Promise<string>((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((newAccessToken) => {
            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
            }
            return apiClient(originalRequest);
          })
          .catch((queueErr) => Promise.reject(queueErr));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshResponse = await axios.post<{
          success: boolean;
          data: {
            user?: unknown;
            tokens?: {
              accessToken: string;
              refreshToken: string;
            };
            accessToken?: string;
            refreshToken?: string;
          };
        }>(
          `${process.env.NEXT_PUBLIC_API_BASE_URL || '/api/v1'}/auth/refresh-token`,
          { refreshToken }
        );

        const dataObj = refreshResponse.data?.data;
        const newAccessToken = dataObj?.tokens?.accessToken || dataObj?.accessToken;
        const newRefreshToken = dataObj?.tokens?.refreshToken || dataObj?.refreshToken;

        if (!newAccessToken || !newRefreshToken) {
          throw new Error('Refresh response did not contain rotated access and refresh tokens.');
        }

        useAuthStore.getState().setTokens(newAccessToken, newRefreshToken);
        processQueue(null, newAccessToken);

        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        }

        return apiClient(originalRequest);
      } catch (refreshErr) {
        processQueue(refreshErr, null);
        useAuthStore.getState().logout();
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('nexus:session-expired'));
        }
        return Promise.reject(normalizeApiError(refreshErr as AxiosError));
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(normalizeApiError(error));
  }
);

export function normalizeApiError(error: AxiosError<ApiErrorResponse | unknown>): ApiErrorPayload {
  const errData = error.response?.data as ApiErrorResponse | undefined;
  if (errData?.error) {
    return errData.error;
  }
  return {
    code: error.code || 'UNKNOWN_ERROR',
    message: error.message || 'An unexpected network error occurred.',
    requestId: (error.config?.headers?.['X-Request-Id'] as string) || undefined,
    timestamp: new Date().toISOString(),
  };
}

export function createCancellableRequest<T>(
  requestFn: (signal: AbortSignal) => Promise<T>
): { promise: Promise<T>; cancel: () => void } {
  const controller = new AbortController();
  const promise = requestFn(controller.signal);
  return {
    promise,
    cancel: () => controller.abort(),
  };
}
