<script lang="ts">
  interface TreeNode {
    id: string;
    name: string;
    isFolder: boolean;
    comment: string;
    status: "normal" | "added" | "modified";
    children: TreeNode[];
    depth: number;
  }

  interface Props {
    title?: string;
    content?: string;
    defaultOpen?: boolean;
    compact?: boolean;
  }

  let { title = "", content = "", defaultOpen = true, compact = false }: Props = $props();

  function parseFileTree(raw: string): TreeNode[] {
    const lines = raw
      .replace(/\r\n?/g, "\n")
      .split("\n")
      .map((line) => line.replace(/\t/g, "  "))
      .filter((line) => line.trim().length > 0);

    const roots: TreeNode[] = [];
    const stack: Array<{ indent: number; node: TreeNode }> = [];

    lines.forEach((rawLine, index) => {
      const strippedBox = rawLine.replace(/^[\s│├└─|+-]*(?=\s|$)/, (prefix) => {
        if (/[│├└─]/.test(prefix)) {
          return " ".repeat(prefix.length);
        }
        return prefix;
      });
      const indentMatch = strippedBox.match(/^(\s*)/);
      const indent = indentMatch ? indentMatch[1].length : 0;
      let body = strippedBox.trim();

      let status: TreeNode["status"] = "normal";
      if (body.startsWith("+ ")) {
        status = "added";
        body = body.slice(2).trim();
      } else if (body.startsWith("! ") || body.startsWith("* ")) {
        status = "modified";
        body = body.slice(2).trim();
      }

      let comment = "";
      const commentIndex = body.search(/\s+(?:#|\/\/)\s*/);
      if (commentIndex > 0) {
        comment = body.slice(commentIndex).replace(/^\s*(?:#|\/\/)\s*/, "").trim();
        body = body.slice(0, commentIndex).trim();
      }

      const explicitFolder = body.endsWith("/");
      const name = explicitFolder ? body.slice(0, -1) : body;
      if (!name) return;

      while (stack.length > 0 && stack[stack.length - 1].indent >= indent) {
        stack.pop();
      }

      const depth = stack.length;
      const node: TreeNode = {
        id: `node-${index}-${depth}`,
        name,
        isFolder: explicitFolder,
        comment,
        status,
        children: [],
        depth,
      };

      if (stack.length > 0) {
        const parent = stack[stack.length - 1].node;
        parent.isFolder = true;
        parent.children.push(node);
      } else {
        roots.push(node);
      }

      stack.push({ indent, node });
    });

    return roots;
  }

  let nodes = $derived(parseFileTree(content));
  let collapsed = $state<Record<string, boolean>>({});

  function isOpen(node: TreeNode): boolean {
    const value = collapsed[node.id];
    return value === undefined ? defaultOpen : !value;
  }

  function toggleFolder(node: TreeNode) {
    if (!node.isFolder) return;
    collapsed = {
      ...collapsed,
      [node.id]: isOpen(node),
    };
  }

  function fileBadge(name: string): string {
    const lower = name.toLowerCase();
    if (lower.endsWith(".ts") || lower.endsWith(".tsx")) return "ts";
    if (lower.endsWith(".js") || lower.endsWith(".mjs") || lower.endsWith(".cjs")) return "js";
    if (lower.endsWith(".vue") || lower.endsWith(".svelte")) return "ui";
    if (lower.endsWith(".java") || lower.endsWith(".kt") || lower.endsWith(".go") || lower.endsWith(".rs")) return "code";
    if (lower.endsWith(".json") || lower.endsWith(".yaml") || lower.endsWith(".yml") || lower.endsWith(".toml")) return "config";
    if (lower.endsWith(".css") || lower.endsWith(".scss") || lower.endsWith(".less")) return "style";
    if (lower.endsWith(".md") || lower.endsWith(".mdx") || lower.endsWith(".txt")) return "doc";
    if (/\.(png|jpe?g|gif|svg|webp|ico)$/i.test(lower)) return "img";
    return "file";
  }

  interface FlatRow {
    node: TreeNode;
    open: boolean;
  }

  let rows = $derived.by(() => {
    const result: FlatRow[] = [];
    const walk = (list: TreeNode[]) => {
      for (const node of list) {
        const open = isOpen(node);
        result.push({ node, open });
        if (node.isFolder && open && node.children.length > 0) {
          walk(node.children);
        }
      }
    };
    walk(nodes);
    return result;
  });
</script>

<div class="xhhao-com-file-tree" class:xhhao-com-file-tree-compact={compact}>
  {#if title}
    <div class="xhhao-com-file-tree-header">
      <svg class="xhhao-com-file-tree-header-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
      </svg>
      <span class="xhhao-com-file-tree-title">{title}</span>
    </div>
  {/if}

  {#if rows.length > 0}
    <ul class="xhhao-com-file-tree-list" role="tree">
      {#each rows as row (row.node.id)}
        <li
          class="xhhao-com-file-tree-row"
          class:xhhao-com-file-tree-row-added={row.node.status === "added"}
          class:xhhao-com-file-tree-row-modified={row.node.status === "modified"}
          role="treeitem"
          aria-expanded={row.node.isFolder ? row.open : undefined}
          aria-selected="false"
        >
          {#if row.node.isFolder}
            <button
              type="button"
              class="xhhao-com-file-tree-entry xhhao-com-file-tree-folder"
              style:--xhhao-com-ft-depth={row.node.depth}
              onclick={() => toggleFolder(row.node)}
            >
              <span class="xhhao-com-file-tree-chevron" class:is-open={row.open} aria-hidden="true">
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M6 3.5L10.5 8L6 12.5"></path>
                </svg>
              </span>
              <span class="xhhao-com-file-tree-icon xhhao-com-file-tree-icon-folder" aria-hidden="true">
                {#if row.open}
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v1H3z"></path>
                    <path d="M3 10h18l-1.6 8.4A2 2 0 0 1 17.44 20H6.56a2 2 0 0 1-1.96-1.6z"></path>
                  </svg>
                {:else}
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                  </svg>
                {/if}
              </span>
              <span class="xhhao-com-file-tree-name">{row.node.name}</span>
              {#if row.node.comment}
                <span class="xhhao-com-file-tree-comment">{row.node.comment}</span>
              {/if}
            </button>
          {:else}
            <div
              class="xhhao-com-file-tree-entry xhhao-com-file-tree-file"
              style:--xhhao-com-ft-depth={row.node.depth}
            >
              <span class="xhhao-com-file-tree-chevron-spacer" aria-hidden="true"></span>
              <span
                class={`xhhao-com-file-tree-icon xhhao-com-file-tree-icon-${fileBadge(row.node.name)}`}
                aria-hidden="true"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7z"></path>
                  <path d="M14 2v5h5"></path>
                </svg>
              </span>
              <span class="xhhao-com-file-tree-name">{row.node.name}</span>
              {#if row.node.comment}
                <span class="xhhao-com-file-tree-comment">{row.node.comment}</span>
              {/if}
            </div>
          {/if}
        </li>
      {/each}
    </ul>
  {:else}
    <div class="xhhao-com-file-tree-empty">请输入目录结构（每行一项，使用缩进表示层级）</div>
  {/if}
</div>
