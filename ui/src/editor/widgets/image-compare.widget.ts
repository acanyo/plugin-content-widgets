import { attrField, defineWidget } from './kit'
import { halfField } from './appearance'

const imageCompareRatioOptions = [
  { label: '16:9 宽屏', value: '16:9' },
  { label: '4:3 经典', value: '4:3' },
  { label: '1:1 方形', value: '1:1' },
  { label: '原始比例', value: 'auto' },
]

export default defineWidget({
  id: 'image-compare',
  title: '图片对比滑块',
  description: '左右拖拽滑块对比两张图片的前后变化。',
  category: '布局',
  kind: 'block',
  tagName: 'xhhao-com-image-compare',
  attributes: {
    before: '',
    after: '',
    'before-label': '修改前',
    'after-label': '修改后',
    initial: '50',
    ratio: '16:9',
    caption: '左右拖动滑块查看对比效果',
  },
  keywords: ['image', 'compare', 'before', 'after', 'slider', '对比', '滑块'],
  fields: [
    attrField('before', '修改前图片', 'attachment', '从附件库选择或输入 URL', undefined, [
      'image/*',
    ]),
    attrField('after', '修改后图片', 'attachment', '从附件库选择或输入 URL', undefined, [
      'image/*',
    ]),
    halfField(attrField('before-label', '左侧标签', 'text', '修改前')),
    halfField(attrField('after-label', '右侧标签', 'text', '修改后')),
    halfField(attrField('ratio', '画幅比例', 'select', undefined, imageCompareRatioOptions)),
    halfField(attrField('initial', '初始分割位置 (0-100)', 'text', '50')),
    attrField('caption', '底部说明', 'text', '可选说明文字'),
  ],
})
