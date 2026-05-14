import { User, UserRole, UserStatus, Request, RequestStatus, AuditLog, SystemSettings } from '../types';

const USERS_KEY = 'app_users';
const REQUESTS_KEY = 'app_requests';
const LOGS_KEY = 'app_logs';
const SETTINGS_KEY = 'app_settings';

// Initial data if empty
const INITIAL_ADMIN: User = {
  id: 'admin_1',
  name: 'المدير العام',
  email: 'admin@system.com',
  role: UserRole.ADMIN,
  status: UserStatus.ACTIVE,
  createdAt: Date.now(),
};

export const storageService = {
  getUsers: (): User[] => {
    const data = localStorage.getItem(USERS_KEY);
    if (!data) {
      localStorage.setItem(USERS_KEY, JSON.stringify([INITIAL_ADMIN]));
      return [INITIAL_ADMIN];
    }
    return JSON.parse(data);
  },

  saveUsers: (users: User[]) => {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  },

  getRequests: (): Request[] => {
    const data = localStorage.getItem(REQUESTS_KEY);
    return data ? JSON.parse(data) : [];
  },

  saveRequests: (requests: Request[]) => {
    localStorage.setItem(REQUESTS_KEY, JSON.stringify(requests));
  },

  getLogs: (): AuditLog[] => {
    const data = localStorage.getItem(LOGS_KEY);
    return data ? JSON.parse(data) : [];
  },

  addLog: (action: string, details: string, performedBy: string) => {
    const logs = storageService.getLogs();
    const newLog: AuditLog = {
      id: Math.random().toString(36).substr(2, 9),
      action,
      details,
      performedBy,
      timestamp: Date.now(),
    };
    localStorage.setItem(LOGS_KEY, JSON.stringify([newLog, ...logs]));
  },

  getSettings: (): SystemSettings => {
    const data = localStorage.getItem(SETTINGS_KEY);
    return data ? JSON.parse(data) : { isLocked: false };
  },

  saveSettings: (settings: SystemSettings) => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  },
};
