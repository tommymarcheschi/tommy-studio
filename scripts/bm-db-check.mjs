#!/usr/bin/env node
/* ============================================================
   Bitcoin Magazine — check the schema against the demo's content.

     node scripts/bm-db-check.mjs

   1. writes supabase/seed.sql from the sample content (src/lib/bm/seed.ts)
   2. starts a scratch Postgres in a temp folder (needs initdb / pg_ctl / psql)
   3. applies supabase/migrations/*.sql, then the seed
   4. checks every table has the rows the pages need, and that the
      row level security does what the migration says it does

   Plain Postgres has no Supabase roles or auth schema, so step 3
   first creates stand-ins for them. Nothing here touches a real
   Supabase project.
   ============================================================ */
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const PORT = '54329';

// ---------- 1. the seed, from the same data the pages read ----------
const vite = await createServer({ root, server: { middlewareMode: true }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } });
const { seedSql, seedCounts } = await vite.ssrLoadModule('/src/lib/bm/seed.ts');
const { snapshotAt } = await vite.ssrLoadModule('/src/lib/bm/snapshot.ts');
const now = Date.now();
const seed = await seedSql(now, snapshotAt(now).tip);
const want = await seedCounts();
await vite.close();
writeFileSync(join(root, 'supabase/seed.sql'), seed);
console.log(`wrote supabase/seed.sql (${(seed.length / 1024).toFixed(0)} KB)`);

// ---------- 2. a scratch Postgres ----------
const dir = mkdtempSync(join(tmpdir(), 'bm-db-'));
// Postgres on macOS refuses to start without a locale it knows
const env = { ...process.env, LC_ALL: 'en_US.UTF-8' };
const run = (cmd, args) => execFileSync(cmd, args, { env, stdio: ['ignore', 'pipe', 'pipe'] }).toString();
const psql = (sql, { file = false } = {}) => {
	const r = spawnSync('psql', ['-h', '127.0.0.1', '-p', PORT, '-U', 'postgres', '-d', 'postgres', '-v', 'ON_ERROR_STOP=1', '-qAt', file ? '-f' : '-c', sql], { encoding: 'utf8' });
	if (r.status !== 0) throw new Error(r.stderr.trim() || r.stdout.trim());
	return r.stdout.trim();
};
/** true when the statement is refused or touches no rows */
const refused = (sql) => {
	try { return /^(|INSERT 0 0|UPDATE 0|DELETE 0)$/.test(psql(sql)); } catch { return true; }
};

let failed = 0;
const check = (label, ok, detail = '') => {
	if (!ok) failed++;
	console.log(`${ok ? '  ok  ' : ' FAIL '} ${label}${detail ? `  (${detail})` : ''}`);
};

