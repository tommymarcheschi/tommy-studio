/* ============================================================
   Bitcoin Magazine (concept demo) — BMTV's clock and stream.

   BMTV is one show, live every weekday at 9:30 AM Eastern (8:30
   Central) for about two hours. bmtvStatus() says, from the page's
   one clock, whether it is on air now or how long until it is, so
   every "On air" on the site tells the truth. bmtvIcs() is the
   calendar file behind "Add to calendar".

   On air, the player shows the channel's live stream (and falls
   back to the latest episode if the stream hasn't started). Off
   air, it plays the latest episode, and the band beside it offers
   the recent episodes and the clips (data.ts, cms.ts).
   ?bmtv=live or ?bmtv=off on a page shows that state whatever the
   hour, for a demo.
   ============================================================ */
import { EPISODE_LIST } from './cms';

/** Bitcoin Magazine's YouTube channel: its live stream is BMTV while the show is on */
export const BMTV_CHANNEL = 'UCtOV5M-T3GcsJAq8QKaf0lg';
export const BMTV_STREAM = {
	/** the newest episode: what plays when the show is off air */
	latest: EPISODE_LIST[0],
	/** seconds in: past the "stream starting soon" card, with the hosts on air */
	start: 1200
};
export const ytThumb = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
export const ytWatch = (id: string) => `https://www.youtube.com/watch?v=${id}`;
export const BMTV_SHORTS = 'https://www.youtube.com/@BitcoinMagazine/shorts';

/** 2:29:46 */
export function lengthLabel(secs: number) {
	if (!secs) return 'Full show';
	const h = Math.floor(secs / 3600), m = Math.floor((secs % 3600) / 60), s = secs % 60;
	const p = (n: number) => String(n).padStart(2, '0');
	return h ? `${h}:${p(m)}:${p(s)}` : `${m}:${p(s)}`;
}
/** "Mon, Dec 7" in New York time */
export const airedLabel = (ms: number) => new Date(ms).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'America/New_York' });

export const BMTV_TIME = { days: 'Every weekday', et: '9:30 AM ET', ct: '8:30 AM CT' };
export const BMTV_TAGLINE = 'The world’s premier live markets show for the Bitcoin era.';
export const BMTV_WHERE = [
	{ t: 'YouTube', href: 'https://www.youtube.com/channel/UCtOV5M-T3GcsJAq8QKaf0lg' },
	{ t: 'X', href: 'https://x.com/bitcoinmagazine' },
	{ t: 'Rumble', href: 'https://rumble.com/c/BitcoinMagazine' }
];

/** minutes after midnight, New York time */
const START = 9 * 60 + 30;
const END = 12 * 60;
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const weekday = (d: number) => d >= 1 && d <= 5;

function newYork(ms: number) {
	const parts = new Intl.DateTimeFormat('en-US', {
		timeZone: 'America/New_York', weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit',
		hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
	}).formatToParts(new Date(ms));
	const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
	return {
		day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday')),
		mins: Number(get('hour')) * 60 + Number(get('minute')),
		ymd: `${get('year')}${get('month')}${get('day')}`
	};
}

export interface BmtvStatus {
	live: boolean;
	/** minutes until the next show starts (0 while live) */
	inMin: number;
	/** "Today", "Tomorrow" or the weekday of the next show */
	when: string;
	/** shown because of ?bmtv=, not the clock */
	forced?: boolean;
}

export type BmtvForce = 'live' | 'off' | null;
/** ?bmtv=live / ?bmtv=off, for showing a state in a demo */
export const bmtvForce = (url: URL): BmtvForce => {
	const v = url.searchParams.get('bmtv');
	return v === 'live' || v === 'off' ? v : null;
};

export function bmtvStatus(now: number, force: BmtvForce = null): BmtvStatus {
	const { day, mins } = newYork(now);
	if (force === 'live') return { live: true, inMin: 0, when: 'Now', forced: true };
	if (force !== 'off' && weekday(day) && mins >= START && mins < END) return { live: true, inMin: 0, when: 'Now' };
	for (let d = 0; d <= 7; d++) {
		const wd = (day + d) % 7;
		if (!weekday(wd) || (d === 0 && mins >= START)) continue;
		return { live: false, inMin: d * 1440 + START - mins, when: d === 0 ? 'Today' : d === 1 ? 'Tomorrow' : DAYS[wd], forced: force === 'off' || undefined };
	}
	return { live: false, inMin: 0, when: 'Monday' };
}

/** minutes since the most recent show went live (the BMTV post on X was sent then) */
export function sinceLastShow(now: number) {
	const { day, mins } = newYork(now);
	for (let d = 0; d <= 7; d++) {
		const wd = (day - d + 7) % 7;
		if (!weekday(wd) || (d === 0 && mins < START)) continue;
		return d * 1440 + mins - START;
	}
	return 1440;
}

/** "3h 12m", "48m", "2d 4h" */
export function untilLabel(min: number) {
	const d = Math.floor(min / 1440), h = Math.floor((min % 1440) / 60), m = Math.max(0, Math.floor(min % 60));
	return d ? `${d}d ${h}h` : h ? `${h}h ${String(m).padStart(2, '0')}m` : `${m}m`;
}

/** an .ics file: BMTV, every weekday at 9:30 New York time, starting with the next show */
export function bmtvIcs(now: number, url: string) {
	const s = bmtvStatus(now);
	const first = newYork(now + s.inMin * 60_000).ymd;
	const stamp = new Date(now).toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
	return [
		'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Bitcoin Magazine//BMTV//EN', 'CALSCALE:GREGORIAN',
		'BEGIN:VTIMEZONE', 'TZID:America/New_York',
		'BEGIN:DAYLIGHT', 'TZOFFSETFROM:-0500', 'TZOFFSETTO:-0400', 'TZNAME:EDT', 'DTSTART:19700308T020000', 'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU', 'END:DAYLIGHT',
		'BEGIN:STANDARD', 'TZOFFSETFROM:-0400', 'TZOFFSETTO:-0500', 'TZNAME:EST', 'DTSTART:19701101T020000', 'RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU', 'END:STANDARD',
		'END:VTIMEZONE',
		'BEGIN:VEVENT', 'UID:bmtv-weekdays@bitcoinmagazine.com', `DTSTAMP:${stamp}`,
		`DTSTART;TZID=America/New_York:${first}T093000`, `DTEND;TZID=America/New_York:${first}T120000`,
		'RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR',
		'SUMMARY:BMTV live — Bitcoin Magazine TV',
		`DESCRIPTION:${BMTV_TAGLINE} Live every weekday at 9:30 AM ET / 8:30 AM CT.`,
		`URL:${url}`, `LOCATION:${url}`,
		'END:VEVENT', 'END:VCALENDAR'
	].join('\r\n');
}

export const icsHref = (now: number, url: string) => `data:text/calendar;charset=utf-8,${encodeURIComponent(bmtvIcs(now, url))}`;
