import { attrField, defineWidget, listField, listItemAttrField } from './kit'

export default defineWidget({
  id: 'qr-card',
  title: '二维码 / 联系卡',
  description: '支持单码或双码并排展示的公众号、交流群与赞赏卡片，暗色模式下保持白底静区易扫码。',
  category: '展示',
  kind: 'block',
  tagName: 'xhhao-com-qr-card',
  attributes: {
    title: '关注与交流',
    description: '扫描下方二维码加入交流群或获取最新文章推送。',
  },
  innerHTML:
    '<xhhao-com-qr-item label="微信公众号" tip="每周分享 Halo 插件与效率工具" badge="推荐" image=""></xhhao-com-qr-item><xhhao-com-qr-item label="微信赞赏" tip="如果这篇文章帮到了你，欢迎请作者喝杯咖啡" image=""></xhhao-com-qr-item>',
  keywords: ['qr', 'qrcode', 'wechat', 'sponsor', '二维码', '公众号', '赞赏', '联系'],
  fields: [
    attrField('title', '卡片标题', 'text', '关注与交流'),
    attrField('description', '卡片说明', 'textarea', '扫描下方二维码获取更新或交流反馈'),
    listField({
      name: 'codes',
      label: '二维码列表',
      childTagName: 'xhhao-com-qr-item',
      addLabel: '添加二维码',
      itemLabel: '二维码',
      defaultItem: {
        label: '交流群',
        tip: '微信扫一扫加入',
        badge: '',
        image: '',
      },
      itemFields: [
        listItemAttrField('label', '名称', 'text', '微信公众号 / 赞赏码'),
        listItemAttrField('badge', '角标（可选）', 'text', '推荐'),
        listItemAttrField('tip', '说明文案', 'text', '扫码关注或备注来意'),
        listItemAttrField('image', '二维码图片', 'attachment', '从附件库选择二维码图片', undefined, [
          'image/*',
        ]),
      ],
    }),
  ],
})
