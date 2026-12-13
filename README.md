# SKYRUSH · 云端疾驰

[在线游玩](https://vhcat.github.io/skyrush/) · 无需安装。推荐先进入训练场，跟随青色虚线调整高度和航道。金币和增益在飞机经过对应位置时触发，遇到高塔可升到最高层越过。

## 机库与竞速

新存档有 500 金币和一架猎风。购买的飞机分别从 1 级升到 50 级，每次花费当前等级 × 60 金币。血量、攻击和速度随等级成长。速度属性换算为实际巡航速度，达到 60 解锁音爆激波和尾焰。全机型引擎和涡轮直接提升巡航速度，不改变音爆门槛。

| 机型 | 特性 | 冻结 / 打击次数 | 音爆解锁 |
| --- | --- | --- | --- |
| 猎风 · 均衡 | 每 5 连击缩短技能冷却 | 1 / 1 | 40 级 |
| 重锤 · 轰炸 | 碰撞回能 | 0 / 2 | 无 |
| 影隼 · 高速 | 穿加速环获得护盾 | 1 / 1 | 14 级 |
| 守护者 · 辅助 | 拾币增值 | 2 / 0 | 44 级 |

人机竞速时，按 Q 冻结对手 2 秒，按 E 根据攻击力扣除对手血量。受损对手会减速，血量归零时退赛。技能自动锁定尚未冲线的对手中最靠前的一架，每局重置次数。手机直接按画面两侧的技能键。玩家撞击损失 30 血量，拾取维修恢复 30。

## 星鲸领航计划

完成一趟 6,600 米的飞行，从星环云海出发，经暮光之城、极光冰川、风暴王座，最后在日蚀边境与星鲸会合。

- **星标岔路**：每段有三处。金币和紫底金星位于同一高度，选择金币赚取资金，或手动飞到 ★ 所在列收集星标并获得 25 星能。磁吸不会替你收星。带着至少 10 枚星标到达终点，奖励 100 金币并解锁星鲸尾焰。完美收集 15 枚还有专属徽章。
- **连击与爆发**：连续穿环、拾取或修复累积连击，精准对齐充能更快。漏过目标、进入减速环或受伤会中断连击。星能满时按 Shift 或点星能键，获得 4 秒极速、无敌和全屏磁吸。空格或技能键仍可独立释放商店技能。
- **航线选择**：前四段终点各有两条航线和三项强化可选。6 种航线、12 项强化，可自由组合。例如能量场配联动点火可频繁加速和吸币；顺风带配环流发电可多穿环换取星能。联动标签是搭配建议，不限制选择。
- **飞行日志**：记录最高连击、星标、竞速成绩和 7 枚徽章。可以开关配乐、切换已解锁的星鲸尾焰、重新查看指南。暂停菜单也可调配乐。

## 飞行手册

- 轻按方向键或 WASD 移动一格，长按连续移动。手机短滑换位，也可以拖动多格。箭头指向下一个拾取点，✓ 表示已选中对应航道与高度，还需在经过前飞到位。
- 训练场不限装甲，结束时可查看拾取、加速环和碰撞次数。竞速建议优先穿过三个青色加速环，初始机也能争冠。
- 远征和竞速每次出发消耗 10 燃油，跨航段不重复收费。每架已购买飞机每分钟恢复 1 点，或在机库以 1 金币兑换 1 点补满。
- 每日逐影依据北京时间零点更换固定赛道，免费使用 1 级猎风与相位护盾，不计永久升级和零件。当天首次完成得 80 金币，再次挑战可看到自己最佳一局的幽灵。记录和首奖仅限当前浏览器存档。
- 遇到横跨航道的岩带要下降，遇到塔阵要升到高空，导航会提前一个点预告。高速时转向和升降也会变快。
- 商店购买的技能和零件自动装配，可免费切换。机库的引擎、机身和芯片升级对所有飞机生效。
- 银行按存款每 10 分钟计息。存满 1 千、1 万、10 万、100 万金币，每期分别获得 100、1 千、1 万、50 万金币，取满足条件的最高档。点击「结算利息」转入钱包。存取重新计时，保留待领利息，单次离线最多 36 期。
- 创造模式提供 19 个布置点，每个点有 5 条航道和 3 层高度。导出代码可分享给他人，导入后点击保存会覆盖原航线。

## 游戏规划

1. 飞行：星环云海世界，透视投影、纵深排序与追尾视角。方向键 / WASD 或拖动控制横向与高度，空格发动技能，Esc 暂停。收集金币、避开浮岩、移动障碍和高塔，利用加速环，绕开减速环。
2. 远征：每次起飞生成新航线，连续五段，逐段增加难度。段间三选一强化仅当局生效；坠毁保留已收集金币，通关另有奖励。
3. 经营：初始小飞机，独立油箱，按次消耗，闲置恢复或付费补满。银行按完整时间周期计息。换机、升级、选择主动技能和被动零件构成长期成长。
4. 其他模式：免费练习、三名电脑对手的竞速、按距离和空间位置布置物件的自定义航线。练习和自建关不产出金币。
5. 交付：纯 HTML / CSS / JavaScript，WebP 原画随仓库提供，Canvas 实时渲染，Web Audio 合成配乐。无需构建或外部服务。下载仓库并解压后直接打开 index.html，或使用 GitHub Pages。进度与自建航线保存在当前浏览器 localStorage，不跨设备同步；清除站点数据会重置。

## 验收

检查桌面及触控布局、飞行与结算、暂停重开、交易与存档恢复、编辑试飞和线上静态资源加载。

<details>
<summary>美术资源和生成提示词</summary>

使用内置图像生成工具生成原画，编码为 WebP 随游戏加载。其他天象、飞机涂装、航道、追尾飞机、星鲸和物件由游戏代码渲染。

**[azura.webp](azura.webp)** — 星环云海

A breathtaking full bleed 16:9 wide landscape BACKGROUND PLATE for an original premium Japanese anime arcade sky racing game. No UI, no text, no people, no airplanes or ships. A vast luminous celestial turquoise ocean of clouds at golden hour on an alien world; joyful, emotional, a sense of vertigo and tremendous scale. Signature feature: a monumental translucent blue moon / planet with an incredibly fine thin bright ivory-gold luminous planetary ring sweeping diagonally from left lower to top right across a deep saturated sapphire-blue upper sky with a few tiny sparkling stars. Detailed painterly crater streaks, delicate crossing orbital lines. One brilliantly warm glint of the sun at the horizon below its edge. Composition: the huge planet at 68% horizontal and 24% vertical, very large, partially extending out of the top of frame. Deep royal cool blue sky in upper LEFT. Bright beautiful peach-gold sunlight cuts across the image from the right. Bright cyan middle distance. Giant fluffy dramatic detailed billowing white cumulus towers, peach gold sunlit on top, rich periwinkle and deep vivid blue shadows in sculpted brush-stroke forms, climb the far right and far left bottom edges only. Rich texture and incredible luminous colors, immaculate sharp painterly animation background key art. In the lower right third: striking fantasy floating rock islands with cliffs and green mossy tops dotted with tiny elegant white art deco spires, white wind turbines and impossibly long glowing thin waterfalls tumbling into abyss between clouds. Many layers of tiny distant sky islands emphasizing depth. Lower left in cool blue shadows. The center of the frame (between 35% and 85% horizontally, middle of frame) needs relatively calm open blue air for an airplane that will be added later. No flat ground. Open vista into luminous depth, no objects close to camera at center. The image should feel like the most exquisite meticulously art-directed film background painting with brilliant azure and soft peach palette, not photorealistic. No letters, numbers, titles, logos, characters, vehicles, borders or interface.

**[swallow.webp](swallow.webp)** — 猎风（透明背景）

Generate a single extremely polished, high-resolution TRANSPARENT BACKGROUND game asset. Full isolated cutout of an original futuristic HERO RACING AIRCRAFT, an iconic high-speed aero racer named Red Swallow. Wide landscape aspect. Bold Japanese anime film mecha key visual with gorgeous controlled cel shading, hand painted reflective gradients, rich in designed detail and razor crisp dark ink contours. Dramatic dynamic banking front three-quarter view slightly from above, lots of upper wing visible, oval cockpit sparkling teal canopy. Very important orientation: sleek long pointed NOSE pointing toward LOWER LEFT, closer to camera, twin rear turbines and tail fins toward UPPER RIGHT, near large swept-back wing extends toward bottom right corner, far wing toward upper left. Wide sweeping silhouette. A symmetric believable avant-garde aircraft designed for racing, sporty and powerful, no weapons, no propellers, no wheels. Main livery racing vermilion orange-red, white ceramic and midnight navy carbon mechanical sections, bold graphic white speed stripes, small cool cyan lit vents and gold accents, highly articulated mechanical detailing, aerodynamic fins, panel lines, gold piping, visible turbine intakes and twin thrusters. One small clean white racing number "01" on the top of the near wing. High contrast, warm peach sunlight highlights along leading edges from upper right, cool cobalt bounced light underneath, sparkling canopy glints. Feels like most desirable legendary collectible racing jet from a premium game. Wide silhouette with all wings, nose and tail clearly visible, centered, fills canvas completely with a small transparent margin. No text other than 01, no logos, no background, no floor, no lens flares outside the plane, no exhaust trails, no smoke, no shadow cast on ground, no effects around the ship. PNG with real alpha transparency.

</details>
