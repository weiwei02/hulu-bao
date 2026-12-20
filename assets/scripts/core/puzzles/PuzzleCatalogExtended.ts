// Extended 70-Game Brain-Training Puzzle Module (#31..#100) for 《呼噜宝侦探》
// Pure TypeScript (zero Cocos dependency) — runs identically in Cocos Creator 3.8.3 & Node E2E tests.
// Combined with core 30 puzzles in PuzzleCatalog.ts => 100 distinct interactive games across 6 categories!

import type {
  PuzzleAction,
  PuzzleCategory,
  PuzzleInstance,
  PuzzleMeta,
  PuzzleStepResult,
} from '../PuzzleCatalog';

export type ExtendedPuzzleType =
  // observation (+12 => 17 total)
  | 'silhouette_overlap' | 'pixel_zoom_guess' | 'color_hue_sort' | 'rotated_twin_find'
  | 'missing_piece_spot' | 'crowd_symbol_tally' | 'mirror_mismatch' | 'texture_zoom_pair'
  | 'camo_letter_hunt' | 'clock_hand_diff' | 'layer_order_peek' | 'dot_cluster_dense'
  // memory (+12 => 17 total)
  | 'grocery_basket_mem' | 'grid_path_flash' | 'seat_swap_recall' | 'desk_change_spot'
  | 'reverse_digit_echo' | 'color_dot_matrix' | 'story_order_flash' | 'pair_code_vault'
  | 'blink_count_track' | 'moving_cup_track' | 'emoji_state_change' | 'shape_stack_echo'
  // logic (+12 => 17 total)
  | 'relay_chain_on' | 'clue_lineup_sort' | 'alibi_conflict' | 'venn_zone_place'
  | 'pipe_flow_connect' | 'weight_sort_beam' | 'rule_machine_io' | 'knight_hop_check'
  | 'color_constraint_map' | 'matchstick_eq_fix' | 'symbol_cipher_key' | 'gear_turn_sense'
  // spatial (+12 => 17 total)
  | 'cube_net_fold' | 'pattern_reflect' | 'top_view_blueprint' | 'slide_block_escape'
  | 'polyomino_fit_box' | 'paper_punch_unfold' | 'compass_turn_walk' | 'corner_rotate_tile'
  | 'wire_untangle_node' | 'shadow_angle_cast' | 'grid_area_shade' | 'mirror_laser_bounce'
  // math (+11 => 16 total)
  | 'number_pyramid_sum' | 'fraction_bar_match' | 'coin_change_exact' | 'magic_grid_line'
  | 'clock_elapsed_jump' | 'factor_bubble_pick' | 'operator_bridge_eq' | 'ratio_juice_mix'
  | 'perimeter_fence_len' | 'average_balance_bar' | 'prime_path_step'
  // reaction (+11 => 16 total)
  | 'speed_pair_tap' | 'direction_arrow_flip' | 'odd_word_flash' | 'quick_vowel_pick'
  | 'traffic_signal_go' | 'animal_habitat_sort' | 'temp_hot_cold_tap' | 'shape_color_switch'
  | 'rhythm_count_tap' | 'true_false_sprint' | 'badge_stamp_catch';

export type ExtendedArchetype =
  | 'pair_match'
  | 'sequence_order'
  | 'toggle_matrix'
  | 'path_grid'
  | 'water_jug'
  | 'hanoi_tower'
  | 'one_stroke'
  | 'nonogram'
  | 'lights_out'
  | 'sliding_puzzle'
  | 'visual_board_pick'
  | 'tally_counter'
  | 'keypad_solve'
  | 'coin_builder'
  | 'bubble_pop'
  | 'operator_slots'
  | 'memory_spot'
  | 'spatial_interactive';

export interface ExtendedPuzzleMeta extends PuzzleMeta {
  type: ExtendedPuzzleType;
  archetype: ExtendedArchetype;
}

const CAT_LABELS: Record<PuzzleCategory, string> = {
  observation: '观察专注',
  memory: '超级记忆',
  logic: '逻辑推理',
  spatial: '空间机关',
  math: '趣味数学',
  reaction: '分类反应',
};

function makeExtMeta(
  index: number,
  type: ExtendedPuzzleType,
  title: string,
  category: PuzzleCategory,
  archetype: ExtendedArchetype,
  timeLimitSec: number,
  maxMistakes: number,
  ipFlavor: string,
  howToPlay: string
): ExtendedPuzzleMeta {
  return {
    type,
    index,
    title,
    category,
    categoryLabel: CAT_LABELS[category],
    timeLimitSec,
    maxMistakes,
    ipFlavor,
    howToPlay,
    archetype,
  };
}

