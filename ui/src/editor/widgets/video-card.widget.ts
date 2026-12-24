import { attrField, defineWidget } from './kit'
import { halfField } from './appearance'

const videoRatioOptions = [
  { label: '16:9 宽屏', value: '16:9' },
  { label: '4:3 经典', value: '4:3' },
  { label: '21:9 电影', value: '21:9' },
]

export default defineWidget({
  id: 'video-card',
  title: '通用视频卡',
  description: '支持本地/直链 MP4 与 YouTube 链接的圆角视频卡片。',
  category: '展示',
  kind: 'block',
  tagName: 'xhhao-com-video-card',
  attributes: {
    src: '',
    title: '视频演示',
    ratio: '16:9',
  },
  keywords: ['video', 'mp4', 'youtube', '视频', '播放器'],
  fields: [
    attrField(
      'src',
      '视频地址（支持附件 MP4 或 YouTube 链接）',
      'attachment',
      '从附件库选择视频或粘贴 https://youtu.be/...',
      undefined,
      ['video/*'],
    ),
    attrField('poster', '封面图（本地视频生效）', 'attachment', '从附件库选择封面图', undefined, [
      'image/*',
    ]),
    halfField(attrField('title', '标题', 'text', '产品功能演示')),
    halfField(attrField('ratio', '画幅比例', 'select', undefined, videoRatioOptions)),
    attrField('caption', '底部说明', 'text', '可选视频备注'),
    halfField(attrField('muted', '默认静音', 'checkbox')),
    halfField(attrField('loop', '循环播放', 'checkbox')),
    halfField(attrField('autoplay', '自动播放（建议配合静音）', 'checkbox')),
  ],
})
