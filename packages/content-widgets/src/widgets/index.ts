import * as actionButton from "./action-button";
import * as linkCard from "./link-card";
import * as admonition from "./admonition";
import * as alert from "./alert";
import * as annotation from "./annotation";
import * as apiCard from "./api-card";
import * as audioCard from "./audio-card";
import * as badge from "./badge";
import * as bilibili from "./bilibili";
import * as blur from "./blur";
import * as button from "./button";
import * as cardList from "./card-list";
import * as changelog from "./changelog";
import * as chat from "./chat";
import * as commandGroup from "./command-group";
import * as compare from "./compare";
import * as copy from "./copy";
import * as countdown from "./countdown";
import * as downloadCard from "./download-card";
import * as emojiClock from "./emoji-clock";
import * as fileTree from "./file-tree";
import * as folding from "./folding";
import * as imageCompare from "./image-compare";
import * as key from "./key";
import * as note from "./note";
import * as pdf from "./pdf";
import * as pic from "./pic";
import * as progress from "./progress";
import * as qrCard from "./qr-card";
import * as quote from "./quote";
import * as readingTime from "./reading-time";
import * as repoCard from "./repo-card";
import * as result from "./result";
import * as reviewCard from "./review-card";
import * as split from "./split";
import * as status from "./status";
import * as stepper from "./stepper";
import * as tab from "./tab";
import * as taskList from "./task-list";
import * as timeline from "./timeline";
import * as tip from "./tip";
import * as videoCard from "./video-card";
import type { WidgetModule } from "./types";

// 顺序沿用历史挂载顺序，保证嵌套组件的捕获行为不变
export const widgets: WidgetModule[] = [
  alert,
  actionButton,
  linkCard,
  admonition,
  badge,
  button,
  tab,
  copy,
  folding,
  tip,
  blur,
  timeline,
  quote,
  chat,
  taskList,
  key,
  cardList,
  pdf,
  bilibili,
  pic,
  progress,
  emojiClock,
  status,
  annotation,
  commandGroup,
  result,
  readingTime,
  compare,
  split,
  stepper,
  note,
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
];
