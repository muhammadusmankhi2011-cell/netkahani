import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { DatabaseSync } from "node:sqlite";

/**
 * All the SQL in the app lives here, behind the small `Store` interface below. To use another database
 * later (a hosted one, say), write another object with the same methods; nothing else has to change.
 * Every query uses `?` placeholders, so typed text can never become part of the SQL.
 */

export type UserRow = { id: string; email: string; displayName: string; passwordHash: string; recoveryHash: string; createdAt: string };
export type ListRow = { id: string; tmdbId: number; mediaType: "movie" | "tv"; addedAt: string };
export type NewUser = Pick<UserRow, "email" | "displayName" | "passwordHash" | "recoveryHash">;

const SCHEMA = `
  create table users (
    id text primary key,
    email text not null unique,
    display_name text not null,
    password_hash text not null,
    recovery_hash text not null,
    created_at text not null
  );
  create table sessions (
    id text primary key,
    user_id text not null references users (id) on delete cascade,
    expires_at integer not null
  );
  create index sessions_user on sessions (user_id);
  create table my_list (
    id text primary key,
    user_id text not null references users (id) on delete cascade,
    tmdb_id integer not null check (tmdb_id > 0),
    media_type text not null check (media_type in ('movie', 'tv')),
    added_at text not null,
    unique (user_id, tmdb_id, media_type)
  );
  create index my_list_user_added on my_list (user_id, added_at desc);
`;

const USER_COLUMNS = "id, email, display_name as displayName, password_hash as passwordHash, recovery_hash as recoveryHash, created_at as createdAt";
const LIST_COLUMNS = "id, tmdb_id as tmdbId, media_type as mediaType, added_at as addedAt";

/** Opens (and on first run creates) the database. Pass ":memory:" for a throwaway one in tests. */
export function openStore(file: string) {
  if (file !== ":memory:") mkdirSync(dirname(file), { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(file);
  // foreign_keys is off by default in SQLite; without it "on delete cascade" would do nothing.
  db.exec("pragma busy_timeout = 5000; pragma journal_mode = wal; pragma foreign_keys = on;");

  // user_version remembers which schema this file already has, so tables are made once.
  db.exec("begin immediate");
  const { user_version: version } = db.prepare("pragma user_version").get() as { user_version: number };
  if (version < 1) db.exec(`${SCHEMA} pragma user_version = 1;`);
  db.exec("commit");

  // node:sqlite returns rows with no prototype; copy them so they are ordinary objects.
  const one = <T>(row: unknown): T | null => (row ? ({ ...(row as object) } as T) : null);
  const userBy = (column: "id" | "email", value: string) => one<UserRow>(db.prepare(`select ${USER_COLUMNS} from users where ${column} = ?`).get(value));

  return {
    close: () => db.close(),

    users: {
      byId: (id: string) => userBy("id", id),
      byEmail: (email: string) => userBy("email", email.trim().toLowerCase()),
      /** Returns null when the email is already used (the unique rule decides, so two clicks cannot race). */
      create(user: NewUser): UserRow | null {
        const row: UserRow = { ...user, email: user.email.trim().toLowerCase(), id: randomUUID(), createdAt: new Date().toISOString() };
        const result = db
          .prepare("insert into users (id, email, display_name, password_hash, recovery_hash, created_at) values (?, ?, ?, ?, ?, ?) on conflict (email) do nothing")
          .run(row.id, row.email, row.displayName, row.passwordHash, row.recoveryHash, row.createdAt);
        return Number(result.changes) === 1 ? row : null;
      },
      /** Changes password and recovery code together, only if the old recovery hash is still the current one. */
      replaceCredentials(id: string, oldRecoveryHash: string, passwordHash: string, recoveryHash: string): boolean {
        const result = db.prepare("update users set password_hash = ?, recovery_hash = ? where id = ? and recovery_hash = ?").run(passwordHash, recoveryHash, id, oldRecoveryHash);
        return Number(result.changes) === 1;
      },
      delete: (id: string) => void db.prepare("delete from users where id = ?").run(id),
    },

    sessions: {
      insert: (id: string, userId: string, expiresAt: number) => void db.prepare("insert into sessions (id, user_id, expires_at) values (?, ?, ?)").run(id, userId, expiresAt),
      find: (id: string) => one<{ userId: string; expiresAt: number }>(db.prepare("select user_id as userId, expires_at as expiresAt from sessions where id = ?").get(id)),
      extend: (id: string, expiresAt: number) => void db.prepare("update sessions set expires_at = ? where id = ?").run(expiresAt, id),
      delete: (id: string) => void db.prepare("delete from sessions where id = ?").run(id),
      deleteForUser: (userId: string) => void db.prepare("delete from sessions where user_id = ?").run(userId),
      deleteExpired: (now: number) => void db.prepare("delete from sessions where expires_at <= ?").run(now),
    },

    // Every method takes the user id first: one person's list can never be read or changed with another's id.
    myList: {
      list: (userId: string, limit = 200) =>
        db.prepare(`select ${LIST_COLUMNS} from my_list where user_id = ? order by added_at desc, rowid desc limit ?`).all(userId, limit).map((row) => ({ ...row }) as ListRow),
      add(userId: string, tmdbId: number, mediaType: ListRow["mediaType"]): { item: ListRow; created: boolean } {
        const result = db
          .prepare("insert into my_list (id, user_id, tmdb_id, media_type, added_at) values (?, ?, ?, ?, ?) on conflict (user_id, tmdb_id, media_type) do nothing")
          .run(randomUUID(), userId, tmdbId, mediaType, new Date().toISOString());
        const item = one<ListRow>(db.prepare(`select ${LIST_COLUMNS} from my_list where user_id = ? and tmdb_id = ? and media_type = ?`).get(userId, tmdbId, mediaType))!;
        return { item, created: Number(result.changes) === 1 };
      },
      remove: (userId: string, tmdbId: number, mediaType: ListRow["mediaType"]) =>
        Number(db.prepare("delete from my_list where user_id = ? and tmdb_id = ? and media_type = ?").run(userId, tmdbId, mediaType).changes) > 0,
    },
  };
}

export type Store = ReturnType<typeof openStore>;
