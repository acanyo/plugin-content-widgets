import { attrField, defineWidget } from './kit'
import { halfField } from './appearance'

const repoPlatformOptions = [
  { label: '自动识别', value: 'auto' },
  { label: 'GitHub', value: 'github' },
  { label: 'Gitee', value: 'gitee' },
  { label: 'GitLab', value: 'gitlab' },
  { label: '自定义', value: 'custom' },
]

export default defineWidget({
  id: 'repo-card',
  title: '开源项目卡',
  description: '展示 GitHub / Gitee / GitLab 仓库简介、语言、Star 与版本信息。',
  category: '布局',
  kind: 'block',
  tagName: 'xhhao-com-repo-card',
  attributes: {
    repo: 'halo-dev/halo',
    platform: 'auto',
    description: '强大易用的开源建站工具，支持插件与主题扩展。',
    language: 'Java',
    stars: '35.2k',
    forks: '9.8k',
    license: 'GPL-3.0',
    version: 'v2.28.0',
  },
  keywords: ['repo', 'github', 'gitee', 'gitlab', 'open-source', '开源', '仓库'],
  fields: [
    attrField('repo', '仓库标识或完整地址', 'text', 'owner/repo 或 https://github.com/owner/repo'),
    halfField(attrField('platform', '代码托管平台', 'select', undefined, repoPlatformOptions)),
    halfField(attrField('version', '最新版本', 'text', 'v1.0.0')),
    attrField('href', '自定义链接（留空自动推导）', 'text', 'https://github.com/...'),
    attrField('title', '自定义标题（留空用仓库名）', 'text', '留空自动显示仓库名'),
    attrField('description', '项目简介', 'textarea', '一句话介绍这个开源项目'),
    halfField(attrField('language', '主要语言', 'text', 'TypeScript / Java / Vue')),
    halfField(attrField('language-color', '语言圆点颜色', 'color', '留空按语言自动匹配')),
    halfField(attrField('stars', 'Star 数', 'text', '1.2k')),
    halfField(attrField('forks', 'Fork 数', 'text', '260')),
    halfField(attrField('license', '开源协议', 'text', 'MIT / GPL-3.0')),
    halfField(attrField('updated', '更新说明', 'text', '2026-12')),
  ],
})
