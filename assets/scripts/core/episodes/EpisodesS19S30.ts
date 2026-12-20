// Seasons S19..S30 Blueprints (EP181..EP300, 120 episodes) for 《呼噜宝侦探》
// Pure TypeScript (zero Cocos dependency).

import type { EpisodeBlueprint } from './EpisodeBuilder';

export const BLUEPRINTS_S19_S30: EpisodeBlueprint[] = [
  // S19 · 云端气象站与热气球 (EP181..EP190)
  { id: 181, season: 19, title: '突然失灵的百叶箱', trick: '温度计旁偷放小暖贴', flaw: '温度曲线呈非自然阶梯骤升', culpritName: '浣熊夜班保安', puzzleName: '案发时间线还原' },
  { id: 182, season: 19, title: '飘向反方向的气象气球', trick: '地面逆风层误判', flaw: '不同海拔风向标对比揭露风切变', culpritName: '山羊老教授', puzzleName: '箭头路线追踪' },
  { id: 183, season: 19, title: '消失的雨量计数据', trick: '漏斗口被枯叶半遮', flaw: '周边水洼高度远超仪器读数', culpritName: '麋鹿雪山护林员', puzzleName: '证物天平推理' },
  { id: 184, season: 19, title: '晨露里的假脚印', trick: '露水未干时段反推时间', flaw: '草叶倒伏角度与踩踏新旧', culpritName: '骆驼沙海向导', puzzleName: '深夜脚印闪现' },
  { id: 185, season: 19, title: '气压计指针卡死', trick: '表盘进水锈蚀齿轮', flaw: '轻敲玻璃表盘无弹性回跳', culpritName: '松鼠钟表匠', puzzleName: '齿轮转盘校准' },
  { id: 186, season: 19, title: '热气球吊篮少了个沙袋', trick: '浮力平衡偏移倾斜', flaw: '沙袋缝线留有割断刀口', culpritName: '河马列车长', puzzleName: '凑数破解暗格' },
  { id: 187, season: 19, title: '云雾里闪过的神秘彩虹', trick: '喷雾器+背光折射角度', flaw: '人造虹弧半径异于自然虹', culpritName: '梅花鹿画家', puzzleName: '徽章镜面对称' },
  { id: 188, season: 19, title: '报警提前的霜冻铃', trick: '冰块贴住感应探头', flaw: '探头下方留有规则融水圈', culpritName: '小白鼠实验员', puzzleName: '警铃暗号记忆' },
  { id: 189, season: 19, title: '丢失的风速记录带', trick: '墨水针被细棉线挂起', flaw: '记录带出现完全水平直线', culpritName: '考拉管理员', puzzleName: '极速档案编号' },
  { id: 190, season: 19, title: '【S19终】云海之上的气压密室', trick: '高空低气压密封盒膨开', flaw: '降落后自动吸紧无法徒手开启', culpritName: '怪盗 U', puzzleName: '密室滑块华容道' },

  // S20 · 非遗木作坊与风筝街 (EP191..EP200)
  { id: 191, season: 20, title: '散架的鲁班锁展品', trick: '抽错核心榫条顺序', flaw: '榫头压痕显示反向敲击', culpritName: '松鼠钟表匠', puzzleName: '密室滑块华容道' },
  { id: 192, season: 20, title: '飞不起的巨型蝴蝶风筝', trick: '左右翼面积差导致失衡', flaw: '重心偏离中轴线4厘米', culpritName: '红狐魔术师', puzzleName: '徽章镜面对称' },
  { id: 193, season: 20, title: '木雕猫的眼珠失踪', trick: '同色玻璃珠被蜡封替换', flaw: '反光折射率与原黑曜石不同', culpritName: '乌龟古董商', puzzleName: '放大镜找不同' },
  { id: 194, season: 20, title: '断成两截的风筝线', trick: '玻璃砂纸摩擦割断', flaw: '断口纤维呈磨毛而非利刃切', culpritName: '斑马检票员', puzzleName: '证物分类排除' },
  { id: 195, season: 20, title: '突然变软的漆器托盘', trick: '湿度过高未彻底阴干', flaw: '指压留浅印无开裂脆感', culpritName: '树懒茶农', puzzleName: '失窃证物记忆' },
  { id: 196, season: 20, title: '消失的木工刨花图案', trick: '吸尘器袋里藏回失物', flaw: '吸力方向与灰尘分层', culpritName: '狸猫道具师', puzzleName: '快眼数证物' },
  { id: 197, season: 20, title: '假古董木箱做旧', trick: '咖啡渍染色冒充包浆', flaw: '湿布擦拭掉色呈浅褐色', culpritName: '乌龟古董商', puzzleName: '证物天平推理' },
  { id: 198, season: 20, title: '纸糊灯笼夜里自燃误会', trick: '蜡烛倾倒接触干竹骨', flaw: '焦痕集中于单侧倾倒角', culpritName: '萤火虫灯光师', puzzleName: '保险柜电灯机关' },
  { id: 199, season: 20, title: '错位的风筝街门牌', trick: '双面磁贴翻面', flaw: '螺孔方向暴露刚翻转', culpritName: '企鹅邮差', puzzleName: '数字密码锁' },
  { id: 200, season: 20, title: '【S20终】百鸟风筝阵的空中密语', trick: '风筝高低排成莫尔斯点划', flaw: '俯视照片还原字母密语', culpritName: '怪盗 U', puzzleName: '预告函规律破译' },

  // S21 · 极光灯塔岛与渔港 (EP201..EP210)
  { id: 201, season: 21, title: '退潮后消失的小木船', trick: '潮汐线差算错未拴死', flaw: '缆绳断口光滑为松脱非割断', culpritName: '水獭船长', puzzleName: '案发时间线还原' },
  { id: 202, season: 21, title: '变暗的灯塔透镜', trick: '玻璃罩被涂上薄海盐雾', flaw: '擦拭纸测出高浓度氯化钠', culpritName: '章鱼海洋研究员', puzzleName: '放大镜找不同' },
  { id: 203, season: 21, title: '极光夜里的神秘绿光', trick: '探照灯加绿滤片伪造', flaw: '光束发散角固定且指向灯塔', culpritName: '萤火虫灯光师', puzzleName: '彩虹文字陷阱' },
  { id: 204, season: 21, title: '渔网里捞出的空宝箱', trick: '箱底钻孔灌沙增重下沉', flaw: '孔内留有新凿新鲜木屑', culpritName: '乌龟古董商', puzzleName: '证物天平推理' },
  { id: 205, season: 21, title: '岛上无线电突然静音', trick: '天线接头被松开半圈', flaw: '螺口氧化层被新鲜磨亮', culpritName: '山羊老教授', puzzleName: '激光电网校准' },
  { id: 206, season: 21, title: '冰冷的海风警钟', trick: '钟绳被海草缠死打滑', flaw: '绳身绿藻非风吹所能到达高度', culpritName: '麋鹿雪山护林员', puzzleName: '警铃暗号记忆' },
  { id: 207, season: 21, title: '失窃的灯塔值班印章', trick: '印泥干燥无当日新痕', flaw: '印章侧缝粘着旧海图纸屑', culpritName: '考拉管理员', puzzleName: '极速档案编号' },
  { id: 208, season: 21, title: '码头鱼筐变轻之谜', trick: '底部冰块融化流水减重', flaw: '筐底融水总量等于损失重量', culpritName: '熊猫大厨', puzzleName: '账单极速口算' },
  { id: 209, season: 21, title: '谁动了海鸟观测本', trick: '羽绒夹页揭示鸟类特征', flaw: '墨水未干时间与涨潮时刻吻合', culpritName: '见习助手豆豆', puzzleName: '月光黑影配对' },
  { id: 210, season: 21, title: '【S21终】极光折射下的水晶航标', trick: '冰晶光晕+浮标夜灯错位', flaw: '三角测量法锁定真实航标', culpritName: '怪盗 U', puzzleName: '箭头路线追踪' },

  // S22 · 地下钟乳洞与探矿队 (EP211..EP220)
  { id: 211, season: 22, title: '钟乳石下的神秘敲击声', trick: '水滴击中空铁桶共鸣', flaw: '敲击间隔与钟乳滴水严格同步', culpritName: '狸猫道具师', puzzleName: '谁在说谎推理' },
  { id: 212, season: 22, title: '发光的假矿石标本', trick: '涂抹夜光涂料充当萤石', flaw: '关灯后余辉衰变曲线不同', culpritName: '梅花鹿画家', puzzleName: '证物分类排除' },
  { id: 213, season: 22, title: '洞穴温度骤变之谜', trick: '隐藏排气扇抽走暖空气', flaw: '纸巾测出气流朝向石缝', culpritName: '北极熊冰雕师', puzzleName: '算式符号机关' },
  { id: 214, season: 22, title: '消失的地质锤', trick: '铁锤被强磁岩壁吸住', flaw: '指南针偏转定位隐藏石台', culpritName: '山羊老教授', puzzleName: '迷宫追捕机关' },
  { id: 215, season: 22, title: '地下暗河水位突涨', trick: '上游临时土坝被冲垮', flaw: '水质浊度与泥沙颗粒陡增', culpritName: '水獭船长', puzzleName: '案发时间线还原' },
  { id: 216, season: 22, title: '回声传错方向的密道', trick: '拐角支起硬木板反射声波', flaw: '声音到达时间差反推反射面', culpritName: '雪貂音乐家', puzzleName: '箭头路线追踪' },
  { id: 217, season: 22, title: '样品袋里的白粉末', trick: '碳酸钙钟乳粉非食盐', flaw: '遇酸气泡反应测试验证', culpritName: '小白鼠实验员', puzzleName: '证物分类排除' },
  { id: 218, season: 22, title: '头灯电池提前耗尽', trick: '低温环境下电容电压骤降', flaw: '移入暖袋后电量读数回升', culpritName: '松鼠钟表匠', puzzleName: '凑数破解暗格' },
  { id: 219, season: 22, title: '石壁新画的矿脉箭头', trick: '粉笔灰浮于表面无包浆', flaw: '擦拭后露出真正古矿标', culpritName: '乌龟古董商', puzzleName: '放大镜找不同' },
  { id: 220, season: 22, title: '【S22终】地下水晶殿的声波锁', trick: '特定音高震开暗扣', flaw: '频率与金属门环共振匹配', culpritName: '怪盗 U', puzzleName: '齿轮转盘校准' },

  // S23 · 童话邮局总局与集邮展 (EP221..EP230)
  { id: 221, season: 23, title: '盖错日期的纪念邮戳', trick: '滚轮日期未回调一日', flaw: '油墨深浅区分前后批信件', culpritName: '企鹅邮差', puzzleName: '极速档案编号' },
  { id: 222, season: 23, title: '变轻的挂号信箱', trick: '底部夹层暗抽信封', flaw: '箱体外部高度与内部差5cm', culpritName: '狸猫道具师', puzzleName: '证物天平推理' },
  { id: 223, season: 23, title: '消失的错版邮票', trick: '同图案普通票齿孔数不符', flaw: '放大镜核对齿孔密度', culpritName: '乌龟古董商', puzzleName: '放大镜找不同' },
  { id: 224, season: 23, title: '会自己发声的明信片', trick: '夹层粘超薄音乐芯片', flaw: '透光检查露出圆形纽扣电池', culpritName: '鹦鹉主持人', puzzleName: '警铃暗号记忆' },
  { id: 225, season: 23, title: '邮袋里的神秘湿气', trick: '袋底冰袋融化渗漏', flaw: '渗水温度偏低排除室外雨', culpritName: '垂耳兔甜点师', puzzleName: '证物分类排除' },
  { id: 226, season: 23, title: '错分拣的加急包裹', trick: '条码贴纸被整张覆盖', flaw: '掀开表层露出原始地址条码', culpritName: '斑马检票员', puzzleName: '数字密码锁' },
  { id: 227, season: 23, title: '隐形墨水写的信', trick: '柠檬汁加热显色', flaw: '低温烤灯照出淡褐字迹', culpritName: '小白鼠实验员', puzzleName: '彩虹文字陷阱' },
  { id: 228, season: 23, title: '称重机多算50克', trick: '秤盘底粘小块硬币', flaw: '归零校核暴露负偏差', culpritName: '斗牛犬老板', puzzleName: '账单极速口算' },
  { id: 229, season: 23, title: '档案室里的双胞胎信封', trick: '邮票水印方向正反互异', flaw: '侧光透视分辨真假', culpritName: '考拉管理员', puzzleName: '月光黑影配对' },
  { id: 230, season: 23, title: '【S23终】金色邮筒的瞬移魔术', trick: '双通道邮袋斜槽滑落', flaw: '跟踪荧光粉标定终末篮', culpritName: '怪盗 U', puzzleName: '证物顺序回放' },

  // S24 · 古城墙元宵灯会 (EP231..EP240)
  { id: 231, season: 24, title: '走马灯突然停转', trick: '热源蜡烛偏离中轴', flaw: '气流不均导致扇叶停摆', culpritName: '萤火虫灯光师', puzzleName: '齿轮转盘校准' },
  { id: 232, season: 24, title: '灯谜纸条被调包', trick: '谜面字形对称改字', flaw: '笔迹压痕与背面墨透差异', culpritName: '考拉管理员', puzzleName: '彩虹文字陷阱' },
  { id: 233, season: 24, title: '消失的元宵花灯王', trick: '同款小型灯置于近景错觉', flaw: '透视比例参照城砖高度', culpritName: '变色龙电影导演', puzzleName: '徽章镜面对称' },
  { id: 234, season: 24, title: '汤圆馅料集体变咸', trick: '盐罐与糖粉罐外形混淆', flaw: '颗粒折射率与溶解度差异', culpritName: '熊猫大厨', puzzleName: '证物分类排除' },
  { id: 235, season: 24, title: '城门楼的神秘影子', trick: '剪影距离光源太近放大', flaw: '比例计算还原真实身高', culpritName: '红狐魔术师', puzzleName: '月光黑影配对' },
  { id: 236, season: 24, title: '提前绽放的小烟花', trick: '引线被悄悄接短一半', flaw: '燃烧时长按长度比例缩短', culpritName: '狸猫道具师', puzzleName: '算式符号机关' },
  { id: 237, season: 24, title: '城墙砖缝的荧光箭头', trick: '涂抹反光漆指引死角', flaw: '紫外手电下显出品牌编号', culpritName: '梅花鹿画家', puzzleName: '箭头路线追踪' },
  { id: 238, season: 24, title: '人流拥堵的虚假警报', trick: '喇叭录音循环播放', flaw: '背景杂音每隔30秒完全重复', culpritName: '鹦鹉主持人', puzzleName: '警铃暗号记忆' },
  { id: 239, season: 24, title: '灯会抽奖箱少了个号球', trick: '磁性球吸在箱顶铁皮', flaw: '晃动听声确定异物位置', culpritName: '斑马检票员', puzzleName: '证物数独机关' },
  { id: 240, season: 24, title: '【S24终】万灯升空之夜的调包', trick: '孔明灯热空气托走轻量假品', flaw: '测算风速风向回收真玉佩', culpritName: '怪盗 U', puzzleName: '预告函规律破译' },

  // S25 · 未来生态园与垂直农场 (EP241..EP250)
  { id: 241, season: 25, title: '突然发黄的水培生菜', trick: '营养液断泵导致缺氧', flaw: '水位感应器与氧含量骤降', culpritName: '小白鼠实验员', puzzleName: '证物分类排除' },
  { id: 242, season: 25, title: '紫光灯变成白光灯', trick: '红蓝LED灯珠烧毁一色', flaw: '光谱卡片测试缺红光波段', culpritName: '萤火虫灯光师', puzzleName: '彩虹文字陷阱' },
  { id: 243, season: 25, title: '生态穹顶温度飙升', trick: '遮阳膜卡住未展开', flaw: '传动链条缺一节插销', culpritName: '松鼠钟表匠', puzzleName: '齿轮转盘校准' },
  { id: 244, season: 25, title: '失踪的有机肥料配方', trick: '纸条藏在保温杯夹底', flaw: '杯重超常且轻晃有干纸声', culpritName: '树懒茶农', puzzleName: '证物天平推理' },
  { id: 245, season: 25, title: '分类垃圾箱报警出错', trick: '金属贴纸贴在纸盒上', flaw: '涡电流感应误判材质', culpritName: '见习助手豆豆', puzzleName: '证物分类排除' },
  { id: 246, season: 25, title: '自动灌溉多浇十倍水', trick: '定时芯片小数点错位', flaw: '浇水量呈10倍整数关系', culpritName: '浣熊夜班保安', puzzleName: '账单极速口算' },
  { id: 247, season: 25, title: '垂直货架3层歪斜', trick: '配重块移至单侧', flaw: '扭矩重心偏移引发警报', culpritName: '河马列车长', puzzleName: '凑数破解暗格' },
  { id: 248, season: 25, title: '神秘的甜味雨水', trick: '喷雾管道误混蜂蜜水', flaw: '折射糖度计读数异常升高', culpritName: '垂耳兔甜点师', puzzleName: '放大镜找不同' },
  { id: 249, season: 25, title: '堆肥箱提前发臭', trick: '密封盖压死无氧气厌氧', flaw: '测温计显示温度异常下降', culpritName: '麋鹿雪山护林员', puzzleName: '谁在说谎推理' },
  { id: 250, season: 25, title: '【S25终】生态方舟的种子库谜案', trick: '真空密封罐减压防开', flaw: '平衡气压阀后无损取回', culpritName: '怪盗 U', puzzleName: '密室滑块华容道' },

  // S26 · 货运码头与远洋货轮 (EP251..EP260)
  { id: 251, season: 26, title: '货轮吃水线莫名上升', trick: '暗中卸走压载铁块', flaw: '吃水刻度与货单重量不符', culpritName: '水獭船长', puzzleName: '证物天平推理' },
  { id: 252, season: 26, title: '封签完好的空货箱', trick: '箱底钢板螺丝内卸', flaw: '螺帽磨损痕匹配专用工具', culpritName: '狸猫道具师', puzzleName: '放大镜找不同' },
  { id: 253, season: 26, title: '错运的香蕉集装箱', trick: '涂改箱号数字', flaw: '刮开表层露出原始底漆', culpritName: '斑马检票员', puzzleName: '数字密码锁' },
  { id: 254, season: 26, title: '冷藏柜温度升高', trick: '门封橡胶条夹入硬绳', flaw: '漏冷气流凝结出白霜带', culpritName: '北极熊冰雕师', puzzleName: '案发时间线还原' },
  { id: 255, season: 26, title: '消失的报关印章', trick: '吸附在铁制档案柜顶板', flaw: '顶板磁吸力与灰尘印', culpritName: '乌龟古董商', puzzleName: '极速档案编号' },
  { id: 256, season: 26, title: '港口吊机突然偏摆', trick: '阵风风速超安全阈值', flaw: '风速记录仪与摇摆峰谷同步', culpritName: '骆驼沙海向导', puzzleName: '箭头路线追踪' },
  { id: 257, season: 26, title: '货舱里的海水渗漏误会', trick: '冷凝水管接头脱落', flaw: '电导率检测为淡水非海水', culpritName: '章鱼海洋研究员', puzzleName: '证物分类排除' },
  { id: 258, season: 26, title: '夜班集装箱移动之谜', trick: '轮胎印宽度异于叉车', flaw: '轮距匹配手动液压车', culpritName: '河马列车长', puzzleName: '深夜脚印闪现' },
  { id: 259, season: 26, title: '丢了铅封的精密仪', trick: '蜡封被热风吹软重压', flaw: '印纹边缘出现双层重影', culpritName: '红狐魔术师', puzzleName: '证物顺序回放' },
  { id: 260, season: 26, title: '【S26终】远洋货轮的星辰箱', trick: '集装箱拼字藏暗码', flaw: '航拍图连读出隐藏泊位', culpritName: '怪盗 U', puzzleName: '预告函规律破译' },

  // S27 · 动物园兽医站与保育园 (EP261..EP270)
  { id: 261, season: 27, title: '消失的熊猫特供竹笋', trick: '推车轮印转向茶庄仓', flaw: '地面散落新鲜笋衣碎屑', culpritName: '熊猫大厨', puzzleName: '箭头路线追踪' },
  { id: 262, season: 27, title: '鹦鹉笼门没锁的真相', trick: '鹦鹉自己拨开插销', flaw: '金属插销内侧留尖喙咬痕', culpritName: '鹦鹉主持人', puzzleName: '快手抓真凶' },
  { id: 263, season: 27, title: '温控箱里的蛇蛋凉了', trick: '插头被保洁拖把碰松', flaw: '插座周边有湿拖把弧形痕', culpritName: '浣熊夜班保安', puzzleName: '案发时间线还原' },
  { id: 264, season: 27, title: '兽医站少了一瓶钙片', trick: '瓶子滚入药柜底缝', flaw: '敲击共振与灰尘轨迹', culpritName: '小白鼠实验员', puzzleName: '放大镜找不同' },
  { id: 265, season: 27, title: '夜行馆灯光突然大亮', trick: '定时开关设成白天模式', flaw: '指针拨盘偏差12小时', culpritName: '萤火虫灯光师', puzzleName: '保险柜电灯机关' },
  { id: 266, season: 27, title: '企鹅池水温异常升高', trick: '加热棒卡在常开档', flaw: '水温表曲线直线上升', culpritName: '北极熊冰雕师', puzzleName: '账单极速口算' },
  { id: 267, season: 27, title: '牧草房里的假兽足迹', trick: '橡皮印模等距按压', flaw: '步幅恒定缺乏重心偏移', culpritName: '麋鹿雪山护林员', puzzleName: '深夜脚印闪现' },
  { id: 268, season: 27, title: '喂食表上的涂改时间', trick: '铅笔淡印覆盖圆珠笔', flaw: '斜光观察底层原数字', culpritName: '考拉管理员', puzzleName: '极速档案编号' },
  { id: 269, season: 27, title: '谁惊动了睡梦中的考拉', trick: '广播音量旋钮拧最大', flaw: '旋钮旁指纹印匹配误触者', culpritName: '雪貂音乐家', puzzleName: '警铃暗号记忆' },
  { id: 270, season: 27, title: '【S27终】保育园的金铃铛', trick: '声音诱饵引开所有人', flaw: '录制铃声与真实方向差90°', culpritName: '怪盗 U', puzzleName: '谁在说谎推理' },

  // S28 · 奇幻马戏团全国巡演 (EP271..EP280)
  { id: 271, season: 28, title: '空中飞人安全网松弛', trick: '固定栓少插保险销', flaw: '绳结长度左右差15厘米', culpritName: '柴犬体育老师', puzzleName: '凑数破解暗格' },
  { id: 272, season: 28, title: '大变活人箱子卡死', trick: '双层夹板轨道进沙粒', flaw: '细沙粒径与室外跑道一致', culpritName: '狸猫道具师', puzzleName: '密室滑块华容道' },
  { id: 273, season: 28, title: '消失的魔术礼帽白兔', trick: '藏入假底桌面布兜', flaw: '桌布下垂弧度异常鼓起', culpritName: '红狐魔术师', puzzleName: '快手抓真凶' },
  { id: 274, season: 28, title: '独轮车表演突然打滑', trick: '轮胎沾上薄肥皂水', flaw: '地面微湿并吹出细气泡', culpritName: '垂耳兔甜点师', puzzleName: '证物分类排除' },
  { id: 275, season: 28, title: '帐篷顶的神秘破洞', trick: '风筝骨架意外划破', flaw: '裂口呈直线外翻非利刃', culpritName: '见习助手豆豆', puzzleName: '徽章镜面对称' },
  { id: 276, season: 28, title: '小丑鞋子少了一只', trick: '拉链卡在道具箱内侧', flaw: '箱壁摩擦留有大号红漆', culpritName: '变色龙电影导演', puzzleName: '失窃证物记忆' },
  { id: 277, season: 28, title: '聚光灯追错主角', trick: '控台标签被故意对调', flaw: '贴纸残胶新旧差异明显', culpritName: '萤火虫灯光师', puzzleName: '彩虹文字陷阱' },
  { id: 278, season: 28, title: '后台爆米花机罢工', trick: '保险丝过载熔断', flaw: '熔断丝呈球状发黑', culpritName: '斗牛犬老板', puzzleName: '保险柜电灯机关' },
  { id: 279, season: 28, title: '驯兽鞭莫名变短', trick: '折叠段被绳结绑短', flaw: '绳结打法为称人结', culpritName: '水獭船长', puzzleName: '月光黑影配对' },
  { id: 280, season: 28, title: '【S28终】大帐篷巅峰的千面谢幕', trick: '多面棱镜制造五重人影', flaw: '唯一带呼吸白雾者为真身', culpritName: '怪盗 U', puzzleName: '证物顺序回放' },

  // S29 · 高山天文台二期与流星雨 (EP281..EP290)
  { id: 281, season: 29, title: '流星雨预测晚了半小时', trick: '时区设置误选东九区', flaw: '系统时钟比原子钟快1小时', culpritName: '山羊老教授', puzzleName: '案发时间线还原' },
  { id: 282, season: 29, title: '镜片上的神秘蓝印', trick: '擦镜布沾到丙烯颜料', flaw: '溶解测试非油脂或灰尘', culpritName: '梅花鹿画家', puzzleName: '放大镜找不同' },
  { id: 283, season: 29, title: '穹顶天窗卡在一半', trick: '限位开关被灰尘卡住', flaw: '导轨末段积灰厚度异常', culpritName: '麋鹿雪山护林员', puzzleName: '齿轮转盘校准' },
  { id: 284, season: 29, title: '假彗星照片风波', trick: '双重曝光叠合旧底片', flaw: '星点背景与当晚星图不符', culpritName: '变色龙电影导演', puzzleName: '谁在说谎推理' },
  { id: 285, season: 29, title: '陨石展示柜的温差报警', trick: '除湿机出风口直吹传感器', flaw: '数值高于室内均值5℃', culpritName: '小白鼠实验员', puzzleName: '算式符号机关' },
  { id: 286, season: 29, title: '失窃的星图坐标卡', trick: '夹在厚天文年鉴目录页', flaw: '书脊微鼓且压痕新鲜', culpritName: '考拉管理员', puzzleName: '极速档案编号' },
  { id: 287, season: 29, title: '夜光星座盘指错季节', trick: '盘面上下颠倒安装', flaw: '北极星位置落到南侧', culpritName: '企鹅邮差', puzzleName: '徽章镜面对称' },
  { id: 288, season: 29, title: '观星台电梯停摆', trick: '光幕传感器被贴小纸片', flaw: '解除遮挡立刻恢复运行', culpritName: '斑马检票员', puzzleName: '激光电网校准' },
  { id: 289, season: 29, title: '星空露营茶变冰凉', trick: '保温瓶内胆真空破损', flaw: '外壳发烫说明隔热失效', culpritName: '树懒茶农', puzzleName: '证物天平推理' },
  { id: 290, season: 29, title: '【S29终】流星雨之夜的星辉棱镜', trick: '三棱镜色散分解预告密语', flaw: '按彩虹七色排序读字', culpritName: '怪盗 U', puzzleName: '预告函规律破译' },

  // S30 · 绿叶镇百案纪念杯 (EP291..EP300)
  { id: 291, season: 30, title: '纪念杯底座的神秘划痕', trick: '运输垫毡缺失摩擦留痕', flaw: '划痕弧度与搬运车轮对应', culpritName: '河马列车长', puzzleName: '放大镜找不同' },
  { id: 292, season: 30, title: '开幕式彩带提前落下', trick: '气动释放阀定时错设', flaw: '定时器显示提前10分钟', culpritName: '狸猫道具师', puzzleName: '警铃暗号记忆' },
  { id: 293, season: 30, title: '嘉宾名单里多出一位', trick: '同音异字假名混入', flaw: '笔迹特征为左撇子倾斜', culpritName: '怪盗 U', puzzleName: '彩虹文字陷阱' },
  { id: 294, season: 30, title: '镇徽巧克力模型失踪', trick: '冰箱下层温差藏匿', flaw: '融化边缘呈规则方形托印', culpritName: '垂耳兔甜点师', puzzleName: '证物分类排除' },
  { id: 295, season: 30, title: '纪念馆3号展室停电', trick: '独立支路空开被手动拨下', flaw: '开关面盖无灰仅留新指印', culpritName: '浣熊夜班保安', puzzleName: '保险柜电灯机关' },
  { id: 296, season: 30, title: '百年卷轴里的假页码', trick: '现代防伪水印对比', flaw: '透光观察纤维与年代断层', culpritName: '乌龟古董商', puzzleName: '极速档案编号' },
  { id: 297, season: 30, title: '全镇广场的回声暗号', trick: '多点音箱延时回放', flaw: '声音抵达时间差定位控制点', culpritName: '雪貂音乐家', puzzleName: '箭头路线追踪' },
  { id: 298, season: 30, title: '决赛舞台的真假道具箱', trick: '重量差+磁铁吸合检测', flaw: '空箱比真箱轻1.2公斤', culpritName: '红狐魔术师', puzzleName: '证物天平推理' },
  { id: 299, season: 30, title: '终极前夜·三十重星光暗码', trick: '首字藏头+色彩光谱双重解码', flaw: '指向钟楼最高层纪念杯塔', culpritName: '怪盗 U', puzzleName: '证物顺序回放' },
  { id: 300, season: 30, title: '【300话大圆满】永恒的胡萝卜侦探勋章！', trick: '反套路全员协力+科学总收网', flaw: '34位伙伴联手破解终极连环机关', culpritName: '怪盗 U', puzzleName: '齿轮转盘校准' },
];
