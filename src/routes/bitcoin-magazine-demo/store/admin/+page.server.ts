import { redirect } from '@sveltejs/kit';
import { ADMIN_PATH } from '$lib/bm/admin/store.svelte';
// On the server, so /admin answers with a real redirect instead of an empty
// browser-only shell (the admin's pages skip server rendering).
export const load = () => redirect(307, `${ADMIN_PATH}/home`);
// server-rendered so the redirect is a real HTTP 307 (the rest of the admin is not)
export const ssr = true;
