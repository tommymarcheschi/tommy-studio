-- ============================================================
-- Bitcoin Magazine: the content and commerce schema (Supabase / Postgres).
--
-- One database for the paper, the store and reader accounts, replacing
-- WordPress (articles) and Shopify (the store). The site reads it through
-- src/lib/bm/cms.ts; each function there names the table it reads.
--
-- Who can do what (row level security, at the bottom):
--   anyone      reads published content and products on sale
--   a reader    also reads and writes their own profile, saves and orders
--   staff       (profiles.role editor or admin) write content and products
--   the server  (service role, bypasses RLS) takes payments, writes orders,
--               confirms newsletter sign-ups
-- ============================================================

create extension if not exists citext;

create type content_status as enum ('draft', 'scheduled', 'published', 'archived');
create type article_art    as enum ('photo', 'product', 'plate');
create type staff_role     as enum ('reader', 'editor', 'admin');
create type product_status as enum ('draft', 'active', 'preorder', 'sold_out', 'archived');
create type order_status   as enum ('pending', 'paid', 'fulfilled', 'cancelled', 'refunded');
create type pay_rail       as enum ('lightning', 'onchain', 'card');

-- ---------- people ----------

-- One row per signed-in reader, made when they sign up (Supabase Auth owns auth.users).
create table profiles (
	id           uuid primary key references auth.users (id) on delete cascade,
	display_name text,
	role         staff_role not null default 'reader',
	created_at   timestamptz not null default now()
);

-- A byline. A person, or a desk ("Markets Desk"). Staff authors link to their login.
create table authors (
	id         uuid primary key default gen_random_uuid(),
	slug       text not null unique,
	name       text not null,
	is_desk    boolean not null default false,
	role       text,            -- job title: "Technical Editor"
	bio        text,
	avatar_id  uuid,            -- media.id, set below
	x_handle   text,
	nostr_npub text,
	profile_id uuid references profiles (id) on delete set null
);

-- ---------- media ----------

-- A file in Supabase Storage (bucket "media") and what an editor said about it.
create table media (
	id         uuid primary key default gen_random_uuid(),
	path       text not null unique,   -- storage path, or a site path for bundled files
	alt        text not null default '',
	credit     text,
	width      int,
	height     int,
	created_at timestamptz not null default now()
);
alter table authors add constraint authors_avatar_fk foreign key (avatar_id) references media (id) on delete set null;

-- ---------- the paper ----------

create table sections (
	slug     text primary key,       -- "markets"
	name     text not null,          -- "Markets"
	blurb    text not null default '',
	position int  not null default 0,
	in_nav   boolean not null default true
);

-- A topic cuts across sections: "Quantum" is Technology, News and Opinion.
create table topics (
	slug  text primary key,
	name  text not null,
	blurb text not null default ''
);

create table articles (
	id            uuid primary key default gen_random_uuid(),
	slug          text not null unique,
	title         text not null,
	dek           text not null default '',
	section_slug  text not null references sections (slug) on update cascade,
	author_id     uuid not null references authors (id),
	status        content_status not null default 'draft',
	label         text,                    -- "Breaking", "Exclusive", "Analysis", "Live", or a Learn level
	-- the picture: a photograph, a store product shot, or a plate drawn from the article's data
	art           article_art not null default 'plate',
	hero_id       uuid references media (id) on delete set null,
	plate_seed    int,
	plate_motif   smallint not null default 0,
	-- the story, as an ordered list of blocks:
	--   {"type":"p","text":…} {"type":"pull","text":…} {"type":"chart"}
	--   {"type":"stats",…} {"type":"figure",…} {"type":"points",…} {"type":"table",…}
	-- (the block shapes are ArticleBlock in src/lib/data/bm-article-extras.ts)
	body          jsonb not null default '[]',
	read_minutes  smallint not null default 4,
	published_at  timestamptz,             -- in the future while status = 'scheduled'
	block_height  int,                     -- the chain tip when it was filed: the paper is dated in blocks
	updated_at    timestamptz not null default now(),
	-- where it lived on WordPress, so old links keep working
	legacy_wp_id  bigint unique,
	legacy_path   text unique,
	search        tsvector generated always as (
		setweight(to_tsvector('english', title), 'A') || setweight(to_tsvector('english', dek), 'B')
	) stored,
	constraint articles_body_is_list check (jsonb_typeof(body) = 'array'),
	constraint articles_published_has_date check (status not in ('published', 'scheduled') or published_at is not null)
);
create index articles_feed_idx    on articles (published_at desc) where status = 'published';
create index articles_section_idx on articles (section_slug, published_at desc) where status = 'published';
create index articles_author_idx  on articles (author_id, published_at desc) where status = 'published';
create index articles_search_idx  on articles using gin (search);

