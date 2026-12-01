import type { UserRole, UserStatus } from '../../../domain/constants/user';
/** identifier: correo electrónico o nombre de usuario. */
export interface LoginCommand { identifier: string; password: string }
export interface RecoverPasswordCommand { email: string }
export interface CreateUserCommand { id: string; username?: string; name: string; email: string; password: string; role: UserRole }
export interface UpdateUserCommand extends Omit<CreateUserCommand, 'password'> { password?: string; status: UserStatus }
export interface DeleteUserCommand { id: string }
