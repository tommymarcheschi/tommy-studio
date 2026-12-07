import { redirect } from '@sveltejs/kit';
export const load = () => redirect(307, '/bitcoin-magazine-store-demo/admin/home');
