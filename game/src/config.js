// Midnight Ramen — tuning, layout and words in one place.
// The playfield is a fixed 1280x480 logical area (wide cinematic shot of the shop);
// the renderer scales it to the window, so no rule depends on the screen size.
export const FIELD = { width: 1280, height: 480 };

export const FONT = '"Noto Sans CJK SC", system-ui, -apple-system, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif';

export const PALETTE = {
  backdrop: '#0b0e1a',
  panel: 'rgba(12, 10, 18, 0.82)',
  panelEdge: '#e8a94e',
  text: '#f5ead2',
  muted: '#c9b48a',
  gold: '#f2c94c',
  goldSoft: 'rgba(242, 201, 76, 0.85)',
  dim: 'rgba(8, 8, 16, 0.55)',
};

// Hotspots are ellipses on the painted scene (1280x480 space).
// Pot: the steaming pot on the stove, left. Radio: the old set on the shelf, right.
// Cat: the ginger cat on the counter. Chef: the man behind the counter (serve spot).
export const HOTSPOTS = {
  pot: { id: 'pot', cx: 185, cy: 320, rx: 155, ry: 62, label: '热气腾腾的锅' },
  radio: { id: 'radio', cx: 1180, cy: 230, rx: 98, ry: 58, label: '旧收音机' },
  cat: { id: 'cat', cx: 780, cy: 322, rx: 122, ry: 66, label: '打盹的猫' },
  chef: { id: 'chef', cx: 580, cy: 168, rx: 148, ry: 112, label: '面馆老板' },
};

// Inventory: exactly two objects, as the bounty asks.
export const ITEMS = [
  { id: 'chopsticks', name: '筷子', hint: '一双木筷子' },
  { id: 'ticket', name: '车票', hint: '末班车车票 · 2:15' },
];

// Every line the game ever says. Short, so it stays legible on a 1280x480 frame.
export const LINES = {
  start: { who: '老陈', text: '深夜两点，面馆还亮着灯。最后一碗面，等一位客人。' },
  potNeed: { who: '你', text: '面在锅里翻滚。先拿起筷子，再来捞面。' },
  pot: { who: '老陈', text: '面好了，热气腾腾。筷子拿稳，别烫着。' },
  radio: { who: '收音机', text: '沙沙……一首老歌慢慢流出来，猫醒了。' },
  cat: { who: '猫', text: '猫睁开眼睛，尾巴轻轻一摆：末班车要来啦。' },
  ticket: { who: '你', text: '末班车 2:15 分，别误了。' },
  chefWait: { who: '老陈', text: '别急，先让这屋子醒过来：面、歌、猫，一样都不能少。' },
  serve: { who: '老陈', text: '趁热吃。吃完这碗，末班车还等着你呢。' },
};

export const TITLE = {
  main: '午夜面馆',
  sub: 'MIDNIGHT RAMEN · 2 AM',
  prompt: '点击开始',
  hint: '鼠标点击 · 找到三处可以碰的东西',
};

export const ENDING = {
  main: '谢谢光临',
  sub: '一碗热面，一个雨夜，一趟末班车。',
  prompt: '点击重新开始',
};
