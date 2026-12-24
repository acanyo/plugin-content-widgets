<script lang="ts">
  import { onMount } from "svelte";

  interface Props {
    title?: string;
    target?: string;
    start?: string;
    mode?: "auto" | "countdown" | "countup";
    variant?: "card" | "flip" | "minimal";
    description?: string;
    finishedText?: string;
    showSeconds?: boolean;
    compact?: boolean;
  }

  let {
    title = "倒计时",
    target = "",
    start = "",
    mode = "auto",
    variant = "card",
    description = "",
    finishedText = "已到达目标时间",
    showSeconds = true,
    compact = false,
  }: Props = $props();

  let nowMs = $state(Date.now());

  function parseDateTime(raw: string): number | null {
    const trimmed = raw.trim();
    if (!trimmed) return null;
    const normalized = trimmed.includes("T") ? trimmed : trimmed.replace(" ", "T");
    const parsed = Date.parse(normalized);
    return Number.isFinite(parsed) ? parsed : null;
  }

  let targetMs = $derived(parseDateTime(target));
  let startMs = $derived(parseDateTime(start));
  let resolvedVariant = $derived(
    variant === "flip" || variant === "minimal" ? variant : compact ? "minimal" : "card",
  );

  let stateInfo = $derived.by(() => {
    if (targetMs === null) {
      return { valid: false as const };
    }
    const diff = targetMs - nowMs;
    const effectiveMode = mode === "auto" ? (diff >= 0 ? "countdown" : "countup") : mode;

    let progress: number | null = null;
    if (effectiveMode === "countdown" && startMs !== null && targetMs > startMs) {
      const ratio = ((nowMs - startMs) / (targetMs - startMs)) * 100;
      progress = Math.min(100, Math.max(0, Math.round(ratio * 10) / 10));
    }

    if (effectiveMode === "countdown" && diff <= 0) {
      return {
        valid: true as const,
        finished: true,
        effectiveMode,
        progress: startMs !== null && targetMs > startMs ? 100 : null,
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
      };
    }

    const absMs = effectiveMode === "countup" ? Math.max(0, nowMs - targetMs) : Math.max(0, diff);
    const totalSeconds = Math.floor(absMs / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return {
      valid: true as const,
      finished: false,
      effectiveMode,
      progress,
      days,
      hours,
      minutes,
      seconds,
    };
  });

  function pad2(n: number): string {
    return String(n).padStart(2, "0");
  }

  onMount(() => {
    let timer: ReturnType<typeof setInterval> | undefined;

    const startTick = () => {
      if (timer) clearInterval(timer);
      nowMs = Date.now();
      timer = setInterval(() => {
        nowMs = Date.now();
      }, showSeconds ? 1000 : 30000);
    };

    const stopTick = () => {
      if (timer) {
        clearInterval(timer);
        timer = undefined;
      }
    };

    const handleVisibility = () => {
      if (document.hidden) stopTick();
      else startTick();
    };

    startTick();
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      stopTick();
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  });
</script>

<section
  class={`xhhao-com-countdown xhhao-com-countdown-${resolvedVariant}`}
  class:is-countup={stateInfo.valid && stateInfo.effectiveMode === "countup"}
  aria-label={title}
>
  <div class="xhhao-com-countdown-row">
    <div class="xhhao-com-countdown-info">
      <div class="xhhao-com-countdown-title-line">
        <span class="xhhao-com-countdown-dot" aria-hidden="true"></span>
        <strong class="xhhao-com-countdown-title">{title}</strong>
        {#if target}
          <span class="xhhao-com-countdown-target">{target}</span>
        {/if}
      </div>
      {#if description}
        <p class="xhhao-com-countdown-desc">{description}</p>
      {/if}
    </div>

    <div class="xhhao-com-countdown-clock">
      {#if !stateInfo.valid}
        <span class="xhhao-com-countdown-empty">请设置有效目标时间（如 2027-01-01 00:00）</span>
      {:else if stateInfo.finished}
        <span class="xhhao-com-countdown-finished">{finishedText}</span>
      {:else if resolvedVariant === "minimal"}
        <div class="xhhao-com-countdown-inline-digits">
          <span class="xhhao-com-countdown-inline-days">
            <strong>{stateInfo.days}</strong><small>天</small>
          </span>
          <span class="xhhao-com-countdown-inline-hms">
            {pad2(stateInfo.hours)}:{pad2(stateInfo.minutes)}{showSeconds ? `:${pad2(stateInfo.seconds)}` : ""}
          </span>
        </div>
      {:else}
        <div class="xhhao-com-countdown-units">
          <div class="xhhao-com-countdown-cell is-days">
            <span class="xhhao-com-countdown-digit">{stateInfo.days}</span>
            <span class="xhhao-com-countdown-unit">天</span>
          </div>
          <span class="xhhao-com-countdown-sep" aria-hidden="true">:</span>
          <div class="xhhao-com-countdown-cell">
            <span class="xhhao-com-countdown-digit">{pad2(stateInfo.hours)}</span>
            <span class="xhhao-com-countdown-unit">时</span>
          </div>
          <span class="xhhao-com-countdown-sep" aria-hidden="true">:</span>
          <div class="xhhao-com-countdown-cell">
            <span class="xhhao-com-countdown-digit">{pad2(stateInfo.minutes)}</span>
            <span class="xhhao-com-countdown-unit">分</span>
          </div>
          {#if showSeconds}
            <span class="xhhao-com-countdown-sep" aria-hidden="true">:</span>
            <div class="xhhao-com-countdown-cell is-seconds">
              <span class="xhhao-com-countdown-digit">{pad2(stateInfo.seconds)}</span>
              <span class="xhhao-com-countdown-unit">秒</span>
            </div>
          {/if}
        </div>
      {/if}
    </div>
  </div>

  {#if stateInfo.valid && stateInfo.progress !== null}
    <div class="xhhao-com-countdown-progress">
      <div class="xhhao-com-countdown-progress-track">
        <div
          class="xhhao-com-countdown-progress-fill"
          style:width={`${stateInfo.progress}%`}
        ></div>
      </div>
      <span class="xhhao-com-countdown-progress-label">进度 {stateInfo.progress.toFixed(1)}%</span>
    </div>
  {/if}
</section>
