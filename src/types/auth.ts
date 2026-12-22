export type UserRole = 'user' | 'admin';

export interface AuthUser {
  id: string;
  username: string;
  name: string;
  email: string;
  cpfMasked: string;
  role: UserRole;
}

export interface DonationRecord {
  id: string;
  txId: string;
  userId: string;
  username: string;
  donorName: string;
  donorEmail: string;
  donorCpfMasked: string;
  amount: number;
  status: 'pix_gerado' | 'informou_pagamento';
  createdAt: string;
  confirmedAt: string | null;
}

export interface AdminUserRecord {
  id: string;
  username: string;
  name: string;
  email: string;
  cpfMasked: string;
  createdAt: string;
}

export interface AdminOverviewResponse {
  summary: {
    totalGeneratedCount: number;
    totalConfirmedCount: number;
    totalGeneratedAmount: number;
    totalConfirmedAmount: number;
    totalUsers: number;
  };
  donations: DonationRecord[];
  users: AdminUserRecord[];
  adminManagedByEnv: boolean;
}
