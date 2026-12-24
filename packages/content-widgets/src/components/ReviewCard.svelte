<script lang="ts">
  export interface ReviewItem {
    type: "pro" | "con";
    text: string;
  }

  interface Props {
    title?: string;
    subtitle?: string;
    score?: number;
    maxScore?: number;
    verdict?: string;
    summary?: string;
    prosTitle?: string;
    consTitle?: string;
    items?: ReviewItem[];
  }

  let {
    title = "评测总结",
    subtitle = "",
    score = 4.5,
    maxScore = 5,
    verdict = "",
    summary = "",
    prosTitle = "优点",
    consTitle = "不足",
    items = [],
  }: Props = $props();

  let safeMax = $derived(maxScore > 0 ? maxScore : 5);
  let safeScore = $derived(Math.min(safeMax, Math.max(0, Number.isFinite(score) ? score : 0)));
  let normalizedStars = $derived((safeScore / safeMax) * 5);
  let pros = $derived(items.filter((item) => item.type !== "con" && item.text.trim()));
  let cons = $derived(items.filter((item) => item.type === "con" && item.text.trim()));
</script>

<section class="xhhao-com-review-card" aria-label={title}>
  <header class="xhhao-com-review-card-header">
    <div class="xhhao-com-review-card-heading">
      <div class="xhhao-com-review-card-title-row">
        <strong class="xhhao-com-review-card-title">{title}</strong>
        {#if verdict}
          <span class="xhhao-com-review-card-verdict">{verdict}</span>
        {/if}
      </div>
      {#if subtitle}
        <p class="xhhao-com-review-card-subtitle">{subtitle}</p>
      {/if}
    </div>

    <div class="xhhao-com-review-card-score-box" aria-label={`评分 ${safeScore} / ${safeMax}`}>
      <div class="xhhao-com-review-card-score-num">
        <strong>{Number.isInteger(safeScore) ? safeScore : safeScore.toFixed(1)}</strong>
        <span>/ {safeMax}</span>
      </div>
      <div class="xhhao-com-review-card-stars" aria-hidden="true">
        {#each [1, 2, 3, 4, 5] as starIndex (starIndex)}
          <svg
            class="xhhao-com-review-card-star"
            class:is-filled={normalizedStars >= starIndex - 0.2}
            class:is-half={normalizedStars < starIndex - 0.2 && normalizedStars >= starIndex - 0.75}
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.955a1 1 0 0 0 .95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.368 2.447a1 1 0 0 0-.364 1.118l1.287 3.955c.3.922-.755 1.688-1.54 1.118l-3.368-2.447a1 1 0 0 0-1.175 0l-3.368 2.447c-.784.57-1.838-.196-1.539-1.118l1.287-3.955a1 1 0 0 0-.364-1.118L2.063 9.382c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 0 0 .95-.69l1.286-3.955z" />
          </svg>
        {/each}
      </div>
    </div>
  </header>

  {#if pros.length > 0 || cons.length > 0}
    <div class="xhhao-com-review-card-grid">
      {#if pros.length > 0}
        <div class="xhhao-com-review-card-col is-pros">
          <div class="xhhao-com-review-card-col-title">{prosTitle}</div>
          <ul class="xhhao-com-review-card-list">
            {#each pros as item, index (`pro-${index}`)}
              <li class="xhhao-com-review-card-item">
                <span class="xhhao-com-review-card-mark" aria-hidden="true">+</span>
                <span>{item.text}</span>
              </li>
            {/each}
          </ul>
        </div>
      {/if}

      {#if cons.length > 0}
        <div class="xhhao-com-review-card-col is-cons">
          <div class="xhhao-com-review-card-col-title">{consTitle}</div>
          <ul class="xhhao-com-review-card-list">
            {#each cons as item, index (`con-${index}`)}
              <li class="xhhao-com-review-card-item">
                <span class="xhhao-com-review-card-mark" aria-hidden="true">−</span>
                <span>{item.text}</span>
              </li>
            {/each}
          </ul>
        </div>
      {/if}
    </div>
  {/if}

  {#if summary}
    <p class="xhhao-com-review-card-summary">{summary}</p>
  {/if}
</section>
