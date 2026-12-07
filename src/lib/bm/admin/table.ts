/* The column config the admin's Table takes (Table.svelte). */
import type { Snippet } from 'svelte';

export interface Col<R> {
	key: string;
	label: string;
	width?: string;
	align?: 'left' | 'right';
	mono?: boolean;
	/** the value sorted on (and shown, when there is no cell) */
	value?: (r: R) => string | number | null | undefined;
	cell?: Snippet<[R]>;
	/** where the column goes when the table stacks on a phone */
	phone?: 'title' | 'sub' | 'trail' | 'meta' | 'hide';
	sortable?: boolean;
}