export const EXTENDED_PUZZLE_CATALOG: ExtendedPuzzleMeta[] = [
  // ==================== observation (+12, #31..#42) ====================
  makeExtMeta(31, 'silhouette_overlap', '数织剪影谜', 'observation', 'nonogram', 75, 0, '根据行列数字线索还原灯箱上的证物剪影', '点击方格填色，让每行每列连续黑格数与提示一致！'),
  makeExtMeta(32, 'pixel_zoom_guess', '像素放大镜', 'observation', 'visual_board_pick', 34, 3, '豆豆拍到了模糊放大的局部特写', '观察放大像素画板，点击证物架上对应的实物！'),
  makeExtMeta(33, 'color_hue_sort', '渐变色阶排', 'observation', 'sequence_order', 42, 3, '颜料瓶标签被撕掉，按深浅重新归档', '按颜色由浅到深依次点击排序！'),
  makeExtMeta(34, 'rotated_twin_find', '旋转找双胞', 'observation', 'visual_board_pick', 36, 3, '印章被旋转了角度，小心镜像假货', '在下方印章盘中直接点出旋转后完全重合的双胞图！'),
  makeExtMeta(35, 'missing_piece_spot', '缺块拼图眼', 'observation', 'visual_board_pick', 36, 3, '古籍书页被裁走了一小块花纹', '观察上方花纹缺口，点击最吻合的色块补丁！'),
  makeExtMeta(36, 'crowd_symbol_tally', '符号人群点', 'observation', 'tally_counter', 38, 3, '帮小熊布朗快速清点人群里的可疑符号', '数清上方符号阵中的目标个数，拨动计数器并确认！'),
  makeExtMeta(37, 'mirror_mismatch', '镜中找破绽', 'observation', 'toggle_matrix', 46, 3, '镜子里的房间和原图好像有一处不对', '点亮矩阵里标注为破绽的全部目标格！'),
  makeExtMeta(38, 'texture_zoom_pair', '纹理解谜对', 'observation', 'pair_match', 44, 3, '用放大镜比对现场纤维与材质', '把左侧材质描述和右侧对应证物配成对！'),
  makeExtMeta(39, 'camo_letter_hunt', '迷彩字母寻', 'observation', 'visual_board_pick', 34, 3, '预告函把暗号字母藏在迷彩底纹里', '直接在 4×4 迷彩格阵中点出隐藏的暗号字母！'),
  makeExtMeta(40, 'clock_hand_diff', '钟表找偏差', 'observation', 'visual_board_pick', 36, 3, '车站里有一只闹钟被偷偷拨慢了几分钟', '直接点击表盘阵中指针时刻与众不同的那只闹钟！'),
  makeExtMeta(41, 'layer_order_peek', '叠层透视眼', 'observation', 'sequence_order', 42, 3, '案卷上的彩色便签一张压一张', '按从最底层到最顶层的顺序依次点击！'),
  makeExtMeta(42, 'dot_cluster_dense', '密集点阵辨', 'observation', 'visual_board_pick', 32, 3, '快速估数哪一组足迹点阵数量更多', '直接点击圆点最密集的那一块点阵托盘！'),

  // ==================== memory (+12, #43..#54) ====================
  makeExtMeta(43, 'grocery_basket_mem', '购物篮速记', 'memory', 'memory_spot', 44, 3, '帮斗牛犬老板核对刚才采购的原料', '记住购物篮里的原料，在货架上点出清单物品！'),
  makeExtMeta(44, 'grid_path_flash', '闪光路径记', 'memory', 'path_grid', 46, 3, '夜光粉在走廊地上标出了逃跑方向', '按刚才记忆的路线提示点出终点位置！'),
  makeExtMeta(45, 'seat_swap_recall', '换座记忆王', 'memory', 'pair_match', 46, 3, '小动物们换了座位，还原它们原本的编号', '把左侧小动物和右侧对应原座位配对！'),
  makeExtMeta(46, 'desk_change_spot', '书桌变样记', 'memory', 'memory_spot', 42, 3, '呼噜宝转身泡茶，书桌被悄悄动了手脚', '记住桌上的证物，直接点出被悄悄调包的那一件！'),
  makeExtMeta(47, 'reverse_digit_echo', '倒背数字号', 'memory', 'keypad_solve', 42, 3, '密码本倒着念才是真正的开门暗号', '用右侧数字键盘把暗号串从后往前倒序敲出来！'),
  makeExtMeta(48, 'color_dot_matrix', '彩点快照阵', 'memory', 'toggle_matrix', 48, 3, '密码灯阵只闪亮了一瞬间', '根据坐标提示点亮全部彩点位置！'),
  makeExtMeta(49, 'story_order_flash', '连环画记忆', 'memory', 'sequence_order', 46, 3, '把被风吹乱的案发连环画排回先后顺序', '按剧情发生先后依次点击全部卡片！'),
  makeExtMeta(50, 'pair_code_vault', '密语配对库', 'memory', 'pair_match', 46, 3, '根据密语对照表迅速解码四组代号', '把左侧暗号符号和右侧对应数字连起来！'),
  makeExtMeta(51, 'blink_count_track', '闪烁计数记', 'memory', 'tally_counter', 40, 3, '灯塔蓝灯刚才发出了几声求救信号？', '数清信号灯带里蓝灯的闪烁次数，拨动计数器确认！'),
  makeExtMeta(52, 'moving_cup_track', '葫芦藏宝珠', 'memory', 'memory_spot', 38, 3, '魔术师飞快交换倒扣的木杯', '追踪换位路线，直接点击藏有宝珠的那只木杯！'),
  makeExtMeta(53, 'emoji_state_change', '表情变身记', 'memory', 'memory_spot', 40, 3, '合影里有一位嘉宾悄悄换了表情', '对比前后合影，直接点击表情发生变化的那位角色！'),
  makeExtMeta(54, 'shape_stack_echo', '汉诺塔移盘', 'memory', 'hanoi_tower', 75, 0, '经典智力游戏：大盘不能压在小盘上', '将左侧全部圆盘按顺序搬到最右侧柱子上！'),

  // ==================== logic (+12, #55..#66) ====================
  makeExtMeta(55, 'relay_chain_on', '继电连锁开', 'logic', 'toggle_matrix', 50, 4, '按顺序打开继电器才能恢复全馆供电', '点亮全部标有 ★ 的关键供电格！'),
  makeExtMeta(56, 'clue_lineup_sort', '线索排队局', 'logic', 'sequence_order', 52, 3, '根据目击者的先后证言排好进场队伍', '按线索推理出的前后顺序点击人物！'),
  makeExtMeta(57, 'alibi_conflict', '口供矛盾破', 'logic', 'spatial_interactive', 55, 2, '两份口供互相矛盾，只有一人说了实话', '比对上方铁证卡，点击矛盾证言盖上「破绽」章！'),
  makeExtMeta(58, 'venn_zone_place', '维恩圈归类', 'logic', 'pair_match', 48, 3, '用集合圈把混合证物准确分类入库', '把左侧证物和右侧所属集合分区连起来！'),
  makeExtMeta(59, 'pipe_flow_connect', '水管通通乐', 'logic', 'path_grid', 52, 3, '水渠闸口改道，推算水流最终出口', '按水流转向指令点出最终灌溉格！'),
  makeExtMeta(60, 'weight_sort_beam', '轻重排序秤', 'logic', 'sequence_order', 50, 3, '根据三组天平结果排出证物重量顺序', '按从最轻到最重的顺序依次点击！'),
  makeExtMeta(61, 'rule_machine_io', '神秘规则机', 'logic', 'keypad_solve', 48, 3, '观察创客工坊的自动转换机规律', '推算转换规律，用数字键盘输入最终输出值！'),
  makeExtMeta(62, 'knight_hop_check', '一笔画连线', 'logic', 'one_stroke', 60, 0, '经典欧拉通路：每条路径只能走一次', '从发光起点出发，一笔不重复地走完所有连线！'),
  makeExtMeta(63, 'color_constraint_map', '地图巧染色', 'logic', 'toggle_matrix', 52, 4, '给绿叶镇四个分区做互不重复的标记', '点亮所有需要涂色的重点区域格！'),
  makeExtMeta(64, 'matchstick_eq_fix', '火柴改算式', 'logic', 'operator_slots', 48, 3, '移动一根小木棒就能把假账单改回真算式', '点击算式槽位切换火柴数字/符号，让等式成立！'),
  makeExtMeta(65, 'symbol_cipher_key', '图形密码本', 'logic', 'keypad_solve', 48, 3, '怪盗 U 用三角和方框隐藏了保险箱数字', '联立上方图形等式，用数字键盘敲出问号密码！'),
  makeExtMeta(66, 'gear_turn_sense', '齿轮传动力', 'logic', 'spatial_interactive', 42, 3, '钟表店长问：最后一个大齿轮往哪转？', '观察啮合齿轮链，点击切换末轮转向并启动验证！'),

  // ==================== spatial (+12, #67..#78) ====================
  makeExtMeta(67, 'cube_net_fold', '纸盒折叠术', 'spatial', 'spatial_interactive', 48, 3, '把摊开的证物盒纸板在脑海里折成立方体', '直接在十字展开图上点出与金色高亮面相对的面！'),
  makeExtMeta(68, 'pattern_reflect', '花砖对折绘', 'spatial', 'toggle_matrix', 52, 4, '按上下对折的规律修复古宅地砖', '点亮上下对称镜像所需的全部目标格！'),
  makeExtMeta(69, 'top_view_blueprint', '俯视图找茬', 'spatial', 'spatial_interactive', 48, 3, '无人机从高空俯拍到了积木雕塑', '观察积木立体塔，点击正上方俯视轮廓蓝图！'),
  makeExtMeta(70, 'slide_block_escape', '滑块出迷阵', 'spatial', 'path_grid', 52, 3, '沿着空位滑道推演金色箱子的出口位置', '按滑动指令算出箱子停下的最终格！'),
  makeExtMeta(71, 'polyomino_fit_box', '方块填满盒', 'spatial', 'spatial_interactive', 46, 3, '收纳盒还差最后一块拼图就能严丝合缝', '直接点击 3×3 盒中的空白格，把缺口严丝合缝填满！'),
  makeExtMeta(72, 'paper_punch_unfold', '折纸打孔猜', 'spatial', 'tally_counter', 46, 3, '纸张对折后打孔，展开会有几个圆孔？', '看清折纸打孔图示，拨动计数器提交展开后的总孔数！'),
  makeExtMeta(73, 'compass_turn_walk', '指南针寻宝', 'spatial', 'path_grid', 48, 3, '跟着沙漠向导的罗盘方位找绿洲宝藏', '按东西南北指令点出宝藏所在格！'),
  makeExtMeta(74, 'corner_rotate_tile', '转角拼图阵', 'spatial', 'toggle_matrix', 50, 4, '把需要旋转校准的转角瓦片全部标记出来', '点亮所有标为「待旋转」的机关格！'),
  makeExtMeta(75, 'wire_untangle_node', '线结巧解开', 'spatial', 'pair_match', 48, 3, '理清配电箱里缠在一起的四组接线', '把左侧端口和右侧对应目的地连起来！'),
  makeExtMeta(76, 'shadow_angle_cast', '阳光投影角', 'spatial', 'spatial_interactive', 44, 3, '下午太阳偏西，旗杆的影子朝哪边拉长？', '观察太阳方位，点击罗盘上正确的影子朝向！'),
  makeExtMeta(77, 'grid_area_shade', '网格涂面积', 'spatial', 'toggle_matrix', 48, 4, '在草图网格上圈出案发占用的精确面积', '按坐标范围点亮全部目标面积格！'),
  makeExtMeta(78, 'mirror_laser_bounce', '激光反射镜', 'spatial', 'path_grid', 50, 3, '推演光束经过平面镜反射后的命中点', '沿着反射路线指令点出最终靶心格！'),

  // ==================== math (+11, #79..#89) ====================
  makeExtMeta(79, 'number_pyramid_sum', '数字金字塔', 'math', 'keypad_solve', 46, 3, '每一块砖等于下面两块砖数字之和', '逐层心算金字塔顶端砖块，用键盘输入答案！'),
  makeExtMeta(80, 'fraction_bar_match', '分数彩条配', 'math', 'spatial_interactive', 46, 3, '切分红薯派时也要讲究公平的等值分数', '点击下方分段彩条涂色，拼出与上方等值的分数！'),
  makeExtMeta(81, 'coin_change_exact', '零钱巧凑整', 'math', 'coin_builder', 46, 3, '帮面包屋用最少枚硬币刚好找零', '点击 5元/2元/1元 硬币放进托盘，用最少枚凑够目标！'),
  makeExtMeta(82, 'magic_grid_line', '数字华容道', 'math', 'sliding_puzzle', 75, 0, '经典智力游戏：3×3 数字拼块滑动还原', '点击空格旁的方块，把 1~8 按顺序归位！'),
  makeExtMeta(83, 'clock_elapsed_jump', '时光计算器', 'math', 'tally_counter', 46, 3, '核对列车出发到抵达究竟经过几分钟', '看两只表盘的起止时刻，拨动分钟表盘并确认！'),
  makeExtMeta(84, 'factor_bubble_pick', '因数泡泡抓', 'math', 'bubble_pop', 44, 3, '只有能整除宝箱编号的数才是真钥匙', '戳破泡泡墙里全部能整除目标数的因数泡泡！'),
  makeExtMeta(85, 'operator_bridge_eq', '符号搭算桥', 'math', 'operator_slots', 46, 3, '把四则运算符号填进金库锁的空槽里', '点击空槽填入 + − × 符号，让算式两边相等！'),
  makeExtMeta(86, 'ratio_juice_mix', '量杯倒水谜', 'math', 'water_jug', 60, 0, '经典智力游戏：只有两个无刻度量杯', '装满、倒空或互相倾倒，准确量出目标升数！'),
  makeExtMeta(87, 'perimeter_fence_len', '栅栏算周长', 'math', 'tally_counter', 46, 3, '帮风车牧场计算围一圈木栅栏的总长度', '看清牧场长宽尺寸，拨动米数计数器并确认！'),
  makeExtMeta(88, 'average_balance_bar', '均分平衡柱', 'math', 'tally_counter', 46, 3, '把几袋红薯均匀分装成同样重的几份', '观察三根柱子高度，调节均分高度线到平均值！'),
  makeExtMeta(89, 'prime_path_step', '质数跳格子', 'math', 'bubble_pop', 44, 3, '秘密通道只认质数门牌号的脚印', '戳破泡泡阵里所有的质数门牌即可开门！'),

  // ==================== reaction (+11, #90..#100) ====================
  makeExtMeta(90, 'speed_pair_tap', '极速装备配', 'reaction', 'pair_match', 36, 3, '出发抓怪盗前 30 秒配齐全部装备', '快速将左侧侦探道具与右侧用途连线！'),
  makeExtMeta(91, 'direction_arrow_flip', '反向指路牌', 'reaction', 'spatial_interactive', 34, 3, '小心！怪盗把路标画成了相反方向', '迅速按下方向十字键中与路标「相反」的方向！'),
  makeExtMeta(92, 'odd_word_flash', '快闪找异类', 'reaction', 'visual_board_pick', 34, 3, '在九宫格词卡中抓出混入的外来词', '飞快点出 3×3 网格里唯一不同类别的那张词卡！'),
  makeExtMeta(93, 'quick_vowel_pick', '元音字母抓', 'reaction', 'bubble_pop', 36, 3, '密电本只保留英语元音字母 A/E/I/O/U', '快速戳破字母阵里所有的元音字母泡泡！'),
  makeExtMeta(94, 'traffic_signal_go', '信号灯连动', 'reaction', 'lights_out', 75, 0, '经典点灯谜题：点一盏翻转十字相邻灯', '让 3×3 全部信号灯亮成绿色即可通行！'),
  makeExtMeta(95, 'animal_habitat_sort', '栖息地速配', 'reaction', 'pair_match', 38, 3, '把动物伙伴安全送回各自的家园', '将左侧动物和右侧栖息地一一配对！'),
  makeExtMeta(96, 'temp_hot_cold_tap', '冷暖排排坐', 'reaction', 'sequence_order', 36, 3, '气象站急报！把气温从低到高火速排序', '按温度从最冷到最热依次点击卡片！'),
  makeExtMeta(97, 'shape_color_switch', '双规快切换', 'reaction', 'visual_board_pick', 34, 3, '看清顶部指令：这一秒比颜色还是比边数？', '按顶部规则直接点击下方对应的几何图形卡！'),
  makeExtMeta(98, 'rhythm_count_tap', '节拍数声响', 'reaction', 'tally_counter', 36, 3, '音乐村暗号藏在快慢鼓点总数里', '看清两段鼓点节拍，敲击节拍计数器提交总数！'),
  makeExtMeta(99, 'true_false_sprint', '真伪快判官', 'reaction', 'spatial_interactive', 32, 3, '限时快答！用科学常识辨别真假说法', '果断拍下绿色「正确 ✓」或红色「错误 ✕」抢答键！'),
  makeExtMeta(100, 'badge_stamp_catch', '百案勋章章', 'reaction', 'toggle_matrix', 40, 3, '绿叶镇百案纪念杯最后一道盖章测试', '按编号坐标快速点亮全部纪念勋章格！'),
];

const EXTENDED_META_MAP: Record<string, ExtendedPuzzleMeta> = {};
for (const m of EXTENDED_PUZZLE_CATALOG) EXTENDED_META_MAP[m.type] = m;

