<script lang="ts">
  import { safeOptionalColor, safeOptionalHref } from "./contentWidgetRenderUtils";

  interface Props {
    repo?: string;
    platform?: "auto" | "github" | "gitee" | "gitlab" | "custom";
    href?: string;
    title?: string;
    description?: string;
    language?: string;
    languageColor?: string;
    stars?: string;
    forks?: string;
    license?: string;
    version?: string;
    updated?: string;
  }

  const LANGUAGE_COLORS: Record<string, string> = {
    typescript: "#3178c6",
    javascript: "#f1e05a",
    java: "#b07219",
    vue: "#41b883",
    svelte: "#ff3e00",
    python: "#3572a5",
    go: "#00add8",
    rust: "#dea584",
    kotlin: "#a97bff",
    swift: "#f05138",
    css: "#563d7c",
    scss: "#c6538c",
    html: "#e34c26",
    shell: "#89e051",
    "c++": "#f34b7d",
    c: "#555555",
  };

  let {
    repo = "",
    platform = "auto",
    href = "",
    title = "",
    description = "",
    language = "",
    languageColor = "",
    stars = "",
    forks = "",
    license = "",
    version = "",
    updated = "",
  }: Props = $props();

  let parsed = $derived.by(() => {
    const raw = (repo || "").trim();
    const rawHref = (href || "").trim();
    const source = raw || rawHref;

    let detectedPlatform: "github" | "gitee" | "gitlab" | "custom" = "github";
    let slug = raw;
    let computedHref = rawHref;

    if (/^https?:\/\//i.test(source)) {
      try {
        const u = new URL(source);
        const host = u.hostname.toLowerCase();
        if (host.includes("gitee.com")) detectedPlatform = "gitee";
        else if (host.includes("gitlab")) detectedPlatform = "gitlab";
        else if (host.includes("github.com")) detectedPlatform = "github";
        else detectedPlatform = "custom";

        const parts = u.pathname.replace(/^\/+|\/+$/g, "").split("/");
        if (parts.length >= 2) {
          slug = `${parts[0]}/${parts[1].replace(/\.git$/i, "")}`;
        }
        if (!computedHref) computedHref = source;
      } catch {
        // ignore
      }
    } else if (raw) {
      slug = raw.replace(/^\/+|\/+$/g, "");
      if (platform === "gitee") {
        detectedPlatform = "gitee";
        if (!computedHref) computedHref = `https://gitee.com/${slug}`;
      } else if (platform === "gitlab") {
        detectedPlatform = "gitlab";
        if (!computedHref) computedHref = `https://gitlab.com/${slug}`;
      } else {
        detectedPlatform = platform === "custom" ? "custom" : "github";
        if (!computedHref && slug.includes("/")) computedHref = `https://github.com/${slug}`;
      }
    }

    const finalPlatform =
      platform && platform !== "auto" ? platform : detectedPlatform;

    const segments = slug.split("/").filter(Boolean);
    const owner = segments.length >= 2 ? segments[0] : "";
    const name = segments.length >= 2 ? segments[1] : slug || title || "repository";

    return {
      platform: finalPlatform,
      owner,
      name,
      href: safeOptionalHref(computedHref),
    };
  });

  let displayTitle = $derived(title.trim() || parsed.name);
  let dotColor = $derived(
    safeOptionalColor(languageColor) ||
      LANGUAGE_COLORS[language.trim().toLowerCase()] ||
      "#64748b",
  );
  let platformLabel = $derived(
    parsed.platform === "gitee"
      ? "Gitee"
      : parsed.platform === "gitlab"
        ? "GitLab"
        : parsed.platform === "custom"
          ? "Repo"
          : "GitHub",
  );
</script>

{#snippet repoBody()}
  <div class="xhhao-com-repo-card-top">
    <span class="xhhao-com-repo-card-platform" aria-hidden="true">
      {#if parsed.platform === "gitee"}
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M11.984 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.388 18.18H7.326a1.506 1.506 0 0 1-1.506-1.506V7.326a1.506 1.506 0 0 1 1.506-1.506h10.854a.666.666 0 0 1 .666.666v1.674a.666.666 0 0 1-.666.666H8.826v6.348h6.966v-2.16h-3.99a.666.666 0 0 1-.666-.666v-1.674a.666.666 0 0 1 .666-.666h6.234a.666.666 0 0 1 .666.666v6.84a.666.666 0 0 1-.666.666z" />
        </svg>
      {:else}
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <path d="M9 19c-4.5 1.5-4.5-2.5-6-3m12 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 19 4.77 5.07 5.07 0 0 0 18.91 1S17.73.65 15 2.48a13.38 13.38 0 0 0-7 0C5.27.65 4.09 1 4.09 1A5.07 5.07 0 0 0 4 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 8 18.13V22"></path>
        </svg>
      {/if}
    </span>
    <span class="xhhao-com-repo-card-slug">
      {#if parsed.owner}
        <span class="xhhao-com-repo-card-owner">{parsed.owner} /</span>
      {/if}
      <strong class="xhhao-com-repo-card-name">{displayTitle}</strong>
    </span>
    {#if version}
      <span class="xhhao-com-repo-card-version">{version}</span>
    {/if}
    <span class="xhhao-com-repo-card-arrow" aria-hidden="true">↗</span>
  </div>

  {#if description}
    <p class="xhhao-com-repo-card-desc">{description}</p>
  {/if}

  <div class="xhhao-com-repo-card-footer">
    {#if language}
      <span class="xhhao-com-repo-card-stat">
        <span class="xhhao-com-repo-card-lang-dot" style:background-color={dotColor} aria-hidden="true"></span>
        <span>{language}</span>
      </span>
    {/if}
    {#if stars}
      <span class="xhhao-com-repo-card-stat">
        <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d="M8 .25a.75.75 0 0 1 .673.418l1.882 3.815 4.21.612a.75.75 0 0 1 .416 1.279l-3.046 2.97.719 4.192a.75.75 0 0 1-1.088.791L8 12.347l-3.766 1.98a.75.75 0 0 1-1.088-.79l.72-4.194L.818 6.374a.75.75 0 0 1 .416-1.28l4.21-.611L7.327.668A.75.75 0 0 1 8 .25Z"></path>
        </svg>
        <span>{stars}</span>
      </span>
    {/if}
    {#if forks}
      <span class="xhhao-com-repo-card-stat">
        <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d="M5 5.372v.878c0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75v-.878a2.25 2.25 0 1 1 1.5 0v.878a2.25 2.25 0 0 1-2.25 2.25h-1.5v2.128a2.251 2.251 0 1 1-1.5 0V8.5h-1.5A2.25 2.25 0 0 1 3.5 6.25v-.878a2.25 2.25 0 1 1 1.5 0ZM5 3.25a.75.75 0 1 0-1.5 0 .75.75 0 0 0 1.5 0Zm6.75.75a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm-3 8.75a.75.75 0 1 0-1.5 0 .75.75 0 0 0 1.5 0Z"></path>
        </svg>
        <span>{forks}</span>
      </span>
    {/if}
    {#if license}
      <span class="xhhao-com-repo-card-stat">{license}</span>
    {/if}
    <span class="xhhao-com-repo-card-source">
      {updated ? `${platformLabel} · ${updated}` : platformLabel}
    </span>
  </div>
{/snippet}

{#if parsed.href}
  <a
    class="xhhao-com-repo-card"
    href={parsed.href}
    target="_blank"
    rel="noopener noreferrer"
  >
    {@render repoBody()}
  </a>
{:else}
  <div class="xhhao-com-repo-card is-static">
    {@render repoBody()}
  </div>
{/if}
