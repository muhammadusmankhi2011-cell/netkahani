// The first backend used /auth/confirm. Emails already sent still point here, so it
// shares the one real handler at /auth/callback.
export { GET } from "../callback/route";
