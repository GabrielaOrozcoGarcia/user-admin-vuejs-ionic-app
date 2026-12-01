import type { UserRole, UserStatus } from '../../../domain/constants/user';
export interface UserResponse { id: string; username: string; name: string; email: string; role: UserRole; status: UserStatus }
export interface SessionResponse { userId: string; role: UserRole; expiresAt: number }
export interface UsersReportResponse { rows: UserResponse[]; total: number; byRole: Record<string, number>; byStatus: Record<string, number> }
