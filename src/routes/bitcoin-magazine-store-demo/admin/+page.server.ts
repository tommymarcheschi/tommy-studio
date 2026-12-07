import { redirect } from '@sveltejs/kit';
// On the server, so /admin answers with a real redirect instead of an empty
// browser-only shell (the admin's pages skip server rendering).
export const load = () => redirect(307, '/bitcoin-magazine-store-demo/admin/home');
// server-rendered so the redirect is a real HTTP 307 (the rest of the admin is not)
export const ssr = true;