export function isExtendedPuzzleType(type: string): type is ExtendedPuzzleType {
  return Boolean(EXTENDED_META_MAP[type]);
}

export function getExtendedPuzzleMeta(type: string): ExtendedPuzzleMeta | undefined {
  return EXTENDED_META_MAP[type];
}

function rInt(rng: () => number, min: number, max: number): number {
  return min + Math.floor(rng() * (max - min + 1));
}

function shuffle<T>(arr: readonly T[], rng: () => number): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// ============================================================
// Builders for 8 New Classic Interactive Archetypes
// ============================================================

function buildVisualBoardRound(type: ExtendedPuzzleType, rng: () => number, diff: number): any {
  switch (type) {
    case 'pixel_zoom_guess': {
      const items = [
        { key: 'pie', label: '红薯派', pixels: ['#E8A844', '#E8A844', '#9448B6', '#E8A844', '#9448B6', '#9448B6', '#FFE096', '#9448B6', '#E8A844'] },
        { key: 'carrot', label: '胡萝卜', pixels: ['#4AB256', '#4AB256', '#4AB256', '#F2862C', '#F2862C', '#F2862C', '#FFF5E2', '#F2862C', '#FFF5E2'] },
        { key: 'crown', label: '金皇冠', pixels: ['#F6C63A', '#FFF5E2', '#F6C63A', '#F6C63A', '#E04458', '#F6C63A', '#F6C63A', '#F6C63A', '#F6C63A'] },
        { key: 'ribbon', label: '蓝丝带', pixels: ['#4A96E8', '#FFF5E2', '#4A96E8', '#4A96E8', '#2C6CC2', '#4A96E8', '#4A96E8', '#FFF5E2', '#4A96E8'] },
      ];
      const target = items[rInt(rng, 0, items.length - 1)];
      const tiles = shuffle(items, rng);
      return {
        mode: 'pixel_zoom',
        prompt: '放大像素取样图，点击对应的证物图标：',
        pixels: target.pixels,
        tiles: tiles.map((t) => ({ icon: t.key, label: t.label })),
        answerIdx: tiles.findIndex((t) => t.key === target.key),
      };
    }
    case 'rotated_twin_find': {
      const icons = ['key', 'magnifier', 'carrot', 'crown'];
      const icon = icons[rInt(rng, 0, icons.length - 1)];
      const baseRot = [0, 90, 180, 270][rInt(rng, 0, 3)];
      const targetRot = (baseRot + 90 * rInt(rng, 1, 3)) % 360;
      const cards = shuffle([
        { icon, rot: targetRot, mirror: false, ok: true },
        { icon, rot: baseRot, mirror: true, ok: false },
        { icon, rot: (baseRot + 90) % 360, mirror: true, ok: false },
        { icon, rot: (baseRot + 180) % 360, mirror: true, ok: false },
      ], rng);
      return {
        mode: 'rotated_twin',
        prompt: '找出真正「旋转」得到的双胞图（排除镜像翻转假货）！',
        baseIcon: icon,
        baseRot,
        cards,
        answerIdx: cards.findIndex((c) => c.ok),
      };
    }
    case 'missing_piece_spot': {
      const palettes = [
        { name: '蓝白竖纹', c1: '#4A90D9', c2: '#F4F8FF', style: 'vstripe' },
        { name: '暖橙横纹', c1: '#E67E22', c2: '#FFF3E0', style: 'hstripe' },
        { name: '翠绿棋格', c1: '#4CAF50', c2: '#E8F5E9', style: 'check' },
        { name: '紫金斜点', c1: '#8E44AD', c2: '#F5EEF8', style: 'dots' },
      ];
      const target = palettes[rInt(rng, 0, palettes.length - 1)];
      const tiles = shuffle(palettes, rng);
      return {
        mode: 'missing_patch',
        prompt: '古籍花纹中间少了一块，点击下方最吻合的补丁！',
        targetPatch: target,
        tiles,
        answerIdx: tiles.findIndex((t) => t.name === target.name),
      };
    }
    case 'camo_letter_hunt': {
      const pool = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'K', 'M', 'P', 'R', 'S', 'W', 'Z'];
      const target = pool[rInt(rng, 0, pool.length - 1)];
      const decoys = ['·', '×', '○', '+', '◇', '▪'];
      const size = diff >= 4 ? 16 : 12;
      const answerIdx = rInt(rng, 0, size - 1);
      const cells = Array.from({ length: size }, (_, i) =>
        i === answerIdx ? target : decoys[rInt(rng, 0, decoys.length - 1)]
      );
      return {
        mode: 'camo_grid',
        prompt: `迷彩阵中藏着唯一一个英文字母，直接点出它！`,
        cols: 4,
        cells,
        target,
        answerIdx,
      };
    }
    case 'clock_hand_diff': {
      const h = rInt(rng, 1, 11);
      const m = rInt(rng, 0, 11) * 5;
      const offM = (m + (diff >= 4 ? 10 : 15)) % 60;
      const count = 6;
      const answerIdx = rInt(rng, 0, count - 1);
      const clocks = Array.from({ length: count }, (_, i) => ({
        h,
        m: i === answerIdx ? offM : m,
      }));
      return {
        mode: 'analog_clocks',
        prompt: '6 只车站挂钟里有 1 只指针与众不同，直接点出它！',
        clocks,
        answerIdx,
      };
    }
    case 'dot_cluster_dense': {
      const base = 4 + diff;
      const counts = shuffle([base, base + 2, base + 4, base + 6], rng);
      const maxVal = Math.max(...counts);
      const trays = counts.map((cnt) => ({
        count: cnt,
        dots: Array.from({ length: cnt }, (_, k) => ({
          x: ((k * 37 + rInt(rng, 0, 29)) % 84) - 42,
          y: ((k * 23 + rInt(rng, 0, 19)) % 46) - 23,
        })),
      }));
      return {
        mode: 'dot_trays',
        prompt: '快速估数：直接点击圆点数量最多的那块托盘！',
        trays,
        answerIdx: counts.indexOf(maxVal),
      };
    }
    case 'odd_word_flash': {
      const groups = [
        { normal: ['铅笔', '橡皮', '直尺', '卷笔刀', '圆规', '钢笔', '作业本', '书包'], odd: '足球' },
        { normal: ['苹果', '香蕉', '葡萄', '西瓜', '草莓', '桃子', '樱桃', '芒果'], odd: '螺丝刀' },
        { normal: ['火车', '轮船', '飞机', '公交', '地铁', '单车', '帆船', '缆车'], odd: '棉被' },
        { normal: ['钢琴', '小提琴', '长笛', '古筝', '架子鼓', '二胡', '口琴', '吉他'], odd: '炒锅' },
      ];
      const grp = groups[rInt(rng, 0, groups.length - 1)];
      const words = shuffle([grp.odd, ...shuffle(grp.normal, rng).slice(0, 8)], rng);
      return {
        mode: 'word_grid',
        prompt: '3×3 词阵中混入了 1 个异类，立刻点出它！',
        cols: 3,
        cells: words,
        answerIdx: words.indexOf(grp.odd),
      };
    }
    case 'shape_color_switch':
    default: {
      const shapes = [
        { shape: 'triangle', sides: 3, colorName: '红色', hex: '#E74C3C' },
        { shape: 'square', sides: 4, colorName: '蓝色', hex: '#3498DB' },
        { shape: 'pentagon', sides: 5, colorName: '绿色', hex: '#2ECC71' },
        { shape: 'circle', sides: 0, colorName: '黄色', hex: '#F1C40F' },
      ];
      const byColor = rng() < 0.5;
      const cards = shuffle(shapes, rng);
      const ansIdx = rInt(rng, 0, 3);
      const target = cards[ansIdx];
      const ruleText = byColor
        ? `当前规则：【按颜色】点击「${target.colorName}」图形！`
        : target.sides === 0
          ? `当前规则：【按形状】点击「圆形（无棱角）」！`
          : `当前规则：【按边数】点击「${target.sides} 条边」的图形！`;
      return {
        mode: 'shape_switch',
        prompt: ruleText,
        cards,
        answerIdx: ansIdx,
      };
    }
  }
}

function buildTallyRound(type: ExtendedPuzzleType, rng: () => number, diff: number): any {
  switch (type) {
    case 'crowd_symbol_tally': {
      const syms = ['★', '◆', '▲', '●'];
      const targetSym = syms[rInt(rng, 0, 3)];
      const total = diff >= 4 ? 16 : 12;
      const target = rInt(rng, diff >= 4 ? 5 : 3, diff >= 4 ? 9 : 6);
      const grid = shuffle([
        ...Array(target).fill(targetSym),
        ...Array.from({ length: total - target }, (_, i) => syms[(syms.indexOf(targetSym) + 1 + (i % 3)) % 4]),
      ], rng);
      const rows = total === 16
        ? [0, 4, 8, 12].map((s) => grid.slice(s, s + 4).join('   '))
        : [0, 4, 8].map((s) => grid.slice(s, s + 4).join('   '));
      return {
        mode: 'symbol_tally',
        prompt: `数清画板里有几个「${targetSym}」，用下方计数器提交：`,
        visualLines: rows,
        target,
        current: 0,
        stepSmall: 1,
        stepBig: 3,
        unit: '个',
      };
    }
    case 'blink_count_track': {
      const target = rInt(rng, 3 + Math.floor(diff / 2), 6 + diff);
      const decoys = rInt(rng, 3, 6);
      const lamps = shuffle([...Array(target).fill('blue'), ...Array(decoys).fill('yellow')], rng);
      return {
        mode: 'lamp_strip',
        prompt: '数清信号灯带中「蓝色灯」一共有几盏？',
        lamps,
        target,
        current: 0,
        stepSmall: 1,
        stepBig: 3,
        unit: '盏',
      };
    }
    case 'paper_punch_unfold': {
      const folds = diff >= 4 ? 2 : 1;
      const holes = diff >= 5 ? 2 : 1;
      const target = Math.pow(2, folds) * holes;
      return {
        mode: 'paper_fold',
        prompt: `正方形纸对折 ${folds} 次后打 ${holes} 个孔，展开共有几个圆孔？`,
        folds,
        holes,
        target,
        current: 0,
        stepSmall: 1,
        stepBig: 2,
        unit: '个孔',
      };
    }
    case 'clock_elapsed_jump': {
      const sh = rInt(rng, 8, 15);
      const sm = rInt(rng, 0, 11) * 5;
      const elapsed = 15 + rInt(rng, 1, 5 + diff) * 5;
      const totalM = sh * 60 + sm + elapsed;
      const eh = Math.floor(totalM / 60);
      const em = totalM % 60;
      const pad = (n: number) => (n < 10 ? `0${n}` : String(n));
      return {
        mode: 'dual_clocks',
        prompt: `从 ${pad(sh)}:${pad(sm)} 到 ${pad(eh)}:${pad(em)} 经过了多少分钟？`,
        startClock: { h: sh % 12 || 12, m: sm },
        endClock: { h: eh % 12 || 12, m: em },
        target: elapsed,
        current: 0,
        stepSmall: 5,
        stepBig: 15,
        unit: '分钟',
      };
    }
    case 'perimeter_fence_len': {
      const w = rInt(rng, 3, 7 + diff);
      const h = rInt(rng, 2, 5 + Math.floor(diff / 2));
      const target = 2 * (w + h);
      return {
        mode: 'pasture_rect',
        prompt: `计算长 ${w} 米、宽 ${h} 米牧场围一圈木栅栏的总长：`,
        rectW: w,
        rectH: h,
        target,
        current: 0,
        stepSmall: 1,
        stepBig: 5,
        unit: '米',
      };
    }
    case 'average_balance_bar': {
      const avg = rInt(rng, 6, 11 + diff);
      const d = rInt(rng, 2, 4);
      const bars = [avg - d, avg, avg + d];
      return {
        mode: 'balance_bars',
        prompt: `把三袋红薯（${bars.join('、')}）拉平到同一高度，每袋几个？`,
        bars,
        target: avg,
        current: Math.max(1, avg - d),
        stepSmall: 1,
        stepBig: 3,
        unit: '个',
      };
    }
    case 'rhythm_count_tap':
    default: {
      const a = rInt(rng, 2, 4 + diff);
      const b = rInt(rng, 2, 4 + diff);
      return {
        mode: 'drum_beats',
        prompt: `听鼓点暗号：第一段 ${a} 声咚 + 第二段 ${b} 声哒，一共敲了几下？`,
        beatsA: a,
        beatsB: b,
        target: a + b,
        current: 0,
        stepSmall: 1,
        stepBig: 3,
        unit: '下',
      };
    }
  }
}

