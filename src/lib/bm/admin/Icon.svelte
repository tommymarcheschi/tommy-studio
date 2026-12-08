<script lang="ts">
	// The console's line icons: 24px grid, drawn with the current colour.
	let { name, size = 18 }: { name: string; size?: number } = $props();
	const P: Record<string, string> = {
		home: 'M3 11.5 12 4l9 7.5M5.5 9.5V20h13V9.5',
		orders: 'M6 3h12l1 18H5L6 3Zm3 4a3 3 0 0 0 6 0',
		box: 'm3 7 9-4 9 4-9 4-9-4Zm0 0v10l9 4 9-4V7M12 11v10',
		tag: 'M3 12V4h8l10 10-8 8L3 12Zm5-4.5a.5.5 0 1 0 0 1 .5.5 0 0 0 0-1Z',
		stack: 'm12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5',
		people: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 10a7 7 0 0 1 14 0M16 3.5a4 4 0 0 1 0 7.5M22 21a7 7 0 0 0-4-6.3',
		mail: 'M3 5h18v14H3V5Zm0 0 9 7 9-7',
		ticket: 'M3 8V5h18v3a3 3 0 0 0 0 6v3H3v-3a3 3 0 0 0 0-6ZM14 5v14',
		chart: 'M4 20V10m6 10V4m6 16v-7m4 7H2',
		search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm9 2-4-4',
		menu: 'M4 7h16M4 12h16M4 17h16',
		x: 'M6 6l12 12M18 6 6 18',
		chev: 'm9 6 6 6-6 6',
		down: 'm6 9 6 6 6-6',
		dots: 'M5 12h.01M12 12h.01M19 12h.01',
		eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Zm10 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
		eyeoff: 'M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6C3.9 8.4 2 12 2 12s3.5 7 10 7a9.7 9.7 0 0 0 4.4-1M9.9 9.9a3 3 0 0 0 4.2 4.2',
		plus: 'M12 5v14M5 12h14',
		ext: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
		check: 'm5 12 5 5 9-10',
		alert: 'M12 9v4m0 4h.01M10.3 3.9 2 18a2 2 0 0 0 1.7 3h16.6a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z',
		down2: 'M12 4v12m-5-5 5 5 5-5M4 20h16',
		sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm0-14v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
		bolt: 'M13 2 4 14h7l-1 8 9-12h-7l1-8Z',
		send: 'M21 3 10 14M21 3l-7 18-4-7-7-4 18-7Z'
	};
</script>

<svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;flex:none"><path d={P[name] ?? ''} /></svg>
