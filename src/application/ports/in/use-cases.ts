import type { LoginCommand, RecoverPasswordCommand, CreateUserCommand, UpdateUserCommand, DeleteUserCommand } from '../../dto/commands/user-commands';
import type { GetUserQuery, ListUsersQuery, UsersByRoleStatusQuery, UsersSearchQuery } from '../../dto/queries/user-queries';
import type { UserResponse, SessionResponse, UsersReportResponse } from '../../dto/responses/user-responses';
export interface LoginUseCase { login(command: LoginCommand): Promise<SessionResponse> }
export interface RecoverPasswordUseCase { recoverPassword(command: RecoverPasswordCommand): Promise<string> }
export interface SessionUseCase { currentSession(): SessionResponse | null; logout(): void }
export interface CreateUserUseCase { create(command: CreateUserCommand): Promise<UserResponse> }
export interface ListUsersUseCase { list(query?: ListUsersQuery): Promise<UserResponse[]> }
export interface GetUserUseCase { get(query: GetUserQuery): Promise<UserResponse> }
export interface UpdateUserUseCase { update(command: UpdateUserCommand): Promise<UserResponse> }
export interface DeleteUserUseCase { delete(command: DeleteUserCommand): Promise<void> }
export interface UsersByRoleStatusReportUseCase { reportByRoleStatus(query: UsersByRoleStatusQuery): Promise<UsersReportResponse> }
export interface UsersSearchReportUseCase { reportBySearch(query: UsersSearchQuery): Promise<UsersReportResponse> }
export type UseCases = LoginUseCase & RecoverPasswordUseCase & SessionUseCase & CreateUserUseCase & ListUsersUseCase & GetUserUseCase & UpdateUserUseCase & DeleteUserUseCase & UsersByRoleStatusReportUseCase & UsersSearchReportUseCase;
