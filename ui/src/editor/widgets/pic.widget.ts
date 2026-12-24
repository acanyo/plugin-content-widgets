import { attrField, defineWidget } from './kit'
import { halfField } from './appearance'

export default defineWidget({
  id: 'pic',
  title: '图片',
  description: '带说明文字的图片。',
  category: '展示',
  kind: 'block',
  tagName: 'xhhao-com-pic',
  attributes: { src: '', caption: '图片说明' },
  keywords: ['pic', 'image'],
  fields: [
    attrField('src', '图片地址', 'attachment', '从附件库选择或输入图片 URL', undefined, [
      'image/*',
    ]),
    halfField(attrField('caption', '说明文字', 'text', '图片说明')),
    halfField(attrField('alt', '替代文本', 'text', '图片')),
    halfField(attrField('width', '宽度', 'text', '100%')),
    halfField(attrField('height', '高度', 'text', 'auto')),
  ],
})
