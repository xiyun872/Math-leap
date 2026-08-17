// 复习章：三角函数（人教版 必修一 第5章）
// 复习页模板：精讲 → 例题 → 易错点 → 思维导图 → 自测练习
window.SECTIONS = window.SECTIONS || {};
window.SECTIONS['trig-ch1'] = {
  id: 'trig-ch1',
  type: 'review',
  weak: true,
  eyebrow: '复习区 · 弱项攻坚',
  title: '三角函数',
  tags: ['必修一 第5章', '弱项：函数/几何'],
  blocks: [
    { kind: 'lecture', html: `
      <p>三角函数是<strong>函数弱项</strong>里最易丢分的一块：定义、图象、性质环环相扣，高考常和向量、解三角形、最值问题综合。这一讲把"定义—同角—诱导—图象—变换"五环立稳。</p>

      <h3>一、任意角与弧度制</h3>
      <div class="formula">
        终边相同角：β = α + 2kπ（k∈Z）<br>
        弧度：弧长 l = |α|·r（α 为弧度）；扇形 S = ½lr = ½|α|r²<br>
        换算：180° = π rad；1° = π/180 rad
      </div>

      <h3>二、三角函数的定义</h3>
      <p>角 α 终边上一点 P(x,y)，r=√(x²+y²)&gt;0：</p>
      <div class="formula">sinα = y/r，cosα = x/r，tanα = y/x（x≠0）</div>
      <div class="note">各象限符号：<strong>一全正、二正弦、三正切、四余弦</strong>。</div>

      <h3>三、同角三角函数关系</h3>
      <div class="formula">sin²α + cos²α = 1<br>tanα = sinα / cosα</div>

      <h3>四、诱导公式</h3>
      <div class="note"><strong>口诀：奇变偶不变，符号看象限。</strong>"奇偶"指 π/2 的奇数/偶数倍；"变"指正弦余弦互变；符号由把 α 看作锐角时原函数的正负决定。</div>

      <h3>五、三角函数的图象与性质</h3>
      <div class="formula">
        y=sinx：奇，T=2π，值域[−1,1]，[−π/2,π/2]增<br>
        y=cosx：偶，T=2π，值域[−1,1]，[0,π]减<br>
        y=tanx：奇，T=π，定义域{x|x≠π/2+kπ}
      </div>

      <h3>六、函数 y = A·sin(ωx+φ)</h3>
      <div class="formula">
        振幅 |A|，周期 T = 2π/|ω|，初相 φ<br>
        图象变换：平移与伸缩顺序不同，平移量受 ω 影响（先平移后伸缩 vs 先伸缩后平移）
      </div>
      <div class="note">辅助角公式：a·sinx + b·cosx = √(a²+b²)·sin(x+θ)，其中 tanθ = b/a。</div>
    `},

    { kind: 'examples', items: [
      {
        q: '把 120°、−150° 化为弧度。',
        hint: '用 1°=π/180 rad 乘。',
        steps: [
          '120° = 120 × π/180 = 2π/3。',
          '−150° = −150 × π/180 = −5π/6。'
        ],
        answer: '120°=2π/3，−150°=−5π/6。'
      },
      {
        q: '已知角 α 终边过点 P(3,−4)，求 sinα、cosα、tanα。',
        hint: 'r=√(x²+y²)，再代入定义式。',
        steps: [
          'r = √(3²+(−4)²) = 5。',
          'sinα = y/r = −4/5。',
          'cosα = x/r = 3/5。',
          'tanα = y/x = −4/3。'
        ],
        answer: 'sinα=−4/5，cosα=3/5，tanα=−4/3。'
      },
      {
        q: '已知 sinα=3/5，且 α 在第二象限，求 cosα、tanα。',
        hint: '先用 sin²+cos²=1 求 cos，再按象限定符号。',
        steps: [
          'cos²α = 1 − sin²α = 1 − 9/25 = 16/25。',
          'α 在第二象限 ⇒ cosα&lt;0，故 cosα = −4/5。',
          'tanα = sinα/cosα = (3/5)/(−4/5) = −3/4。'
        ],
        answer: 'cosα=−4/5，tanα=−3/4。'
      },
      {
        q: '化简：sin(π−α)·cos(π+α) + cos(π/2−α)·sin(π/2+α)。',
        hint: '逐项用诱导公式。',
        steps: [
          'sin(π−α)=sinα；cos(π+α)=−cosα。',
          'cos(π/2−α)=sinα；sin(π/2+α)=cosα。',
          '原式 = sinα·(−cosα) + sinα·cosα = 0。'
        ],
        answer: '0。'
      },
      {
        q: '求函数 y = 2sin(3x − π/4) 的振幅、周期和初相。',
        hint: '对照 y=Asin(ωx+φ)：A=2，ω=3，φ=−π/4。',
        steps: [
          '振幅 |A| = 2。',
          '周期 T = 2π/|ω| = 2π/3。',
          '初相 φ = −π/4。'
        ],
        answer: '振幅 2，周期 2π/3，初相 −π/4。'
      },
      {
        q: '【综合】将 f(x)=sinx + √3·cosx 化为 A·sin(ωx+φ) 形式，并求其最大值。',
        hint: '用辅助角公式；注意 √3/2=sin(π/3)，1/2=cos(π/3)。',
        steps: [
          'f(x) = 2·(½·sinx + √3/2·cosx)。',
          '½=cos(π/3)，√3/2=sin(π/3)，故 ½sinx+√3/2 cosx = sin(x+π/3)。',
          'f(x) = 2sin(x+π/3)。',
          '最大值 = 振幅 = 2；周期 T = 2π。'
        ],
        answer: 'f(x)=2sin(x+π/3)，最大值为 2（周期 2π）。'
      }
    ]},

    { kind: 'pitfalls', items: [
      {
        point: '弧度与角度混用',
        why: '弧长/扇形公式 l=|α|r、S=½|α|r² 中 α 必须是弧度；用角度代入得错。',
        fix: '公式运算统一用弧度；角度先换算（×π/180）再代入。'
      },
      {
        point: '三角函数值符号按错象限',
        why: '忘"一全正、二正弦、三正切、四余弦"，导致 sin/cos/tan 正负颠倒。',
        fix: '先定角所在象限，再判符号；可画单位圆辅助。'
      },
      {
        point: '诱导公式"奇变偶不变"理解错',
        why: '只看倍数忽略正负号；或忘记"符号看象限"直接写正。',
        fix: '把 α 当锐角，判断原函数在目标角所在象限的正负，再决定是否变名。'
      },
      {
        point: '同角开方不判符号',
        why: '由 sinα 求 cosα 写成 ±√(1−sin²α) 后不按象限取舍，出现两解。',
        fix: '先由题设确定 α 象限，再定 cos/sin 的正负号，去掉 ±。'
      },
      {
        point: 'y=Asin(ωx+φ) 变换顺序错',
        why: '先伸缩后平移时平移量应是 φ/ω 而非 φ；周期 T 漏绝对值或漏系数。',
        fix: 'T=2π/|ω|；平移变换牢记"提出 ω"后看实际位移量。'
      }
    ]},

    { kind: 'mindmap', tree: {
      label: '三角函数',
      children: [
        {
          label: '任意角与弧度',
          children: [
            { label: '终边相同角' },
            { label: '弧度换算' },
            { label: '弧长与扇形' }
          ]
        },
        {
          label: '定义',
          children: [
            { label: '坐标定义 sin/cos/tan' },
            { label: '各象限符号' }
          ]
        },
        {
          label: '同角关系',
          children: [
            { label: 'sin²+cos²=1' },
            { label: 'tan=sin/cos' }
          ]
        },
        {
          label: '诱导公式',
          children: [
            { label: '奇变偶不变' },
            { label: '符号看象限' }
          ]
        },
        {
          label: '图象与性质',
          children: [
            { label: 'sin·cos·tan' },
            { label: '周期·奇偶·单调' }
          ]
        },
        {
          label: 'y=Asin(ωx+φ)',
          children: [
            { label: '振幅·周期 T' },
            { label: '图象变换' }
          ]
        }
      ]
    }},

    { kind: 'quiz', items: [
      {
        q: '120° 对应的弧度是？',
        options: ['π/3', '2π/3', 'π/2', '3π/4'],
        answer: 1,
        explain: '120°=120×π/180=2π/3。'
      },
      {
        q: '角 α 终边过点 (3,−4)，则 sinα = ?',
        options: ['3/5', '−3/5', '−4/5', '4/5'],
        answer: 2,
        explain: 'r=5，sinα=y/r=−4/5。'
      },
      {
        q: 'sinα=3/5 且 α 在第二象限，则 cosα = ?',
        options: ['4/5', '−4/5', '3/4', '−3/4'],
        answer: 1,
        explain: 'cos²=1−9/25=16/25，二象限 cos 负，故 cosα=−4/5。'
      },
      {
        q: '诱导公式 sin(π−α) = ?',
        options: ['sinα', '−sinα', 'cosα', '−cosα'],
        answer: 0,
        explain: 'π−α 是 π/2 的偶数(2)倍，名不变；α 当锐角时 π−α 在第二象限正弦为正，故 sin(π−α)=sinα。'
      },
      {
        q: '函数 y = cos(2x) 的周期是？',
        options: ['2π', 'π', '4π', 'π/2'],
        answer: 1,
        explain: 'T=2π/|ω|=2π/2=π。'
      },
      {
        q: 'y = tanx 的定义域不含？',
        options: ['0', 'π/2', 'π', '−π'],
        answer: 1,
        explain: 'tanx 在 x=π/2+kπ 无定义，故 π/2 不在定义域内。'
      },
      {
        q: '角 α 在第二象限，则 tanα 的符号是？',
        options: ['正', '负', '零', '不定'],
        answer: 1,
        explain: '第二象限正弦正、余弦负，tanα=sin/cos 为负（"三正切"为正，其余象限正切为负）。'
      }
    ]}
  ]
};
