<script lang="ts">
	import favicon from '#lib/assets/favicon.svg';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<style>
		body {
			background: #01110a;
			font-family: monospace;
			color: #d5f2e3;
		}
		a {
			color: #73ba9b;
		}
		.goUp {
			color: hsl(154 100 40);
		}
		.goDown {
			color: hsl(12 89 50);
		}
	</style>
</svelte:head>

{@render children()}