function buildKeypadRound(type: ExtendedPuzzleType, rng: () => number, diff: number): any {
  switch (type) {
    case 'reverse_digit_echo': {
      const len = diff >= 5 ? 5 : diff >= 3 ? 4 : 3;
      const digits = Array.from({ length: len }, () => rInt(rng, 1, 9));
      const ansStr = [...digits].reverse().join('');
      return {
        mode: 'reverse_digits',
        prompt: `原暗号「 ${digits.join('  -  ')} 」，请在键盘上倒序输入！`,
        answerStr: ansStr,
        input: '',
        maxLen: len,
      };
    }
    case 'rule_machine_io': {
      const mult = rInt(rng, 2, 3);
      const add = rInt(rng, 1, 5);
      const x = rInt(rng, 3, 6 + diff);
      const ans = x * mult + add;
      return {
        mode: 'rule_machine',
        prompt: `神秘规则机：1 → ${mult + add} ｜ 2 → ${2 * mult + add} ｜ ${x} → [ ? ]`,
        examples: [
          { inVal: 1, outVal: mult + add },
          { inVal: 2, outVal: 2 * mult + add },
        ],
        askIn: x,
        answerStr: String(ans),
        input: '',
        maxLen: 3,
      };
    }
    case 'symbol_cipher_key': {
      const tri = rInt(rng, 3, 8);
      const sq = rInt(rng, 2, 7);
      const ans = 2 * sq + tri;
      return {
        mode: 'symbol_cipher',
        prompt: `△ + △ = ${tri * 2}\n△ + □ = ${tri + sq}\n请输入：□ + □ + △ = ?`,
        answerStr: String(ans),
        input: '',
        maxLen: 3,
      };
    }
    case 'number_pyramid_sum':
    default: {
      const a = rInt(rng, 2, 5 + diff);
      const b = rInt(rng, 2, 5 + diff);
      const c = rInt(rng, 2, 5 + diff);
      const top = (a + b) + (b + c);
      return {
        mode: 'pyramid',
        prompt: '每块砖 = 下面两块之和，输入最顶层数字！',
        bottom: [a, b, c],
        mid: [a + b, b + c],
        answerStr: String(top),
        input: '',
        maxLen: 3,
      };
    }
  }
}

function buildCoinBuilderRound(rng: () => number, diff: number): any {
  const target = 6 + diff * 3 + rInt(rng, 0, 5);
  const fives = Math.floor(target / 5);
  const rem = target % 5;
  const twos = Math.floor(rem / 2);
  const ones = rem % 2;
  const minCoins = fives + twos + ones;
  return {
    target,
    minCoins,
    solutionCoins: [
      ...Array(fives).fill(5),
      ...Array(twos).fill(2),
      ...Array(ones).fill(1),
    ],
    tray: [] as number[],
  };
}

function buildBubblePopRound(type: ExtendedPuzzleType, rng: () => number, diff: number): any {
  if (type === 'factor_bubble_pick') {
    const bases = [12, 18, 24, 30, 36, 48];
    const target = bases[Math.min(bases.length - 1, diff - 1)];
    const allFactors = [2, 3, 4, 6, 8, 9, 12].filter((d) => target % d === 0);
    const chosenFactors = shuffle(allFactors, rng).slice(0, 3);
    const nonFactors = [5, 7, 8, 9, 11, 13, 14, 15, 17].filter((d) => target % d !== 0);
    const items = shuffle([...chosenFactors, ...shuffle(nonFactors, rng).slice(0, 6)], rng);
    const targets = items.map((v, i) => (target % v === 0 ? i : -1)).filter((i) => i >= 0);
    return {
      prompt: `戳破全部能整除「${target}」的因数泡泡！`,
      bubbles: items.map(String),
      targets,
      popped: [] as number[],
    };
  }
  if (type === 'prime_path_step') {
    const primes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29];
    const comps = [4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 21, 25, 27];
    const pickedPrimes = shuffle(primes.slice(0, 5 + diff), rng).slice(0, 3);
    const items = shuffle([...pickedPrimes, ...shuffle(comps, rng).slice(0, 6)], rng);
    const primeSet = new Set(primes);
    const targets = items.map((v, i) => (primeSet.has(v) ? i : -1)).filter((i) => i >= 0);
    return {
      prompt: '戳破泡泡墙里所有的「质数」门牌！',
      bubbles: items.map(String),
      targets,
      popped: [] as number[],
    };
  }
  // quick_vowel_pick
  const vowels = ['A', 'E', 'I', 'O', 'U'];
  const cons = ['B', 'C', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'M', 'N', 'P', 'R', 'S', 'T'];
  const pickedV = shuffle(vowels, rng).slice(0, 3);
  const items = shuffle([...pickedV, ...shuffle(cons, rng).slice(0, 6)], rng);
  const vSet = new Set(vowels);
  const targets = items.map((v, i) => (vSet.has(v) ? i : -1)).filter((i) => i >= 0);
  return {
    prompt: '火速戳破所有英语元音字母（A/E/I/O/U）！',
    bubbles: items,
    targets,
    popped: [] as number[],
  };
}

function buildOperatorSlotsRound(type: ExtendedPuzzleType, rng: () => number, diff: number): any {
  if (type === 'matchstick_eq_fix') {
    const bank = [
      { broken: '6 + 4 = 4', lhs: 8, rhs: 4, result: 4, slots: ['6', '+'], options: [['6', '8', '9'], ['+', '-']], solution: ['8', '-'], hint: '把 + 的一竖移到 6 上变成 8 - 4 = 4' },
      { broken: '5 + 7 = 2', lhs: 9, rhs: 7, result: 2, slots: ['5', '+'], options: [['5', '9', '6'], ['+', '-']], solution: ['9', '-'], hint: '把 + 的一竖移到 5 上变成 9 - 7 = 2' },
      { broken: '0 + 3 = 5', lhs: 8, rhs: 3, result: 5, slots: ['0', '+'], options: [['0', '8', '6'], ['+', '-']], solution: ['8', '-'], hint: '把 + 的一竖放进 0 中间变成 8 - 3 = 5' },
    ];
    const item = bank[rInt(rng, 0, bank.length - 1)];
    return {
      mode: 'matchstick',
      prompt: `假账单「${item.broken}」动 1 根火柴修复！点击下方槽位切换：`,
      rhs: item.rhs,
      result: item.result,
      slots: [...item.slots],
      options: item.options,
      solution: item.solution,
    };
  }
  // operator_bridge_eq
  const a = rInt(rng, 2, 5 + Math.floor(diff / 2));
  const b = rInt(rng, 2, 5);
  const c = rInt(rng, 1, 7);
  const patterns: { ops: [string, string]; val: number }[] = [
    { ops: ['×', '+'], val: a * b + c },
    { ops: ['×', '-'], val: a * b - c },
    { ops: ['+', '×'], val: a + b * c },
  ];
  const pick = patterns[rInt(rng, 0, patterns.length - 1)];
  return {
    mode: 'op_bridge',
    prompt: `点击空槽填入运算符号，让等式成立！`,
    nums: [a, b, c],
    result: pick.val,
    slots: ['?', '?'],
    activeSlot: 0,
    palette: ['+', '-', '×'],
    solution: pick.ops,
  };
}

function buildMemorySpotRound(type: ExtendedPuzzleType, rng: () => number, diff: number): any {
  if (type === 'moving_cup_track') {
    const startCup = rInt(rng, 0, 2);
    const swapCount = diff >= 4 ? 3 : 2;
    let cur = startCup;
    const swaps: [number, number][] = [];
    const pairs: [number, number][] = [[0, 1], [1, 2], [0, 2]];
    for (let i = 0; i < swapCount; i++) {
      const sw = pairs[rInt(rng, 0, 2)];
      swaps.push(sw);
      if (cur === sw[0]) cur = sw[1];
      else if (cur === sw[1]) cur = sw[0];
    }
    const swapDesc = swaps.map(([a, b]) => `${a + 1}号↔${b + 1}号`).join('  →  ');
    return {
      mode: 'cup_shuffle',
      prompt: `宝珠原本在 ${startCup + 1} 号杯！\n换位路线：${swapDesc}\n点击现在藏着宝珠的木杯！`,
      startCup,
      answerIdx: cur,
      labels: ['1 号木杯', '2 号木杯', '3 号木杯'],
    };
  }
  if (type === 'grocery_basket_mem') {
    const all = ['面粉', '红薯', '黄油', '肉桂粉', '蓝莓', '蜂蜜', '鸡蛋', '牛奶'];
    const picked = shuffle(all, rng);
    const basket = picked.slice(0, 3);
    const shelf = shuffle([...basket, ...picked.slice(3, 6)], rng);
    const targets = basket.map((it) => shelf.indexOf(it));
    return {
      mode: 'basket_pick',
      prompt: `采购清单：${basket.join('、')}。\n在下方货架点出清单上的全部 3 样原料！`,
      shelf,
      targets,
      picked: [] as number[],
    };
  }
  if (type === 'desk_change_spot') {
    const icons = ['pie', 'ribbon', 'magnifier', 'crown', 'carrot', 'key'];
    const before = shuffle(icons, rng).slice(0, 4);
    const replaceIdx = rInt(rng, 0, 3);
    const replacement = icons.find((ic) => !before.includes(ic)) || 'key';
    const after = [...before];
    after[replaceIdx] = replacement;
    return {
      mode: 'desk_diff',
      prompt: '对比「之前」与「现在」的书桌，点击现在桌上被调包的那一件！',
      before,
      after,
      answerIdx: replaceIdx,
    };
  }
  // emoji_state_change
  const names = ['呼噜宝', '布朗', '汪汪', '豆豆'];
  const faces = ['😊', '😮', '😎', '😄'];
  const before = names.map((n, i) => ({ name: n, face: faces[i] }));
  const changeIdx = rInt(rng, 0, 3);
  const altFaces = ['😉', '🤔', '😜', '😴'];
  const after = before.map((b, i) => ({
    name: b.name,
    face: i === changeIdx ? altFaces[changeIdx] : b.face,
  }));
  return {
    mode: 'face_diff',
    prompt: '合影前后对比：哪位角色悄悄换了表情？直接点击他！',
    before,
    after,
    answerIdx: changeIdx,
  };
}

