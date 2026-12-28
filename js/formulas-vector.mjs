import {v,b,o,n,t,row,sub,sup,frac,eq,plus,par,dot,grad,div,dt,pt,equation,texEquation as Q} from './formula-math.mjs';

// Site convention: (grad a)_ij = ∂_j a_i, (div T)_i = ∂_j T_ij.
// Tensor-product slots are ordered: (a ⊗ b)_ij = a_i b_j.
const f=v('f'), g=v('g'), a=b('a'), c=b('b'), tensor=b('T'), velocity=b('v');
const indices=(s)=>row(...[...s].map(v));
const comp=(s,i)=>sub(s,indices(i));
const partial=(i,s)=>row(sub(o('∂'),v(i)),s);
const cross=(x,y)=>row(x,o('×'),y);
const outer=(x,y)=>row(x,o('⊗'),y);
const transpose=(x)=>sup(par(x),t('T'));
const curl=(x)=>cross(o('∇'),x);
const directional=(x,y)=>row(par(dot(x,o('∇'))),y);
const laplacian=(x)=>row(sup(o('∇'),n(2)),x);
const tuple=(...x)=>row(o('('),...x.flatMap((s,i)=>i?[o(','),s]:[s]),o(')'));
const brackets=(x)=>row(o('['),x,o(']'));
const zero=b('0');
const multiline=(left,first,second)=>`<mtable columnalign="right left" columnspacing="0.25em"><mtr><mtd>${left}</mtd><mtd>${row(o('='),first)}</mtd></mtr><mtr><mtd></mtd><mtd>${second}</mtd></mtr></mtable>`;

const arizona={title:'University of Arizona · Vector calculus refresher',url:'https://opentextbooks.library.arizona.edu/mathematicalmodeling/chapter/appendix-vector-calculus/'};
const gatech={title:'Georgia Tech · Vector identities',url:'https://harrell.math.gatech.edu/pde/vectorid.html'};
const kelly={title:'University of Auckland · Vectors and tensors, §1.14',url:'https://pkel015.connect.amazon.auckland.ac.nz/SolidMechanicsBooks/Part_III/Chapter_1_Vectors_Tensors/Vectors_Tensors_Complete.pdf'};
const vt={title:'Virginia Tech · Foundations of fluid mechanics',url:'https://pressbooks.lib.vt.edu/configurationaerodynamics/chapter/foundations-of-fluid-mechanics/'};

