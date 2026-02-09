import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { ApiResponse } from '@/types';

// Base configuration for all API clients
const createApiClient = (baseURL: string): AxiosInstance => {
  const client = axios.create({
    baseURL,
    timeout: parseInt(process.env.NEXT_PUBLIC_API_TIMEOUT || '10000'),
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
  });

  // Request interceptor
  client.interceptors.request.use(
    config => {
      // Add auth token if available
      const token =
        typeof window !== 'undefined'
          ? localStorage.getItem('auth-token')
          : null;

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }

      // Add request timestamp for logging
      (config as any).metadata = { startTime: new Date() };

      if (process.env.NODE_ENV === 'development') {
        console.log(
          `🚀 API Request: ${config.method?.toUpperCase()} ${config.url}`
        );
      }
      return config;
    },
    error => {
      if (process.env.NODE_ENV === 'development') {
        console.error('❌ Request Error:', error);
      }
      return Promise.reject(error);
    }
  );

  // Response interceptor
  client.interceptors.response.use(
    (response: AxiosResponse) => {
      const duration =
        new Date().getTime() -
        (response.config as any).metadata?.startTime?.getTime();
      if (process.env.NODE_ENV === 'development') {
        console.log(
          `✅ API Response: ${response.config.method?.toUpperCase()} ${response.config.url} (${duration}ms)`
        );
      }
      return response;
    },
    error => {
      const duration = (error.config as any)?.metadata?.startTime
        ? new Date().getTime() -
          (error.config as any).metadata.startTime.getTime()
        : 0;

      if (process.env.NODE_ENV === 'development') {
        console.error(
          `❌ API Error: ${error.config?.method?.toUpperCase()} ${error.config?.url} (${duration}ms)`,
          {
            status: error.response?.status,
            message: error.response?.data?.message || error.message,
          }
        );
      }

      // Handle common error scenarios
      if (error.response?.status === 401) {
        // Redirect to login or refresh token
        if (typeof window !== 'undefined') {
          localStorage.removeItem('auth-token');
          window.location.href = '/login';
        }
      }

      return Promise.reject(error);
    }
  );

  return client;
};

// API Clients for each microservice
export const transactionApi = createApiClient(
  process.env.NEXT_PUBLIC_TRANSACTION_SERVICE_URL || 'http://localhost:8081'
);

export const reputationApi = createApiClient(
  process.env.NEXT_PUBLIC_REPUTATION_SERVICE_URL || 'http://localhost:8082'
);

export const reportApi = createApiClient(
  process.env.NEXT_PUBLIC_REPORT_SERVICE_URL || 'http://localhost:8083'
);

export const simulatorApi = createApiClient(
  process.env.NEXT_PUBLIC_SIMULATOR_SERVICE_URL || 'http://localhost:8084'
);

// Generic API wrapper with error handling
export class ApiClient {
  constructor(private client: AxiosInstance) {}

  async get<T>(
    url: string,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<T>> {
    try {
      const response = await this.client.get<T>(url, config);
      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      return this.handleError(error);
    }
  }

  async post<T>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<T>> {
    try {
      const response = await this.client.post<T>(url, data, config);
      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      return this.handleError(error);
    }
  }

  async put<T>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<T>> {
    try {
      const response = await this.client.put<T>(url, data, config);
      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      return this.handleError(error);
    }
  }

  async delete<T>(
    url: string,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<T>> {
    try {
      const response = await this.client.delete<T>(url, config);
      return {
        success: true,
        data: response.data,
      };
    } catch (error: any) {
      return this.handleError(error);
    }
  }

  private handleError(error: any): ApiResponse {
    const message =
      error.response?.data?.message ||
      error.response?.data?.error ||
      error.message ||
      'Erro desconhecido';

    return {
      success: false,
      error: message,
    };
  }
}

// Export configured API clients
export const transactionClient = new ApiClient(transactionApi);
export const reputationClient = new ApiClient(reputationApi);
export const reportClient = new ApiClient(reportApi);
export const simulatorClient = new ApiClient(simulatorApi);

// Health check utility
export const checkServiceHealth = async (
  serviceName: string,
  client: AxiosInstance
) => {
  try {
    const response = await client.get('/actuator/health');
    console.log(`✅ ${serviceName} is healthy`);
    return { healthy: true, status: response.data };
  } catch (error) {
    console.error(`❌ ${serviceName} is unhealthy:`, error);
    return { healthy: false, error };
  }
};

// Check all services health
export const checkAllServicesHealth = async () => {
  const services = [
    { name: 'Transaction Service', client: transactionApi },
    { name: 'Reputation Service', client: reputationApi },
    { name: 'Report Service', client: reportApi },
    { name: 'Simulator Service', client: simulatorApi },
  ];

  const results = await Promise.allSettled(
    services.map(service => checkServiceHealth(service.name, service.client))
  );

  return services.map((service, index) => ({
    name: service.name,
    result: results[index],
  }));
};
