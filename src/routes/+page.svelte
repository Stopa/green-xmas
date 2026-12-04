<script lang="ts">
	let promise = getSymbols();

	async function getSymbols() {
		const res = await fetch('/symbols');
		const json = await res.json();

		return json;
	}
</script>

<h1>Welcome to SvelteKit</h1>
<p>Visit <a href="https://svelte.dev/docs/kit">svelte.dev/docs/kit</a> to read the documentation</p>
{#await promise}
	Loading...
{:then result}
	{#each Object.keys(result.trades).sort() as symbol}
		{symbol}: ${result.trades[symbol].p}<br />
	{/each}
{/await}
