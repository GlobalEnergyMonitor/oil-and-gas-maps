<script lang="ts">
  // The map's colour key: always on the map on wide screens; on a phone it opens from the Key button.
  import type { TrackerState } from '../state.svelte';
  import { colorKey } from '../legend';
  let { tracker, sized, darkMap = false }: { tracker: TrackerState; darkMap?: boolean; sized: boolean } = $props();
  // svelte-ignore state_referenced_locally
  const config = tracker.config;
  const colors = $derived(colorKey(config, undefined, { ...tracker.color, values: { ...tracker.color.values, ...(darkMap ? tracker.color.onDark : {}) } }));
  const choices = config.colorAlt ? [config.color, config.colorAlt] : [];
</script>

<aside class="key" class:open={tracker.keyOpen} aria-label="Map key">
  {#if choices.length}
    <fieldset>
      <legend>Color lines by</legend>
      <div class="seg">
        {#each choices as c, k (c.field)}
          <label><input type="radio" name="color-by" checked={tracker.altColor === (k === 1)} onchange={() => (tracker.altColor = k === 1)} /><span>{c.label}</span></label>
        {/each}
      </div>
    </fieldset>
  {:else}<h3>{config.color.label}</h3>{/if}
  <ul>{#each colors as c (c.color)}<li><span class="dot" style:background={c.color}></span>{c.label}</li>{/each}</ul>
  {#if tracker.color.note}<p>{tracker.color.note}</p>{/if}
  {#if sized}<p>Circle size shows capacity</p>{/if}
</aside>

<style>
  .key {
    position: absolute; left: 10px; bottom: 38px; z-index: 3; max-width: 15rem; max-height: calc(100% - 110px); overflow-y: auto;
    background: rgb(255 255 255 / 0.94); border-radius: 6px; box-shadow: var(--shadow); padding: 0.45rem 0.6rem;
    font-size: 0.78rem; color: var(--text);
  }
  h3 { margin: 0 0 0.25rem; font-size: 0.72rem; font-weight: 600; color: var(--text-muted); }
  fieldset { border: 0; margin: 0 0 0.4rem; padding: 0; }
  legend { padding: 0; margin-bottom: 0.2rem; font-size: 0.72rem; font-weight: 600; color: var(--text-muted); }
  .seg { display: inline-flex; border: 1px solid var(--interactive); border-radius: 5px; overflow: hidden; }
  .seg label { position: relative; cursor: pointer; }
  .seg input { position: absolute; opacity: 0; inset: 0; margin: 0; cursor: pointer; }
  .seg span { display: block; padding: 0.15rem 0.7rem; color: var(--interactive); font-weight: 600; }
  .seg input:checked + span { background: var(--interactive); color: var(--gem-white); }
  .seg input:focus-visible + span { outline: 2px solid var(--highlight); outline-offset: -2px; }
  ul { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 0.15rem; }
  p { margin: 0.4rem 0 0; padding-top: 0.35rem; border-top: 1px solid var(--border); color: var(--text-muted); }
  li { display: flex; align-items: baseline; gap: 0.4rem; line-height: 1.25; }
  .dot { flex: none; width: 0.65rem; height: 0.65rem; border-radius: 50%; box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.25); transform: translateY(0.05rem); }

  /* a phone: closed until the Key button opens it, above the buttons */
  @media (max-width: 700px) {
    .seg span { padding: 0.45rem 0.9rem; }
    .key { display: none; bottom: 78px; max-height: calc(100% - 200px); }
    .key.open { display: block; }
  }
</style>
