import { attrField, defineWidget } from './kit'
import { halfField } from './appearance'

export default defineWidget({
  id: 'key',
  title: '快捷键',
  description: '展示键盘按键或组合键。',
  category: '代码',
  kind: 'inline',
  tagName: 'xhhao-com-key',
  attributes: { cmd: 'true', code: 'K' },
  keywords: ['key', 'keyboard'],
  fields: [
    halfField(attrField('text', '显示文本', 'text', '⌘K')),
    halfField(attrField('code', '按键', 'text', 'K')),
    halfField(attrField('cmd', 'Command', 'checkbox')),
    halfField(attrField('shift', 'Shift', 'checkbox')),
    halfField(attrField('alt', 'Alt', 'checkbox')),
    halfField(attrField('ctrl', 'Ctrl', 'checkbox')),
  ],
})
