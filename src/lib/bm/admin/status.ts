/* ============================================================
   Bitcoin Magazine store admin — what every status is called
   and how its pill is coloured. Monochrome is the default and
   colour is earned: green for done, red for money going back or
   a problem, orange only for what is waiting on a person.
   ============================================================ */
import type { Lifecycle, OrderStatus, SubStatus, CodeStatus } from './store.svelte';

export type Tone = '' | 'muted' | 'pos' | 'neg' | 'urg';
export interface Look { label: string; tone: Tone }

export const ORDER: Record<OrderStatus, Look> = {
	awaiting: { label: 'Awaiting payment', tone: 'muted' },
	paid: { label: 'Paid · to ship', tone: 'urg' },
	label: { label: 'Label made', tone: '' },
	shipped: { label: 'Shipped', tone: '' },
	delivered: { label: 'Delivered', tone: 'pos' },
	fulfilled: { label: 'Fulfilled', tone: 'pos' },
	pickup: { label: 'Awaiting pickup', tone: '' },
	refunded: { label: 'Refunded', tone: 'neg' },
	cancelled: { label: 'Cancelled', tone: 'muted' }
};

export const LIFE: Record<Lifecycle, Look> = {
	draft: { label: 'Draft', tone: 'muted' },
	scheduled: { label: 'Scheduled', tone: '' },
	live: { label: 'Live', tone: 'pos' },
	sold_out: { label: 'Sold out', tone: 'urg' },
	archived: { label: 'Archived', tone: 'muted' }
};

export const SUB: Record<SubStatus, Look> = {
	active: { label: 'Active', tone: 'pos' },
	past_due: { label: 'Past due', tone: 'neg' },
	cancelled: { label: 'Cancelled', tone: 'muted' }
};

export const CODE: Record<CodeStatus, Look> = {
	active: { label: 'Active', tone: 'pos' },
	scheduled: { label: 'Scheduled', tone: 'urg' },
	expired: { label: 'Expired', tone: 'muted' },
	used_up: { label: 'Used up', tone: 'muted' }
};