create table article_topics (
	article_id uuid not null references articles (id) on delete cascade,
	topic_slug text not null references topics (slug) on update cascade on delete cascade,
	primary key (article_id, topic_slug)
);
create index article_topics_topic_idx on article_topics (topic_slug);

-- What an editor has pinned where: the homepage lead, the top stories, a section's top slot.
create table placements (
	slot       text not null,        -- "home.lead", "home.top", "home.most_read", "section.markets"
	position   int  not null default 0,
	article_id uuid not null references articles (id) on delete cascade,
	primary key (slot, position)
);

-- Any old address that should lead somewhere new (WordPress categories, tags, renamed slugs).
create table redirects (
	from_path text primary key,
	to_path   text not null
);

-- ---------- Learn: Bitcoin's anatomy ----------

create table learn_chapters (
	slug     text primary key,       -- "mempool"
	position int  not null,
	title    text not null,
	hook     text not null default '',
	body     jsonb not null default '[]',
	figure   jsonb                   -- {"value":"80","unit":"bytes","note":…}
);
alter table articles add column chapter_slug text references learn_chapters (slug) on update cascade on delete set null;

create table glossary_terms (
	slug         text primary key,
	term         text not null,
	definition   text not null,
	chapter_slug text references learn_chapters (slug) on update cascade on delete set null
);

-- ---------- BMTV ----------

create table shows (
	slug     text primary key,
	title    text not null,
	note     text not null default '',
	airs     text not null default '',   -- "9:30 AM", "Thu"
	position int  not null default 0
);

create table episodes (
	id           uuid primary key default gen_random_uuid(),
	slug         text not null unique,
	show_slug    text not null references shows (slug) on update cascade,
	title        text not null,
	minutes      smallint not null,
	video_url    text,
	status       content_status not null default 'draft',
	published_at timestamptz
);
create index episodes_feed_idx on episodes (published_at desc) where status = 'published';

-- ---------- the store ----------

create table products (
	id          uuid primary key default gen_random_uuid(),
	slug        text not null unique,
	title       text not null,
	category    text not null,           -- "Issues", "Books", "Prints", "Hardware", "Collectibles"
	badge       text,                    -- "CGC 9.8 · Graded"
	description text,
	includes    jsonb not null default '[]',
	image_id    uuid references media (id) on delete set null,
	status      product_status not null default 'draft',
	renews      text,                    -- a subscription says how it bills: "Renews yearly"
	in_vault    boolean not null default false,
	created_at  timestamptz not null default now()
);

-- What is actually bought: a product in one format, at one price.
create table product_variants (
	id          uuid primary key default gen_random_uuid(),
	product_id  uuid not null references products (id) on delete cascade,
	label       text not null default 'Standard',
	price_cents int  not null check (price_cents >= 0),
	currency    text not null default 'USD',
	stock       int check (stock >= 0),  -- null: not tracked
	sku         text unique,
	position    int not null default 0,
	unique (product_id, label)
);

-- The print archive: an issue, and the product that sells it.
create table issues (
	slug         text primary key,
	number       int unique,             -- null for a special edition with no number
	title        text not null,
	published_on date,
	cover_id     uuid references media (id) on delete set null,
	product_id   uuid references products (id) on delete set null
);

create table auctions (
	product_id    uuid primary key references products (id) on delete cascade,
	starts_at     timestamptz not null,
	ends_at       timestamptz not null,
	reserve_cents int,
	check (ends_at > starts_at)
);
create table bids (
	id           uuid primary key default gen_random_uuid(),
	product_id   uuid not null references auctions (product_id) on delete cascade,
	bidder_id    uuid not null references profiles (id),
	amount_cents int  not null check (amount_cents > 0),
	placed_at    timestamptz not null default now()
);
create index bids_top_idx on bids (product_id, amount_cents desc);

