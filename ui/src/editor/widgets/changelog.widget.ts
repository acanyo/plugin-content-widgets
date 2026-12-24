import { attrField, defineWidget, listField, listItemAttrField, listItemContentField } from './kit'
import { halfField } from './appearance'

const changelogTypeOptions = [
  { label: '新增', value: 'added' },
  { label: '修复', value: 'fixed' },
  { label: '优化', value: 'changed' },
  { label: '性能', value: 'perf' },
  { label: '破坏性', value: 'breaking' },
  { label: '移除', value: 'removed' },
]

export default defineWidget({
  id: 'changelog',
  title: '更新日志',
  description: '按版本号与变更类型标签清晰呈现软件或站点迭代记录。',
  category: '布局',
  kind: 'block',
  tagName: 'xhhao-com-changelog',
  attributes: {
    version: 'v1.2.0',
    date: '2026-12-24',
    title: '新增 11 款增强组件与 Kettu 外链卡片',
    tag: 'Latest',
  },
  innerHTML:
    '<xhhao-com-changelog-item type="added">新增目录树、资源下载卡与图片对比滑块</xhhao-com-changelog-item><xhhao-com-changelog-item type="changed">LinkCard 新增 regular / compact / vertical / popover 四种版式</xhhao-com-changelog-item><xhhao-com-changelog-item type="fixed">修复部分主题 .prose 样式覆盖组件间距的问题</xhhao-com-changelog-item>',
  keywords: ['changelog', 'release', 'version', '更新日志', '版本', '发布'],
  fields: [
    halfField(attrField('version', '版本号', 'text', 'v1.2.0')),
    halfField(attrField('date', '发布日期', 'text', '2026-12-24')),
    halfField(attrField('title', '版本标题', 'text', '可选版本亮点标题')),
    halfField(attrField('tag', '状态标签', 'text', 'Latest / Beta')),
    attrField('href', '发布说明链接', 'text', 'https://github.com/.../releases'),
    listField({
      name: 'entries',
      label: '变更条目',
      childTagName: 'xhhao-com-changelog-item',
      addLabel: '添加变更',
      itemLabel: '变更',
      defaultItem: {
        type: 'added',
        content: '新增了某项实用能力',
      },
      itemFields: [
        listItemAttrField('type', '变更类型', 'select', undefined, changelogTypeOptions),
        listItemContentField('变更说明', '简要描述本次改动', true),
      ],
    }),
  ],
})
