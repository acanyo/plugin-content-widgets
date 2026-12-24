<script lang="ts">
  const CJK_PATTERN = /[\u4e00-\u9fff\u3400-\u4dbf\u3040-\u30ff\uac00-\ud7af]/g;
  const LATIN_WORD_PATTERN = /[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g;

  let {
    minutes,
    words,
    label = "阅读时间",
    content = "",
  }: {
    minutes?: number;
    words?: number;
    label?: string;
    content?: string;
  } = $props();

  let stats = $derived.by(() => {
    const text = typeof content === "string" ? content : "";
    const cjk = text.match(CJK_PATTERN)?.length || 0;
    const latin = text.replace(CJK_PATTERN, " ").match(LATIN_WORD_PATTERN)?.length || 0;
    return { cjk, latin, total: cjk + latin };
  });

  let computedWords = $derived(words !== undefined ? words : stats.total);
  let computedMinutes = $derived(
    minutes !== undefined
      ? minutes
      : Math.max(
          1,
          Math.ceil(
            words !== undefined ? words / 400 : stats.cjk / 400 + stats.latin / 200,
          ),
        ),
  );
</script>

<span class="xhhao-com-reading-time">
  <span>{label}</span>
  <strong>{computedMinutes} 分钟</strong>
  {#if computedWords}<em>{computedWords} 字</em>{/if}
</span>