create table orders (
	id           uuid primary key default gen_random_uuid(),
	profile_id   uuid references profiles (id) on delete set null,   -- null: guest checkout
	email        citext not null,
	status       order_status not null default 'pending',
	rail         pay_rail not null,
	provider_ref text,                   -- Stripe payment intent or BTCPay invoice id
	total_cents  int not null check (total_cents >= 0),
	ship_to      jsonb,
	created_at   timestamptz not null default now()
);
create table order_items (
	order_id   uuid not null references orders (id) on delete cascade,
	variant_id uuid not null references product_variants (id),
	title      text not null,            -- as sold, so a later rename never changes a receipt
	unit_cents int  not null,
	qty        int  not null check (qty > 0),
	primary key (order_id, variant_id)
);

-- ---------- readers ----------

create table newsletters (
	slug    text primary key,            -- "bitcoin-brief"
	name    text not null,
	cadence text not null default ''
);
-- Written only by the server: the sign-up form calls an edge function, which sends the confirmation email.
create table newsletter_subscribers (
	newsletter_slug text not null references newsletters (slug) on update cascade on delete cascade,
	email           citext not null,
	confirmed_at    timestamptz,
	unsubscribed_at timestamptz,
	created_at      timestamptz not null default now(),
	primary key (newsletter_slug, email)
);

create table saved_articles (
	profile_id uuid not null references profiles (id) on delete cascade,
	article_id uuid not null references articles (id) on delete cascade,
	saved_at   timestamptz not null default now(),
	primary key (profile_id, article_id)
);

-- ---------- row level security ----------

create function is_staff() returns boolean
language sql stable security definer set search_path = public as $$
	select exists (select 1 from profiles where id = auth.uid() and role in ('editor', 'admin'));
$$;

alter table profiles               enable row level security;
alter table authors                enable row level security;
alter table media                  enable row level security;
alter table sections               enable row level security;
alter table topics                 enable row level security;
alter table articles               enable row level security;
alter table article_topics         enable row level security;
alter table placements             enable row level security;
alter table redirects              enable row level security;
alter table learn_chapters         enable row level security;
alter table glossary_terms         enable row level security;
alter table shows                  enable row level security;
alter table episodes               enable row level security;
alter table products               enable row level security;
alter table product_variants       enable row level security;
alter table issues                 enable row level security;
alter table auctions               enable row level security;
alter table bids                   enable row level security;
alter table orders                 enable row level security;
alter table order_items            enable row level security;
alter table newsletters            enable row level security;
alter table newsletter_subscribers enable row level security;
alter table saved_articles         enable row level security;

-- reference content: anyone reads, staff write
do $$
declare t text;
begin
	foreach t in array array['authors', 'media', 'sections', 'topics', 'article_topics', 'placements', 'redirects',
	                         'learn_chapters', 'glossary_terms', 'shows', 'issues', 'auctions', 'newsletters', 'product_variants']
	loop
		execute format('create policy "anyone reads" on %I for select using (true)', t);
		execute format('create policy "staff write" on %I for all to authenticated using (is_staff()) with check (is_staff())', t);
	end loop;
end $$;

-- published content: anyone reads what is out, staff see and write everything
create policy "anyone reads published" on articles for select using (status = 'published' and published_at <= now());
create policy "staff write"            on articles for all to authenticated using (is_staff()) with check (is_staff());
create policy "anyone reads published" on episodes for select using (status = 'published' and published_at <= now());
create policy "staff write"            on episodes for all to authenticated using (is_staff()) with check (is_staff());
create policy "anyone reads on sale"   on products for select using (status in ('active', 'preorder', 'sold_out'));
create policy "staff write"            on products for all to authenticated using (is_staff()) with check (is_staff());

-- a reader's own rows
create policy "own profile"   on profiles for select to authenticated using (id = auth.uid() or is_staff());
create policy "rename myself" on profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy "own saves"     on saved_articles for all to authenticated using (profile_id = auth.uid()) with check (profile_id = auth.uid());
create policy "own orders"    on orders for select to authenticated using (profile_id = auth.uid() or is_staff());
create policy "own order lines" on order_items for select to authenticated
	using (exists (select 1 from orders o where o.id = order_id and (o.profile_id = auth.uid() or is_staff())));
create policy "anyone reads bids" on bids for select using (true);
create policy "bid as myself"     on bids for insert to authenticated with check (bidder_id = auth.uid());

-- a reader may rename themselves but never promote themselves
revoke update on profiles from authenticated;
grant  update (display_name) on profiles to authenticated;

-- newsletter_subscribers has no policy on purpose: only the server (service role) reads or writes it.
