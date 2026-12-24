import { attrField, defineWidget } from './kit'
import { halfField } from './appearance'

export default defineWidget({
  id: 'audio-card',
  title: '音频播放卡',
  description: '带封面、进度条、倍速与静音控制的轻量音频/播客卡片。',
  category: '展示',
  kind: 'block',
  tagName: 'xhhao-com-audio-card',
  attributes: {
    src: '',
    title: '播客片段 / 音频演示',
    artist: '作者或节目名',
    duration: '03:20',
  },
  keywords: ['audio', 'music', 'podcast', 'mp3', '音频', '播客', '音乐'],
  fields: [
    attrField('src', '音频地址', 'attachment', '从附件库选择音频或输入 MP3/M4A URL', undefined, [
      'audio/*',
    ]),
    attrField('cover', '封面图（可选）', 'attachment', '从附件库选择封面图', undefined, [
      'image/*',
    ]),
    halfField(attrField('title', '音频标题', 'text', '第 12 期：独立开发复盘')),
    halfField(attrField('artist', '作者 / 节目名', 'text', '可选副标题')),
    halfField(attrField('duration', '展示时长（未加载前显示）', 'text', '03:20')),
    halfField(attrField('loop', '单曲循环', 'checkbox')),
  ],
})
