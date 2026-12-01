import type { UseCases } from '../ports/in/use-cases';
import type { UserGateway } from '../../domain/ports/out/UserGateway';
import type { SessionStore } from '../../domain/ports/out/SessionStore';
import type { LoginCommand, RecoverPasswordCommand, CreateUserCommand, UpdateUserCommand, DeleteUserCommand } from '../dto/commands/user-commands';
import type { GetUserQuery, ListUsersQuery, UsersByRoleStatusQuery, UsersSearchQuery } from '../dto/queries/user-queries';
import type { UserResponse, UsersReportResponse } from '../dto/responses/user-responses';
import { User } from '../../domain/model/User';
import { LoginIdentifier, UserEmail, UserId, UserPassword } from '../../domain/valueobjects/user-values';
import { DomainError } from '../../domain/exceptions/errors';
import { toUserResponse } from '../mapper/UserMapper';

const count = (rows: UserResponse[], key: 'role' | 'status') => rows.reduce<Record<string, number>>((acc, u) => ({ ...acc, [u[key]]: (acc[u[key]] ?? 0) + 1 }), {});
const report = (rows: UserResponse[]): UsersReportResponse => ({ rows, total: rows.length, byRole: count(rows, 'role'), byStatus: count(rows, 'status') });
const byName = (a: UserResponse, b: UserResponse) => a.name.localeCompare(b.name);

export class UserApplicationService implements UseCases {
  constructor(private readonly gateway: UserGateway, private readonly sessions: SessionStore) {}

  async login(command: LoginCommand) {
    const identifier = new LoginIdentifier(command.identifier);
    if (!command.password.trim()) throw new DomainError('Ingresa tu contraseña.');
    const session = await this.gateway.login(identifier, command.password);
    this.sessions.save(session);
    return { userId: session.userId, role: session.role, expiresAt: session.expiresAt };
  }

  recoverPassword(command: RecoverPasswordCommand) { return this.gateway.recoverPassword(new UserEmail(command.email).value); }

  currentSession() {
    const session = this.sessions.get();
    if (!session) return null;
    return { userId: session.userId, role: session.role, expiresAt: session.expiresAt };
  }

  logout() { this.sessions.clear(); }

  async create(c: CreateUserCommand) {
    const user = new User(c.id, c.name, c.email, c.role, 'PENDING', c.username);
    return toUserResponse(await this.gateway.create(user, new UserPassword(c.password).value));
  }

  async list(query: ListUsersQuery = {}) {
    const users = (await this.gateway.list()).map(toUserResponse);
    const search = query.search?.trim().toLowerCase();
    return search ? users.filter(u => `${u.username} ${u.name} ${u.email} ${u.id}`.toLowerCase().includes(search)) : users;
  }

  async get(q: GetUserQuery) { return toUserResponse(await this.gateway.get(new UserId(q.id).value)); }

  async update(c: UpdateUserCommand) {
    const user = new User(c.id, c.name, c.email, c.role, c.status, c.username);
    return toUserResponse(await this.gateway.update(user, c.password ? new UserPassword(c.password).value : undefined));
  }

  delete(c: DeleteUserCommand) { return this.gateway.delete(new UserId(c.id).value); }

  /** Reporte 1 de usuarios: por rol y/o estado. */
  async reportByRoleStatus(q: UsersByRoleStatusQuery) {
    const rows = (await this.list()).filter(u => (!q.role || u.role === q.role) && (!q.status || u.status === q.status));
    return report(rows.sort(byName));
  }

  /** Reporte 2 de usuarios: búsqueda de texto en usuario, nombre o correo. */
  async reportBySearch(q: UsersSearchQuery) {
    const text = q.text?.trim().toLowerCase();
    if (!text) throw new DomainError('Ingresa el texto a buscar.');
    const rows = (await this.list()).filter(u => u[q.field].toLowerCase().includes(text));
    return report(rows.sort(byName));
  }
}
