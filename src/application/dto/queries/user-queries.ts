import type { UserRole, UserStatus } from '../../../domain/constants/user';
export interface GetUserQuery { id: string }
export interface ListUsersQuery { search?: string }
/** Reporte 1 de usuarios: filtra por rol y/o estado. */
export interface UsersByRoleStatusQuery { role?: UserRole | ''; status?: UserStatus | '' }
/** Reporte 2 de usuarios: busca un texto en el campo elegido. */
export interface UsersSearchQuery { field: 'username' | 'name' | 'email'; text: string }
