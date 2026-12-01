import type { User } from '../../model/User';
import type { Session } from '../../model/Session';
import type { LoginIdentifier } from '../../valueobjects/user-values';
export interface UserGateway {
  login(identifier: LoginIdentifier, password: string): Promise<Session>;
  recoverPassword(email: string): Promise<string>;
  list(): Promise<User[]>;
  get(id: string): Promise<User>;
  create(user: User, password: string): Promise<User>;
  update(user: User, password?: string): Promise<User>;
  delete(id: string): Promise<void>;
}
