<script lang="ts">
  import { safeImage, safeResourceUrl } from "./contentWidgetRenderUtils";

  interface Props {
    src?: string;
    title?: string;
    artist?: string;
    cover?: string;
    duration?: string;
    loop?: boolean;
  }

  let {
    src = "",
    title = "音频片段",
    artist = "",
    cover = "",
    duration = "",
    loop = false,
  }: Props = $props();

  const RATES = [1, 1.25, 1.5, 2];

  let audioEl = $state<HTMLAudioElement | null>(null);
  let playing = $state(false);
  let currentTime = $state(0);
  let totalDuration = $state(0);
  let rateIndex = $state(0);
  let muted = $state(false);
  let coverFailed = $state(false);

  let audioUrl = $derived(safeResourceUrl(src));
  let coverUrl = $derived(safeImage(cover));
  let playbackRate = $derived(RATES[rateIndex] ?? 1);
  let progressPct = $derived(totalDuration > 0 ? Math.min(100, (currentTime / totalDuration) * 100) : 0);

  $effect(() => {
    coverUrl;
    coverFailed = false;
  });

  function formatTime(seconds: number): string {
    if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  async function togglePlay() {
    if (!audioEl || !audioUrl) return;
    if (audioEl.paused) {
      try {
        await audioEl.play();
      } catch {
        playing = false;
      }
    } else {
      audioEl.pause();
    }
  }

  function handleSeek(event: Event) {
    if (!audioEl || !totalDuration) return;
    const value = Number((event.currentTarget as HTMLInputElement).value);
    if (Number.isFinite(value)) {
      audioEl.currentTime = value;
      currentTime = value;
    }
  }

  function cycleRate() {
    rateIndex = (rateIndex + 1) % RATES.length;
    if (audioEl) {
      audioEl.playbackRate = RATES[rateIndex];
    }
  }

  function toggleMute() {
    muted = !muted;
    if (audioEl) {
      audioEl.muted = muted;
    }
  }
</script>

<div class="xhhao-com-audio-card">
  <div class="xhhao-com-audio-card-cover">
    {#if coverUrl && !coverFailed}
      <img
        src={coverUrl}
        alt={title}
        loading="lazy"
        referrerpolicy="no-referrer"
        onerror={() => (coverFailed = true)}
      />
    {:else}
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M9 18V5l12-2v13"></path>
        <circle cx="6" cy="18" r="3"></circle>
        <circle cx="18" cy="16" r="3"></circle>
      </svg>
    {/if}
  </div>

  <div class="xhhao-com-audio-card-main">
    <div class="xhhao-com-audio-card-meta">
      <strong class="xhhao-com-audio-card-title">{title}</strong>
      {#if artist}
        <span class="xhhao-com-audio-card-artist">{artist}</span>
      {/if}
    </div>

    <div class="xhhao-com-audio-card-controls">
      <button
        type="button"
        class="xhhao-com-audio-card-play"
        disabled={!audioUrl}
        aria-label={playing ? "暂停播放" : "开始播放"}
        onclick={togglePlay}
      >
        {#if playing}
          <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <rect x="5" y="4" width="3.5" height="12" rx="1"></rect>
            <rect x="11.5" y="4" width="3.5" height="12" rx="1"></rect>
          </svg>
        {:else}
          <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path d="M6.2 4.3a1 1 0 0 1 1.5-.86l8.2 5.2a1 1 0 0 1 0 1.72l-8.2 5.2a1 1 0 0 1-1.5-.86z"></path>
          </svg>
        {/if}
      </button>

      <div class="xhhao-com-audio-card-progress-wrap">
        <input
          type="range"
          class="xhhao-com-audio-card-slider"
          min="0"
          max={totalDuration || 100}
          step="0.1"
          value={currentTime}
          disabled={!audioUrl || !totalDuration}
          aria-label="播放进度"
          style:--xhhao-com-audio-pct={`${progressPct}%`}
          oninput={handleSeek}
        />
        <div class="xhhao-com-audio-card-times">
          <span>{formatTime(currentTime)}</span>
          <span>{totalDuration > 0 ? formatTime(totalDuration) : duration || "--:--"}</span>
        </div>
      </div>

      <button
        type="button"
        class="xhhao-com-audio-card-tool"
        disabled={!audioUrl}
        title="切换播放倍速"
        onclick={cycleRate}
      >
        {playbackRate}x
      </button>

      <button
        type="button"
        class="xhhao-com-audio-card-tool"
        disabled={!audioUrl}
        aria-label={muted ? "取消静音" : "静音"}
        onclick={toggleMute}
      >
        {#if muted}
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M10 5L6 8H3v4h3l4 3z"></path>
            <path d="M14 8l4 4m0-4l-4 4"></path>
          </svg>
        {:else}
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M10 5L6 8H3v4h3l4 3z"></path>
            <path d="M13.5 7.5a3.5 3.5 0 0 1 0 5"></path>
          </svg>
        {/if}
      </button>
    </div>

    {#if !audioUrl}
      <div class="xhhao-com-audio-card-hint">请从附件库选择或填写有效音频地址（MP3 / M4A / OGG）</div>
    {/if}
  </div>

  {#if audioUrl}
    <audio
      bind:this={audioEl}
      src={audioUrl}
      {loop}
      preload="metadata"
      onplay={() => (playing = true)}
      onpause={() => (playing = false)}
      onended={() => (playing = false)}
      ontimeupdate={() => {
        if (audioEl) currentTime = audioEl.currentTime;
      }}
      onloadedmetadata={() => {
        if (audioEl && Number.isFinite(audioEl.duration)) {
          totalDuration = audioEl.duration;
          audioEl.playbackRate = playbackRate;
          audioEl.muted = muted;
        }
      }}
    ></audio>
  {/if}
</div>
