import { apiClient } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';

// Frontend integration functions for the separate DubFlow AI Express + TypeScript backend.
// None of these simulate success when the backend is disconnected.

export function loginUser({ email, password, rememberMe = false }) {
  return apiClient.post(API_ENDPOINTS.auth.login, { email, password, rememberMe });
}

export function registerUser({ name, email, password }) {
  return apiClient.post(API_ENDPOINTS.auth.register, { name, email, password });
}

export function logoutUser() {
  return apiClient.post(API_ENDPOINTS.auth.logout);
}

export function getCurrentUser() {
  return apiClient.get(API_ENDPOINTS.auth.me);
}
