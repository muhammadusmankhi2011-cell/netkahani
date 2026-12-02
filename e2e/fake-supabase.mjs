// A tiny stand-in for Supabase, for tests only, listening on this computer. It answers the handful of
// auth and table requests the app makes, so the real sign-in, My List and sign-out code can run
// end to end without a real project. It does NOT check Row Level Security: that is what
// supabase/tests/my_list_rls_test.sql is for, on a real database.
import { randomUUID } from "node:crypto";
import { createServer } from "node:http";

const PORT = Number(process.env.FAKE_SUPABASE_PORT ?? 54329);
const users = new Map();
const lists = new Map(); // user id -> rows

function addUser(email, password, name) {
  const user = { id: randomUUID(), aud: "authenticated", role: "authenticated", email, password, user_metadata: { display_name: name }, app_metadata: {}, identities: [{ id: "1" }], created_at: new Date().toISOString() };
  users.set(email, user);
  lists.set(user.id, []);
  return user;
}
addUser("sam@example.com", "password123", "Sam");
addUser("ada@example.com", "password123", "Ada");

const b64 = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
const publicUser = (user) => ({ ...user, password: undefined });
function session(user) {
  const exp = Math.floor(Date.now() / 1000) + 3600;
  const access_token = `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: user.id, email: user.email, role: "authenticated", aud: "authenticated", exp, session_id: randomUUID() })}.c2ln`;
  return { access_token, token_type: "bearer", expires_in: 3600, expires_at: exp, refresh_token: `refresh-${user.id}`, user: publicUser(user) };
}
function userFrom(request) {
  const token = (request.headers.authorization ?? "").replace("Bearer ", "").split(".")[1];
  if (!token) return null;
  try {
    const { sub } = JSON.parse(Buffer.from(token, "base64url").toString());
    return [...users.values()].find((user) => user.id === sub) ?? null;
  } catch {
    return null;
  }
}

createServer(async (request, response) => {
  const url = new URL(request.url, `http://127.0.0.1:${PORT}`);
  let raw = "";
  for await (const chunk of request) raw += chunk;
  const body = raw ? JSON.parse(raw) : {};
  const send = (status, data) => {
    response.writeHead(status, { "content-type": "application/json" });
    response.end(data === undefined ? "" : JSON.stringify(data));
  };
  const path = url.pathname;

  if (path === "/health") return send(200, { ok: true });
  if (path === "/auth/v1/token") {
    if (url.searchParams.get("grant_type") === "refresh_token") {
      const user = [...users.values()].find((entry) => `refresh-${entry.id}` === body.refresh_token);
      return user ? send(200, session(user)) : send(400, { error_code: "refresh_token_not_found", msg: "Invalid Refresh Token" });
    }
    const user = users.get(body.email);
    return user && user.password === body.password ? send(200, session(user)) : send(400, { code: 400, error_code: "invalid_credentials", msg: "Invalid login credentials" });
  }
  if (path === "/auth/v1/signup") {
    if (users.has(body.email)) return send(422, { code: 422, error_code: "user_already_exists", msg: "User already registered" });
    const user = addUser(body.email, body.password, body.data?.display_name);
    // Addresses containing "confirm" behave like a project with email confirmation switched on.
    return send(200, body.email.includes("confirm") ? publicUser(user) : session(user));
  }
  if (path === "/auth/v1/user") {
    const user = userFrom(request);
    if (!user) return send(401, { error_code: "bad_jwt", msg: "invalid JWT" });
    if (request.method === "PUT" && body.password) user.password = body.password;
    return send(200, publicUser(user));
  }
  if (path === "/auth/v1/logout") return send(204);
  if (["/auth/v1/otp", "/auth/v1/recover", "/auth/v1/resend"].includes(path)) return send(200, {});

  const user = userFrom(request);
  if (path === "/rest/v1/profiles") return send(201);
  if (path === "/rest/v1/my_list") {
    if (!user) return send(401, { message: "JWT required" });
    const rows = lists.get(user.id);
    const matches = (row) => ["tmdb_id", "media_type"].every((key) => !url.searchParams.has(key) || url.searchParams.get(key) === `eq.${row[key]}`);
    if (request.method === "GET") return send(200, [...rows].filter(matches).sort((a, b) => b.added_at.localeCompare(a.added_at)));
    if (request.method === "POST") {
      if (rows.some((row) => row.tmdb_id === body.tmdb_id && row.media_type === body.media_type)) return send(409, { code: "23505", message: "duplicate key" });
      const row = { id: randomUUID(), tmdb_id: body.tmdb_id, media_type: body.media_type, added_at: new Date().toISOString() };
      rows.push(row);
      return send(201, request.headers.accept?.includes("vnd.pgrst.object") ? row : [row]);
    }
    if (request.method === "DELETE") {
      const gone = rows.filter(matches);
      lists.set(user.id, rows.filter((row) => !gone.includes(row)));
      return send(200, gone.map((row) => ({ id: row.id })));
    }
  }
  return send(404, { message: "not found" });
}).listen(PORT, "127.0.0.1");