const R=String.raw;
const operatorGroups=[
  {
    id:'gradient', title:'标量梯度', italian:'Gradiente di uno scalare', symbol:'∇f', type:'标量 → 向量',
    description:'往哪走，温度升得最快？',
    method:'依次对 x、y、z 求偏导。每次固定另外两个坐标，把三个答案排成向量。',
    formula:Q('每个分量对应一个坐标方向','∇f = (∂ₓf, ∂ᵧf, ∂zf)',
      R`\nabla f=(\partial_x f,\partial_y f,\partial_z f)`),
    problem:'温度场 f = x² + xy。在 P = (1, 2, 0) 处，向哪里走升温最快？',
    work:Q('先求导，再代入 P','∇f = (2x + y, x, 0) → (4, 1, 0)',
      R`\begin{aligned}\partial_x f&=2x+y\\ \partial_y f&=x\\ \partial_z f&=0\\ \nabla f(P)&=(4,1,0)\end{aligned}`),
    answer:'沿 (4, 1, 0) 的方向升温最快。最大升温率是梯度的模 √17，表示温度对路程的瞬时变化率。若梯度为零，各方向的一阶变化率都为零。',
    next:'directional', rules:[
      {
        kind:'definition',title:'坐标下标与全微分',note:'微小位移 dx 带来的温度变化满足 df = ∇f·dx。例如在题中 P 点，df = 4 dx + dy。',
        equations:[equation('三个方向的偏导','∇f = (∂₁f, ∂₂f, ∂₃f)',eq(grad(f),tuple(partial('1',f),partial('2',f),partial('3',f))))],
      },
      {
        kind:'product',title:'两个标量相乘',note:'取 f = x、g = y。两项分别给出 (y, 0, 0) 和 (0, x, 0)，相加正是 ∇(xy) = (y, x, 0)。',
        equations:[equation('标量 × 标量','∇(fg) = g∇f + f∇g',eq(grad(par(row(f,g))),plus(row(g,grad(f)),row(f,grad(g)))))],
      },
      {
        kind:'product',title:'向量点积的梯度',note:'取 a = (y, 0, 0)、b = (x, 0, 0)。点积是 xy，两项转置乘积依次是 (0, x, 0) 和 (y, 0, 0)。',
        equations:[
          equation('两项转置形式','∇(a·b) = (∇a)ᵀb + (∇b)ᵀa',eq(grad(par(dot(a,c))),plus(row(transpose(grad(a)),c),row(transpose(grad(c)),a)))),
          equation('方向导数与旋度的等价形式','∇(a·b) = (a·∇)b + (b·∇)a + a×(∇×b) + b×(∇×a)',multiline(grad(par(dot(a,c))),plus(directional(a,c),directional(c,a)),row(o('+'),cross(a,par(curl(c))),o('+'),cross(c,par(curl(a)))))),
        ],
      },
    ]
  },
  {
    id:'vector-gradient', title:'向量梯度', italian:'Gradiente di un vettore', symbol:'∇a', type:'向量 → 二阶张量',
    description:'速度的每个分量沿各轴怎样变？',
    method:'一行放一个速度分量，一列放一个求导方向。第 1 行第 2 列就是 ∂u/∂y。这里先写平面流动的 2×2 部分。',
    formula:Q('行看分量，列看方向','∇v = [[∂ₓu, ∂ᵧu], [∂ₓv, ∂ᵧv]]',
      R`\nabla\boldsymbol v=\begin{pmatrix}\partial_x u&\partial_y u\\\partial_x v&\partial_y v\end{pmatrix}`),
    problem:'速度场为 (2x − y, 3x − 2y)。沿 y 轴正向移动一小段，两个速度分量分别怎样变？',
    work:Q('对两个速度分量分别求导，读出第二列','∇v = [[2, −1], [3, −2]]，∂ᵧ(v⃗) = (−1, −2)',
      R`\nabla\boldsymbol v=\begin{pmatrix}2&-1\\3&-2\end{pmatrix},\quad\partial_y\boldsymbol v=\binom{-1}{-2}`),
    answer:'沿 +y 移动 0.1，水平速度减少 0.1，竖直速度减少 0.2。只沿一个轴移动时，直接读那一列。',
    next:'divergence', rules:[
      {
        kind:'definition',title:'用梯度把位移换成速度变化',note:'第 j 列记录沿 xⱼ 移动时整个向量 a 怎样变化；它把小位移 dx 映射为 da。',
        equations:[
          equation('本页的指标顺序','(∇a)ᵢⱼ = ∂ⱼaᵢ',eq(comp(par(grad(a)),'ij'),partial('j',comp(a,'i')))),
          equation('作用在小位移上','da = (∇a)dx',eq(row(v('d'),a),row(par(grad(a)),v('d'),b('x')))),
        ],
      },
      {
        kind:'product',title:'标量乘向量',note:'取 f = x、a = (y, 0, 0)。第一行由 (y, 0, 0) + (0, x, 0) 得到 (y, x, 0)，其余行全为零。',
        equations:[
          equation('标量 × 向量','∇(fa) = a⊗∇f + f∇a',eq(grad(par(row(f,a))),plus(outer(a,grad(f)),row(f,grad(a))))),
          equation('按分量核对顺序','[∇(fa)]ᵢⱼ = aᵢ∂ⱼf + f∂ⱼaᵢ',eq(comp(brackets(grad(par(row(f,a)))),'ij'),plus(row(comp(a,'i'),partial('j',f)),row(f,partial('j',comp(a,'i')))))),
        ],
      },
      {
        kind:'product',title:'向量叉积的梯度',note:'取 a = (y, 0, 0)、b = (0, x, 0)。叉积为 (0, 0, xy)，对 x 求导只需对 b 求导，第一列为 (0, 0, y)。',
        equations:[equation('逐列使用乘积法则','∂ⱼ(a×b) = (∂ⱼa)×b + a×(∂ⱼb)',eq(partial('j',par(cross(a,c))),plus(cross(par(partial('j',a)),c),cross(a,par(partial('j',c))))))],
      },
    ]
  },
  {
    id:'tensor-gradient', title:'张量梯度', italian:'Gradiente di un tensore', symbol:'∇T', type:'二阶 → 三阶张量',
    description:'怎样保留每个应力分量的全部偏导？',
    method:'固定一个位置 (i, j)，把 Tᵢⱼ 当成标量求梯度。最后的 k 记录求导方向。三维中，9 个分量各有 3 个偏导。',
    formula:Q('三个下标都保留，不求和','(∇T)ᵢⱼₖ = ∂ₖTᵢⱼ',
      R`(\nabla\boldsymbol T)_{ijk}=\partial_k T_{ij}`),
    problem:'只有 T₁₂ = xy、T₂₁ = x² 非零。求沿 x 和 y 方向的两组导数。只写前两行、前两列。',
    work:Q('逐项求导，沿 z 的导数全为零','∂ₓT = [[0,y],[2x,0]]，∂ᵧT = [[0,x],[0,0]]',
      R`\begin{aligned}\partial_x\boldsymbol T&=\begin{pmatrix}0&y\\2x&0\end{pmatrix}\\\partial_y\boldsymbol T&=\begin{pmatrix}0&x\\0&0\end{pmatrix}\end{aligned}`),
    answer:'例如 (∇T)₁₂₁ = y，而 (∇T)₁₂₂ = x。前两位都指向 T₁₂，最后一位才决定对谁求导。',
    next:'tensor-divergence', rules:[
      {
        kind:'definition',title:'怎样读三阶张量的下标',note:'固定 k 就得到一张矩阵。把三个方向的矩阵合在一起，才是完整的张量梯度。',
        equations:[equation('三阶结果','(∇T)ᵢⱼₖ = ∂ₖTᵢⱼ',eq(comp(par(grad(tensor)),'ijk'),partial('k',comp(tensor,'ij'))))],
      },
      {
        kind:'product',title:'张量积的梯度',note:'取 a = (y, 0, 0)、b = (0, x, 0)。仅 T₁₂ = xy 非零，对 x 求导得到第 121 分量 y，对 y 求导得到第 122 分量 x。',
        equations:[equation('三阶分量形式','[∇(a⊗b)]ᵢⱼₖ = (∂ₖaᵢ)bⱼ + aᵢ(∂ₖbⱼ)',eq(
          comp(brackets(grad(par(outer(a,c)))),'ijk'),
          plus(row(par(partial('k',comp(a,'i'))),comp(c,'j')),row(comp(a,'i'),par(partial('k',comp(c,'j')))))
        ))],
      },
    ]
  },
  {
    id:'divergence', title:'向量散度', italian:'Divergenza di un vettore', symbol:'∇·a', type:'向量 → 标量',
    description:'每单位体积的净流出率是多少？',
    method:'只取速度梯度的主对角线。水平速度对 x 求导，竖直速度对 y 求导，再加上第三个方向的贡献。',
    formula:Q('同方向的偏导相加','∇·v = ∂ₓu + ∂ᵧv + ∂zw',
      R`\nabla\cdot\boldsymbol v=\partial_x u+\partial_y v+\partial_z w`),
    problem:'速度场为 (2x − y, 3x − 2y, 0)。随流体运动的小盒子体积会变吗？',
    work:Q('沿 x 伸长，沿 y 缩短','∇·v = ∂ₓ(2x − y) + ∂ᵧ(3x − 2y) = 2 − 2 = 0',
      R`\begin{aligned}\partial_x u&=2\\\partial_y v&=-2\\\nabla\cdot\boldsymbol v&=2+(-2)+0=0\end{aligned}`),
    answer:'体积的瞬时变化率为零。两个方向的伸缩恰好抵消，但小盒子仍会变形和旋转。',
    next:'curl', rules:[
      {
        kind:'definition',title:'从小盒子的净流量看散度',note:'想象一个小盒子：三对面的流出减去流入，再除以体积，就是散度。',
        equations:[equation('同方向分量的偏导相加','∇·a = ∂₁a₁ + ∂₂a₂ + ∂₃a₃',eq(div(a),plus(partial('1',comp(a,'1')),partial('2',comp(a,'2')),partial('3',comp(a,'3')))))],
      },
      {
        kind:'product',title:'标量乘向量的散度',note:'取 ρ = x、v = (x, 0, 0)。质量通量的散度是 ∂ₓ(x²) = 2x。展开后，密度变化贡献 x，速度散度也贡献 x。',
        equations:[equation('标量结果','∇·(fa) = a·∇f + f∇·a',eq(div(par(row(f,a))),plus(dot(a,grad(f)),row(f,div(a)))))],
      },
      {
        kind:'product',title:'向量叉积的散度',note:'取 a = (0, x, 0)、b = (0, 0, 1)。叉积为 (x, 0, 0)，散度为 1。右边第一项为 1，常向量 b 的旋度为零。',
        equations:[equation('叉积通量','∇·(a×b) = b·(∇×a) − a·(∇×b)',eq(div(par(cross(a,c))),row(dot(c,par(curl(a))),o('−'),dot(a,par(curl(c))))))],
      },
      {
        kind:'identity',title:'旋度的散度恒为零',note:'取 a = (0, 0, xy)，旋度为 (x, −y, 0)。再求散度得到 1 − 1 = 0。',
        equations:[equation('标量零','∇·(∇×a) = 0',eq(div(par(curl(a))),n(0)))],
      },
    ]
  },
  {
    id:'tensor-divergence', title:'张量散度', italian:'Divergenza di un tensore', symbol:'∇·T', type:'二阶张量 → 向量',
    description:'怎样从应力求单位体积的合力？',
    method:'对每一行分别做一次向量散度。第 1 列对 x 求导，第 2 列对 y 求导，第 3 列对 z 求导，加起来得到这一行的结果。',
    formula:Q('固定行号 i，按列求和','(∇·T)ᵢ = ∂ₓTᵢ₁ + ∂ᵧTᵢ₂ + ∂zTᵢ₃',
      R`(\nabla\cdot\boldsymbol T)_i=\partial_x T_{i1}+\partial_y T_{i2}+\partial_z T_{i3}`),
    problem:'取 T₁₂ = xy、T₂₁ = x²，其余为零。哪些导数会进入散度？',
    work:Q('第一行只剩 ∂ᵧT₁₂，第二行只剩 ∂ₓT₂₁','∇·T = (∂ᵧ(xy), ∂ₓ(x²), 0) = (x, 2x, 0)',
      R`\nabla\cdot\boldsymbol T=\begin{pmatrix}\partial_y(xy)\\\partial_x(x^2)\\0\end{pmatrix}=\begin{pmatrix}x\\2x\\0\end{pmatrix}`),
    answer:'∂ₓT₁₂ = y 也存在，但列号 2 对应 y，所以它不参与求和。换成应力张量时，这样算出的向量就是表面力对单位体积的合力。',
    next:'tensor-gradient', rules:[
      {
        kind:'definition',title:'逐行散度与面通量',note:'对每个固定 i，把第 i 行视为一个通量向量并取散度。应力张量的散度因此可以表示单位体积的合力。',
        equations:[
          equation('重复 j 表示求和','(∇·T)ᵢ = ∂ⱼTᵢⱼ',eq(comp(par(div(tensor)),'i'),partial('j',comp(tensor,'ij')))),
          equation('与面法向相乘的通量','(Tn)ᵢ = Tᵢⱼnⱼ',eq(comp(par(row(tensor,b('n'))),'i'),row(comp(tensor,'ij'),comp(b('n'),'j')))),
        ],
      },
      {
        kind:'product',title:'张量积的散度',note:'取 a = (y, 0, 0)、b = (0, x, 0)。仅 T₁₂ = xy 非零，逐行求散度得 (x, 0, 0)。右边也是 x∂ᵧa + 0。',
        equations:[
          equation('向量结果','∇·(a⊗b) = (b·∇)a + a(∇·b)',eq(div(par(outer(a,c))),plus(directional(c,a),row(a,par(div(c)))))) ,
          equation('分量检查','∂ⱼ(aᵢbⱼ) = bⱼ∂ⱼaᵢ + aᵢ∂ⱼbⱼ',eq(partial('j',par(row(comp(a,'i'),comp(c,'j')))),plus(row(comp(c,'j'),partial('j',comp(a,'i'))),row(comp(a,'i'),partial('j',comp(c,'j')))))),
        ],
      },
      {
        kind:'product',title:'标量乘二阶张量的散度',note:'取 f = x、T 为单位矩阵。第一项为 (1, 0, 0)，第二项为零。直接对对角元均为 x 的矩阵逐行求散度，结果相同。',
        equations:[equation('逐行散度的乘积法则','∇·(fT) = T∇f + f∇·T',eq(div(par(row(f,tensor))),plus(row(tensor,grad(f)),row(f,div(tensor)))))],
      },
    ]
  },
  {
    id:'curl', title:'旋度', italian:'Rotore', symbol:'∇×a', type:'三维向量 → 向量',
    description:'流体微元绕哪根轴转，转多快？',
    method:'求 z 分量时，先取竖直速度沿 x 的变化，再减去水平速度沿 y 的变化。循环替换 x、y、z，得到另外两项。',
    formula:Q('右手坐标系，按 x、y、z 排列','∇×v = (∂ᵧw − ∂zv, ∂zu − ∂ₓw, ∂ₓv − ∂ᵧu)',
      R`\nabla\times\boldsymbol v=\begin{pmatrix}\partial_y w-\partial_z v\\\partial_z u-\partial_x w\\\partial_x v-\partial_y u\end{pmatrix}`),
    problem:'速度场为 (2x − y, 3x − 2y, 0)。散度为零，微元还会转吗？',
    work:Q('平面流动只有 z 分量可能非零','ωz = 3 − (−1) = 4，∇×v = (0, 0, 4)',
      R`\begin{aligned}\omega_z&=\partial_x v-\partial_y u\\&=3-(-1)=4\\\nabla\times\boldsymbol v&=(0,0,4)\end{aligned}`),
    answer:'从 +z 往原点看，微元逆时针转。涡量为 4，局部刚体转动的角速度为它的一半，即 2。若把两项相加，得到的是工程剪切应变率 3 + (−1) = 2。',
    next:'vector-gradient', rules:[
      {
        kind:'definition',title:'用下标表示旋度',note:'沿一个很小的回路作切向积分，除以面积，得到旋度沿该回路法向的分量；方向使用右手定则。速度旋度称为涡量。',
        equations:[
          equation('三维分量定义','(∇×a)ᵢ = εᵢⱼₖ∂ⱼaₖ',eq(comp(par(curl(a)),'i'),row(comp(v('ε'),'ijk'),partial('j',comp(a,'k'))))),
          equation('例如第三分量','(∇×a)₃ = ∂₁a₂ − ∂₂a₁',eq(comp(par(curl(a)),'3'),row(partial('1',comp(a,'2')),o('−'),partial('2',comp(a,'1'))))),
        ],
      },
      {
        kind:'product',title:'标量乘向量的旋度',note:'取 f = x、a = (0, 1, 0)。a 的旋度为零，但 (∇f)×a = (0, 0, 1)，所以乘积有旋。',
        equations:[equation('标量 × 向量','∇×(fa) = (∇f)×a + f(∇×a)',eq(curl(par(row(f,a))),plus(cross(par(grad(f)),a),row(f,par(curl(a))))))],
      },
      {
        kind:'product',title:'向量叉积的旋度',note:'取 a = (y, 0, 0)、b = (0, x, 0)。两者的散度都为零，剩下 x∂ᵧa − y∂ₓb = (x, −y, 0)。这也是 (0, 0, xy) 的旋度。',
        equations:[
          equation('四项展开','∇×(a×b) = (b·∇)a − (a·∇)b + a(∇·b) − b(∇·a)',multiline(curl(par(cross(a,c))),row(directional(c,a),o('−'),directional(a,c)),row(o('+'),a,par(div(c)),o('−'),c,par(div(a))))),
          equation('同一约定下的紧凑形式','∇×(a×b) = ∇·(a⊗b) − ∇·(b⊗a)',eq(curl(par(cross(a,c))),row(div(par(outer(a,c))),o('−'),div(par(outer(c,a)))))),
        ],
      },
      {
        kind:'identity',title:'梯度的旋度恒为零',note:'取 f = xy，梯度为 (y, x, 0)。旋度的 z 分量是 ∂ₓx − ∂ᵧy = 1 − 1 = 0，其余两项也为零。',
        equations:[equation('向量零','∇×(∇f) = 0',eq(curl(par(grad(f))),zero))],
      },
    ]
  },
  {
    id:'directional', title:'方向导数', italian:'Derivata direzionale', symbol:'(a·∇)f', type:'保持原阶数',
    description:'沿给定方向走，场量变多快？',
    method:'求每单位距离的变化率，先把方向向量归一化，再与梯度点乘。若给的是速度，保留其大小，得到每单位时间的对流变化率。',
    formula:Q('先确定方向，再给偏导加权','(a·∇)f = a₁∂ₓf + a₂∂ᵧf + a₃∂zf',
      R`(\boldsymbol a\cdot\nabla)f=a_1\partial_x f+a_2\partial_y f+a_3\partial_z f`),
    problem:'对 f = x² + xy，从 P = (1, 2, 0) 沿 (3, 4, 0) 走。每单位距离的升温率是多少？',
    work:Q('方向向量长度为 5，梯度为 (4, 1, 0)','(3/5, 4/5, 0) · (4, 1, 0) = 16/5',
      R`\begin{aligned}\boldsymbol e&=(3/5,4/5,0)\\\boldsymbol e\cdot\nabla f(P)&=\tfrac35\cdot4+\tfrac45\cdot1\\&=\tfrac{16}5\end{aligned}`),
    answer:'沿给定方向的升温率是 3.2，小于最大值 √17。如果 (3, 4, 0) 表示速度，质点每单位时间走 5 个长度单位，对流项就等于 16。',
    next:'material', rules:[
      {
        kind:'definition',title:'方向向量的长度有什么影响',note:'若 a 是单位向量，表示沿该方向每单位长度的变化率；若 a 是速度，得到沿运动的空间变化率。除非括号另有指定，微分只作用在算子右侧的场上。',
        equations:[equation('先给各空间偏导加权','a·∇ = a₁∂₁ + a₂∂₂ + a₃∂₃',eq(dot(a,o('∇')),plus(row(comp(a,'1'),sub(o('∂'),n(1))),row(comp(a,'2'),sub(o('∂'),n(2))),row(comp(a,'3'),sub(o('∂'),n(3))))))],
      },
      {
        kind:'definition',title:'作用于标量或向量',note:'对标量求导后仍是标量，对向量求导后仍是向量。按照本页的梯度约定，方向向量 a 乘在 ∇b 的右侧。',
        equations:[
          equation('标量结果','(a·∇)f = a·∇f',eq(directional(a,f),dot(a,grad(f)))),
          equation('向量结果','(a·∇)b = (∇b)a',eq(directional(a,c),row(par(grad(c)),a))),
          equation('分量形式','[(a·∇)b]ᵢ = aⱼ∂ⱼbᵢ',eq(comp(brackets(directional(a,c)),'i'),row(comp(a,'j'),partial('j',comp(c,'i'))))),
        ],
      },
      {
        kind:'product',title:'方向导数的乘积法则',note:'取 a = (x, 0, 0)、f = x、b = (x, 0, 0)。第一分量为 x∂ₓ(x²) = 2x²。展开后两项各为 x²，左侧的系数 x 不求导。',
        equations:[equation('沿 a 对 fb 求导','(a·∇)(fb) = [(a·∇)f]b + f(a·∇)b',eq(directional(a,par(row(f,c))),plus(row(brackets(directional(a,f)),c),row(f,directional(a,c)))))],
      },
    ]
  },
  {
    id:'material', title:'物质导数', italian:'Derivata materiale', symbol:'D/Dt', type:'保持原阶数',
    description:'跟着同一个流体质点，会测到什么变化？',
    method:'先固定位置对时间求导，再加上质点移动带来的变化。速度的物质导数就是质点加速度。',
    formula:Q('局部变化率 + 对流变化率','Df/Dt = ∂f/∂t + (v·∇)f',
      R`\frac{\mathrm D f}{\mathrm D t}=\frac{\partial f}{\partial t}+(\boldsymbol v\cdot\nabla)f`),
    problem:'定常速度场为 (2x − y, 3x − 2y)。质点经过 (1, 0) 时的加速度是多少？',
    work:Q('局部项为零，用速度梯度乘该点的速度','Dv/Dt = 0 + [[2,−1],[3,−2]] (2,3)ᵀ = (1,0)ᵀ',
      R`\begin{aligned}\boldsymbol v(1,0)&=\binom23\\\frac{\mathrm D\boldsymbol v}{\mathrm D t}&=\boldsymbol0+\begin{pmatrix}2&-1\\3&-2\end{pmatrix}\binom23\\&=\binom{4-3}{6-6}=\binom10\end{aligned}`),
    answer:'固定在 (1, 0) 的测速仪始终读到 (2, 3)。质点却会离开这里，经过不同速度的位置，所以定常流也有加速度。',
    next:'directional', rules:[
      {
        kind:'definition',title:'标量与速度的物质导数',note:'同一个质点既经历时间变化，也经过空间中不同的位置。定常只消去 ∂/∂t；对流项通常仍然存在。',
        equations:[
          equation('任意标量场','Df/Dt = ∂f/∂t + (v·∇)f',eq(dt(f),plus(pt(f),directional(velocity,f)))),
          equation('速度的物质导数就是加速度','Dv/Dt = ∂v/∂t + (v·∇)v',eq(dt(velocity),plus(pt(velocity),directional(velocity,velocity)))),
        ],
      },
      {
        kind:'identity',title:'对流加速度的 Lamb 形式',note:'刚体转动 v = (−y, x, 0) 的涡量为 (0, 0, 2)。动能梯度 (x, y, 0) 减去 (2x, 2y, 0)，得到向心加速度 (−x, −y, 0)。',
        equations:[equation('用于 Euler 与能量方程的改写','(v·∇)v = ∇(v·v/2) − v×(∇×v)',eq(directional(velocity,velocity),row(grad(par(frac(dot(velocity,velocity),n(2)))),o('−'),cross(velocity,par(curl(velocity))))))],
      },
    ]
  },
  {
    id:'laplacian', title:'拉普拉斯算子', italian:'Laplaciano', symbol:'∇²', type:'标量或向量 → 同阶',
    description:'热扩散项、黏性扩散项怎么算？',
    method:'沿每个坐标方向连续求导两次，再把结果相加。只取同一方向的二阶导数。对向量场，每个分量各算一遍。',
    formula:Q('先取梯度，再取散度','∇²f = ∂ₓₓf + ∂ᵧᵧf + ∂zzf',
      R`\nabla^2 f=\partial_{xx} f+\partial_{yy} f+\partial_{zz} f`),
    problem:'取 f = x² + xy。为什么 xy 会改变梯度，却不影响拉普拉斯？',
    work:Q('对 y 求一次导留下 x，再对 y 求导得零','∇²f = ∂ₓ(2x + y) + ∂ᵧ(x) + 0 = 2',
      R`\begin{aligned}\nabla^2 f&=\partial_x(2x+y)+\partial_y(x)+0\\&=2+0+0=2\end{aligned}`),
    answer:'xy 的混合偏导为 1，但它不在求和里。换成速度场 (1 − y², 0, 0)，只有第一分量的 y 向二阶导数非零，得到 ∇²v = (−2, 0, 0)。',
    next:'gradient', rules:[
      {
        kind:'definition',title:'标量与向量的分量写法',note:'温度、浓度和速度中的扩散项常含拉普拉斯算子。它依赖邻近区域的空间变化，不能只凭当地数值判断正负。',
        equations:[
          equation('标量形式','∇²f = ∇·(∇f) = ∂ᵢ∂ᵢf',eq(laplacian(f),div(par(grad(f))),partial('i',partial('i',f)))),
          equation('向量逐分量作用','(∇²a)ᵢ = ∂ⱼ∂ⱼaᵢ',eq(comp(par(laplacian(a)),'i'),partial('j',partial('j',comp(a,'i'))))),
          equation('与本页梯度／散度约定相配','∇²a = ∇·(∇a)',eq(laplacian(a),div(par(grad(a))))),
        ],
      },
      {
        kind:'product',title:'两个标量乘积的拉普拉斯',note:'取 f = g = x。两个因子各自的二阶导数都为零，但两份梯度点积相加得到 2，恰好等于 ∇²(x²)。',
        equations:[equation('二阶乘积法则','∇²(fg) = f∇²g + g∇²f + 2∇f·∇g',multiline(laplacian(par(row(f,g))),plus(row(f,laplacian(g)),row(g,laplacian(f))),row(o('+'),n(2),dot(grad(f),grad(g)))))],
      },
      {
        kind:'identity',title:'梯度、散度与双旋度的关系',note:'取 a = (y², 0, 0)。散度为零，旋度为 (0, 0, −2y)，再取旋度得 (−2, 0, 0)。取负号后就是 ∇²a。',
        equations:[equation('向量恒等式','∇²a = ∇(∇·a) − ∇×(∇×a)',eq(laplacian(a),row(grad(par(div(a))),o('−'),curl(par(curl(a))))))],
      },
    ]
  },
];

