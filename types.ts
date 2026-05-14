/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum UserRole {
  EMPLOYEE = 'EMPLOYEE',
  MANAGER = 'MANAGER',
  ADMIN = 'ADMIN',
}

export enum UserStatus {
  ACTIVE = 'ACTIVE',
  SUSPENDED = 'SUSPENDED',
}

export enum RequestStatus {
  PENDING = 'PENDING',
  CLAIMED = 'CLAIMED',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  status: UserStatus;
  createdAt: number;
}

export interface Request {
  id: string;
  employeeId: string;
  employeeName: string;
  title: string;
  description: string;
  type: string;
  status: RequestStatus;
  managerId?: string;
  managerActionDate?: number;
  managerNote?: string;
  claimedBy?: string;
  claimedByName?: string;
  createdAt: number;
  updatedAt: number;
}

export interface AuditLog {
  id: string;
  action: string;
  details: string;
  performedBy: string;
  timestamp: number;
}

export interface SystemSettings {
  isLocked: boolean;
}
