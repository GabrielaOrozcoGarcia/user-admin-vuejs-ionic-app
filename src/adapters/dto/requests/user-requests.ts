import type { UserRole, UserStatus } from '../../../domain/constants/user';
export interface LoginRequest { email?: string; username?: string; password: string }
export interface RecoverPasswordRequest { email: string }
export interface CreateUserRequest { id: string; name: string; email: string; password: string; role: UserRole; username?: string }
export interface UpdateUserRequest { name: string; email: string; password?: string; role: UserRole; status: UserStatus; username?: string }
