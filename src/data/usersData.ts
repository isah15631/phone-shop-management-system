import { UserAccount } from '../types';

export const INITIAL_USERS: UserAccount[] = [
  {
    id: 'USR-001',
    username: 'admin',
    passwordHash: 'admin123',
    fullName: 'System Administrator',
    email: 'admin@mobistock.ng',
    phone: '+234 803 111 2233',
    role: 'Admin',
    status: 'Active',
    lastLogin: '2026-08-10 09:30 AM',
    createdAt: '2026-01-01',
  },
  {
    id: 'USR-002',
    username: 'cashier1',
    passwordHash: 'staff123',
    fullName: 'Blessing Okafor',
    email: 'blessing@mobistock.ng',
    phone: '+234 802 333 4455',
    role: 'Sales Staff',
    status: 'Active',
    lastLogin: '2026-08-09 04:15 PM',
    createdAt: '2026-01-15',
  },
  {
    id: 'USR-003',
    username: 'sales_emeka',
    passwordHash: 'staff123',
    fullName: 'Emeka Davies',
    email: 'emeka@mobistock.ng',
    phone: '+234 810 555 6677',
    role: 'Sales Staff',
    status: 'Active',
    lastLogin: '2026-08-08 11:20 AM',
    createdAt: '2026-02-01',
  },
];

export const getUsersFromStorage = (): UserAccount[] => {
  const saved = localStorage.getItem('app_users_db');
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {
      return INITIAL_USERS;
    }
  }
  // Initialize storage
  localStorage.setItem('app_users_db', JSON.stringify(INITIAL_USERS));
  return INITIAL_USERS;
};

export const saveUsersToStorage = (users: UserAccount[]): void => {
  localStorage.setItem('app_users_db', JSON.stringify(users));
};
