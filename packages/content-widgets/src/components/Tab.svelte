<script lang="ts">
  export interface TabPanel {
    content: string;
  }

  let {
    tabs = [],
    panels = [],
    center = false,
    active = 1,
  }: {
    tabs?: string[];
    panels?: TabPanel[];
    center?: boolean;
    active?: number;
  } = $props();

  const uid = $props.id();
  let tabButtons: Array<HTMLButtonElement | undefined> = [];
  let maxTab = $derived(Math.max(tabs.length, panels.length, 1));
  let activeTab = $state(1);

  function clampTab(value: number) {
    const parsed = Math.trunc(Number(value));
    if (!Number.isFinite(parsed) || parsed < 1) {
      return 1;
    }
    return Math.min(parsed, maxTab);
  }

  $effect(() => {
    activeTab = clampTab(active);
  });

  function selectTab(nextTab: number, focusButton = false) {
    const clamped = clampTab(nextTab);
    activeTab = clamped;
    if (focusButton) {
      tabButtons[clamped - 1]?.focus();
    }
  }

  function handleTabKeydown(event: KeyboardEvent, index: number) {
    if (tabs.length <= 1) {
      return;
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();
      selectTab(((index + 1) % tabs.length) + 1, true);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      selectTab(((index - 1 + tabs.length) % tabs.length) + 1, true);
    } else if (event.key === "Home") {
      event.preventDefault();
      selectTab(1, true);
    } else if (event.key === "End") {
      event.preventDefault();
      selectTab(tabs.length, true);
    }
  }
</script>

<div class={`xhhao-com-tab-wrapper${center ? " xhhao-com-tab-wrapper-center" : ""}`}>
  <div class="xhhao-com-tabs" role="tablist">
    {#each tabs as tab, index}
      {@const tabNumber = index + 1}
      {@const isActive = activeTab === tabNumber}
      <button
        bind:this={tabButtons[index]}
        id={`${uid}-tab-${tabNumber}`}
        type="button"
        role="tab"
        tabindex={isActive ? 0 : -1}
        class={`xhhao-com-tab-button${isActive ? " xhhao-com-tab-button-active" : ""}`}
        aria-selected={isActive}
        aria-controls={`${uid}-panel-${tabNumber}`}
        onclick={() => selectTab(tabNumber)}
        onkeydown={(event) => handleTabKeydown(event, index)}
      >
        {tab}
      </button>
    {/each}
  </div>
  <div class="xhhao-com-tab-content">
    {#each panels as panel, index}
      {@const tabNumber = index + 1}
      {@const isActive = activeTab === tabNumber}
      <div
        id={`${uid}-panel-${tabNumber}`}
        class={`xhhao-com-tab-panel${isActive ? " xhhao-com-tab-panel-active" : ""}`}
        role="tabpanel"
        aria-labelledby={`${uid}-tab-${tabNumber}`}
        hidden={!isActive}
      >
        {@html panel.content}
      </div>
    {/each}
  </div>
</div>
