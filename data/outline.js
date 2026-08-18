// 站点导航大纲。
// 复习区 = 高一全科（必修一 + 必修二 全 10 章），弱项（函数/几何/概率）章节标 weak=true 并重点加料。
// 预习区 = 选必一 三章（高二上内容，含直线与圆、圆锥曲线）。
// stub=true 表示内容筹备中（先展示路线图）。
window.OUTLINE = {
  review: [
    { id:'set-ch1',  title:'集合与常用逻辑用语', tag:'必修一 第1章' },
    { id:'ineq-ch1', title:'一元二次函数·方程·不等式', tag:'必修一 第2章' },
    { id:'func-ch1', title:'函数·第1讲 概念与性质', tag:'必修一 第3章', weak:true },
    { id:'func-ch2', title:'函数·第2讲 指数·对数·幂函数', tag:'必修一 第4章', weak:true },
    { id:'trig-ch1', title:'三角函数', tag:'必修一 第5章', weak:true },
    { id:'vec-ch1',  title:'几何·第2讲 平面向量', tag:'必修二 第6章', weak:true },
    { id:'complex-ch1', title:'复数', tag:'必修二 第7章' },
    { id:'geo-ch1',  title:'几何·第1讲 立体几何初步', tag:'必修二 第8章', weak:true },
    { id:'stat-ch1', title:'统计', tag:'必修二 第9章' },
    { id:'prob-ch1', title:'概率·第1讲 随机事件与概率', tag:'必修二 第10章', weak:true }
  ],
  preview: [
    { id:'x1-ch1', title:'选必一 Ch1 空间向量与立体几何', tag:'选必一 第1章' },
    { id:'x1-ch2', title:'选必一 Ch2 直线和圆的方程', tag:'选必一 第2章' },
    { id:'x1-ch3', title:'选必一 Ch3 圆锥曲线的方程', tag:'选必一 第3章' }
  ],
  special: [
    { id:'sp-funcprop', title:'函数性质综合', tag:'专项 · 单调/奇偶/周期/对称', weak:true },
    { id:'sp-explog',   title:'指数与对数函数', tag:'专项 · 比较大小/零点/变换', weak:true },
    { id:'sp-trig',     title:'三角函数', tag:'专项 · 图像变换/性质/解三角形', weak:true },
    { id:'sp-ineq',     title:'不等式与最值', tag:'专项 · 基本不等式/恒成立' },
    { id:'sp-vec',      title:'平面向量', tag:'专项 · 数量积/夹角/最值' },
    { id:'sp-complex',  title:'复数', tag:'专项 · 运算/几何意义/模' },
    { id:'sp-solid',    title:'立体几何', tag:'专项 · 证明/空间角/外接球', weak:true },
    { id:'sp-statprob', title:'统计与概率', tag:'专项 · 图表/古典概型/独立' },
    { id:'sp-linecircle', title:'直线与圆', tag:'专项 · 位置关系/弦长/最值' },
    { id:'sp-conic',    title:'圆锥曲线', tag:'专项 · 离心率/定点定值' }
  ],
  viz: [
    { id:'viz-unit-circle', title:'单位圆与三角函数', tag:'可视化 · 单位圆生成正弦' },
    { id:'viz-quadratic',  title:'二次函数图象变换', tag:'可视化 · a/b/c 滑块' },
    { id:'viz-trig',       title:'三角函数图象变换', tag:'可视化 · y=A·sin(ωx+φ)+k' },
    { id:'viz-conic',      title:'圆锥曲线定义动画', tag:'可视化 · 定义生成轨迹' }
  ]
};
