import type { CharacterSpriteKey } from './ComicAssets';

export interface CharacterProfile {
  id: string;
  name: string;
  role: string;
  sprite: CharacterSpriteKey;
  badge: string;
  trait: string;
}

export const CHARACTER_CATALOG: CharacterProfile[] = [
  {
    "id": "char_pupu",
    "name": "呼噜宝侦探",
    "role": "主角侦探",
    "sprite": "char_pupu",
    "badge": "#E8A838",
    "trait": "冷静敏锐、爱吃红薯派、关键时刻会用噗噗绝技"
  },
  {
    "id": "char_brown",
    "name": "小熊布朗",
    "role": "侦探助手",
    "sprite": "char_brown",
    "badge": "#9C6B3B",
    "trait": "随身带案件笔记本、负责记录证言与时间线"
  },
  {
    "id": "char_police",
    "name": "汪汪警官",
    "role": "小镇警官",
    "sprite": "char_police",
    "badge": "#3B74C4",
    "trait": "热血正直、负责封锁现场与核对巡逻记录"
  },
  {
    "id": "char_thief",
    "name": "怪盗 U",
    "role": "神秘怪盗",
    "sprite": "char_thief",
    "badge": "#6B42A8",
    "trait": "戴礼帽穿紫披风、擅长变装与预告函、总爱炫耀技巧"
  },
  {
    "id": "char_baker",
    "name": "斗牛犬老板",
    "role": "胡萝卜面包屋店主",
    "sprite": "char_baker",
    "badge": "#C87D44",
    "trait": "烘焙高手、围裙常沾面粉、极其珍惜招牌红薯派"
  },
  {
    "id": "char_apprentice",
    "name": "见习助手豆豆",
    "role": "摄影小记者",
    "sprite": "char_apprentice",
    "badge": "#5CA86E",
    "trait": "背着小相机四处抓拍、偶尔粗心弄乱现场"
  },
  {
    "id": "npc_owl",
    "name": "猫头鹰馆长",
    "role": "绿叶博物馆馆长",
    "sprite": "char_baker",
    "badge": "#5E6B8A",
    "trait": "戴圆框眼镜、对文物年代和展柜钥匙极为熟悉"
  },
  {
    "id": "npc_rabbit",
    "name": "垂耳兔甜点师",
    "role": "糖果工坊主厨",
    "sprite": "char_apprentice",
    "badge": "#E88AA8",
    "trait": "擅长裱花与水果塔、随身带草莓香精小瓶"
  },
  {
    "id": "npc_fox",
    "name": "红狐魔术师",
    "role": "街头魔术演员",
    "sprite": "char_thief",
    "badge": "#D45D3A",
    "trait": "擅长障眼法与丝巾魔术、袖口常藏闪光纸屑"
  },
  {
    "id": "npc_hippo",
    "name": "河马列车长",
    "role": "彩虹号列车长",
    "sprite": "char_baker",
    "badge": "#64829C",
    "trait": "守时严谨、口袋里挂着黄铜怀表与检票钳"
  },
  {
    "id": "npc_goat",
    "name": "山羊老教授",
    "role": "天文台与历史学者",
    "sprite": "char_brown",
    "badge": "#8E8B7A",
    "trait": "蓄着白胡子、喜欢用放大镜研究星图与古籍"
  },
  {
    "id": "npc_penguin",
    "name": "企鹅邮差",
    "role": "小镇快递员",
    "sprite": "char_police",
    "badge": "#3B92B8",
    "trait": "走起路来摇摇摆摆、记得每家每户的投递时刻"
  },
  {
    "id": "npc_squirrel",
    "name": "松鼠钟表匠",
    "role": "老街钟表店主",
    "sprite": "char_brown",
    "badge": "#B86B2B",
    "trait": "手指灵巧、常携带精密螺丝刀与齿轮润滑油"
  },
  {
    "id": "npc_hedgehog",
    "name": "刺猬花艺师",
    "role": "向日葵花店主",
    "sprite": "char_apprentice",
    "badge": "#599E52",
    "trait": "衣服常沾花粉与湿润泥土、熟悉各类植物花期"
  },
  {
    "id": "npc_raccoon",
    "name": "浣熊夜班保安",
    "role": "商场与博物馆保安",
    "sprite": "char_police",
    "badge": "#5D6670",
    "trait": "负责夜班巡逻、手电筒不离身、爱喝热可可"
  },
  {
    "id": "npc_koala",
    "name": "考拉管理员",
    "role": "小镇图书馆馆员",
    "sprite": "char_brown",
    "badge": "#7D8C78",
    "trait": "说话轻声细语、对借书卡登记时间一清二楚"
  },
  {
    "id": "npc_shiba",
    "name": "柴犬体育老师",
    "role": "绿叶小学老师",
    "sprite": "char_police",
    "badge": "#D48B36",
    "trait": "脖挂银色口哨、穿运动鞋、熟悉操场每个角落"
  },
  {
    "id": "npc_zebra",
    "name": "斑马检票员",
    "role": "游乐园入口检票员",
    "sprite": "char_police",
    "badge": "#4E5460",
    "trait": "目光犀利、能记住每位入园游客的手环颜色"
  },
  {
    "id": "npc_otter",
    "name": "水獭船长",
    "role": "海风港口渡轮船长",
    "sprite": "char_baker",
    "badge": "#3C8DAD",
    "trait": "常年戴水手帽、鞋底总沾着细海沙与贝壳碎"
  },
  {
    "id": "npc_parrot",
    "name": "鹦鹉主持人",
    "role": "小镇舞台司仪",
    "sprite": "char_apprentice",
    "badge": "#D84E5A",
    "trait": "嗓门洪亮、羽毛鲜艳、总爱在后台彩排台词"
  },
  {
    "id": "npc_panda",
    "name": "熊猫大厨",
    "role": "温泉旅馆主厨",
    "sprite": "char_baker",
    "badge": "#454A52",
    "trait": "擅长竹筒饭与热汤、腰间别着竹制调味勺"
  },
  {
    "id": "npc_deer",
    "name": "梅花鹿画家",
    "role": "美术馆驻场画家",
    "sprite": "char_apprentice",
    "badge": "#C68B59",
    "trait": "指尖常沾水彩颜料、背着木制写生画板"
  },
  {
    "id": "npc_turtle",
    "name": "乌龟古董商",
    "role": "老街藏品收藏家",
    "sprite": "char_brown",
    "badge": "#5A8A68",
    "trait": "行动稳重、随身带着绒布手套与古董放大镜"
  },
  {
    "id": "npc_tanuki",
    "name": "狸猫道具师",
    "role": "马戏团机关设计师",
    "sprite": "char_thief",
    "badge": "#8C6239",
    "trait": "擅长制作假箱子、弹簧机关和舞台烟雾弹"
  },
  {
    "id": "npc_ferret",
    "name": "雪貂音乐家",
    "role": "交响乐团小提琴手",
    "sprite": "char_apprentice",
    "badge": "#7B68AE",
    "trait": "常带松香粉与乐谱夹、听觉极其敏锐"
  },
  {
    "id": "npc_chief",
    "name": "马尔济斯局长",
    "role": "警局总负责人",
    "sprite": "char_police",
    "badge": "#C8A438",
    "trait": "沉稳威严、负责发布高危案件通缉与嘉奖"
  },
  {
    "id": "npc_polar_bear",
    "name": "北极熊冰雕师",
    "role": "雪山冰雕节主师",
    "sprite": "char_baker",
    "badge": "#6BAED6",
    "trait": "力大心细、随身带冰凿与保温手套、对冰块纹路了如指掌"
  },
  {
    "id": "npc_sloth",
    "name": "树懒茶农",
    "role": "竹林茶庄庄主",
    "sprite": "char_brown",
    "badge": "#6E9F68",
    "trait": "说话慢条斯理、熟悉每批茶叶的烘焙火候与茶仓湿度"
  },
  {
    "id": "npc_firefly",
    "name": "萤火虫灯光师",
    "role": "电影片场灯光总监",
    "sprite": "char_apprentice",
    "badge": "#E8C547",
    "trait": "腰间挂满滤光片与测光表、对光影角度极其敏感"
  },
  {
    "id": "npc_camel",
    "name": "骆驼沙海向导",
    "role": "沙漠绿洲向导",
    "sprite": "char_brown",
    "badge": "#C9985A",
    "trait": "熟悉星辰方位与绿洲水源、背包里总备着铜质指南针"
  },
  {
    "id": "npc_octopus",
    "name": "章鱼海洋研究员",
    "role": "科考船首席研究员",
    "sprite": "char_police",
    "badge": "#3C7D9B",
    "trait": "能同时操作多台声呐与采样仪、记录本字迹工整"
  },
  {
    "id": "npc_elk",
    "name": "麋鹿雪山护林员",
    "role": "森林与动物保育员",
    "sprite": "char_police",
    "badge": "#7B6B4F",
    "trait": "脚穿防滑雪鞋、熟悉每条巡山路线与野生动物足迹"
  },
  {
    "id": "npc_chameleon",
    "name": "变色龙电影导演",
    "role": "影视片场与马戏导演",
    "sprite": "char_thief",
    "badge": "#6B8E5C",
    "trait": "爱戴贝雷帽拿场记板、擅长色彩伪装与镜头调度"
  },
  {
    "id": "npc_mouse",
    "name": "小白鼠实验员",
    "role": "创客工坊与生态员",
    "sprite": "char_apprentice",
    "badge": "#8E9AAF",
    "trait": "戴护目镜穿白大褂、擅长记录电路与温控实验数据"
  }
];

export function getCharacterProfile(id: string): CharacterProfile {
  return CHARACTER_CATALOG.find((c) => c.id === id) || CHARACTER_CATALOG[0];
}
