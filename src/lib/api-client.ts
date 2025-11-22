import Axios from 'axios';
import type { InternalAxiosRequestConfig } from 'axios';
import { paths } from '../config/paths';
import config from '../config/config';
import { getAdminToken, removeAdminToken } from '../utils/storage';


function authRequestInterceptor(config: InternalAxiosRequestConfig) {
  const token = getAdminToken();

  if (config.headers) {
    config.headers.Accept = 'application/json';

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }

  return config;
}

export const api = Axios.create({
  baseURL: config.API_URL,
});

api.interceptors.request.use(authRequestInterceptor);

api.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    if (error.response?.status === 401) {
      removeAdminToken();

      const isOnLoginPage = window.location.pathname === paths.auth.login.getHref();

      if (!isOnLoginPage) {
        window.location.href = paths.auth.login.getHref();
      }
    }

    return Promise.reject(error);
  },
);
