// Seasons S07..S18 Blueprints (EP61..EP180, 120 episodes) for 《呼噜宝侦探》
// Pure TypeScript (zero Cocos dependency).

import type { EpisodeBlueprint } from './EpisodeBuilder';

export const BLUEPRINTS_S07_S18: EpisodeBlueprint[] = [
  // S07 · 竹林茶庄与古镇夜市 (EP61..EP70)
  { id: 61, season: 7, title: '提前发酸的明前春茶', trick: '发酵竹筒湿度调包', flaw: '竹筒封蜡内侧冷凝水超标+茶梗碎', culpritName: '树懒茶农', puzzleName: '证物分类排除' },
  { id: 62, season: 7, title: '夜市消失的糖画龙王', trick: '冰糖融化时间差', flaw: '摊底糖浆凝固方向与炉火距离不符', culpritName: '垂耳兔甜点师', puzzleName: '放大镜找不同' },
  { id: 63, season: 7, title: '会自己摇晃的竹灯笼', trick: '热空气上升对流', flaw: '灯笼罩顶多出隐藏细铁丝与余温蜡烛', culpritName: '狸猫道具师', puzzleName: '激光电网校准' },
  { id: 64, season: 7, title: '茶馆失窃的紫砂壶盖', trick: '同款粗陶涂油做旧', flaw: '吸水率测试与底款印泥微差异', culpritName: '乌龟古董商', puzzleName: '证物天平推理' },
  { id: 65, season: 7, title: '古石桥的半夜水声', trick: '节水木闸定时放水', flaw: '闸口青苔干湿线与上游水位记录冲突', culpritName: '水獭船长', puzzleName: '案发时间线还原' },
  { id: 66, season: 7, title: '夜市招财猫眨眼案', trick: '磁吸眼珠遥控拨动', flaw: '柜台下方藏弱磁铁与细线扣', culpritName: '红狐魔术师', puzzleName: '数字密码锁' },
  { id: 67, season: 7, title: '竹叶青茶渣的密码', trick: '干燥茶渣压印摩尔斯', flaw: '托盘茶渍点划间隔对应求救信号', culpritName: '考拉管理员', puzzleName: '预告函规律破译' },
  { id: 68, season: 7, title: '跑错摊位的臭豆腐味', trick: '排风软管悄悄转向', flaw: '竹篱后藏折叠风管直通隔壁摊位', culpritName: '熊猫大厨', puzzleName: '箭头路线追踪' },
  { id: 69, season: 7, title: '夜市钟声慢了十拍', trick: '钟槌裹软绒棉消音', flaw: '棉绒纤维颜色匹配演员袖口', culpritName: '鹦鹉主持人', puzzleName: '警铃暗号记忆' },
  { id: 70, season: 7, title: '【S07终】茶庄暗格的青铜印', trick: '双层茶匾夹带+热茶显影', flaw: '匾背木榫新鲜撬痕+温热字迹显现', culpritName: '怪盗 U', puzzleName: '密室滑块华容道' },

  // S08 · 星空电影片场奇案 (EP71..EP80)
  { id: 71, season: 8, title: '场记板少掉的三分钟', trick: '时间码跳帧剪辑', flaw: '窗外云影与演员影子位置不连续', culpritName: '变色龙电影导演', puzzleName: '证物顺序回放' },
  { id: 72, season: 8, title: '绿幕里消失的黄金飞船', trick: '同色绿布覆盖隐身', flaw: '绿幕边沿折痕露出金属反光角', culpritName: '萤火虫灯光师', puzzleName: '彩虹文字陷阱' },
  { id: 73, season: 8, title: '胶片盒里的空白预告', trick: '强光提前曝光致白', flaw: '暗房门缝漏出新鲜强光灯丝余热', culpritName: '见习助手豆豆', puzzleName: '保险柜电灯机关' },
  { id: 74, season: 8, title: '会飘浮的道具咖啡杯', trick: '鱼线吊挂反光角度', flaw: '45°斜照下杯柄旁反光丝线', culpritName: '红狐魔术师', puzzleName: '月光黑影配对' },
  { id: 75, season: 8, title: '配音室里的神秘回声', trick: '吸音海绵被偷偷抽走', flaw: '墙壁共振频谱与空箱回响', culpritName: '雪貂音乐家', puzzleName: '谁在说谎推理' },
  { id: 76, season: 8, title: '剧组盒饭集体变辣', trick: '辣油与甜酱油分装混淆', flaw: '瓶口油滴色差与包装批次号', culpritName: '熊猫大厨', puzzleName: '快眼数证物' },
  { id: 77, season: 8, title: '失踪的复古放映机镜头', trick: '广角镜筒装进画筒', flaw: '画筒重心偏移且内壁沾镜头擦拭绒', culpritName: '梅花鹿画家', puzzleName: '失窃证物记忆' },
  { id: 78, season: 8, title: '假摔倒的武替演员', trick: '道具海绵垫厚度差', flaw: '地板压缩印深度暴露预先垫厚', culpritName: '柴犬体育老师', puzzleName: '深夜脚印闪现' },
  { id: 79, season: 8, title: '深夜片场的蓝色鬼火', trick: '蓝光滤片叠加雾机', flaw: '灯架卡槽残留未卸蓝色玻璃滤片', culpritName: '萤火虫灯光师', puzzleName: '证物翻牌记忆' },
  { id: 80, season: 8, title: '【S08终】奥斯卡胡萝卜杯之夜', trick: '双机位镜面错位调包', flaw: '反光镜内秒表倒走暴露录播替身', culpritName: '怪盗 U', puzzleName: '齿轮转盘校准' },

  // S09 · 雪山冰雕节与木屋 (EP81..EP90)
  { id: 81, season: 9, title: '融化成水的小雪熊', trick: '地下暖气管道误开', flaw: '冰座四周融水呈同心圆扩散', culpritName: '松鼠钟表匠', puzzleName: '账单极速口算' },
  { id: 82, season: 9, title: '雪地木屋的断链锁', trick: '低温金属脆裂伪造', flaw: '断口金属光泽与人为锯齿划痕', culpritName: '北极熊冰雕师', puzzleName: '凑数破解暗格' },
  { id: 83, season: 9, title: '滑冰场突然变涩', trick: '冰面撒细沙与盐粒', flaw: '摩擦阻力区与鞋跟带入粗沙吻合', culpritName: '斑马检票员', puzzleName: '证物分类排除' },
  { id: 84, season: 9, title: '冰灯展的紫色冰块', trick: '食用色素分层冻结', flaw: '冰层横断面气泡密度与色素沉积', culpritName: '梅花鹿画家', puzzleName: '徽章镜面对称' },
  { id: 85, season: 9, title: '消失的雪橇犬铜铃', trick: '铃舌塞软橡皮静音', flaw: '铜铃内壁留有新鲜橡皮擦屑', culpritName: '柴犬体育老师', puzzleName: '警铃暗号记忆' },
  { id: 86, season: 9, title: '木屋壁炉倒灌浓烟', trick: '烟囱挡板被悄悄反插', flaw: '挡板柄上沾着新鲜手套绒毛', culpritName: '浣熊夜班保安', puzzleName: '案发时间线还原' },
  { id: 87, season: 9, title: '滑雪缆车3号舱卡死', trick: '滑轮缝塞冰块冻固', flaw: '滑轮内侧非自然规则方块冰痕', culpritName: '狸猫道具师', puzzleName: '齿轮转盘校准' },
  { id: 88, season: 9, title: '冰雕大赛的偷换锯片', trick: '锯齿磨损度与缺口', flaw: '冰面切痕纹路对应旧锯片缺齿', culpritName: '北极熊冰雕师', puzzleName: '放大镜找不同' },
  { id: 89, season: 9, title: '热姜茶变成咸汤', trick: '保温桶标签贴错', flaw: '桶底沉淀晶体形态与食盐一致', culpritName: '斗牛犬老板', puzzleName: '证物天平推理' },
  { id: 90, season: 9, title: '【S09终】冰宫王冠的折射谜题', trick: '冰棱镜全反射障眼', flaw: '阳光入射角改变瞬间露出空底座', culpritName: '怪盗 U', puzzleName: '箭头路线追踪' },

  // S10 · 地下地铁与隧道迷城 (EP91..EP100)
  { id: 91, season: 10, title: '跳过一站的幽灵列车', trick: '广播音频提前剪接', flaw: '车站实际进站时刻与报站音差4分钟', culpritName: '鹦鹉主持人', puzzleName: '警铃暗号记忆' },
  { id: 92, season: 10, title: '自动闸机吞掉的纪念币', trick: '币口贴透明窄胶条', flaw: '退币槽边缘残留剪口胶屑', culpritName: '斑马检票员', puzzleName: '放大镜找不同' },
  { id: 93, season: 10, title: '隧道里多出的红信号灯', trick: '手电筒套红玻璃纸', flaw: '灯座夹缝卡住红色滤光纸片', culpritName: '萤火虫灯光师', puzzleName: '保险柜电灯机关' },
  { id: 94, season: 10, title: '错位的末班车时刻表', trick: '磁吸数字牌倒置', flaw: '数字底纹印刷方向颠倒', culpritName: '河马列车长', puzzleName: '数字密码锁' },
  { id: 95, season: 10, title: '地下站台的回风谜案', trick: '检修风门忘记关闭', flaw: '风速表指向与气压差变化曲线', culpritName: '浣熊夜班保安', puzzleName: '箭头路线追踪' },
  { id: 96, season: 10, title: '行李寄存柜里的空盒子', trick: '双重底板暗箱', flaw: '柜内可用深度少8厘米', culpritName: '狸猫道具师', puzzleName: '密室滑块华容道' },
  { id: 97, season: 10, title: '消失的地铁老地图', trick: '卷轴藏入伞套夹层', flaw: '雨天伞尖干燥但伞套异常沉重', culpritName: '猫头鹰馆长', puzzleName: '失窃证物记忆' },
  { id: 98, season: 10, title: '屏蔽信号的2号通道', trick: '铝箔隔板误装盖住天线', flaw: '信号强度热力图突变边界', culpritName: '小白鼠实验员', puzzleName: '激光电网校准' },
  { id: 99, season: 10, title: '电梯总停在B2层', trick: '按钮缝隙卡进硬纸片', flaw: '纸片折痕匹配口袋票根缺角', culpritName: '企鹅邮差', puzzleName: '算式符号机关' },
  { id: 100, season: 10, title: '【S10终】环线列车的时间差劫案', trick: '反向环形车厢转移', flaw: '窗外广告牌出现顺序颠倒', culpritName: '怪盗 U', puzzleName: '证物顺序回放' },

  // S11 · 热带玻璃植物园 (EP101..EP110)
  { id: 101, season: 11, title: '一夜闭花的夜来香', trick: '人工强光扰乱光周期', flaw: '温室补光灯定时器被改到夜间', culpritName: '萤火虫灯光师', puzzleName: '保险柜电灯机关' },
  { id: 102, season: 11, title: '温室湿度骤降之谜', trick: '自动喷雾管被折叠卡死', flaw: '软管夹痕匹配护林工具钳', culpritName: '麋鹿雪山护林员', puzzleName: '案发时间线还原' },
  { id: 103, season: 11, title: '变色的蓝色绣球花', trick: '土壤酸碱度调节', flaw: '试纸测出花盆土呈强酸性', culpritName: '刺猬花艺师', puzzleName: '证物分类排除' },
  { id: 104, season: 11, title: '消失的捕蝇草标本', trick: '标本盒内留湿泥脚印', flaw: '脚印深度与植物园胶鞋码数吻合', culpritName: '乌龟古董商', puzzleName: '深夜脚印闪现' },
  { id: 105, season: 11, title: '兰花展的过敏元凶', trick: '外来百合花粉飘散', flaw: '花粉粒显微镜形态非兰花花粉', culpritName: '刺猬花艺师', puzzleName: '放大镜找不同' },
  { id: 106, season: 11, title: '温室玻璃顶的神秘裂纹', trick: '冷热温差爆裂', flaw: '裂纹呈辐射状无外部撞击中心点', culpritName: '山羊老教授', puzzleName: '证物天平推理' },
  { id: 107, season: 11, title: '偷吃热带芒果的影子', trick: '攀援痕+高枝果皮', flaw: '高枝只留禽类对趾爪印', culpritName: '鹦鹉主持人', puzzleName: '快手抓真凶' },
  { id: 108, season: 11, title: '枯萎的千年古蕨', trick: '浇入未稀释肥液烧根', flaw: '盆底结晶呈白色硝态盐块', culpritName: '考拉管理员', puzzleName: '算式符号机关' },
  { id: 109, season: 11, title: '自动遮阳帘半夜卷起', trick: '光敏传感器被纸片遮挡', flaw: '传感器罩上留有胶带残印', culpritName: '见习助手豆豆', puzzleName: '月光黑影配对' },
  { id: 110, season: 11, title: '【S11终】水晶花穹的隐形香料', trick: '香精扩散时间+风向定位', flaw: '浓度梯度直指北侧通风口外袋', culpritName: '怪盗 U', puzzleName: '箭头路线追踪' },

  // S12 · 海洋科考船与深海馆 (EP111..EP120)
  { id: 111, season: 12, title: '声呐屏幕上的假潜艇', trick: '沉底金属桶回声干扰', flaw: '回波静止不动不符合轨迹', culpritName: '章鱼海洋研究员', puzzleName: '预告函规律破译' },
  { id: 112, season: 12, title: '变咸的淡水储水箱', trick: '阀门误连通海水压载舱', flaw: '密度计读数符合海水比重', culpritName: '水獭船长', puzzleName: '证物天平推理' },
  { id: 113, season: 12, title: '漂走的海底珊瑚样本', trick: '未配重导致浮力上浮', flaw: '浮力大于重力样本漂在蓄水池', culpritName: '章鱼海洋研究员', puzzleName: '凑数破解暗格' },
  { id: 114, season: 12, title: '甲板指南针集体乱转', trick: '旁边堆放强磁铁矿石箱', flaw: '移开木箱后指针瞬间回归正北', culpritName: '山羊老教授', puzzleName: '激光电网校准' },
  { id: 115, season: 12, title: '深夜响起的雾号警报', trick: '气压阀螺丝松动误鸣', flaw: '螺丝口留有新鲜扳手咬痕', culpritName: '河马列车长', puzzleName: '警铃暗号记忆' },
  { id: 116, season: 12, title: '失踪的深海发光水母灯', trick: '电源线误插低压接口', flaw: '电压表读数不足点亮灯珠', culpritName: '小白鼠实验员', puzzleName: '保险柜电灯机关' },
  { id: 117, season: 12, title: '航海日志缺了风暴页', trick: '双面复印伪装整页', flaw: '页码骑缝印章断开错位', culpritName: '乌龟古董商', puzzleName: '极速档案编号' },
  { id: 118, season: 12, title: '救生圈重量异常轻', trick: '内芯泡沫被换薄层', flaw: '同款空重差0.8公斤', culpritName: '狸猫道具师', puzzleName: '证物天平推理' },
  { id: 119, season: 12, title: '船长室里的湿海图', trick: '水渍来自漏水空调管', flaw: '滴水成分无盐分排除海水', culpritName: '浣熊夜班保安', puzzleName: '谁在说谎推理' },
  { id: 120, season: 12, title: '【S12终】海沟宝盒的浮漂逃脱', trick: '定时脱钩气囊上浮', flaw: '海面风流计算锁定收回坐标', culpritName: '怪盗 U', puzzleName: '齿轮转盘校准' },

  // S13 · 机器人创客与科技馆 (EP121..EP130)
  { id: 121, season: 13, title: '罢工的迎宾小机器人', trick: '红外避障传感器贴黑胶', flaw: '胶片撕下后立刻恢复直行', culpritName: '小白鼠实验员', puzzleName: '激光电网校准' },
  { id: 122, season: 13, title: '3D打印机打出的怪兽', trick: '模型文件名悄悄替换', flaw: 'U盘插入时间与修改日志矛盾', culpritName: '见习助手豆豆', puzzleName: '极速档案编号' },
  { id: 123, season: 13, title: '静电球失灵之谜', trick: '湿度过高导致电荷泄放', flaw: '隐藏加湿器藏在通风口后', culpritName: '树懒茶农', puzzleName: '证物分类排除' },
  { id: 124, season: 13, title: '无人机的神秘坠落', trick: '电机螺旋桨装反型号', flaw: '升力变成向下推力导致俯冲', culpritName: '松鼠钟表匠', puzzleName: '算式符号机关' },
  { id: 125, season: 13, title: '会自己计时的激光门', trick: '反射镜角度偏移', flaw: '激光束错开接收器触发常报', culpritName: '萤火虫灯光师', puzzleName: '徽章镜面对称' },
  { id: 126, season: 13, title: '丢失的芯片金手指', trick: '磁吸工具盘底粘连', flaw: '盘底吸附微米级金属芯片', culpritName: '狸猫道具师', puzzleName: '放大镜找不同' },
  { id: 127, season: 13, title: '错乱的编程赛计分板', trick: '八进制与十进制混淆', flaw: '得分规律符合八进制换算', culpritName: '山羊老教授', puzzleName: '数字密码锁' },
  { id: 128, season: 13, title: '噪音超标的静音风扇', trick: '叶片沾上不平衡贴纸', flaw: '离心偏心产生规律共振', culpritName: '雪貂音乐家', puzzleName: '快眼数证物' },
  { id: 129, season: 13, title: '电磁锁半夜自动弹开', trick: '电源断电即释放', flaw: '跳闸记录时间与弹开完全重合', culpritName: '浣熊夜班保安', puzzleName: '案发时间线还原' },
  { id: 130, season: 13, title: '【S13终】AI展厅的镜像替身', trick: '屏幕回放循环欺骗监控', flaw: '右下角秒针阴影不随光线变化', culpritName: '怪盗 U', puzzleName: '证物顺序回放' },

  // S14 · 风车牧场与四季农庄 (EP131..EP140)
  { id: 131, season: 14, title: '停转的大木风车', trick: '刹车楔块卡进木齿轮', flaw: '楔块材质匹配木工余料', culpritName: '松鼠钟表匠', puzzleName: '齿轮转盘校准' },
  { id: 132, season: 14, title: '奶牛场的牛奶变少', trick: '挤奶机真空管漏气', flaw: '管壁针刺微孔漏气嘶响', culpritName: '小白鼠实验员', puzzleName: '放大镜找不同' },
  { id: 133, season: 14, title: '麦田里的规则圆圈', trick: '桩钉与绳索画圆踩平', flaw: '圆心处留有铁桩拔出深孔', culpritName: '柴犬体育老师', puzzleName: '徽章镜面对称' },
  { id: 134, season: 14, title: '蜂蜜罐里的神秘颗粒', trick: '低温结晶现象', flaw: '温水隔水加热瞬间完全溶解', culpritName: '垂耳兔甜点师', puzzleName: '证物分类排除' },
  { id: 135, season: 14, title: '消失的金色稻草人', trick: '衣服挂到晾晒高杆', flaw: '风向推算不可能飘去上风处', culpritName: '变色龙电影导演', puzzleName: '箭头路线追踪' },
  { id: 136, season: 14, title: '提前孵化的彩蛋误会', trick: '恒温灯档位误调高', flaw: '温度计曲线出现连续高温', culpritName: '斗牛犬老板', puzzleName: '账单极速口算' },
  { id: 137, season: 14, title: '农庄井水突然变浑', trick: '下雨地表泥沙渗漏', flaw: '雨水与井水浊度变化同步', culpritName: '麋鹿雪山护林员', puzzleName: '谁在说谎推理' },
  { id: 138, season: 14, title: '丢了一车的胡萝卜', trick: '车辙深浅显示早已卸货', flaw: '重车辙在岔路口突然变浅', culpritName: '水獭船长', puzzleName: '深夜脚印闪现' },
  { id: 139, season: 14, title: '温室草莓被偷咬', trick: '牙齿印幅宽辨别动物', flaw: '门齿宽4mm符合啮齿类特征', culpritName: '树懒茶农', puzzleName: '证物天平推理' },
  { id: 140, season: 14, title: '【S14终】丰收祭的稻草迷宫', trick: '临时移板改写死胡同', flaw: '稻草捆底部新鲜拖拽划痕', culpritName: '怪盗 U', puzzleName: '迷宫追捕机关' },

  // S15 · 百年书院与古籍修复室 (EP141..EP150)
  { id: 141, season: 15, title: '掉页的百年算经', trick: '骑缝编号断层+胶水色差', flaw: '现代白乳胶荧光反应异于古浆糊', culpritName: '乌龟古董商', puzzleName: '极速档案编号' },
  { id: 142, season: 15, title: '砚台里的假徽墨', trick: '碳粉混合香气不符', flaw: '纸面晕染轮廓无古墨层次感', culpritName: '梅花鹿画家', puzzleName: '放大镜找不同' },
  { id: 143, season: 15, title: '藏书阁的书架移位', trick: '地板滚轮暗轨道压痕', flaw: '灰尘断裂带显示整排移动60cm', culpritName: '考拉管理员', puzzleName: '密室滑块华容道' },
  { id: 144, season: 15, title: '偷换的拓片真迹', trick: '宣纸帘纹方向不一致', flaw: '逆光观察水印与纤维排列', culpritName: '猫头鹰馆长', puzzleName: '月光黑影配对' },
  { id: 145, season: 15, title: '突然变湿的古籍箱', trick: '吸湿硅胶袋饱和变粉', flaw: '变色指示剂显示失效状态', culpritName: '树懒茶农', puzzleName: '证物分类排除' },
  { id: 146, season: 15, title: '书院钟鸣多敲一声', trick: '绳结缠绕多拉一次', flaw: '绳柄磨痕显示二次发力', culpritName: '企鹅邮差', puzzleName: '警铃暗号记忆' },
  { id: 147, season: 15, title: '密函里的无字天书', trick: '淀粉水碘液显影', flaw: '涂抹淡碘后蓝紫色字迹浮现', culpritName: '小白鼠实验员', puzzleName: '彩虹文字陷阱' },
  { id: 148, season: 15, title: '失踪的镇院玉镇纸', trick: '同重青石块调包', flaw: '密度测试数值明显低于玉石', culpritName: '乌龟古董商', puzzleName: '证物天平推理' },
  { id: 149, season: 15, title: '窗棂上的神秘日影', trick: '节气太阳高度角误差', flaw: '当日正午影长与口供时刻矛盾', culpritName: '山羊老教授', puzzleName: '案发时间线还原' },
  { id: 150, season: 15, title: '【S15终】兰亭摹本的折纸暗道', trick: '折页夹层藏微缩图', flaw: '紫外荧光笔点亮隐藏折线', culpritName: '怪盗 U', puzzleName: '预告函规律破译' },

  // S16 · 沙漠绿洲与商队遗迹 (EP151..EP160)
  { id: 151, season: 16, title: '消失的绿洲水囊', trick: '皮囊底缝线渗水', flaw: '沙地湿斑面积与滴速推算时间', culpritName: '骆驼沙海向导', puzzleName: '案发时间线还原' },
  { id: 152, season: 16, title: '沙漠海市蜃楼假象', trick: '光线全反射折射虚像', flaw: '倒影方向与实际建筑高度不符', culpritName: '变色龙电影导演', puzzleName: '徽章镜面对称' },
  { id: 153, season: 16, title: '商队罗盘指向偏差', trick: '金属水壶贴近磁针', flaw: '移开水壶后立刻恢复正确方位', culpritName: '水獭船长', puzzleName: '激光电网校准' },
  { id: 154, season: 16, title: '沙丘上的神秘足迹消失', trick: '沙风吹掩频率测算', flaw: '仅新踩半小时内足迹保留棱角', culpritName: '骆驼沙海向导', puzzleName: '深夜脚印闪现' },
  { id: 155, season: 16, title: '古城墙的太阳钟失准', trick: '指针石柱被人为斜插', flaw: '底座阴影新旧土色差异', culpritName: '山羊老教授', puzzleName: '算式符号机关' },
  { id: 156, season: 16, title: '夜晚突降的沙坑陷阱', trick: '干燥流沙层塌陷特征', flaw: '边缘留有铁锹规则铲痕', culpritName: '浣熊夜班保安', puzzleName: '迷宫追捕机关' },
  { id: 157, season: 16, title: '遗迹石门打不开', trick: '沙粒卡死下滑配重槽', flaw: '槽内沙粒粒径异于外部风沙', culpritName: '狸猫道具师', puzzleName: '齿轮转盘校准' },
  { id: 158, season: 16, title: '失窃的青铜星盘', trick: '包裹入厚毡布隔热隐身', flaw: '昼夜温差下异常发凉的包裹', culpritName: '乌龟古董商', puzzleName: '失窃证物记忆' },
  { id: 159, season: 16, title: '营地篝火莫名熄灭', trick: '沙袋暗压通风口缺氧', flaw: '灰烬呈现不完全燃烧炭黑', culpritName: '熊猫大厨', puzzleName: '谁在说谎推理' },
  { id: 160, season: 16, title: '【S16终】金字塔影子的午夜交接', trick: '月光投影三角定位', flaw: '按月升方位角锁定藏匿点', culpritName: '怪盗 U', puzzleName: '箭头路线追踪' },

  // S17 · 赛车嘉年华与维修站 (EP161..EP170)
  { id: 161, season: 17, title: '赛前爆胎的红赛车', trick: '赛道藏三角图钉', flaw: '图钉底漆匹配维修箱旧盒', culpritName: '斑马检票员', puzzleName: '放大镜找不同' },
  { id: 162, season: 17, title: '计时器快了0.5秒', trick: '光电门遮挡位置前移', flaw: '地面固定胶印偏移2米', culpritName: '松鼠钟表匠', puzzleName: '账单极速口算' },
  { id: 163, season: 17, title: '维修站失踪的扳手', trick: '吸在车底大梁磁铁上', flaw: '金属敲击回声定位异物', culpritName: '柴犬体育老师', puzzleName: '快眼数证物' },
  { id: 164, season: 17, title: '赛道上的神秘油渍', trick: '冷却水与机油色散区别', flaw: '彩虹油膜漂浮测试锁定源头', culpritName: '小白鼠实验员', puzzleName: '证物分类排除' },
  { id: 165, season: 17, title: '终点旗提前挥舞', trick: '对讲机串频误听口令', flaw: '通话频道记录差1个频点', culpritName: '鹦鹉主持人', puzzleName: '警铃暗号记忆' },
  { id: 166, season: 17, title: '备用轮胎花纹不符', trick: '光头胎误换雨胎', flaw: '湿地排水槽深浅完全不同', culpritName: '河马列车长', puzzleName: '徽章镜面对称' },
  { id: 167, season: 17, title: '领奖台奖杯变轻', trick: '内部铅块配重被抽出', flaw: '底垫螺丝新鲜拧动划痕', culpritName: '狸猫道具师', puzzleName: '证物天平推理' },
  { id: 168, season: 17, title: '赛前彩排的浓烟恶作剧', trick: '干冰机误接暖风管', flaw: '雾气向上升腾而非贴地扩散', culpritName: '红狐魔术师', puzzleName: '快手抓真凶' },
  { id: 169, season: 17, title: '选手号牌被调换', trick: '磁性贴片对调数字', flaw: '胶边折角与原框不吻合', culpritName: '变色龙电影导演', puzzleName: '数字密码锁' },
  { id: 170, season: 17, title: '【S17终】冠军头盔的终点漂移', trick: '烟雾幕布+双车同款掩护', flaw: '轮胎热成像残迹揭示换车口', culpritName: '怪盗 U', puzzleName: '证物顺序回放' },

  // S18 · 交响音乐村与乐器坊 (EP171..EP180)
  { id: 171, season: 18, title: '跑调的三角钢琴A音', trick: '弦槌毡垫被塞入小硬币', flaw: '金属敲击泛音异常刺耳', culpritName: '雪貂音乐家', puzzleName: '证物数独机关' },
  { id: 172, season: 18, title: '大提琴音孔里的纸条', trick: '共鸣箱阻尼使音量衰减', flaw: '声压表读数下降6分贝', culpritName: '考拉管理员', puzzleName: '预告函规律破译' },
  { id: 173, season: 18, title: '失窃的百年小提琴松香', trick: '同色蜂蜡块调包', flaw: '摩擦无抓弦阻力与松脂味', culpritName: '乌龟古董商', puzzleName: '证物分类排除' },
  { id: 174, season: 18, title: '鼓面突然发闷', trick: '鼓底气孔被胶带封死', flaw: '内部空气无法震动泄压', culpritName: '狸猫道具师', puzzleName: '放大镜找不同' },
  { id: 175, season: 18, title: '消失的指挥家节拍器', trick: '藏于同色木质谱架底', flaw: '规律滴答声通过木板传导', culpritName: '树懒茶农', puzzleName: '月光黑影配对' },
  { id: 176, season: 18, title: '音乐厅回音过长', trick: '吸音绒帘被悄悄卷高', flaw: '窗帘卷轴电机刚运行余温', culpritName: '萤火虫灯光师', puzzleName: '保险柜电灯机关' },
  { id: 177, season: 18, title: '乐谱架莫名倾倒', trick: '底座配重螺丝未拧紧', flaw: '地面螺母滚落位置反推方向', culpritName: '松鼠钟表匠', puzzleName: '凑数破解暗格' },
  { id: 178, season: 18, title: '假唱的双簧管独奏', trick: '后台隐藏蓝牙小音箱', flaw: '音量方向源头与舞台不符', culpritName: '鹦鹉主持人', puzzleName: '谁在说谎推理' },
  { id: 179, season: 18, title: '室外草坪演出的静电噪音', trick: '话筒线与电源线平行贴合', flaw: '电磁感应产生50Hz嗡声', culpritName: '山羊老教授', puzzleName: '激光电网校准' },
  { id: 180, season: 18, title: '【S18终】星光交响夜的金音叉', trick: '音叉共鸣共振解锁暗盒', flaw: '敲击440Hz触发隐藏机关', culpritName: '怪盗 U', puzzleName: '齿轮转盘校准' },
];
