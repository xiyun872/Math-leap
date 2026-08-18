// 可视化区：单位圆 / 二次函数 / 圆锥曲线（与复习/专项区同款 block 渲染器）
window.VIZ = window.VIZ || {};

window.VIZ['viz-unit-circle'] = {
  id: 'viz-unit-circle',
  type: 'viz',
  eyebrow: '可视化 · 三角函数',
  title: '单位圆与三角函数',
  tags: ['可视化', '正弦 / 余弦', '弱项：函数'],
  weak: true,
  blocks: [
    { kind: 'lecture', html: `
      <p>在单位圆（半径 r=1，圆心在原点）上取一点 P(cosθ, sinθ)，让 θ 从 0 缓缓增大：</p>
      <ul>
        <li><strong>纵坐标</strong>就是 sinθ——把它"水平平移"到右侧坐标系中，随着 θ 增大就描出了正弦曲线。</li>
        <li><strong>横坐标</strong>就是 cosθ——同理描出余弦曲线（相位比正弦落后 90°）。</li>
      </ul>
      <div class="note">关键直觉：三角函数不是凭空来的公式，而是"圆上一点的投影随角度变化的轨迹"。所以周期 2π、振幅 1、奇函数/偶函数都一目了然。</div>` },
    { kind: 'viz', widget: 'unitCircle', title: '动态演示 · 拖动角度看曲线生成', caption: '蓝点 = 圆上动点；橙点 = 正弦值随时间描出的位置；青点 = 余弦值。' },
    { kind: 'lecture', html: `
      <h3>从演示能直接读出的性质</h3>
      <div class="formula">
        sin(0)=0, sin(π/2)=1, sin(π)=0, sin(3π/2)=−1<br>
        cos(0)=1, cos(π/2)=0, cos(π)=−1, cos(3π/2)=0<br>
        sin(θ+2π)=sinθ（周期）｜ sin(−θ)=−sinθ（奇函数）｜ cos(−θ)=cosθ（偶函数）
      </div>` }
  ]
};

window.VIZ['viz-quadratic'] = {
  id: 'viz-quadratic',
  type: 'viz',
  eyebrow: '可视化 · 函数',
  title: '二次函数图象变换',
  tags: ['可视化', 'y=ax²+bx+c', '弱项：函数'],
  weak: true,
  blocks: [
    { kind: 'lecture', html: `
      <p>二次函数 y = ax² + bx + c 的图象是一条抛物线。三个系数各有明确的几何意义：</p>
      <div class="formula">
        a：开口方向与宽窄（a&gt;0 向上，a&lt;0 向下，a 绝对值越大越窄）<br>
        b：与 a 共同决定对称轴 x = −b/(2a)<br>
        c：与 y 轴交点的纵坐标（图象过点 (0, c)）
      </div>
      <div class="note">顶点是最高/最低点，坐标为 (−b/2a, (4ac−b²)/4a)。根即方程 ax²+bx+c=0 的解，由判别式 Δ=b²−4ac 决定有无实根。</div>` },
    { kind: 'viz', widget: 'quadratic', title: '动态演示 · 拖动 a / b / c 看图象变化', caption: '拖动滑块，实时观察抛物线形状、顶点、对称轴与 x 轴交点的变化。' },
    { kind: 'lecture', html: `
      <h3>三种解析式对照</h3>
      <div class="formula">
        一般式：y = ax² + bx + c<br>
        顶点式：y = a(x − h)² + k，顶点 (h, k)<br>
        交点式：y = a(x − x₁)(x − x₂)，x₁,x₂ 为两根
      </div>` }
  ]
};

window.VIZ['viz-conic'] = {
  id: 'viz-conic',
  type: 'viz',
  eyebrow: '可视化 · 解析几何',
  title: '圆锥曲线定义动画',
  tags: ['可视化', '椭圆 / 双曲线 / 抛物线', '弱项：几何'],
  weak: true,
  blocks: [
    { kind: 'lecture', html: `
      <p>椭圆、双曲线、抛物线统称<strong>圆锥曲线</strong>——它们都可以由一个平面去截圆锥得到，也都可以用"到定点的距离关系"来定义（第二定义）：</p>
      <div class="formula">
        椭圆：到两焦点距离之和 = 常数 2a<br>
        双曲线：到两焦点距离之差的绝对值 = 常数 2a<br>
        抛物线：到焦点与到准线距离相等
      </div>
      <div class="note">拖动下面按钮切换三种曲线，点"播放"看动点如何被"定义"约束着沿轨迹运动。理解定义，比死记标准方程管用得多。</div>` },
    { kind: 'viz', widget: 'conic', title: '动态演示 · 定义生成轨迹', caption: '橙色实线段表示"定义中要保持相等/恒定的距离"，动点始终被它约束在曲线上。' },
    { kind: 'lecture', html: `
      <h3>标准方程（预习区会展开）</h3>
      <div class="formula">
        椭圆：x²/a² + y²/b² = 1（a&gt;b&gt;0）<br>
        双曲线：x²/a² − y²/b² = 1<br>
        抛物线：y² = 2px（或 y²=4ax）
      </div>` }
  ]
};

window.VIZ['viz-trig'] = {
  id: 'viz-trig',
  type: 'viz',
  eyebrow: '可视化 · 三角函数',
  title: '三角函数图象变换',
  tags: ['可视化', 'y=A·sin(ωx+φ)+k', '弱项：函数'],
  weak: true,
  blocks: [
    { kind: 'lecture', html: `
      <p>正弦型函数 <strong>y = A·sin(ωx + φ) + k</strong> 把四个参数拆开看，每一个都有单独的几何意义：</p>
      <div class="formula">
        A（振幅）：波峰到平衡位置的"高矮"，决定 <b>值域 [k−A, k+A]</b><br>
        ω（角频率）：决定 <b>周期 T = 2π/ω</b>，ω 越大波形越密<br>
        φ（初相）：整体左右平移，相位偏移 = <b>−φ/ω</b><br>
        k（平移）：平衡位置上下移到 y = k
      </div>
      <div class="note">"五点法"取一个周期内使 ωx+φ 依次为 0、π/2、π、3π/2、2π 的五个 x，对应函数值为 k、k+A、k、k−A、k——图象的关键骨架就是这五个点。</div>` },
    { kind: 'viz', widget: 'trig', title: '动态演示 · 拖动 A / ω / φ / k 看图象变换', caption: '橙色高亮段是一个完整周期，虚线标出振幅带与相位偏移；可勾选对照 y=sin x。' },
    { kind: 'lecture', html: `
      <h3>从演示能直接读出的结论</h3>
      <div class="formula">
        平移只改 φ（左右）与 k（上下），<b>不改变周期和振幅</b><br>
        改变 ω 会同时改变周期，并"连带"改变相位偏移的大小<br>
        两图象是否相同，看的是 A、ω、φ、k 是否等价（注意 φ 与 ω 的纠缠）
      </div>` }
  ]
};
