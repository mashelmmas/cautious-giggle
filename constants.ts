/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const REQUEST_TYPES = [
  { value: 'software', label: 'برامج' },
  { value: 'computer', label: 'جهاز الكمبيوتر' },
  { value: 'printer', label: 'طابعة' },
  { value: 'scanner', label: 'ماسح ضوئي' },
  { value: 'network', label: 'شبكة' },
  { value: 'other', label: 'أخرى' },
];

export const ROLE_LABELS = {
  EMPLOYEE: 'موظف',
  MANAGER: 'مدير',
  ADMIN: 'مسؤول نظام',
};

export const STATUS_LABELS = {
  PENDING: 'قيد الانتظار',
  CLAIMED: 'محجوز',
  APPROVED: 'تمت الموافقة',
  REJECTED: 'مرفوض',
};

export const USER_STATUS_LABELS = {
  ACTIVE: 'نشط',
  SUSPENDED: 'موقوف مؤقتاً',
};
