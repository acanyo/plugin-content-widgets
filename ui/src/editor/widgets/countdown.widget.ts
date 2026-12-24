import { attrField, defineWidget } from './kit'
import { halfField } from './appearance'

const countdownModeOptions = [
  { label: '自动判断（未来倒计时 / 过去正计时）', value: 'auto' },
  { label: '倒计时', value: 'countdown' },
  { label: '纪念日正计时', value: 'countup' },
]

const countdownVariantOptions = [
  { label: '精密左右卡（默认）', value: 'card' },
  { label: '机械翻页钟', value: 'flip' },
  { label: '极简单行条', value: 'minimal' },
]

export default defineWidget({
  id: 'countdown',
  title: '倒计时 / 纪念日',
  description: '支持精密卡片、机械翻页钟与极简单行条三种样式的倒计时与纪念日正计时。',
  category: '展示',
  kind: 'block',
  tagName: 'xhhao-com-countdown',
  attributes: {
    title: '距离新年还有',
    target: '2027-01-01 00:00',
    start: '2026-01-01 00:00',
    mode: 'auto',
    variant: 'card',
    description: '支持设置起始时间自动展示时间进度条。',
    'show-seconds': 'true',
  },
  keywords: ['countdown', 'timer', 'date', 'milestone', 'flip', '倒计时', '纪念日', '翻页'],
  fields: [
    attrField('title', '标题', 'text', '距离发布还有 / 本站已运行'),
    halfField(attrField('variant', '视觉样式', 'select', undefined, countdownVariantOptions)),
    halfField(attrField('mode', '计时模式', 'select', undefined, countdownModeOptions)),
    halfField(attrField('target', '目标时间', 'text', '2027-01-01 00:00')),
    halfField(attrField('start', '起始时间（可选，填了自动显示进度条）', 'text', '2026-01-01 00:00')),
    attrField('description', '补充说明', 'text', '可选副标题或活动提示'),
    attrField('finished-text', '到期提示文案', 'text', '已到达目标时间'),
    halfField({ ...attrField('show-seconds', '显示秒数', 'checkbox'), defaultChecked: true }),
  ],
})
