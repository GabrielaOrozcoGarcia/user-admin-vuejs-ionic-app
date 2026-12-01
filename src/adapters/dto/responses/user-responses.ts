import type { UserRole, UserStatus } from '../../../domain/constants/user';
export interface ApiUserResponse { id: string; name: string; email: string; role: UserRole; status: UserStatus; username?: string | null }
export interface LoginResponse { accessToken: string; tokenType: string; expiresIn: number }
export interface MessageResponse { message: string }
export interface ApiErrorResponse { status: number; message: string }