export const vectorToolsFormula={
  id:'vector-tools',name:'∇ 运算工具箱',italian:'Gradiente, divergenza e rotore',symbol:'∇',category:'读懂方程的基础',
  summary:'从符号或问题查找 9 种运算。用同一个速度梯度矩阵对照散度和旋度。',
  equations:[
    equation('Nabla：由三个空间偏导数组成的算子','∇ = e₁∂₁ + e₂∂₂ + e₃∂₃',eq(o('∇'),plus(row(comp(b('e'),'1'),sub(o('∂'),n(1))),row(comp(b('e'),'2'),sub(o('∂'),n(2))),row(comp(b('e'),'3'),sub(o('∂'),n(3)))))),
    equation('偏导记号','∂ᵢ = ∂/∂xᵢ',eq(sub(o('∂'),v('i')),frac(o('∂'),row(o('∂'),comp(v('x'),'i'))))),
  ],
  terms:[
    ['f、g','标量场，例如温度、压力或密度。'],
    ['a、b、v','向量场；v 专用于流体速度。粗体表示向量或张量。'],
    ['T、Tᵀ','二阶张量及其转置；Tᵀ 的 ij 分量是 Tⱼᵢ。'],
    ['⊗、·、×、:','依次为张量积、点积、叉积、双重收缩；A:B = ΣᵢΣⱼAᵢⱼBᵢⱼ。这些乘法不能互换。'],
    ['i、j、k、ℓ','取 1、2、3；同一项中重复出现两次的指标求和，未重复的指标保留。∂ⱼaᵢ 是 a 的第 i 分量沿 xⱼ 的变化率。'],
    ['εᵢⱼₖ','三维 Levi–Civita 符号：ε₁₂₃ = +1，交换两个指标变号，出现重复指标则为 0。'],
    ['eᵢ、xᵢ','固定的笛卡尔正交基向量与坐标；本页分量式使用右手坐标系。'],
  ],
  operatorGroups,
  conditions:[
    '以下分量式采用右手笛卡尔坐标。柱坐标和球坐标的基向量随位置变化，需要换用相应公式。',
    '向量梯度按行放分量，张量散度逐行求和，面通量写成 Tn。若教材采用转置约定，外积顺序和散度的求和指标也要相应调整。',
    '乘积法则要求各因子可微。交换混合二阶偏导时假设二阶偏导连续。激波和奇点处不能直接套用。',
  ],
  related:['gauss','stokes','reynolds-transport','momentum'],
  sources:[arizona,gatech,kelly,vt],
};
