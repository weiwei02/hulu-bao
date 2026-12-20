// 微信小游戏漫画场景版 · 第 1 话全量关卡与商店数据（坐标已对齐 bakery_scene_comic.jpg 真实插画位置）

const HAIR_OPTIONS = [
  { id: 'round', label: '圆顶' },
  { id: 'ponytail', label: '马尾' },
  { id: 'curly', label: '卷毛' },
  { id: 'cap', label: '报童帽' },
];

const OUTFIT_OPTIONS = [
  { id: 'sky', label: '天蓝', hex: '#5DADE2' },
  { id: 'mint', label: '薄荷', hex: '#58D68D' },
  { id: 'amber', label: '琥珀', hex: '#F5B041' },
  { id: 'berry', label: '莓果', hex: '#EC7063' },
];

const SIDE_CLIENTS = [
  {
    id: 'cafe_cat',
    name: '幸运猫咖啡店长',
    icon: '☕',
    rx: 0.22,
    ry: 0.68,
    task: '找回被风吹走的红茶菜单卡',
    doneMsg: '谢谢你！菜单卡找到啦 +50 金币',
    coins: 50,
  },
  {
    id: 'bakery_apprentice',
    name: '面包屋小徒弟',
    icon: '🥐',
    rx: 0.51,
    ry: 0.60,
    task: '把紫薯面粉袋送回操作台',
    doneMsg: '面粉袋归位啦！+60 金币',
    coins: 60,
  },
  {
    id: 'postman',
    name: '街口送信员',
    icon: '📮',
    rx: 0.87,
    ry: 0.64,
    task: '认出贴错的胡萝卜门牌贴纸',
    doneMsg: '眼真尖！门牌贴好啦 +50 金币',
    coins: 50,
  },
];

// 精确对齐 assets/images/bakery_scene_comic.jpg 中的真实绘制位置
const PHOTO_TARGETS = [
  {
    id: 'flour',
    label: '面粉小脚印',
    rx: 0.23,
    ry: 0.88,
    r: 0.11,
    minZoom: 1.2,
    isClue: true,
    msg: '咔嚓！地板上的面粉脚印已拍进证物袋！',
  },
  {
    id: 'ribbon',
    label: '掉落的蓝丝带',
    rx: 0.29,
    ry: 0.54,
    r: 0.095,
    minZoom: 1.3,
    isClue: true,
    msg: '咔嚓！挂在柜台边的蓝色丝带！',
  },
  {
    id: 'spoon',
    label: '紫薯泥小勺',
    rx: 0.56,
    ry: 0.51,
    r: 0.09,
    minZoom: 1.4,
    isClue: true,
    msg: '咔嚓！沾着紫薯泥的木勺子！',
  },
  {
    id: 'toast',
    label: '烤焦的吐司',
    rx: 0.75,
    ry: 0.15,
    r: 0.095,
    minZoom: 1.0,
    isClue: false,
    msg: '呼噜噜，那是烤炉顶上烤糊的吐司哦！',
  },
];

const SKETCH_SLOTS = [
  {
    id: 'headwear',
    title: '帽子或发饰',
    options: [
      { id: 'blue_hat', label: '蓝丝带小礼帽', correct: true, hint: '提示：看看证物袋里的蓝丝带' },
      { id: 'chef_hat', label: '白色高厨师帽', correct: false, wrongMsg: '呼噜，面包店长一直在柜台后面呢！' },
    ],
  },
  {
    id: 'bag',
    title: '随身物品',
    options: [
      { id: 'paper_bag', label: '沾面粉的牛皮纸袋', correct: true, hint: '提示：现场掉的是白白的面粉' },
      { id: 'empty_box', label: '干净的空铁盒', correct: false, wrongMsg: '空铁盒里什么面包屑都没有呀！' },
    ],
  },
];

const CHALLENGE_LOCK = {
  prompt: '面包盘原有 8 个胡萝卜面包，偷走后剩 3 个，拿走几个？',
  choices: ['4 个', '5 个', '6 个'],
  answerIdx: 1,
};

const MAZE_GRID = [
  '###########',
  '#S..#.....#',
  '#.#.#.###.#',
  '#.#...#...#',
  '#.###.#.#.#',
  '#...#.#.#.#',
  '###.#...#.#',
  '#.....#..G#',
  '###########',
];

const MAZE_W = 11;
const MAZE_H = 9;
const MAZE_START = { x: 1, y: 1 };
const MAZE_GOAL = { x: 9, y: 7 };

const MAZE_GIMMICKS = [
  { id: 'excavator_b', type: 'excavator', label: '挖机B', x: 5, y: 3, opens: 'gate_main' },
  { id: 'gate_main', type: 'gate', label: '铁门', x: 8, y: 7 },
  { id: 'lift_a', type: 'lift', label: '梯A', x: 1, y: 5, tx: 5, ty: 1 },
  { id: 'lift_c', type: 'lift', label: '梯C', x: 7, y: 3, tx: 9, ty: 5 },
];

const MAZE_ITEMS = [
  { id: 'pie_1', type: 'pie', label: '派', x: 2, y: 1, score: 400, coins: 10 },
  { id: 'pie_2', type: 'pie', label: '派', x: 6, y: 1, score: 400, coins: 10 },
  { id: 'mark_f', type: 'mark', label: '印', x: 4, y: 3, score: 800, coins: 25 },
  { id: 'mark_r1', type: 'mark', label: '印', x: 1, y: 3, score: 600, coins: 20 },
  { id: 'mark_r2', type: 'mark', label: '印', x: 5, y: 7, score: 600, coins: 20 },
  { id: 'mark_r3', type: 'mark', label: '印', x: 9, y: 2, score: 600, coins: 20 },
];

const NOTEBOOK_SHOP = [
  { id: 'card_pupu', cat: '角色卡', name: '呼噜宝经典卡', cost: 40 },
  { id: 'card_brown', cat: '角色卡', name: '布朗背带裤卡', cost: 40 },
  { id: 'card_phantom', cat: '稀有卡', name: '怪盗布噜预告卡', cost: 120 },
  { id: 'bgm_bakery', cat: 'BGM', name: '甜蜜面包屋圆舞曲', cost: 100 },
  { id: 'voice_pupu_01', cat: '语音', name: '“呼噜！我闻到了真相！”', cost: 80 },
  { id: 'voice_brown_01', cat: '语音', name: '“侦探先生，发现新脚印！”', cost: 80 },
];

module.exports = {
  HAIR_OPTIONS,
  OUTFIT_OPTIONS,
  SIDE_CLIENTS,
  PHOTO_TARGETS,
  SKETCH_SLOTS,
  CHALLENGE_LOCK,
  MAZE_GRID,
  MAZE_W,
  MAZE_H,
  MAZE_START,
  MAZE_GOAL,
  MAZE_GIMMICKS,
  MAZE_ITEMS,
  NOTEBOOK_SHOP,
};
