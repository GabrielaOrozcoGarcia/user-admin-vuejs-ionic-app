import { User } from '../../domain/model/User';
import type { ApiUserResponse } from '../dto/responses/user-responses';
import type { CreateUserRequest, UpdateUserRequest } from '../dto/requests/user-requests';
export const fromApiUser = (u: ApiUserResponse) => new User(u.id, u.name, u.email, u.role, u.status, u.username);
const username = (u: User) => (u.username ? { username: u.username.value } : {});
export const toCreateRequest = (u: User, password: string): CreateUserRequest => ({ id: u.id.value, name: u.name.value, email: u.email.value, password, role: u.role, ...username(u) });
export const toUpdateRequest = (u: User, password?: string): UpdateUserRequest => ({ name: u.name.value, email: u.email.value, role: u.role, status: u.status, ...username(u), ...(password ? { password } : {}) });
