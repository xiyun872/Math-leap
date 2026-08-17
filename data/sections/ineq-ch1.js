// 复习章：一元二次函数·方程·不等式（人教版 必修一 第2章）
// 复习页模板：精讲 → 例题 → 易错点 → 思维导图 → 自测练习
window.SECTIONS = window.SECTIONS || {};
window.SECTIONS['ineq-ch1'] = {
  id: 'ineq-ch1',
  type: 'review',
  weak: false,
  eyebrow: '复习区 · 全科覆盖',
  title: '一元二次函数·方程·不等式',
  tags: ['必修一 第2章', '全集复习'],
  blocks: [
    { kind: 'lecture', html: `
      <p>不等式是连接函数与方程的桥梁，也是高考客观题高频考点。这一讲抓住三条线：<strong>不等式性质、基本不等式、一元二次不等式</strong>。</p>

      <h3>一、不等式的基本性质</h3>
      <div class="formula">
        对称性：a&gt;b ⇔ b&lt;a<br>
        传递性：a&gt;b 且 b&gt;c ⇒ a&gt;c<br>
        加减：a&gt;b ⇒ a+c&gt;b+c<br>
        乘除：a&gt;b，c&gt;0 ⇒ ac&gt;bc；c&lt;0 ⇒ ac&lt;bc（<strong>不等号反向</strong>）<br>
        同向可加；同正可乘
      </div>

      <h3>二、基本不等式（均值不等式）</h3>
      <div class="formula">
        a,b∈R 时：a²+b² ≥ 2ab（a=b 取等）<br>
        a,b&gt;0 时：(a+b)/2 ≥ √(ab)（算术平均 ≥ 几何平均，a=b 取等）<br>
        常用变形：ab ≤ ((a+b)/2)²；a+b ≥ 2√(ab)<br>
        <strong>口诀：和定积最大，积定和最小</strong>
      </div>
      <div class="note">使用前提：各数<strong>为正</strong>，且必须验证<strong>等号能取到</strong>，否则最值不成立。</div>

      <h3>三、一元二次不等式</h3>
      <p>解 ax²+bx+c&gt;0（a&gt;0）先求对应方程根 x₁,x₂，结合<strong>抛物线开口向上</strong>：大于 0 取"两边"，小于 0 取"中间"。它与一元二次方程、二次函数并称"三个二次"，互相转化。</p>
      <div class="note">首项系数 a&lt;0 时，先化为 a&gt;0 的标准形式再解，不要直接套"大于取两边"。</div>
    `},

    { kind: 'examples', items: [
      {
        q: '已知 a&gt;b&gt;0，c&lt;d&lt;0。比较 ac 与 bd 的大小。',
        hint: '两边同乘负数时不等号反向；可借助中间量 ad 比较。',
        steps: [
          '由 c&lt;d&lt;0 且 a&gt;0，两边乘正数 a 不变向：ac&lt;ad。',
          '由 a&gt;b&gt;0 且 d&lt;0，两边乘负数 d 反向：ad&lt;bd。',
          '故 ac&lt;ad&lt;bd，即 ac&lt;bd。'
        ],
        answer: 'ac&lt;bd。'
      },
      {
        q: '已知 x&gt;0，求 x + 4/x 的最小值。',
        hint: '正数用基本不等式 a+b≥2√(ab)。',
        steps: [
          'x&gt;0 ⇒ 4/x&gt;0。',
          'x + 4/x ≥ 2√(x·4/x) = 2√4 = 4。',
          '等号当 x = 4/x 即 x²=4 ⇒ x=2（&gt;0 成立）时取得。',
          '最小值为 4。'
        ],
        answer: '最小值为 4（x=2 时取到）。'
      },
      {
        q: '若 a&gt;0，b&gt;0，且 a+b=4，求 ab 的最大值。',
        hint: '和定积最大：(a+b)/2 ≥ √(ab)。',
        steps: [
          '√ab ≤ (a+b)/2 = 2。',
          '平方得 ab ≤ 4。',
          '等号当 a=b=2 时取到。',
          'ab 最大值为 4。'
        ],
        answer: '最大值为 4（a=b=2 时）。'
      },
      {
        q: '解不等式 x² − 3x + 2 &gt; 0。',
        hint: '因式分解求根，开口向上取两边。',
        steps: [
          'x²−3x+2 = (x−1)(x−2) &gt; 0。',
          '对应根 x=1, x=2；抛物线开口向上。',
          '&gt;0 取两根之外：x&lt;1 或 x&gt;2。',
          '解集 (−∞,1)∪(2,+∞)。'
        ],
        answer: '解集为 (−∞,1)∪(2,+∞)。'
      },
      {
        q: '解不等式 −x² + 2x + 3 ≥ 0。',
        hint: '先化为首项为正：两边乘 −1 并反向。',
        steps: [
          '原不等式等价于 x² − 2x − 3 ≤ 0。',
          '(x−3)(x+1) ≤ 0；根 −1, 3。',
          '开口向上，≤0 取中间：[−1, 3]。'
        ],
        answer: '解集为 [−1, 3]。'
      },
      {
        q: '【综合】已知 x,y&gt;0 且 x+2y=8，求 xy 的最大值及取最大值时 x,y 的值。',
        hint: '用基本不等式：x+2y ≥ 2√(2xy)，由和定求积最大。',
        steps: [
          '8 = x+2y ≥ 2√(2xy) ⇒ √(2xy) ≤ 4 ⇒ 2xy ≤ 16 ⇒ xy ≤ 8。',
          '等号当 x=2y 时取；代入 x+2y=8 ⇒ 4y=8 ⇒ y=2，x=4。',
          '验证：x=4,y=2 时 x+2y=8 且 xy=8，成立。'
        ],
        answer: 'xy 最大值为 8，此时 x=4, y=2。'
      }
    ]},

    { kind: 'pitfalls', items: [
      {
        point: '不等式两边乘除负数不反向',
        why: '乘以或除以负数时不等号必须改变方向，漏掉这一步结论全反。',
        fix: '遇到乘/除变量（含未知符号）先判符号；或直接移项避免。'
      },
      {
        point: '基本不等式忽略"正数"前提',
        why: 'a²+b²≥2ab 对任意实数成立，但 (a+b)/2≥√(ab) 要求 a,b&gt;0；负数时大小关系反向。',
        fix: '套基本不等式前先确认各项为正；否则改用 a²+b² 形式。'
      },
      {
        point: '求最值不验证等号条件',
        why: '基本不等式给出的是"界"，等号取不到则该界不是实际最值（如 x&lt;0 时 x+1/x ≤ −2）。',
        fix: '每次求最值后检查"="能否成立（变量是否可达）。'
      },
      {
        point: '首项系数为负直接套解集规律',
        why: '−x²+...&gt;0 直接"取两边"会错，因为开口实际向下。',
        fix: '先化首项系数为正（乘−1 并反向），再按开口判断解集。'
      },
      {
        point: '混淆"恒成立"与"有解"',
        why: 'ax²+bx+c&gt;0 恒成立需 a&gt;0 且 Δ&lt;0；有解只需存在 x 满足，条件弱得多。',
        fix: '明确题型：恒成立看"全部满足"，有解看"至少一个满足"。'
      }
    ]},

    { kind: 'mindmap', tree: {
      label: '不等式',
      children: [
        {
          label: '不等式性质',
          children: [
            { label: '对称·传递' },
            { label: '加减保向' },
            { label: '乘除看符号' }
          ]
        },
        {
          label: '基本不等式',
          children: [
            { label: 'a²+b² ≥ 2ab' },
            { label: '(a+b)/2 ≥ √ab' },
            { label: '和定积最大·积定和最小' }
          ]
        },
        {
          label: '一元二次不等式',
          children: [
            { label: '三个二次关系' },
            { label: '因式分解求根' },
            { label: '解集看开口' }
          ]
        }
      ]
    }},

    { kind: 'quiz', items: [
      {
        q: '若 a&gt;b，且 c&lt;0，则 ac 与 bc 的关系？',
        options: ['ac&gt;bc', 'ac&lt;bc', 'ac=bc', '无法判断'],
        answer: 1,
        explain: 'c&lt;0，不等式两边同乘负数 c，不等号反向：ac&lt;bc。'
      },
      {
        q: 'x&gt;0 时，x + 1/x 的最小值是？',
        options: ['0', '1', '2', '4'],
        answer: 2,
        explain: '基本不等式：x+1/x ≥ 2√(x·1/x)=2，x=1 时取等，最小值 2。'
      },
      {
        q: 'a,b&gt;0 且 a+b=2，则 ab 的最大值是？',
        options: ['1', '2', '4', '1/2'],
        answer: 0,
        explain: '√ab ≤ (a+b)/2 = 1 ⇒ ab ≤ 1，a=b=1 时取等。'
      },
      {
        q: '不等式 x² − 5x + 6 &lt; 0 的解集是？',
        options: ['(2,3)', '(−∞,2)∪(3,+∞)', '[2,3]', '(−∞,2)'],
        answer: 0,
        explain: '(x−2)(x−3)&lt;0，根 2、3，开口向上，&lt;0 取中间 (2,3)。'
      },
      {
        q: '应用基本不等式 (a+b)/2 ≥ √(ab) 的前提是？',
        options: ['a,b∈R', 'a,b&gt;0', 'a,b≠0', 'a+b&gt;0'],
        answer: 1,
        explain: '右边 √(ab) 要求 ab≥0；标准均值不等式要求 a,b 均为正数。'
      },
      {
        q: '关于 x 的不等式 x²+2x+m &gt; 0 恒成立，则 m 满足？',
        options: ['m&gt;1', 'm&lt;1', 'm=1', 'm&gt;0'],
        answer: 0,
        explain: '恒成立需 a=1&gt;0 且 Δ=4−4m&lt;0 ⇒ m&gt;1。'
      },
      {
        q: '对任意实数 a,b，a²+b² ≥ 2ab 取等号的条件是？',
        options: ['a=b', 'a=−b', 'a,b&gt;0', 'ab&gt;0'],
        answer: 0,
        explain: '由 (a−b)² ≥ 0 展开即 a²+b²≥2ab，等号当且仅当 a=b。'
      }
    ]}
  ]
};
