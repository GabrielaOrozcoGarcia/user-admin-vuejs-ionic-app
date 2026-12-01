import type { UserRole, UserStatus } from '../constants/user';
import { USER_ROLES, USER_STATUSES } from '../constants/user';
import { DomainError } from '../exceptions/errors';
import { UserEmail, UserId, UserName, UserUsername } from '../valueobjects/user-values';

export class User {
  readonly id: UserId;
  readonly name: UserName;
  readonly email: UserEmail;
  /** Opcional: si no se envía, el API usa la parte del correo antes de la arroba. */
  readonly username: UserUsername | null;
  constructor(id: string, name: string, email: string, public readonly role: UserRole, public readonly status: UserStatus, username?: string | null) {
    this.id = new UserId(id); this.name = new UserName(name); this.email = new UserEmail(email);
    this.username = username?.trim() ? new UserUsername(username) : null;
    if (!USER_ROLES.includes(role)) throw new DomainError('El rol seleccionado no es válido.');
    if (!USER_STATUSES.includes(status)) throw new DomainError('El estado seleccionado no es válido.');
  }
}
