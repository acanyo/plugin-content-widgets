import { attrField, defineWidget, listField, listItemAttrField } from './kit'
import { halfField } from './appearance'

export default defineWidget({
  id: 'download-card',
  title: '资源下载卡',
  description: '展示版本号、大小、多下载源与一键复制提取码的资源卡片。',
  category: '展示',
  kind: 'block',
  tagName: 'xhhao-com-download-card',
  attributes: {
    title: 'plugin-content-widgets 安装包',
    version: 'v1.1.0',
    size: '3.5 MB',
    updated: '2026-12-24',
    description: '适用于 Halo 2.28+，含全部 42 种按需加载文章增强组件。',
    code: 'halo',
  },
  innerHTML:
    '<xhhao-com-download-item label="GitHub Release" href="https://github.com" primary></xhhao-com-download-item><xhhao-com-download-item label="夸克网盘" href="https://pan.quark.cn" code="8k2p"></xhhao-com-download-item>',
  keywords: ['download', 'file', 'pan', '下载', '网盘', '提取码', '资源'],
  fields: [
    attrField('title', '资源名称', 'text', '资源安装包'),
    halfField(attrField('version', '版本号', 'text', 'v1.0.0')),
    halfField(attrField('size', '文件大小', 'text', '12.4 MB')),
    halfField(attrField('updated', '更新时间', 'text', '2026-12-24')),
    halfField(attrField('code', '主提取码', 'text', '留空则不显示')),
    attrField('description', '资源说明', 'textarea', '简介、适用版本或安装提示'),
    attrField('sha256', 'SHA-256 校验值', 'text', '可选，留空不显示'),
    attrField('href', '默认直链（无多下载源时生效）', 'text', 'https://...'),
    listField({
      name: 'mirrors',
      label: '下载源列表',
      childTagName: 'xhhao-com-download-item',
      addLabel: '添加下载源',
      itemLabel: '下载源',
      defaultItem: {
        label: '备用网盘',
        href: 'https://example.com',
        code: '',
        primary: false,
      },
      itemFields: [
        listItemAttrField('label', '按钮名称', 'text', 'GitHub Release / 百度网盘'),
        listItemAttrField('href', '下载链接', 'text', 'https://...'),
        listItemAttrField('code', '独立提取码', 'text', '可选'),
        listItemAttrField('primary', '主按钮高亮', 'checkbox'),
      ],
    }),
  ],
})