function buildSpatialInteractiveRound(type: ExtendedPuzzleType, rng: () => number, diff: number): any {
  switch (type) {
    case 'alibi_conflict': {
      const cases = [
        {
          evidence: '物证记录：鞋底沾满新鲜烘焙面粉，且门锁有 14:10 刷卡记录。',
          statements: [
            '「我早上九点就出门买报纸了。」',
            '「今天一整天我都没进过烘焙厨房！」',
            '「我平时最喜欢喝热红茶。」',
          ],
          answerIdx: 1,
        },
        {
          evidence: '物证记录：现场遗留一把带紫色颜料的画笔，保安称 19:00 听见画室落锁声。',
          statements: [
            '「我根本不会画画，从没碰过紫色颜料。」',
            '「昨晚七点半我在广场看喷泉。」',
            '「我的围巾是浅蓝色的。」',
          ],
          answerIdx: 0,
        },
        {
          evidence: '物证记录：列车车票剪口为 3 号车厢，餐车服务员证实见过红围巾乘客。',
          statements: [
            '「我买的是特快列车软座票。」',
            '「列车出发时窗外正在下雨。」',
            '「我全程待在 1 号车厢，从未去过 3 号车厢或餐车。」',
          ],
          answerIdx: 2,
        },
      ];
      const item = cases[rInt(rng, 0, cases.length - 1)];
      return {
        mode: 'alibi_stamp',
        prompt: '比对上方铁证，点击互相矛盾的口供盖上「破绽」章！',
        evidence: item.evidence,
        statements: item.statements,
        answerIdx: item.answerIdx,
      };
    }
    case 'gear_turn_sense': {
      const count = 3 + rInt(rng, 0, Math.min(3, Math.floor(diff / 2) + 1));
      const answerDir = count % 2 === 1 ? 1 : -1; // 1 = CW, -1 = CCW
      return {
        mode: 'gear_chain',
        prompt: `1 号齿轮「↻ 顺时针」转动，依次啮合共 ${count} 个齿轮，最后一个怎么转？`,
        gearCount: count,
        answerDir,
      };
    }
    case 'cube_net_fold': {
      // Cross net: indices 0(top), 1(left), 2(center), 3(right), 4(bottom), 5(tail)
      // Opposites: 0<->4, 1<->3, 2<->5
      const pairs: [number, number][] = [[0, 4], [1, 3], [2, 5]];
      const [a, b] = pairs[rInt(rng, 0, 2)];
      const flip = rng() < 0.5;
      const highlightIdx = flip ? a : b;
      const answerIdx = flip ? b : a;
      return {
        mode: 'cube_net',
        prompt: `把纸盒折成立方体，点出与金色「★」面相对的那一面！`,
        highlightIdx,
        answerIdx,
      };
    }
    case 'top_view_blueprint': {
      const presets = [
        { desc: '圆柱形灯塔', answerIdx: 0, views: ['circle', 'triangle', 'square', 'Lshape'] },
        { desc: '正方形钟楼底座', answerIdx: 2, views: ['circle', 'triangle', 'square', 'Lshape'] },
        { desc: 'L 形转角城堡', answerIdx: 3, views: ['circle', 'triangle', 'square', 'Lshape'] },
      ];
      const p = presets[rInt(rng, 0, presets.length - 1)];
      return {
        mode: 'blueprint_pick',
        prompt: `无人机正上方俯拍「${p.desc}」，点击对应的俯视蓝图！`,
        views: p.views,
        answerIdx: p.answerIdx,
      };
    }
    case 'polyomino_fit_box': {
      const missingCount = diff >= 4 ? 4 : 3;
      const all = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8], rng);
      const targets = all.slice(0, missingCount).sort((a, b) => a - b);
      const prefilled = all.slice(missingCount);
      return {
        mode: 'polyomino_fill',
        prompt: `收纳盒还差 ${missingCount} 格就满啦！点击全部空白格填满它！`,
        prefilled,
        targets,
        filled: [] as number[],
      };
    }
    case 'shadow_angle_cast': {
      const dirs = [
        { sun: '正东（早晨）', sunDir: 'E', shadowDir: 'W', answerIdx: 3 },
        { sun: '正西（下午）', sunDir: 'W', shadowDir: 'E', answerIdx: 1 },
        { sun: '正南（正午）', sunDir: 'S', shadowDir: 'N', answerIdx: 0 },
        { sun: '正北（高纬）', sunDir: 'N', shadowDir: 'S', answerIdx: 2 },
      ];
      const item = dirs[rInt(rng, 0, 3)];
      return {
        mode: 'shadow_compass',
        prompt: `太阳位于「${item.sun}」，点击罗盘上旗杆影子的朝向！`,
        sunDir: item.sunDir,
        answerIdx: item.answerIdx, // 0=N, 1=E, 2=S, 3=W
      };
    }
    case 'fraction_bar_match': {
      const baseDen = rInt(rng, 2, 4);
      const baseNum = rInt(rng, 1, baseDen - 1);
      const mult = 2;
      const targetDen = baseDen * mult;
      const targetNum = baseNum * mult;
      return {
        mode: 'fraction_shade',
        prompt: `上方彩条是 ${baseNum}/${baseDen}，点击下方格子涂色拼出等值分数（${targetDen} 等份）！`,
        baseNum,
        baseDen,
        targetDen,
        targetNum,
        shaded: Array(targetDen).fill(false) as boolean[],
      };
    }
    case 'direction_arrow_flip': {
      const dirs = [
        { sym: '↑ 向上', oppIdx: 2 }, // 0=N, 1=E, 2=S, 3=W
        { sym: '→ 向右', oppIdx: 3 },
        { sym: '↓ 向下', oppIdx: 0 },
        { sym: '← 向左', oppIdx: 1 },
      ];
      const pick = dirs[rInt(rng, 0, 3)];
      return {
        mode: 'reverse_dpad',
        prompt: `反向陷阱！路标指向「${pick.sym}」，迅速按下相反方向键！`,
        shownSym: pick.sym,
        answerIdx: pick.oppIdx,
      };
    }
    case 'true_false_sprint':
    default: {
      const facts = [
        { q: '水的沸点在标准大气压下是 100℃。', isTrue: true },
        { q: '蜘蛛属于有 6 条腿的昆虫。', isTrue: false },
        { q: '地球绕着太阳公转一周约 1 年。', isTrue: true },
        { q: '声音可以在完全真空的太空中直接传播。', isTrue: false },
        { q: '直角等于 90 度。', isTrue: true },
        { q: '月亮本身会像太阳一样自己发光。', isTrue: false },
      ];
      const f = facts[rInt(rng, 0, facts.length - 1)];
      return {
        mode: 'tf_buzzer',
        prompt: f.q,
        answerIdx: f.isTrue ? 0 : 1, // 0=True, 1=False
      };
    }
  }
}

// ============================================================
// Existing Builders (Pair / Sequence / Toggle / Path)
// ============================================================

function buildPairRound(type: ExtendedPuzzleType, rng: () => number, diff: number): any {
  const banks: Record<string, { left: string; right: string }[]> = {
    texture_zoom_pair: [
      { left: '年轮同心圆', right: '木质桌面' },
      { left: '交错网格纹', right: '帆布书包' },
      { left: '斜纹金属光', right: '黄铜钥匙' },
      { left: '细密白斑点', right: '草莓果酱' },
    ],
    seat_swap_recall: [
      { left: '小熊布朗', right: '靠窗 1 号座' },
      { left: '呼噜宝', right: '讲台 2 号座' },
      { left: '汪汪警官', right: '门边 3 号座' },
      { left: '豆豆助手', right: '后排 4 号座' },
    ],
    pair_code_vault: [
      { left: '△ 暗号', right: '数字 3' },
      { left: '□ 暗号', right: '数字 4' },
      { left: '⬠ 暗号', right: '数字 5' },
      { left: '⬡ 暗号', right: '数字 6' },
    ],
    venn_zone_place: [
      { left: '放大镜', right: '光学工具区' },
      { left: '红薯派', right: '烘焙甜点区' },
      { left: '指南针', right: '导航装备区' },
      { left: '证物袋', right: '封存档案区' },
    ],
    wire_untangle_node: [
      { left: '红线端口', right: '警铃主闸' },
      { left: '蓝线端口', right: '走廊照明' },
      { left: '绿线端口', right: '备用电池' },
      { left: '黄线端口', right: '门禁感应' },
    ],
    speed_pair_tap: [
      { left: '强光手电', right: '照亮暗格' },
      { left: '指纹粉刷', right: '提取手印' },
      { left: '案件本子', right: '记录证言' },
      { left: '警笛哨子', right: '呼叫支援' },
    ],
    animal_habitat_sort: [
      { left: '北极熊', right: '冰雪极地' },
      { left: '骆驼向导', right: '沙漠绿洲' },
      { left: '章鱼研究', right: '深海珊瑚' },
      { left: '树懒茶农', right: '温暖竹林' },
    ],
  };
  const pairs = (banks[type] || banks.speed_pair_tap).slice(0, diff >= 4 ? 4 : 4);
  return {
    leftList: shuffle(pairs.map((p, i) => ({ id: i, text: p.left, matched: false })), rng),
    rightList: shuffle(pairs.map((p, i) => ({ id: i, text: p.right, matched: false })), rng),
    selectedLeft: -1,
  };
}

function buildSequenceRound(type: ExtendedPuzzleType, rng: () => number): any {
  const banks: Record<string, string[]> = {
    color_hue_sort: ['① 极浅米白', '② 浅奶黄', '③ 暖橘黄', '④ 深焦糖色'],
    layer_order_peek: ['① 底层牛皮纸', '② 中层蓝便签', '③ 上层红印章', '④ 顶层回形针'],
    story_order_flash: ['① 发现奇怪预告函', '② 勘察现场找铁证', '③ 交叉对质拆穿谎言', '④ 追捕归案结案'],
    shape_stack_echo: ['① 蓝色大底座', '② 绿色中长块', '③ 黄色方积木', '④ 红色尖顶块'],
    clue_lineup_sort: ['① 汪汪最先到场', '② 呼噜宝紧随其后', '③ 布朗第三到达', '④ 豆豆最后赶到'],
    weight_sort_beam: ['① 羽毛（最轻）', '② 纸质信封', '③ 黄铜怀表', '④ 大理石镇纸（最重）'],
    temp_hot_cold_tap: ['① 冰块（-5℃）', '② 晨雾（8℃）', '③ 晴午（22℃）', '④ 热派（65℃）'],
  };
  const events = banks[type] || banks.story_order_flash;
  let pool = shuffle([0, 1, 2, 3], rng);
  if (pool.every((v, i) => v === i)) pool = [2, 0, 3, 1];
  return { events, pool, picked: [] as number[], attempts: 0, maxAttempts: 3 };
}

