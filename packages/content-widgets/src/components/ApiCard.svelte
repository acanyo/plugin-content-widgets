<script lang="ts">
  import { copyText } from "./clipboard";

  export interface ApiParamItem {
    name: string;
    in: string;
    type: string;
    required?: boolean;
    description: string;
  }

  interface Props {
    method?: string;
    path?: string;
    summary?: string;
    auth?: string;
    status?: string;
    params?: ApiParamItem[];
  }

  const METHODS = new Set(["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"]);

  let {
    method = "GET",
    path = "/apis/v1/resource",
    summary = "",
    auth = "",
    status = "",
    params = [],
  }: Props = $props();

  let copied = $state(false);
  let copyTimer: ReturnType<typeof setTimeout> | undefined;

  let resolvedMethod = $derived.by(() => {
    const upper = (method || "GET").trim().toUpperCase();
    return METHODS.has(upper) ? upper : "GET";
  });

  let methodClass = $derived(resolvedMethod.toLowerCase());
  let validParams = $derived(params.filter((p) => p.name.trim().length > 0));

  async function handleCopyPath() {
    if (!path.trim()) return;
    const ok = await copyText(path.trim());
    if (!ok) return;
    copied = true;
    if (copyTimer) clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      copied = false;
    }, 1600);
  }
</script>

<section class="xhhao-com-api-card" aria-label={`${resolvedMethod} ${path}`}>
  <header class="xhhao-com-api-card-bar">
    <span class={`xhhao-com-api-card-method is-${methodClass}`}>{resolvedMethod}</span>
    <code class="xhhao-com-api-card-path">{path}</code>
    <div class="xhhao-com-api-card-tags">
      {#if auth}
        <span class="xhhao-com-api-card-tag">{auth}</span>
      {/if}
      {#if status}
        <span class="xhhao-com-api-card-tag is-status">{status}</span>
      {/if}
      <button
        type="button"
        class="xhhao-com-api-card-copy"
        onclick={handleCopyPath}
      >
        {copied ? "已复制" : "复制路径"}
      </button>
    </div>
  </header>

  {#if summary}
    <p class="xhhao-com-api-card-summary">{summary}</p>
  {/if}

  {#if validParams.length > 0}
    <div class="xhhao-com-api-card-table-wrap">
      <table class="xhhao-com-api-card-table">
        <thead>
          <tr>
            <th>参数</th>
            <th>位置</th>
            <th>类型</th>
            <th>说明</th>
          </tr>
        </thead>
        <tbody>
          {#each validParams as param, index (`${param.name}-${index}`)}
            <tr>
              <td>
                <code class="xhhao-com-api-card-param-name">{param.name}</code>
                {#if param.required}
                  <span class="xhhao-com-api-card-required" title="必填">*</span>
                {/if}
              </td>
              <td><span class="xhhao-com-api-card-in">{param.in || "query"}</span></td>
              <td><code class="xhhao-com-api-card-type">{param.type || "string"}</code></td>
              <td class="xhhao-com-api-card-param-desc">{param.description}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  {/if}
</section>
