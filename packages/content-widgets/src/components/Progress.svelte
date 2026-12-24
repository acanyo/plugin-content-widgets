<script lang="ts">
  import { safeOptionalColor } from "./contentWidgetRenderUtils";

  let {
    value = 0,
    max = 100,
    color,
    label,
    showPercent = true,
  }: {
    value?: number;
    max?: number;
    color?: string;
    label?: string;
    showPercent?: boolean;
  } = $props();

  let resolvedMax = $derived(Number.isFinite(Number(max)) && Number(max) > 0 ? Number(max) : 100);
  let resolvedValue = $derived(Number.isFinite(Number(value)) ? Number(value) : 0);
  let percent = $derived(Math.min(100, Math.max(0, (resolvedValue / resolvedMax) * 100)));
  let resolvedColor = $derived(safeOptionalColor(color));
</script>

<div class="xhhao-com-progress">
  {#if label}
    <div class="xhhao-com-progress-label">{label}</div>
  {/if}
  <div
    class="xhhao-com-progress-bar"
    role="progressbar"
    aria-valuenow={Math.round(percent)}
    aria-valuemin={0}
    aria-valuemax={100}
    aria-label={label || "进度"}
    style:--xhhao-com-progress-color={resolvedColor}
  >
    <div class="xhhao-com-progress-fill" style:width={`${percent}%`}></div>
  </div>
  {#if showPercent}
    <div class="xhhao-com-progress-text">{Math.round(percent)}%</div>
  {/if}
</div>