function buildToggleRound(type: ExtendedPuzzleType, rng: () => number, diff: number): any {
  const size = 4;
  const count = Math.min(6, 3 + Math.floor(diff / 2));
  const targets = shuffle(Array.from({ length: 16 }, (_, i) => i), rng).slice(0, count).sort((a, b) => a - b);
  const labels = targets.map((idx) => `(${Math.floor(idx / 4) + 1}行${(idx % 4) + 1}列)`).join(' ');
  const meta = EXTENDED_META_MAP[type];
  return {
    size,
    targets,
    picked: [] as number[],
    hint: `${meta.title}：请点亮坐标 ${labels}`,
  };
}

function buildPathRound(type: ExtendedPuzzleType, rng: () => number, diff: number): any {
  const size = 4;
  let x = rInt(rng, 0, size - 1);
  let y = rInt(rng, 0, size - 1);
  const startIdx = y * size + x;
  const dirs = [
    { sym: '↑', dx: 0, dy: -1 },
    { sym: '↓', dx: 0, dy: 1 },
    { sym: '←', dx: -1, dy: 0 },
    { sym: '→', dx: 1, dy: 0 },
  ];
  const stepCount = diff >= 5 ? 6 : diff >= 3 ? 5 : 4;
  const steps: string[] = [];
  for (let i = 0; i < stepCount; i++) {
    const valid = dirs.filter((d) => x + d.dx >= 0 && x + d.dx < size && y + d.dy >= 0 && y + d.dy < size);
    const pick = valid[rInt(rng, 0, valid.length - 1)];
    x += pick.dx;
    y += pick.dy;
    steps.push(pick.sym);
  }
  return { size, startIdx, endIdx: y * size + x, steps, label: EXTENDED_META_MAP[type].title };
}

export function createExtendedPuzzle(
  type: ExtendedPuzzleType,
  seed: number,
  difficulty: number,
  rng: () => number
): PuzzleInstance {
  const meta = EXTENDED_META_MAP[type];
  const diff = Math.max(1, Math.min(6, Math.round(difficulty)));
  const scaledTime = meta.timeLimitSec === 0 ? 0 : Math.max(18, meta.timeLimitSec - (diff - 1) * 2);

  let data: any = {};
  let totalRounds = 1;
  switch (meta.archetype) {
    case 'visual_board_pick':
      totalRounds = diff >= 4 ? 3 : 2;
      data = buildVisualBoardRound(type, rng, diff);
      break;
    case 'tally_counter':
      totalRounds = 1;
      data = buildTallyRound(type, rng, diff);
      break;
    case 'keypad_solve':
      totalRounds = 1;
      data = buildKeypadRound(type, rng, diff);
      break;
    case 'coin_builder':
      totalRounds = 1;
      data = buildCoinBuilderRound(rng, diff);
      break;
    case 'bubble_pop':
      totalRounds = 1;
      data = buildBubblePopRound(type, rng, diff);
      break;
    case 'operator_slots':
      totalRounds = 1;
      data = buildOperatorSlotsRound(type, rng, diff);
      break;
    case 'memory_spot':
      totalRounds = diff >= 4 && type !== 'grocery_basket_mem' ? 2 : 1;
      data = buildMemorySpotRound(type, rng, diff);
      break;
    case 'spatial_interactive':
      totalRounds = (type === 'direction_arrow_flip' || type === 'true_false_sprint') ? (diff >= 4 ? 3 : 2) : 1;
      data = buildSpatialInteractiveRound(type, rng, diff);
      break;
    case 'pair_match':
      totalRounds = 1;
      data = buildPairRound(type, rng, diff);
      break;
    case 'sequence_order':
      totalRounds = 1;
      data = buildSequenceRound(type, rng);
      break;
    case 'toggle_matrix':
      totalRounds = 1;
      data = buildToggleRound(type, rng, diff);
      break;
    case 'path_grid':
      totalRounds = diff >= 4 ? 3 : 2;
      data = buildPathRound(type, rng, diff);
      break;
    case 'water_jug': {
      const configs = diff >= 5
        ? [{ caps: [8, 5], target: 6 }, { caps: [9, 4], target: 6 }]
        : diff >= 3
          ? [{ caps: [7, 4], target: 5 }, { caps: [5, 3], target: 4 }]
          : [{ caps: [5, 3], target: 4 }, { caps: [4, 3], target: 2 }];
      const cfg = configs[Math.floor(rng() * configs.length)];
      totalRounds = 1;
      data = { caps: cfg.caps, cur: [0, 0], target: cfg.target, steps: 0 };
      break;
    }
    case 'hanoi_tower': {
      const diskCount = diff >= 5 ? 4 : 3;
      const disks = Array.from({ length: diskCount }, (_, idx) => diskCount - idx);
      totalRounds = 1;
      data = {
        pegs: [disks, [], []],
        selectedPeg: -1,
        diskCount,
        steps: 0,
        minSteps: Math.pow(2, diskCount) - 1,
      };
      break;
    }
    case 'one_stroke': {
      const graphs = diff >= 4
        ? [
            {
              nodes: [
                { x: -1, y: 0.6 }, { x: 1, y: 0.6 },
                { x: 0, y: 0 },
                { x: -1, y: -0.6 }, { x: 1, y: -0.6 },
              ],
              edges: [[0, 1], [1, 2], [2, 0], [2, 3], [3, 4], [4, 2]] as [number, number][],
              solution: [0, 1, 2, 3, 4, 2, 0],
            },
            {
              nodes: [
                { x: -1, y: 0.5 }, { x: 0, y: 0.9 }, { x: 1, y: 0.5 },
                { x: -1, y: -0.5 }, { x: 1, y: -0.5 },
              ],
              edges: [[0, 1], [1, 2], [2, 4], [4, 3], [3, 0], [0, 2], [0, 4], [2, 3]] as [number, number][],
              solution: [3, 0, 1, 2, 0, 4, 3, 2, 4],
            },
          ]
        : [
            {
              nodes: [
                { x: -1, y: 0.5 }, { x: 0, y: 0.95 }, { x: 1, y: 0.5 },
                { x: -1, y: -0.55 }, { x: 1, y: -0.55 },
              ],
              edges: [[0, 1], [1, 2], [2, 4], [4, 3], [3, 0], [0, 2]] as [number, number][],
              solution: [0, 1, 2, 4, 3, 0, 2],
            },
            {
              nodes: [
                { x: -1, y: 0 }, { x: 0, y: 0.75 }, { x: 1, y: 0 }, { x: 0, y: -0.75 },
              ],
              edges: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2]] as [number, number][],
              solution: [0, 1, 2, 3, 0, 2],
            },
          ];
      const g = graphs[Math.floor(rng() * graphs.length)];
      totalRounds = 1;
      data = {
        nodes: g.nodes,
        edges: g.edges,
        usedEdges: [] as number[],
        curNode: g.solution[0],
        startNode: g.solution[0],
        solution: g.solution,
      };
      break;
    }
    case 'nonogram': {
      const patterns = diff >= 4
        ? [
            [[0,1,1,0],[1,0,0,1],[1,1,1,1],[1,0,0,1]],
            [[1,1,1,0],[1,0,1,0],[1,1,1,0],[0,0,1,1]],
            [[0,1,0,0],[1,1,1,0],[0,1,0,1],[0,1,1,1]],
          ]
        : [
            [[0,1,0],[1,1,1],[0,1,0]],
            [[1,1,1],[0,1,0],[0,1,0]],
            [[1,0,1],[1,1,1],[0,1,0]],
          ];
      const sol = patterns[Math.floor(rng() * patterns.length)];
      const size = sol.length;
      const calcRuns = (arr: number[]) => {
        const runs: number[] = [];
        let c = 0;
        for (const v of arr) {
          if (v === 1) c++;
          else if (c > 0) { runs.push(c); c = 0; }
        }
        if (c > 0) runs.push(c);
        return runs.length > 0 ? runs : [0];
      };
      const rowHints = sol.map((row) => calcRuns(row));
      const colHints = Array.from({ length: size }, (_, c) => calcRuns(sol.map((row) => row[c])));
      totalRounds = 1;
      data = {
        size,
        solution: sol,
        grid: Array.from({ length: size }, () => Array(size).fill(0)),
        rowHints,
        colHints,
      };
      break;
    }
    case 'lights_out': {
      const grid = Array(9).fill(true);
      const toggle = (idx: number) => {
        const r = Math.floor(idx / 3);
        const c = idx % 3;
        const pts = [[r, c], [r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]];
        for (const [nr, nc] of pts) {
          if (nr >= 0 && nr < 3 && nc >= 0 && nc < 3) {
            grid[nr * 3 + nc] = !grid[nr * 3 + nc];
          }
        }
      };
      const count = diff >= 4 ? 4 : 3;
      const picked = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8], rng).slice(0, count);
      for (const idx of picked) toggle(idx);
      if (grid.every(Boolean)) {
        toggle(picked[0]);
      }
      totalRounds = 1;
      data = { grid, solution: picked };
      break;
    }
    case 'sliding_puzzle': {
      const tiles = [1, 2, 3, 4, 5, 6, 7, 8, 0];
      let blank = 8;
      let prev = -1;
      const moves = diff >= 4 ? 14 : 8;
      const reverseMoves: number[] = [];
      for (let m = 0; m < moves; m++) {
        const br = Math.floor(blank / 3);
        const bc = blank % 3;
        const nbrs: number[] = [];
        if (br > 0) nbrs.push(blank - 3);
        if (br < 2) nbrs.push(blank + 3);
        if (bc > 0) nbrs.push(blank - 1);
        if (bc < 2) nbrs.push(blank + 1);
        const cands = nbrs.filter((n) => n !== prev);
        const next = cands[rInt(rng, 0, cands.length - 1)];
        tiles[blank] = tiles[next];
        tiles[next] = 0;
        reverseMoves.push(blank);
        prev = blank;
        blank = next;
      }
      const solution = reverseMoves.reverse();
      totalRounds = 1;
      data = { tiles, solution };
      break;
    }
  }

  return {
    type: type as any,
    meta,
    difficulty: diff,
    seed,
    status: 'playing',
    failReason: '',
    timeLeft: scaledTime,
    timeLimit: scaledTime,
    mistakes: 0,
    maxMistakes: meta.maxMistakes,
    round: 1,
    totalRounds,
    phase: 'play',
    phaseTimer: 0,
    data,
  };
}

