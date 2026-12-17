<script lang="ts">
	import { getSymbols } from './symbols.remote.ts';
	const symbolsPromise = getSymbols();
	const symbols = $derived(await symbolsPromise);
	const space = ' ';
</script>

{#if symbols.length > 0}
	<pre>
{space.repeat(symbols.length + 1)}   \ /
{space.repeat(symbols.length + 1)} --&gt;*&lt;--
{space.repeat(symbols.length + 1)}   /_\
{#each symbols as [symbol, symbolData], index (symbol)}<!--
which character to use inside tree -->{const slash = index % 2 === 0 ? '/' : '\\'}<!--
tree width -->{const width = 3 + 2 * index}<!--
space before -->{space.repeat(symbols.length - index)}   <!--
tree internal -->&sol;{#each new Array(width).fill(0) as _, jndex (jndex)}{#if jndex % 2 === 0}_{:else}{slash}{/if}{/each}&bsol;<!--
space after -->{space.repeat(symbols.length - index)}<!--
symbol data--><span
				class={symbolData.prevValue && symbolData.currValue !== symbolData.prevValue
					? symbolData.currValue > symbolData.prevValue
						? 'goUp'
						: 'goDown'
					: null}>{symbol}: {symbolData.currValue}</span
			>
{/each}<!--
closing line -->{const slash = symbols.length % 2 === 0 ? '/' : '\\'}   &sol;{#each new Array(3 + 2 * symbols.length).fill(0) as _, jndex (jndex)}{#if jndex % 2 === 0}_{:else}{slash}{/if}{/each}&bsol;
<!-- tree stem -->jgs{space.repeat(symbols.length)}[___]
------------------------------------------------

</pre>
	ASCII art sourced from <a href="https://asciiart.website/art/1826" target="_blank">
		asciiart.website
	</a>
{/if}
