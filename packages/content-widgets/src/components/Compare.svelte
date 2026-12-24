<script lang="ts">
  import { sanitizeWidgetHtml } from "./sanitizeContentWidgetHtml";

  let {
    leftTitle = "之前",
    rightTitle = "之后",
    left = "",
    right = "",
  }: {
    leftTitle?: string;
    rightTitle?: string;
    left?: string;
    right?: string;
  } = $props();

  let safeLeft = $derived(sanitizeWidgetHtml(left));
  let safeRight = $derived(sanitizeWidgetHtml(right));
</script>

<div class="xhhao-com-compare">
  <section class="xhhao-com-compare-panel xhhao-com-compare-before">
    <div class="xhhao-com-compare-title">{leftTitle}</div>
    <div class="xhhao-com-compare-body">{@html safeLeft}</div>
  </section>
  <section class="xhhao-com-compare-panel xhhao-com-compare-after">
    <div class="xhhao-com-compare-title">{rightTitle}</div>
    <div class="xhhao-com-compare-body">{@html safeRight}</div>
  </section>
</div>