export function applyExtendedPuzzleAction(
  p: PuzzleInstance,
  action: PuzzleAction,
  advanceRoundOrWin: (p: PuzzleInstance, bonus: number, nextBuilder: (rng: () => number) => any) => PuzzleStepResult,
  recordMistake: (p: PuzzleInstance, penalty: number, msg: string) => PuzzleStepResult
): PuzzleStepResult {
  const meta = EXTENDED_META_MAP[p.type];
  if (!meta) return recordMistake(p, 5, '未知扩展玩法');

  switch (meta.archetype) {
    case 'visual_board_pick': {
      if ((action.index ?? -1) === p.data.answerIdx) {
        return advanceRoundOrWin(p, 12, (rng) => buildVisualBoardRound(meta.type, rng, p.difficulty));
      }
      return recordMistake(p, 10, '点偏啦，再仔细观察画板细节！');
    }
    case 'tally_counter': {
      const d = p.data;
      if (action.kind === 'delta') {
        const nextVal = Math.max(0, Math.min(999, (d.current || 0) + (action.value || 0)));
        d.current = nextVal;
        return { ok: true, scoreDelta: 0, message: `当前数值：${d.current} ${d.unit}`, changed: true };
      }
      if (action.kind === 'submit') {
        if (d.current === d.target) {
          p.status = 'won';
          return { ok: true, scoreDelta: 30, message: `精准命中 ${d.target} ${d.unit}！`, changed: true };
        }
        return recordMistake(p, 10, `${d.current} ${d.unit} 不太对，再仔细数一数！`);
      }
      return { ok: false, scoreDelta: 0, message: '无效计数操作', changed: false };
    }
    case 'keypad_solve': {
      const d = p.data;
      if (action.kind === 'digit') {
        if (d.input.length >= (d.maxLen || 5)) return { ok: false, scoreDelta: 0, message: '已达最大位数', changed: false };
        d.input += String(action.value ?? 0);
        return { ok: true, scoreDelta: 0, message: `已输入：${d.input}`, changed: true };
      }
      if (action.kind === 'clear') {
        d.input = d.input.slice(0, -1);
        return { ok: true, scoreDelta: 0, message: `已退格：${d.input || '空'}`, changed: true };
      }
      if (action.kind === 'submit') {
        if (d.input === d.answerStr) {
          p.status = 'won';
          return { ok: true, scoreDelta: 32, message: `解码成功！答案正是 ${d.answerStr}`, changed: true };
        }
        d.input = '';
        return recordMistake(p, 10, '密码不对，已清空输入框，再算一次！');
      }
      return { ok: false, scoreDelta: 0, message: '无效键盘操作', changed: false };
    }
    case 'coin_builder': {
      const d = p.data;
      if (action.kind === 'coin') {
        const val = action.value || 1;
        if (d.tray.length >= 12) return { ok: false, scoreDelta: 0, message: '托盘装满啦，先撤销吧', changed: false };
        d.tray.push(val);
        const sum = d.tray.reduce((s: number, v: number) => s + v, 0);
        return { ok: true, scoreDelta: 0, message: `托盘合计 ${sum} 元（已放 ${d.tray.length} 枚）`, changed: true };
      }
      if (action.kind === 'clear') {
        d.tray.pop();
        return { ok: true, scoreDelta: 0, message: '已拿回最后一枚硬币', changed: true };
      }
      if (action.kind === 'submit') {
        const sum = d.tray.reduce((s: number, v: number) => s + v, 0);
        if (sum === d.target && d.tray.length <= d.minCoins) {
          p.status = 'won';
          return { ok: true, scoreDelta: 32, message: `用最少 ${d.tray.length} 枚硬币精准凑出 ${d.target} 元！`, changed: true };
        }
        if (sum === d.target && d.tray.length > d.minCoins) {
          return recordMistake(p, 8, `金额对了，但用了 ${d.tray.length} 枚，最少只需 ${d.minCoins} 枚！`);
        }
        return recordMistake(p, 10, `当前是 ${sum} 元，目标是 ${d.target} 元！`);
      }
      return { ok: false, scoreDelta: 0, message: '无效操作', changed: false };
    }
    case 'bubble_pop': {
      const d = p.data;
      const idx = action.index ?? -1;
      if (d.popped.includes(idx)) return { ok: false, scoreDelta: 0, message: '这个泡泡已经戳破啦', changed: false };
      if (d.targets.includes(idx)) {
        d.popped.push(idx);
        if (d.popped.length === d.targets.length) {
          p.status = 'won';
          return { ok: true, scoreDelta: 30, message: `全部 ${d.targets.length} 个目标泡泡精准戳破！`, changed: true };
        }
        return { ok: true, scoreDelta: 6, message: `戳中目标！（${d.popped.length}/${d.targets.length}）`, changed: true };
      }
      return recordMistake(p, 10, `「${d.bubbles[idx]}」不符合规则，再看清楚！`);
    }
    case 'operator_slots': {
      const d = p.data;
      if (d.mode === 'matchstick') {
        if (action.kind === 'cycle_slot') {
          const sIdx = action.index ?? 0;
          const opts: string[] = d.options[sIdx];
          const curPos = opts.indexOf(d.slots[sIdx]);
          d.slots[sIdx] = opts[(curPos + 1) % opts.length];
          return { ok: true, scoreDelta: 0, message: `已切换为「${d.slots[0]} ${d.slots[1]} ${d.rhs} = ${d.result}」`, changed: true };
        }
        if (action.kind === 'submit') {
          if (d.slots[0] === d.solution[0] && d.slots[1] === d.solution[1]) {
            p.status = 'won';
            return { ok: true, scoreDelta: 32, message: `火柴算式修复成功：${d.slots[0]} ${d.slots[1]} ${d.rhs} = ${d.result}！`, changed: true };
          }
          return recordMistake(p, 10, '等式还不成立，点击槽位切换火柴再试！');
        }
        return { ok: false, scoreDelta: 0, message: '无效操作', changed: false };
      }
      // op_bridge
      if (action.kind === 'select_slot') {
        d.activeSlot = action.index === 1 ? 1 : 0;
        return { ok: true, scoreDelta: 0, message: `已选中第 ${d.activeSlot + 1} 个运算符空槽`, changed: true };
      }
      if (action.kind === 'set_op') {
        const op = d.palette[action.index ?? 0] || '+';
        d.slots[d.activeSlot] = op;
        d.activeSlot = d.activeSlot === 0 ? 1 : 0;
        return { ok: true, scoreDelta: 0, message: `已填入「${op}」`, changed: true };
      }
      if (action.kind === 'submit') {
        const [a, b, c] = d.nums;
        const [o1, o2] = d.slots;
        if (o1 === '?' || o2 === '?') return { ok: false, scoreDelta: 0, message: '请先填满两个符号槽！', changed: false };
        let val = 0;
        if (o1 === '×') {
          const t = a * b;
          val = o2 === '+' ? t + c : o2 === '-' ? t - c : t * c;
        } else if (o2 === '×') {
          const t = b * c;
          val = o1 === '+' ? a + t : a - t;
        } else {
          const t = o1 === '+' ? a + b : a - b;
          val = o2 === '+' ? t + c : t - c;
        }
        if (val === d.result) {
          p.status = 'won';
          return { ok: true, scoreDelta: 32, message: `算桥搭通：${a} ${o1} ${b} ${o2} ${c} = ${d.result}！`, changed: true };
        }
        return recordMistake(p, 10, `当前结果是 ${val}，需要等于 ${d.result}！`);
      }
      return { ok: false, scoreDelta: 0, message: '无效操作', changed: false };
    }
    case 'memory_spot': {
      const d = p.data;
      if (d.mode === 'basket_pick') {
        const idx = action.index ?? -1;
        if (d.picked.includes(idx)) return { ok: false, scoreDelta: 0, message: '已经装进购物篮啦', changed: false };
        if (d.targets.includes(idx)) {
          d.picked.push(idx);
          if (d.picked.length === d.targets.length) {
            p.status = 'won';
            return { ok: true, scoreDelta: 30, message: '采购清单全部核对无误！', changed: true };
          }
          return { ok: true, scoreDelta: 6, message: `找对原料！（${d.picked.length}/${d.targets.length}）`, changed: true };
        }
        return recordMistake(p, 10, `「${d.shelf[idx]}」不在采购清单上！`);
      }
      if ((action.index ?? -1) === d.answerIdx) {
        return advanceRoundOrWin(p, 14, (rng) => buildMemorySpotRound(meta.type, rng, p.difficulty));
      }
      return recordMistake(p, 10, '记岔啦，再仔细回想一遍！');
    }
    case 'spatial_interactive': {
      const d = p.data;
      if (d.mode === 'gear_chain') {
        const dir = action.value === -1 ? -1 : 1;
        if (dir === d.answerDir) {
          p.status = 'won';
          return { ok: true, scoreDelta: 30, message: `齿轮传动精准！第 ${d.gearCount} 轮确实${dir === 1 ? '顺时针' : '逆时针'}转动！`, changed: true };
        }
        return recordMistake(p, 10, '相邻啮合齿轮转向相反，再数一遍数量！');
      }
      if (d.mode === 'polyomino_fill') {
        const idx = action.index ?? -1;
        if (d.prefilled.includes(idx) || d.filled.includes(idx)) {
          return { ok: false, scoreDelta: 0, message: '这格已经填满啦', changed: false };
        }
        if (d.targets.includes(idx)) {
          d.filled.push(idx);
          if (d.filled.length === d.targets.length) {
            p.status = 'won';
            return { ok: true, scoreDelta: 30, message: '收纳盒严丝合缝填满通关！', changed: true };
          }
          return { ok: true, scoreDelta: 6, message: `填好一格（${d.filled.length}/${d.targets.length}）`, changed: true };
        }
        return recordMistake(p, 10, '点击空白缺口格才能填满盒子！');
      }
      if (d.mode === 'fraction_shade') {
        if (action.kind === 'shade') {
          const idx = action.index ?? -1;
          if (idx >= 0 && idx < d.shaded.length) {
            d.shaded[idx] = !d.shaded[idx];
            const cnt = d.shaded.filter(Boolean).length;
            return { ok: true, scoreDelta: 0, message: `已涂色 ${cnt}/${d.targetDen}`, changed: true };
          }
          return { ok: false, scoreDelta: 0, message: '无效格子', changed: false };
        }
        if (action.kind === 'submit') {
          const cnt = d.shaded.filter(Boolean).length;
          if (cnt === d.targetNum) {
            p.status = 'won';
            return { ok: true, scoreDelta: 32, message: `等值分数匹配：${d.baseNum}/${d.baseDen} = ${cnt}/${d.targetDen}！`, changed: true };
          }
          return recordMistake(p, 10, `当前涂了 ${cnt}/${d.targetDen}，和 ${d.baseNum}/${d.baseDen} 不相等！`);
        }
        return { ok: false, scoreDelta: 0, message: '无效操作', changed: false };
      }
      // alibi_stamp, cube_net, blueprint_pick, shadow_compass, reverse_dpad, tf_buzzer
      if ((action.index ?? -1) === d.answerIdx) {
        return advanceRoundOrWin(p, 12, (rng) => buildSpatialInteractiveRound(meta.type, rng, p.difficulty));
      }
      return recordMistake(p, 10, '判断有误，再仔细核对一次！');
    }
    case 'pair_match': {
      if (action.kind === 'left') {
        const idx = action.index ?? -1;
        if (p.data.leftList[idx]?.matched) return { ok: false, scoreDelta: 0, message: '该项已配对', changed: false };
        p.data.selectedLeft = idx;
        return { ok: true, scoreDelta: 0, message: `已选「${p.data.leftList[idx].text}」，点右侧配对`, changed: true };
      }
      if (action.kind === 'right') {
        const rIdx = action.index ?? -1;
        if (p.data.selectedLeft < 0) return { ok: false, scoreDelta: 0, message: '请先点左侧选项！', changed: false };
        const lItem = p.data.leftList[p.data.selectedLeft];
        const rItem = p.data.rightList[rIdx];
        if (!lItem || !rItem || rItem.matched) return { ok: false, scoreDelta: 0, message: '已配对', changed: false };
        p.data.selectedLeft = -1;
        if (lItem.id === rItem.id) {
          lItem.matched = true;
          rItem.matched = true;
          if (p.data.leftList.every((x: any) => x.matched)) {
            p.status = 'won';
            return { ok: true, scoreDelta: 25, message: `「${meta.title}」全部配对成功！`, changed: true };
          }
          return { ok: true, scoreDelta: 6, message: `配对成功：${lItem.text}`, changed: true };
        }
        return recordMistake(p, 10, `「${lItem.text}」和「${rItem.text}」不匹配！`);
      }
      return { ok: false, scoreDelta: 0, message: '无效操作', changed: false };
    }
    case 'sequence_order': {
      if (action.kind === 'tap') {
        const idx = action.index ?? -1;
        const pos = p.data.picked.indexOf(idx);
        if (pos >= 0) p.data.picked.splice(pos, 1);
        else p.data.picked.push(idx);
        return { ok: true, scoreDelta: 0, message: `已排好 ${p.data.picked.length}/4 步`, changed: true };
      }
      if (action.kind === 'submit') {
        if (p.data.picked.length !== 4) return { ok: false, scoreDelta: 0, message: '请先排满 4 项！', changed: false };
        p.data.attempts += 1;
        if (p.data.picked.every((v: number, i: number) => v === i)) {
          p.status = 'won';
          return { ok: true, scoreDelta: 30, message: `「${meta.title}」排序完全正确！`, changed: true };
        }
        p.data.picked = [];
        return recordMistake(p, 10, '顺序不对，已重置，请重新排列！');
      }
      return { ok: false, scoreDelta: 0, message: '无效操作', changed: false };
    }
    case 'toggle_matrix': {
      const idx = action.index ?? -1;
      if (p.data.picked.includes(idx)) return { ok: false, scoreDelta: 0, message: '这格已点亮啦', changed: false };
      if (p.data.targets.includes(idx)) {
        p.data.picked.push(idx);
        if (p.data.picked.length === p.data.targets.length) {
          p.status = 'won';
          return { ok: true, scoreDelta: 28, message: `「${meta.title}」全部目标格点亮通关！`, changed: true };
        }
        return { ok: true, scoreDelta: 5, message: `点亮正确（${p.data.picked.length}/${p.data.targets.length}）`, changed: true };
      }
      return recordMistake(p, 10, '这格不是目标位置，核对坐标再试！');
    }
    case 'path_grid': {
      if ((action.index ?? -1) === p.data.endIdx) {
        return advanceRoundOrWin(p, 12, (rng) => buildPathRound(meta.type, rng, p.difficulty));
      }
      return recordMistake(p, 10, '终点算偏了，从起点重新按方向推演！');
    }
    case 'water_jug': {
      const d = p.data;
      const i = action.index === 1 ? 1 : 0;
      const j = 1 - i;
      if (action.kind === 'fill') {
        if (d.cur[i] === d.caps[i]) return { ok: false, scoreDelta: 0, message: `${d.caps[i]}L 杯已经满啦`, changed: false };
        d.cur[i] = d.caps[i];
        d.steps += 1;
      } else if (action.kind === 'empty') {
        if (d.cur[i] === 0) return { ok: false, scoreDelta: 0, message: `${d.caps[i]}L 杯已经是空的`, changed: false };
        d.cur[i] = 0;
        d.steps += 1;
      } else if (action.kind === 'pour') {
        const space = d.caps[j] - d.cur[j];
        const amt = Math.min(d.cur[i], space);
        if (amt <= 0) return { ok: false, scoreDelta: 0, message: '无法继续倾倒！', changed: false };
        d.cur[i] -= amt;
        d.cur[j] += amt;
        d.steps += 1;
      } else {
        return { ok: false, scoreDelta: 0, message: '无效倒水操作', changed: false };
      }
      if (d.cur[0] === d.target || d.cur[1] === d.target) {
        p.status = 'won';
        const bonus = Math.max(20, 40 - d.steps * 2);
        return { ok: true, scoreDelta: bonus, message: `成功量出 ${d.target}L！共用了 ${d.steps} 步！`, changed: true };
      }
      return { ok: true, scoreDelta: 0, message: `当前水量：${d.cur[0]}L / ${d.cur[1]}L（目标 ${d.target}L）`, changed: true };
    }
    case 'hanoi_tower': {
      const d = p.data;
      const idx = action.index ?? -1;
      if (idx < 0 || idx > 2) return { ok: false, scoreDelta: 0, message: '请选择 1~3 号柱', changed: false };
      if (d.selectedPeg < 0) {
        if (d.pegs[idx].length === 0) return { ok: false, scoreDelta: 0, message: '这根柱子是空的！', changed: false };
        d.selectedPeg = idx;
        return { ok: true, scoreDelta: 0, message: `已拿起第 ${idx + 1} 柱顶层圆盘，点击目标柱放下`, changed: true };
      }
      if (d.selectedPeg === idx) {
        d.selectedPeg = -1;
        return { ok: true, scoreDelta: 0, message: '已取消拿起', changed: true };
      }
      const fromPeg: number[] = d.pegs[d.selectedPeg];
      const toPeg: number[] = d.pegs[idx];
      const moving = fromPeg[fromPeg.length - 1];
      const topDest = toPeg.length > 0 ? toPeg[toPeg.length - 1] : 999;
      if (moving > topDest) {
        d.selectedPeg = -1;
        return { ok: false, scoreDelta: 0, message: '大盘不能压在小盘上！', changed: true };
      }
      fromPeg.pop();
      toPeg.push(moving);
      d.selectedPeg = -1;
      d.steps += 1;
      if (d.pegs[2].length === d.diskCount) {
        p.status = 'won';
        const bonus = Math.max(25, 45 - Math.max(0, d.steps - d.minSteps) * 2);
        return { ok: true, scoreDelta: bonus, message: `汉诺塔通关！共用了 ${d.steps} 步（最少 ${d.minSteps} 步）`, changed: true };
      }
      return { ok: true, scoreDelta: 0, message: `已移动圆盘（第 ${d.steps} 步）`, changed: true };
    }
    case 'one_stroke': {
      const d = p.data;
      if (action.kind === 'reset') {
        d.usedEdges = [];
        d.curNode = d.startNode;
        return { ok: true, scoreDelta: 0, message: '已重置起点，重新一笔画吧！', changed: true };
      }
      const target = action.index ?? -1;
      const edgeIdx = d.edges.findIndex((e: [number, number], idx: number) =>
        !d.usedEdges.includes(idx) &&
        ((e[0] === d.curNode && e[1] === target) || (e[1] === d.curNode && e[0] === target))
      );
      if (edgeIdx < 0) {
        return { ok: false, scoreDelta: 0, message: '没有可直接通往该点的未走连线！', changed: false };
      }
      d.usedEdges.push(edgeIdx);
      d.curNode = target;
      if (d.usedEdges.length === d.edges.length) {
        p.status = 'won';
        return { ok: true, scoreDelta: 32, message: `一笔画成功！全部 ${d.edges.length} 条连线一次走完！`, changed: true };
      }
      return { ok: true, scoreDelta: 0, message: `已走完 ${d.usedEdges.length}/${d.edges.length} 条线`, changed: true };
    }
    case 'nonogram': {
      const d = p.data;
      const idx = action.index ?? -1;
      const r = Math.floor(idx / d.size);
      const c = idx % d.size;
      if (r < 0 || r >= d.size || c < 0 || c >= d.size) return { ok: false, scoreDelta: 0, message: '无效坐标', changed: false };
      d.grid[r][c] = d.grid[r][c] === 1 ? 0 : 1;
      const matched = d.solution.every((row: number[], rr: number) =>
        row.every((val: number, cc: number) => d.grid[rr][cc] === val)
      );
      if (matched) {
        p.status = 'won';
        return { ok: true, scoreDelta: 34, message: '数织剪影完全还原！', changed: true };
      }
      return { ok: true, scoreDelta: 0, message: '继续根据数字线索填色！', changed: true };
    }
    case 'lights_out': {
      const d = p.data;
      const idx = action.index ?? -1;
      if (idx < 0 || idx > 8) return { ok: false, scoreDelta: 0, message: '无效灯格', changed: false };
      const r = Math.floor(idx / 3);
      const c = idx % 3;
      const pts = [[r, c], [r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]];
      for (const [nr, nc] of pts) {
        if (nr >= 0 && nr < 3 && nc >= 0 && nc < 3) {
          d.grid[nr * 3 + nc] = !d.grid[nr * 3 + nc];
        }
      }
      const lit = d.grid.filter(Boolean).length;
      if (lit === 9) {
        p.status = 'won';
        return { ok: true, scoreDelta: 34, message: '全部信号灯已变绿通行！', changed: true };
      }
      return { ok: true, scoreDelta: 0, message: `已翻转信号灯（当前 ${lit}/9 绿灯）`, changed: true };
    }
    case 'sliding_puzzle': {
      const d = p.data;
      const idx = action.index ?? -1;
      if (idx < 0 || idx > 8 || d.tiles[idx] === 0) {
        return { ok: false, scoreDelta: 0, message: '请点击空格旁的数字方块！', changed: false };
      }
      const blank = d.tiles.indexOf(0);
      const r1 = Math.floor(idx / 3), c1 = idx % 3;
      const r2 = Math.floor(blank / 3), c2 = blank % 3;
      if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) {
        return { ok: false, scoreDelta: 0, message: '只能移动紧挨空格的方块！', changed: false };
      }
      d.tiles[blank] = d.tiles[idx];
      d.tiles[idx] = 0;
      const solved = [1, 2, 3, 4, 5, 6, 7, 8, 0].every((v, i) => d.tiles[i] === v);
      if (solved) {
        p.status = 'won';
        return { ok: true, scoreDelta: 35, message: '数字华容道 1~8 全部归位！', changed: true };
      }
      return { ok: true, scoreDelta: 0, message: '方块已滑动，继续归位吧！', changed: true };
    }
  }
}
