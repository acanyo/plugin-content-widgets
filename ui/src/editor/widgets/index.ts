import actionButton from './action-button.widget'
import apiCard from './api-card.widget'
import audioCard from './audio-card.widget'
import linkCard from './link-card.widget'
import admonition from './admonition.widget'
import type { ContentWidgetModule } from '../content-widget-types'
import alert from './alert.widget'
import annotation from './annotation.widget'
import badge from './badge.widget'
import bilibili from './bilibili.widget'
import blur from './blur.widget'
import button from './button.widget'
import cardList from './card-list.widget'
import changelog from './changelog.widget'
import chat from './chat.widget'
import commandGroup from './command-group.widget'
import compare from './compare.widget'
import copy from './copy.widget'
import countdown from './countdown.widget'
import downloadCard from './download-card.widget'
import emojiClock from './emoji-clock.widget'
import fileTree from './file-tree.widget'
import folding from './folding.widget'
import imageCompare from './image-compare.widget'
import key from './key.widget'
import note from './note.widget'
import pdf from './pdf.widget'
import pic from './pic.widget'
import progress from './progress.widget'
import qrCard from './qr-card.widget'
import quote from './quote.widget'
import readingTime from './reading-time.widget'
import repoCard from './repo-card.widget'
import result from './result.widget'
import reviewCard from './review-card.widget'
import split from './split.widget'
import status from './status.widget'
import stepper from './stepper.widget'
import tab from './tab.widget'
import taskList from './task-list.widget'
import timeline from './timeline.widget'
import tip from './tip.widget'
import videoCard from './video-card.widget'

// 新增组件：创建 xxx.widget.ts 并在此登记即可。
export const widgetModules: ContentWidgetModule[] = [
  alert,
  actionButton,
  linkCard,
  admonition,
  tip,
  quote,
  note,
  result,
  tab,
  folding,
  split,
  stepper,
  timeline,
  cardList,
  compare,
  copy,
  commandGroup,
  key,
  chat,
  pic,
  pdf,
  bilibili,
  progress,
  status,
  badge,
  button,
  taskList,
  emojiClock,
  blur,
  annotation,
  readingTime,
  fileTree,
  downloadCard,
  imageCompare,
  repoCard,
  reviewCard,
  changelog,
  audioCard,
  videoCard,
  apiCard,
  countdown,
  qrCard,
]
