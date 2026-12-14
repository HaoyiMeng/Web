import {texEquation as T} from './formula-math.mjs';
const R = String.raw;

export const parallelFlowFormula = {
  id:'parallel-flow', group:'models', category:'不可压缩流动 · 精确解',
  name:'平行板流与圆管层流', italian:'Flussi paralleli · Couette e Hagen–Poiseuille',
  symbol:'λ = 64/Re',
  summary:'对照两种几何下的速度、平均值与流量，按压降反算圆管摩阻系数。',
  question:'同样给定压强梯度，为什么平板和圆管的抛物线系数、流量和平均速度都不同？',
  equations:[
    T('沿流向 s 的压降梯度','G = −dp/ds = Δp/L',R`G=-\frac{\mathrm dp}{\mathrm ds}=\frac{\Delta p}{L}`),
    T('平板 · y = ±h 处壁速为 ±U','u = Uy/h + G(h²−y²)/(2μ)',R`u(y)=\frac{U}{h}y+\frac{G}{2\mu}(h^2-y^2)`),
    T('平板 · 单位宽度流量与平均速度','q = 2Gh³/(3μ)，ū = Gh²/(3μ)',R`q=\frac{2Gh^3}{3\mu},\qquad \bar u=\frac{Gh^2}{3\mu}`),
    T('圆管 · 静止管壁','u = G(R²−r²)/(4μ)，ū = GR²/(8μ)',R`u(r)=\frac{G}{4\mu}(R^2-r^2),\qquad\bar u=\frac{GR^2}{8\mu}`),
    T('圆管 · 体积流量与压降','Q = πGR⁴/(8μ)，Δp = 32μLū/D²',R`Q=\frac{\pi GR^4}{8\mu},\qquad\Delta p=\frac{32\mu L\bar u}{D^2}`),
    T('圆管 · Darcy 摩阻系数','λ = 64/Re_D，Re_D = ρūD/μ',R`\lambda=\frac{64}{\mathrm{Re}_D},\qquad \mathrm{Re}_D=\frac{\rho\bar u D}{\mu}`),
  ],
  terms:[
    ['G，Δp','s 为平板的 x 或圆管的 z。Δp 为入口减出口的压力，沿长度 L 均匀下降时 G 为正。'],
    ['h，R，D','板间距 2h，管半径 R，管直径 D = 2R。'],
    ['μ，ρ，ū','动力黏度、密度和截面平均速度。圆管摩阻公式取正向流动。'],
    ['q，Q','平板 q 为单位宽度流量（m²/s），圆管 Q 为整个截面流量（m³/s）。']
  ],
  steps:[
    {title:'先看流向加速度',text:'沿流向速度不变，横向速度为零。定常时只剩压力驱动与黏性扩散。',equations:[
      T('平板与圆管分别简化为','μu″ = −G，μ(ru′)′/r = −G',R`\mu u''=-G,\qquad\frac{\mu}{r}(ru')'=-G`)]},
    {title:'积分两次',text:'用上下壁速度确定平板的线性项和常数项。圆管先以管轴速度有限排除对数项，再令壁面速度为零。'},
    {title:'按面积积分',text:'平板取单位宽度的条带，圆管取同心薄环。将流量除以相应面积得到平均速度。',equations:[
      T('条带与圆环','q = ∫ u dy，Q = ∫ u 2πr dr',R`q=\int_{-h}^h u(y)\,\mathrm dy,\quad Q=\int_0^R u(r)\,2\pi r\,\mathrm dr`)]},
    {title:'用圆管均速反算摩阻',text:'取 G = 32μū/D²，代入每段直径长度的压降与动压之比。',equations:[
      T('Darcy 定义','λ = GD/(ρū²/2) = 64μ/(ρūD)',R`\lambda=\frac{GD}{\rho\bar u^2/2}=\frac{64\mu}{\rho\bar u D}`)]}
  ],
  meaning:['上下壁等速反向运动时，线性项的净流量为零，剪应力仍可非零。','静止壁面、正向压降下，平板均速是峰值的 2/3，圆管为 1/2。圆管外圈的低速流体具有更大的面积权重。'],
  example:{title:'半径加倍的代价',text:'固定压降、长度与黏度时，圆管半径加倍会使流量变为 16 倍、平均速度变为 4 倍、雷诺数变为 8 倍。这个推算要求前后均为充分发展层流。'},
  conditions:['定常、充分发展、不可压缩、恒物性牛顿流体，无滑移，忽略体力。','平板忽略侧壁效应。圆管为等径直管，64/Re_D 采用 Darcy 定义，只计算层流沿程损失。'],
  related:['navier-stokes','momentum','continuity'],
  sourceNote:'下列笔记给出分量方程、边界条件和积分步骤。',
  sources:[
    {title:'不可压缩流动的控制方程',url:'./incompressible-flow.html'},
    {title:'平行板间的 Couette–Poiseuille 流',url:'./couette-poiseuille.html'},
    {title:'圆管层流与沿程压降',url:'./hagen-poiseuille.html'}
  ]
};
