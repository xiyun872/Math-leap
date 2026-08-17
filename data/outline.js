// 站点导航大纲。
// 复习区 = 高一全科（必修一 + 必修二 全 10 章），弱项（函数/几何/概率）章节标 weak=true 并重点加料。
// 预习区 = 选必一 三章（高二上内容，含直线与圆、圆锥曲线）。
// stub=true 表示内容筹备中（先展示路线图）。
window.OUTLINE = {
  review: [
    { id:'set-ch1',  title:'集合与常用逻辑用语', tag:'必修一 第1章', stub:true },
    { id:'ineq-ch1', title:'一元二次函数·方程·不等式', tag:'必修一 第2章', stub:true },
    { id:'func-ch1', title:'函数·第1讲 概念与性质', tag:'必修一 第3章', weak:true },
    { id:'func-ch2', title:'函数·第2讲 指数·对数·幂函数', tag:'必修一 第4章', weak:true },
    { id:'trig-ch1', title:'三角函数', tag:'必修一 第5章', weak:true, stub:true },
    { id:'vec-ch1',  title:'几何·第2讲 平面向量', tag:'必修二 第6章', weak:true },
    { id:'complex-ch1', title:'复数', tag:'必修二 第7章', stub:true },
    { id:'geo-ch1',  title:'几何·第1讲 立体几何初步', tag:'必修二 第8章', weak:true },
    { id:'stat-ch1', title:'统计', tag:'必修二 第9章', stub:true },
    { id:'prob-ch1', title:'概率·第1讲 随机事件与概率', tag:'必修二 第10章', weak:true }
  ],
  preview: [
    { id:'x1-ch1', title:'选必一 Ch1 空间向量与立体几何', tag:'预习', stub:true },
    { id:'x1-ch2', title:'选必一 Ch2 直线和圆的方程', tag:'预习', stub:true },
    { id:'x1-ch3', title:'选必一 Ch3 圆锥曲线的方程', tag:'预习', stub:true }
  ]
};
