import { attrField, defineWidget, listField, listItemAttrField, listItemContentField } from './kit'
import { halfField } from './appearance'

const reviewItemTypeOptions = [
  { label: '优点 (+)', value: 'pro' },
  { label: '不足 (−)', value: 'con' },
]

export default defineWidget({
  id: 'review-card',
  title: '评测打分卡',
  description: '展示星级评分、优缺点两栏对比与综合结论。',
  category: '展示',
  kind: 'block',
  tagName: 'xhhao-com-review-card',
  attributes: {
    title: 'Halo 2.28 文章增强组件',
    subtitle: '综合体验评测',
    score: '4.8',
    'max-score': '5',
    verdict: '强烈推荐',
    summary: '按需分包体积克制，暗色与主题隔离完善，适合技术博客与知识库站点。',
  },
  innerHTML:
    '<xhhao-com-review-item type="pro">42 种常用组件开箱即用，按需加载不拖慢首屏</xhhao-com-review-item><xhhao-com-review-item type="pro">自动适配主题浅/暗色模式与 .prose 样式隔离</xhhao-com-review-item><xhhao-com-review-item type="con">部分高级组件仍需在富文本中预览微调文案</xhhao-com-review-item>',
  keywords: ['review', 'pros', 'cons', 'rating', 'score', '评测', '评分', '优缺点'],
  fields: [
    attrField('title', '评测对象', 'text', '产品 / 工具 / 书籍名称'),
    halfField(attrField('subtitle', '副标题', 'text', '综合评测')),
    halfField(attrField('verdict', '结论标签', 'text', '强烈推荐 / 值得尝试')),
    halfField(attrField('score', '评分', 'text', '4.5')),
    halfField(attrField('max-score', '满分制', 'text', '5')),
    halfField(attrField('pros-title', '优点栏标题', 'text', '优点')),
    halfField(attrField('cons-title', '不足栏标题', 'text', '不足')),
    attrField('summary', '总结评语', 'textarea', '一句话给出购买或使用建议'),
    listField({
      name: 'points',
      label: '优缺点条目',
      childTagName: 'xhhao-com-review-item',
      addLabel: '添加一条',
      itemLabel: '条目',
      defaultItem: {
        type: 'pro',
        content: '这里写优点或不足说明',
      },
      itemFields: [
        listItemAttrField('type', '类型', 'select', undefined, reviewItemTypeOptions),
        listItemContentField('内容', '具体表现说明', true),
      ],
    }),
  ],
})
