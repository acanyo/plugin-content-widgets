import { attrField, defineWidget } from './kit'
import { halfField } from './appearance'

export default defineWidget({
  id: 'reading-time',
  title: '阅读时间',
  description: '自动统计文章字数与估算阅读时间。',
  category: '行内',
  kind: 'inline',
  tagName: 'xhhao-com-reading-time',
  attributes: {},
  keywords: ['reading', 'time'],
  fields: [
    attrField('label', '标签', 'text', '阅读时间'),
    halfField(attrField('words', '字数', 'text', '留空自动统计正文')),
    halfField(attrField('minutes', '分钟', 'text', '留空自动计算')),
  ],
})
