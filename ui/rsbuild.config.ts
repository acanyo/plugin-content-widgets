import { rsbuildConfig } from '@halo-dev/ui-plugin-bundler-kit/rsbuild'
import type { ConfigParams, RsbuildConfig } from '@rsbuild/core'
import { pluginSass } from '@rsbuild/plugin-sass'
import Icons from 'unplugin-icons/rspack'

interface PostCSSNode {
  type: string
  name?: string
  params?: string
  selector?: string
  value?: string
  nodes?: PostCSSNode[]
  remove: () => void
  append: (node: PostCSSNode) => void
}

interface PostCSSRoot extends PostCSSNode {
  source?: { input: { file?: string } }
  nodes: PostCSSNode[]
  walkRules: (cb: (rule: PostCSSNode & { selector: string }) => void) => void
  walkAtRules: (
    name: string,
    cb: (atRule: PostCSSNode & { params: string; nodes?: PostCSSNode[] }) => void,
  ) => void
  walkDecls: (prop: RegExp, cb: (decl: PostCSSNode & { value: string }) => void) => void
}

interface PostCSSHelpers {
  AtRule: new (defaults: { name: string; params: string }) => PostCSSNode
}

const scopeContentWidgetsPreviewCss = {
  postcssPlugin: 'halo-content-widgets-preview-layer',
  OnceExit(root: PostCSSRoot, { AtRule }: PostCSSHelpers) {
    const file = root.source?.input.file || ''
    if (!file.endsWith('content-widgets.css')) {
      return
    }

    root.walkRules((rule) => {
      if (rule.selector === ':root') {
        rule.selector = '.content-widget-renderer'
        return
      }
      if (
        rule.selector.replace(/\s+/g, '') ===
        ':is(.dark,.color-scheme-dark,[data-color-scheme=dark],[data-theme=dark])'
      ) {
        rule.selector =
          ':is(.dark,.color-scheme-dark,[data-color-scheme=dark],[data-theme=dark]) .content-widget-renderer'
        return
      }
      if (rule.selector.includes(':root:not(')) {
        rule.remove()
      }
    })

    root.walkAtRules('media', (atRule) => {
      if (!atRule.nodes || atRule.nodes.length === 0) {
        atRule.remove()
      }
    })

    root.walkAtRules('keyframes', (atRule) => {
      if (atRule.params === 'xhhao-com-widget-fade-in') {
        atRule.params = 'content-widgets-fade-in'
      }
    })

    root.walkDecls(/^animation(-name)?$/, (decl) => {
      if (decl.value.includes('xhhao-com-widget-fade-in')) {
        decl.value = decl.value.replaceAll('xhhao-com-widget-fade-in', 'content-widgets-fade-in')
      }
    })

    const layer = new AtRule({ name: 'layer', params: 'halo-plugins.content-widgets' })
    const nodes = root.nodes.filter((node) => !(node.type === 'atrule' && node.name === 'charset'))
    for (const node of nodes) {
      node.remove()
      layer.append(node)
    }
    root.append(layer)
  },
}

const config: (env: ConfigParams) => RsbuildConfig = rsbuildConfig({
  rsbuild: {
    resolve: {
      alias: {
        '@': './src',
      },
    },
    plugins: [pluginSass()],
    tools: {
      postcss: (_opts, { addPlugins }) => {
        addPlugins(scopeContentWidgetsPreviewCss)
      },
      rspack: {
        plugins: [Icons({ compiler: 'vue3' })],
      },
    },
  },
})

export default config
