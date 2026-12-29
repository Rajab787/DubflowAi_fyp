// Centralized REST endpoint paths for future integration with the separate
// DubFlow AI Express + TypeScript backend. No requests are made automatically.

export const API_ENDPOINTS = {
  auth: {
    register: '/auth/register',
    login: '/auth/login',
    logout: '/auth/logout',
    me: '/auth/me',
    google: '/auth/google',
    forgotPassword: '/auth/forgot-password',
  },
  projects: {
    list: '/projects',
    create: '/projects',
    byId: (projectId) => `/projects/${encodeURIComponent(projectId)}`,
    upload: (projectId) => `/projects/${encodeURIComponent(projectId)}/upload`,
    process: (projectId) => `/projects/${encodeURIComponent(projectId)}/process`,
    status: (projectId) => `/projects/${encodeURIComponent(projectId)}/status`,
    export: (projectId) => `/projects/${encodeURIComponent(projectId)}/export`,
  },
  segments: {
    list: (projectId) => `/projects/${encodeURIComponent(projectId)}/segments`,
    update: (projectId, segmentId) =>
      `/projects/${encodeURIComponent(projectId)}/segments/${encodeURIComponent(segmentId)}`,
    reviseWithPrompt: (projectId, segmentId) =>
      `/projects/${encodeURIComponent(projectId)}/segments/${encodeURIComponent(segmentId)}/revise`,
  },
  feedback: {
    submit: '/feedback',
  },
};
