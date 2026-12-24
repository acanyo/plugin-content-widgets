import { attrField, defineWidget, listField, listItemAttrField, listItemContentField } from './kit'
import { halfField } from './appearance'

const apiMethodOptions = [
  { label: 'GET', value: 'GET' },
  { label: 'POST', value: 'POST' },
  { label: 'PUT', value: 'PUT' },
  { label: 'PATCH', value: 'PATCH' },
  { label: 'DELETE', value: 'DELETE' },
]

const apiParamInOptions = [
  { label: 'query', value: 'query' },
  { label: 'path', value: 'path' },
  { label: 'body', value: 'body' },
  { label: 'header', value: 'header' },
]

export default defineWidget({
  id: 'api-card',
  title: '接口说明卡',
  description: '展示 HTTP 方法徽章、接口路径一键复制与参数明细表。',
  category: '代码',
  kind: 'block',
  tagName: 'xhhao-com-api-card',
  attributes: {
    method: 'GET',
    path: '/apis/api.content.halo.run/v1alpha1/posts',
    summary: '分页获取已发布的文章列表。',
    auth: '公开接口',
    status: '200 OK',
  },
  innerHTML:
    '<xhhao-com-api-param name="page" in="query" type="integer">页码，从 1 开始</xhhao-com-api-param><xhhao-com-api-param name="size" in="query" type="integer" required>每页条数，默认 10</xhhao-com-api-param>',
  keywords: ['api', 'http', 'rest', 'endpoint', '接口', '文档'],
  fields: [
    halfField(attrField('method', '请求方法', 'select', undefined, apiMethodOptions)),
    halfField(attrField('status', '响应状态', 'text', '200 OK')),
    attrField('path', '接口路径', 'text', '/apis/v1/resource'),
    halfField(attrField('auth', '鉴权说明', 'text', 'Bearer Token / 公开')),
    attrField('summary', '接口说明', 'textarea', '简要描述该接口的用途与返回内容'),
    listField({
      name: 'params',
      label: '请求参数',
      childTagName: 'xhhao-com-api-param',
      addLabel: '添加参数',
      itemLabel: '参数',
      defaultItem: {
        name: 'id',
        in: 'query',
        type: 'string',
        required: false,
        content: '参数说明',
      },
      itemFields: [
        listItemAttrField('name', '参数名', 'text', 'page'),
        listItemAttrField('in', '位置', 'select', undefined, apiParamInOptions),
        listItemAttrField('type', '类型', 'text', 'string / integer / boolean'),
        listItemAttrField('required', '必填', 'checkbox'),
        listItemContentField('说明', '参数含义与默认值', true),
      ],
    }),
  ],
})
