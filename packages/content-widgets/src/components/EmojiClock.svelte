<script lang="ts">
  import { onMount } from "svelte";

  const emojiClockList = [
    "🕛",
    "🕧",
    "🕐",
    "🕜",
    "🕑",
    "🕝",
    "🕒",
    "🕞",
    "🕓",
    "🕟",
    "🕔",
    "🕠",
    "🕕",
    "🕡",
    "🕖",
    "🕢",
    "🕗",
    "🕣",
    "🕘",
    "🕤",
    "🕙",
    "🕥",
    "🕚",
    "🕦",
  ];

  let emoji = $state("🕛");
  let timeLabel = $state("");

  function update() {
    const now = new Date();
    const hours = now.getHours();
    const minutes = now.getMinutes();
    const index = hours * 2 + Math.round(minutes / 30);
    emoji = emojiClockList[index % emojiClockList.length];
    timeLabel = `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
  }

  onMount(() => {
    update();
    const timer = window.setInterval(update, 60000);
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        update();
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  });
</script>

<span
  class="xhhao-com-emoji-clock"
  title={timeLabel ? `当前时间 ${timeLabel}` : undefined}
  aria-label={timeLabel ? `当前时间 ${timeLabel}` : "当前时间"}
>{emoji}</span>
