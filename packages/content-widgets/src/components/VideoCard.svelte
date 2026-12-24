<script lang="ts">
  import { safeImage, safeResourceUrl } from "./contentWidgetRenderUtils";

  interface Props {
    src?: string;
    title?: string;
    poster?: string;
    caption?: string;
    ratio?: "16:9" | "4:3" | "21:9";
    autoplay?: boolean;
    loop?: boolean;
    muted?: boolean;
  }

  let {
    src = "",
    title = "",
    poster = "",
    caption = "",
    ratio = "16:9",
    autoplay = false,
    loop = false,
    muted = false,
  }: Props = $props();

  const YOUTUBE_ID_RE = /^[a-zA-Z0-9_-]{11}$/;

  function extractYouTubeId(raw: string): string {
    const trimmed = raw.trim();
    if (!trimmed) return "";
    try {
      const parsed = new URL(trimmed);
      const host = parsed.hostname.toLowerCase();
      if (host === "youtu.be") {
        const id = parsed.pathname.replace(/^\/+/, "").split("/")[0] || "";
        return YOUTUBE_ID_RE.test(id) ? id : "";
      }
      if (host.endsWith("youtube.com") || host.endsWith("youtube-nocookie.com")) {
        const v = parsed.searchParams.get("v") || "";
        if (YOUTUBE_ID_RE.test(v)) return v;
        const match = parsed.pathname.match(/^\/(?:embed|shorts|live)\/([a-zA-Z0-9_-]{11})/);
        if (match) return match[1];
      }
    } catch {
      return "";
    }
    return "";
  }

  let youtubeId = $derived(extractYouTubeId(src));
  let directVideoUrl = $derived(youtubeId ? "" : safeResourceUrl(src));
  let posterUrl = $derived(safeImage(poster));
  let resolvedRatio = $derived(ratio === "4:3" || ratio === "21:9" ? ratio : "16:9");
  let youtubeEmbedUrl = $derived.by(() => {
    if (!youtubeId) return "";
    const params = new URLSearchParams();
    if (autoplay) params.set("autoplay", "1");
    if (muted) params.set("mute", "1");
    if (loop) {
      params.set("loop", "1");
      params.set("playlist", youtubeId);
    }
    const query = params.toString();
    return `https://www.youtube-nocookie.com/embed/${youtubeId}${query ? `?${query}` : ""}`;
  });
</script>

<figure class="xhhao-com-video-card">
  {#if title || youtubeId}
    <div class="xhhao-com-video-card-header">
      <span class="xhhao-com-video-card-title">{title || (youtubeId ? "YouTube 视频" : "视频播放")}</span>
      {#if youtubeId}
        <a
          class="xhhao-com-video-card-ext"
          href={`https://www.youtube.com/watch?v=${youtubeId}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          YouTube 观看 ↗
        </a>
      {/if}
    </div>
  {/if}

  <div class="xhhao-com-video-card-stage" data-ratio={resolvedRatio}>
    {#if youtubeEmbedUrl}
      <iframe
        class="xhhao-com-video-card-frame"
        src={youtubeEmbedUrl}
        title={title || "YouTube 视频"}
        loading="lazy"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowfullscreen
        referrerpolicy="strict-origin-when-cross-origin"
      ></iframe>
    {:else if directVideoUrl}
      <!-- svelte-ignore a11y_media_has_caption -->
      <video
        class="xhhao-com-video-card-player"
        src={directVideoUrl}
        poster={posterUrl || undefined}
        controls
        playsinline
        preload="metadata"
        {autoplay}
        {loop}
        {muted}
      ></video>
    {:else}
      <div class="xhhao-com-video-card-empty">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <rect x="2.5" y="5" width="19" height="14" rx="2.5"></rect>
          <path d="M10 9.5l5 2.5-5 2.5z" fill="currentColor"></path>
        </svg>
        <span>请从附件库选择 MP4/WebM 视频，或粘贴 YouTube 链接</span>
      </div>
    {/if}
  </div>

  {#if caption}
    <figcaption class="xhhao-com-video-card-caption">{caption}</figcaption>
  {/if}
</figure>
