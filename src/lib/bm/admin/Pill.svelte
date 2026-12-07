<script lang="ts">
	import type { Look } from './status';
	let { look, dot = false }: { look: Look; dot?: boolean } = $props();
</script>

<span class="pill {look.tone}">{#if dot}<span class="dot"></span>{/if}{look.label}</span>
