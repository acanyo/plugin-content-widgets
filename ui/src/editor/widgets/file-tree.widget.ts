import { attrField, contentField, defineWidget } from './kit'
import { halfField } from './appearance'

export default defineWidget({
  id: 'file-tree',
  title: '项目目录树',
  description: '带图标、折叠与注释的项目文件结构树。',
  category: '代码',
  kind: 'block',
  tagName: 'xhhao-com-file-tree',
  attributes: {
    title: '项目结构',
    'default-open': 'true',
  },
  innerHTML: [
    'src/',
    '  components/',
    '    + LinkCard.svelte # 新增 Kettu 风格外链卡片',
    '    ! Tab.svelte # 优化无障碍与键盘导航',
    '  styles/',
    '    base.scss # 主题变量与暗色模式',
    'package.json # 依赖配置',
  ].join('\n'),
  keywords: ['file', 'tree', 'folder', 'directory', '目录', '文件树'],
  fields: [
    attrField('title', '标题', 'text', '项目结构'),
    halfField({ ...attrField('default-open', '默认展开文件夹', 'checkbox'), defaultChecked: true }),
    halfField(attrField('compact', '紧凑行距', 'checkbox')),
    contentField(
      '目录结构（2 空格缩进，/ 结尾为目录，+ 新增，! 修改，# 注释）',
      'src/\n  index.ts # 入口文件',
      true,
    ),
  ],
})