try {
	run('initdb', ['-D', dir, '-U', 'postgres', '--auth=trust', '-E', 'UTF8']);
	run('pg_ctl', ['-D', dir, '-o', `-p ${PORT} -c listen_addresses=127.0.0.1 -c unix_socket_directories=''`, '-w', '-l', join(dir, 'log'), 'start']);

	// ---------- 3. Supabase stand-ins, the migrations, the seed ----------
	psql(`
		create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
		create schema auth;
		create table auth.users (id uuid primary key default gen_random_uuid(), email text, raw_user_meta_data jsonb not null default '{}');
		create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
		grant usage on schema auth to anon, authenticated;
		alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
		grant usage on schema public to anon, authenticated, service_role;
	`);
	for (const f of readdirSync(join(root, 'supabase/migrations')).sort()) {
		psql(join(root, 'supabase/migrations', f), { file: true });
		console.log(`applied ${f}`);
	}
	psql(join(root, 'supabase/seed.sql'), { file: true });
	console.log('applied seed.sql\n');

	// ---------- 4a. the content is all there ----------
	for (const [table, n] of Object.entries(want)) {
		const got = Number(psql(`select count(*) from ${table}`));
		check(`${table}: ${n} rows`, got === n, got === n ? '' : `found ${got}`);
	}
	check('every article has an author and a section', psql(`select count(*) from articles a join authors u on u.id = a.author_id join sections s on s.slug = a.section_slug`) === String(want.articles));
	check('every product has a price', psql(`select count(*) from products p where not exists (select 1 from product_variants v where v.product_id = p.id)`) === '0');
	check('the homepage lead is pinned', psql(`select count(*) from placements where slot = 'home.lead'`) === '1');
	check('search finds the quantum stories', Number(psql(`select count(*) from articles where search @@ websearch_to_tsquery('english', 'quantum')`)) > 0);

	// ---------- 4b. row level security ----------
	const READER = '00000000-0000-0000-0000-000000000001';
	const EDITOR = '00000000-0000-0000-0000-000000000002';
	const STORE = '00000000-0000-0000-0000-000000000003';
	// signing up (a row in auth.users) is what makes a profile
	psql(`insert into auth.users (id, raw_user_meta_data) values ('${READER}', '{"display_name":"Satoshi"}'), ('${EDITOR}', '{}'), ('${STORE}', '{}')`);
	check('signing up makes the profile', psql(`select count(*) from profiles`) === '3' && psql(`select display_name from profiles where id = '${READER}'`) === 'Satoshi');
	const draftProduct = psql(`select slug from products where in_vault = false order by slug limit 1`);
	const vaultProduct = psql(`select id from products where in_vault order by slug limit 1`);
	const closedProduct = psql(`select id from products where in_vault order by slug offset 1 limit 1`);
	psql(`
		update profiles set role = 'editor' where id = '${EDITOR}';
		update profiles set role = 'store' where id = '${STORE}';
		update articles set status = 'draft' where slug = (select slug from articles order by published_at limit 1);
		update articles set status = 'scheduled', published_at = now() + interval '1 day' where slug = (select slug from articles where status = 'published' order by published_at limit 1);
		update products set status = 'draft' where slug = '${draftProduct}';
		insert into orders (profile_id, email, rail, total_cents) values ('${EDITOR}', 'editor@example.com', 'lightning', 2100), ('${READER}', 'reader@example.com', 'card', 3500);
		insert into newsletter_subscribers (newsletter_slug, email) values ('bitcoin-brief', 'reader@example.com');
		insert into auctions (product_id, starts_at, ends_at) values ('${vaultProduct}', now() - interval '1 day', now() + interval '1 day'), ('${closedProduct}', now() - interval '9 days', now() - interval '2 days');
		insert into auction_reserves (product_id, reserve_cents) values ('${vaultProduct}', 2100000);
	`);
	const variants = Number(psql(`select count(*) from product_variants`));
	const draftVariants = Number(psql(`select count(*) from product_variants v join products p on p.id = v.product_id where p.slug = '${draftProduct}'`));
	const as = (role, sub, sql) => `set role ${role}; set request.jwt.claim.sub = '${sub}'; ${sql}`;
	const anon = (sql) => as('anon', '', sql);
	const reader = (sql) => as('authenticated', READER, sql);
	const editor = (sql) => as('authenticated', EDITOR, sql);
	const store = (sql) => as('authenticated', STORE, sql);

	check('a visitor sees only published articles', psql(anon(`select count(*) from articles`)) === String(want.articles - 2));
	check('a visitor cannot write an article', refused(anon(`update articles set title = 'x'`)));
	check('a visitor cannot read the newsletter list', psql(anon(`select count(*) from newsletter_subscribers`)) === '0');
	check('a visitor cannot sign themselves up directly', refused(anon(`insert into newsletter_subscribers (newsletter_slug, email) values ('bitcoin-brief', 'x@example.com')`)));
	check('a reader cannot write an article', refused(reader(`update articles set title = 'x'`)));
	check('a reader sees their own order and no one else’s', psql(reader(`select email from orders`)) === 'reader@example.com');
	check('a reader cannot make themselves an editor', refused(reader(`update profiles set role = 'admin' where id = '${READER}'`)));
	check('a reader can rename themselves', !refused(reader(`update profiles set display_name = 'Reader' where id = '${READER}' returning 1`)));
	check('a reader can save an article', !refused(reader(`insert into saved_articles (profile_id, article_id) select '${READER}', id from articles limit 1 returning 1`)));
	check('a reader cannot save one for someone else', refused(reader(`insert into saved_articles (profile_id, article_id) select '${EDITOR}', id from articles limit 1`)));
	check('an editor sees drafts and scheduled stories', psql(editor(`select count(*) from articles`)) === String(want.articles));
	check('an editor can publish', !refused(editor(`update articles set status = 'published' where status = 'draft' returning 1`)));
	check('an editor sees their own order, and no customer’s', psql(editor(`select count(*) from orders`)) === '1');
	check('an editor cannot change a price', refused(editor(`update product_variants set price_cents = 1`)));
	check('the store sees every order', psql(store(`select count(*) from orders`)) === '2');
	check('the store can mark an order fulfilled', !refused(store(`update orders set status = 'fulfilled' where email = 'reader@example.com' returning 1`)));
	check('the store cannot write an article', refused(store(`update articles set title = 'x'`)));
	check('a visitor cannot see a draft product or its prices', psql(anon(`select count(*) from product_variants`)) === String(variants - draftVariants) && draftVariants > 0);
	check('the store sees the draft’s prices', psql(store(`select count(*) from product_variants`)) === String(variants));
	check('a visitor cannot read an auction’s reserve', psql(anon(`select count(*) from auction_reserves`)) === '0' && psql(reader(`select count(*) from auction_reserves`)) === '0');
	check('the store reads the reserve', psql(store(`select count(*) from auction_reserves`)) === '1');
	check('a reader can bid on an open auction', !refused(reader(`insert into bids (product_id, bidder_id, amount_cents) values ('${vaultProduct}', '${READER}', 100000) returning 1`)));
	check('a reader cannot bid on a closed auction', refused(reader(`insert into bids (product_id, bidder_id, amount_cents) values ('${closedProduct}', '${READER}', 100000)`)));
	check('a reader cannot bid as someone else', refused(reader(`insert into bids (product_id, bidder_id, amount_cents) values ('${vaultProduct}', '${EDITOR}', 100000)`)));
	check('a reader cannot backdate a bid', refused(reader(`insert into bids (product_id, bidder_id, amount_cents, placed_at) values ('${vaultProduct}', '${READER}', 100000, now() - interval '30 days')`)));
	check(
		'editing a story moves its updated_at',
		psql(`alter table articles disable trigger articles_touch; update articles set updated_at = '2020-01-01'; alter table articles enable trigger articles_touch;
		      update articles set dek = dek where slug = (select slug from articles limit 1) returning updated_at > '2021-01-01'`) === 't'
	);
} catch (e) {
	failed++;
	console.error(`\n${e.message}`);
} finally {
	spawnSync('pg_ctl', ['-D', dir, '-m', 'immediate', 'stop']);
	rmSync(dir, { recursive: true, force: true });
}

console.log(failed ? `\n${failed} check${failed === 1 ? '' : 's'} failed` : '\nall checks passed');
process.exit(failed ? 1 : 0);
