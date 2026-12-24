import { attrField, defineWidget } from './kit'
import { halfField } from './appearance'

export default defineWidget({
  id: 'bilibili',
  title: '哔哩哔哩视频',
  description: '嵌入哔哩哔哩视频播放器。',
  category: '展示',
  kind: 'block',
  tagName: 'xhhao-com-bilibili',
  attributes: { bvid: '', title: '视频标题' },
  keywords: ['bilibili', 'bvid', 'video', 'b站'],
  fields: [
    attrField('bvid', 'BV 号或视频链接', 'text', 'BV1xx411c7mD 或 https://www.bilibili.com/video/...'),
    halfField(attrField('aid', 'AV 号', 'text', '与 BV 号二选一')),
    halfField(attrField('page', '分 P', 'text', '1')),
    attrField('title', '标题', 'text', '视频标题'),
    halfField(attrField('autoplay', '自动播放', 'checkbox')),
    halfField(attrField('danmaku', '开启弹幕', 'checkbox')),
    halfField(attrField('width', '宽度', 'text', '100%')),
    halfField(attrField('height', '高度', 'text', '默认 16:9')),
  ],
})
