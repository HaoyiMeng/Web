import {texEquation as Q} from './formula-math.mjs';
const R=String.raw;

// General balances use a single mechanical energy scale. The chapter 5
// temperature equation below instead uses c ΔT and a constant pressure datum.
const common=['无量纲记号','波浪号表示除以参考尺度。位置、时间、速度的尺度依次为 L、L/V、V。D/Dt̃ 表示 ∂/∂t̃ + ṽ·∇̃，速度向量 v 对应第 5 章的 u。'];
const stress=['密度与力','密度取 ρ₀，压力和应力取 ρ₀V²，单位质量体力取 V²/L。一般式用绝对压力，保留体力。'];
const power=['能量与功率','比能取 V²，热流密度取 ρ₀V³，体积热源 r 和耗散功率密度 Φ 取 ρ₀V³/L。用 Φ̂ 标记按此尺度归一化的耗散。'];
const ref={title:'5.1 · 参考尺度与动力相似',url:'./flow-similarity.html#scales'};
const thermal={title:'5.1 · 从内能到温度场相似',url:'./flow-similarity.html#heat'};
const layer={title:'5.2 · 从雷诺数到边界层方程',url:'./boundary-layer.html#thin'};
const profile={title:'5.3 · 速度剖面、分离与积分厚度',url:'./boundary-profiles.html'};
const mass=Q('无量纲 · 不可压缩','∇̃·ṽ = 0',R`\tilde\nabla\cdot\tilde{\boldsymbol v}=0`);
const ns=Q('无量纲 · 第 5 章，恒密度、恒黏度、无体力','∂ṽ/∂t̃ + (ṽ·∇̃)ṽ = −∇̃p̃ + ∇̃²ṽ/Re',R`\frac{\partial\tilde{\boldsymbol v}}{\partial\tilde t}+(\tilde{\boldsymbol v}\cdot\tilde\nabla)\tilde{\boldsymbol v}=-\tilde\nabla\tilde p+\frac1{\mathrm{Re}}\tilde\nabla^2\tilde{\boldsymbol v}`);
const temp=Q('无量纲 · 第 5 章温度方程，恒物性、不可压缩、无体积热源','∂T̃/∂t̃ + ṽ·∇̃T̃ = (Ec/Re)Φ̃ + ∇̃²T̃/(Re Pr)',R`\frac{\partial\tilde T}{\partial\tilde t}+\tilde{\boldsymbol v}\cdot\tilde\nabla\tilde T=\frac{\mathrm{Ec}}{\mathrm{Re}}\tilde\Phi+\frac{1}{\mathrm{Re}\,\mathrm{Pr}}\tilde\nabla^2\tilde T`);
const tempKey=['第 5 章温度式','T̃ = (T − T₀)/ΔT。此式的 Φ̃ 是耗散功率密度除以 μ(V/L)²，区别于一般能量式的功率尺度。Re = ρVL/μ，Pr = μc/k，Ec = V²/(cΔT)。'];
const variants={
  balance:{
    scales:[['参考尺度','取位置 L、时间 L/V、储量密度 a₀，两个通量均取 a₀V，体源取 a₀V/L。控制体以 L 缩放，外法向不变。']],
    equations:[
      Q('无量纲 · 固定控制体','d/dt̃ ∫Ω̃ ã dṼ = ∮∂Ω̃ (j̃ₐ − J̃ₐ)·n dÃ + ∫Ω̃ s̃ₐ dṼ',R`\frac{\mathrm d}{\mathrm d\tilde t}\int_{\tilde\Omega}\tilde a\,\mathrm d\tilde V=\oint_{\partial\tilde\Omega}(\tilde{\boldsymbol j}_a-\tilde{\boldsymbol J}_a)\cdot\boldsymbol n\,\mathrm d\tilde A+\int_{\tilde\Omega}\tilde s_a\,\mathrm d\tilde V`),
      Q('无量纲 · 局部形式','∂ã/∂t̃ + ∇̃·J̃ₐ = s̃ₐ + ∇̃·j̃ₐ',R`\frac{\partial\tilde a}{\partial\tilde t}+\tilde\nabla\cdot\tilde{\boldsymbol J}_a=\tilde s_a+\tilde\nabla\cdot\tilde{\boldsymbol j}_a`)],
    divide:'局部式每一项都带出 a₀V/L。积分式中体积带出 L³，面积带出 L²，所以各项同除以 a₀VL²。'},
  continuity:{
    scales:[common,['密度','ρ̃ = ρ/ρ₀，ρ₀ 为常数参考密度。']],
    equations:[
      Q('无量纲 · 质量守恒的保守形式','∂ρ̃/∂t̃ + ∇̃·(ρ̃ṽ) = 0',R`\frac{\partial\tilde\rho}{\partial\tilde t}+\tilde\nabla\cdot(\tilde\rho\,\tilde{\boldsymbol v})=0`),
      Q('无量纲 · 随体形式','Dρ̃/Dt̃ + ρ̃∇̃·ṽ = 0',R`\frac{\mathrm D\tilde\rho}{\mathrm D\tilde t}+\tilde\rho\,\tilde\nabla\cdot\tilde{\boldsymbol v}=0`),mass],
    divide:'两项同除以 ρ₀V/L。若流体质点的密度不变，随体密度导数为零，速度散度也为零。'},
  momentum:{
    scales:[common,stress,['第 5 章特例','恒密度时可用 p̃ = (p − p₀)/(ρV²)，常数 p₀ 不影响压力梯度。Re = ρVL/μ。']],
    equations:[
      Q('无量纲 · 动量守恒的保守形式','∂(ρ̃ṽ)/∂t̃ + ∇̃·(ρ̃ṽ⊗ṽ) = ∇̃·σ̃ + ρ̃b̃',R`\frac{\partial(\tilde\rho\tilde{\boldsymbol v})}{\partial\tilde t}+\tilde\nabla\cdot(\tilde\rho\tilde{\boldsymbol v}\otimes\tilde{\boldsymbol v})=\tilde\nabla\cdot\tilde{\boldsymbol\sigma}+\tilde\rho\tilde{\boldsymbol b}`),
      Q('无量纲 · Cauchy 动量平衡','ρ̃ Dṽ/Dt̃ = −∇̃p̃ + ∇̃·τ̃ + ρ̃b̃',R`\tilde\rho\frac{\mathrm D\tilde{\boldsymbol v}}{\mathrm D\tilde t}=-\tilde\nabla\tilde p+\tilde\nabla\cdot\tilde{\boldsymbol\tau}+\tilde\rho\tilde{\boldsymbol b}`),ns],
    divide:'单位体积动量方程同除以 ρ₀V²/L。对恒物性不可压缩牛顿流体，黏性力的尺度为 μV/L²，与惯性尺度相除得到 1/Re。'},
  'total-energy':{
    scales:[common,stress,power],
    equations:[Q('无量纲 · 总比能','Ẽ = ẽ + |ṽ|²/2',R`\tilde E=\tilde e+\frac{|\tilde{\boldsymbol v}|^2}{2}`),
      Q('无量纲 · 总能量平衡','ρ̃ DẼ/Dt̃ = ∇̃·(σ̃ṽ) − ∇̃·q̃ + ρ̃b̃·ṽ + r̃',R`\tilde\rho\frac{\mathrm D\tilde E}{\mathrm D\tilde t}=\tilde\nabla\cdot(\tilde{\boldsymbol\sigma}\tilde{\boldsymbol v})-\tilde\nabla\cdot\tilde{\boldsymbol q}+\tilde\rho\tilde{\boldsymbol b}\cdot\tilde{\boldsymbol v}+\tilde r`)],
    divide:'内能和动能都用 V² 作尺度，才能直接相加。应力乘速度带出 ρ₀V³，再求散度带出 1/L，整式同除以 ρ₀V³/L。'},
  'kinetic-energy':{
    scales:[common,stress,['动能','κ̃ = κ/V²。']],
    equations:[Q('无量纲 · 单位质量动能','κ̃ = |ṽ|²/2',R`\tilde\kappa=\frac{|\tilde{\boldsymbol v}|^2}{2}`),
      Q('无量纲 · 动能平衡','ρ̃ Dκ̃/Dt̃ = −ṽ·∇̃p̃ + ṽ·(∇̃·τ̃) + ρ̃b̃·ṽ',R`\tilde\rho\frac{\mathrm D\tilde\kappa}{\mathrm D\tilde t}=-\tilde{\boldsymbol v}\cdot\tilde\nabla\tilde p+\tilde{\boldsymbol v}\cdot(\tilde\nabla\cdot\tilde{\boldsymbol\tau})+\tilde\rho\tilde{\boldsymbol b}\cdot\tilde{\boldsymbol v}`)],
    divide:'力密度乘以速度得到功率密度，整式同除以 ρ₀V³/L。也可以直接用无量纲速度点乘无量纲动量方程。'},
  'internal-energy':{
    scales:[common,stress,power,tempKey],
    equations:[Q('无量纲 · 一般内能平衡','ρ̃ Dẽ/Dt̃ = −p̃∇̃·ṽ + Φ̂ − ∇̃·q̃ + r̃',R`\tilde\rho\frac{\mathrm D\tilde e}{\mathrm D\tilde t}=-\tilde p\,\tilde\nabla\cdot\tilde{\boldsymbol v}+\hat\Phi-\tilde\nabla\cdot\tilde{\boldsymbol q}+\tilde r`),
      Q('无量纲 · 一般式中的耗散','Φ̂ = τ̃:∇̃ṽ',R`\hat\Phi=\tilde{\boldsymbol\tau}:\tilde\nabla\tilde{\boldsymbol v}`),temp],
    divide:'一般式同除以 ρ₀V³/L。改写成第 5 章温度方程时，内能变化用 cΔT 衡量，改除以 ρcVΔT/L，所以耗散和导热分别带出 Ec/Re 和 1/(Re Pr)。'},
  entropy:{
    scales:[common,stress,power,['绝对温度与比熵','取 T̂ = T/Tᵣ，Tᵣ 是正的参考绝对温度。比熵尺度为 V²/Tᵣ，熵产生率尺度为 ρ₀V³/(LTᵣ)。这里不能用温差代替绝对温度。']],
    equations:[Q('无量纲 · Gibbs 关系','T̂ ds̃ = dẽ + p̃ d(1/ρ̃)',R`\hat T\,\mathrm d\tilde s=\mathrm d\tilde e+\tilde p\,\mathrm d(1/\tilde\rho)`),
      Q('无量纲 · 熵平衡','ρ̃ T̂ Ds̃/Dt̃ = Φ̂ − ∇̃·q̃ + r̃',R`\tilde\rho\hat T\frac{\mathrm D\tilde s}{\mathrm D\tilde t}=\hat\Phi-\tilde\nabla\cdot\tilde{\boldsymbol q}+\tilde r`),
      Q('无量纲 · 熵产生率','Π̃ₛ = Φ̂/T̂ − q̃·∇̃T̂/T̂² ≥ 0',R`\tilde\Pi_s=\frac{\hat\Phi}{\hat T}-\frac{\tilde{\boldsymbol q}\cdot\tilde\nabla\hat T}{\hat T^2}\ge 0`)],
    divide:'Tᵣ 与比熵尺度 V²/Tᵣ 相乘得到 V²。因此含绝对温度的随体熵方程和内能方程都除以 ρ₀V³/L。'},
  'navier-stokes':{
    scales:[common,tempKey],equations:[mass,ns,temp],
    divide:'第 5 章取不可压缩牛顿流体，物性恒定，忽略体力与体积热源。依次将连续性、单位质量动量、温度方程同除以 V/L、V²/L、ρcVΔT/L。'}
};
export function withScaledBalance(item){
  const variant=variants[item.id];
  if(!variant)return item;
  const heat=['internal-energy','navier-stokes'].includes(item.id);
  return {...item,equations:[...item.equations,...variant.equations],
    terms:[...item.terms,...variant.scales],
    steps:[...item.steps,{title:'无量纲化时，整式除以什么？',text:variant.divide}],
    related:[...new Set([...item.related,'flow-scales',...(heat?['temperature-equation']:[])])],
    sources:[...item.sources,heat?thermal:ref]};
}

export const chapterFive=[
  {
    id:'flow-scales',name:'无量纲化与动力相似',italian:'Similitudine dinamica',symbol:'V²/L',category:'5.1 · 参考尺度',
    summary:'用长度和速度统一各项的单位，找出雷诺数以及模型风速。',question:'模型缩小一半，怎样保持速度场相似？',
    equations:[
      Q('无量纲位置、速度、时间和压力','x̃ = x/L，ṽ = v/V，t̃ = tV/L，p̃ = (p − p₀)/(ρV²)',R`\tilde x_i=\frac{x_i}{L},\quad\tilde v_i=\frac{v_i}{V},\quad\tilde t=\frac{tV}{L},\quad\tilde p=\frac{p-p_0}{\rho V^2}`),
      Q('雷诺数 · 惯性与黏性的尺度比','Re = VL/ν = ρVL/μ',R`\mathrm{Re}=\frac{VL}{\nu}=\frac{\rho VL}{\mu}`),mass,ns,
      Q('运动黏度相同时匹配 Re','V₁L₁ = V₂L₂',R`V_1L_1=V_2L_2`)],
    terms:[common,['L、V、p₀','特征长度、参考速率、常数参考压力。'],['ν','运动黏度 μ/ρ，单位 m²/s。']],
    steps:[{title:'先替换微分算子',text:'坐标除以 L，时间除以 L/V。每求一次空间导数就带出 1/L。',equations:[
      Q('链式法则','∂ₜ = (V/L)∂ₜ̃，∇ = ∇̃/L，∇² = ∇̃²/L²',R`\partial_t=\frac VL\partial_{\tilde t},\qquad\nabla=\frac1L\tilde\nabla,\qquad\nabla^2=\frac1{L^2}\tilde\nabla^2`)]},
      {title:'代回动量方程，再同除以 V²/L',text:'常数 p₀ 求梯度后消失。压力尺度中的 ρ 抵消原来的 1/ρ，黏性项留下 ν/(VL)。',equations:[
        Q('代入后，尚未同除','(V²/L)Dṽ/Dt̃ = −(V²/L)∇̃p̃ + (νV/L²)∇̃²ṽ',R`\frac{V^2}{L}\frac{\mathrm D\tilde{\boldsymbol v}}{\mathrm D\tilde t}=-\frac{V^2}{L}\tilde\nabla\tilde p+\frac{\nu V}{L^2}\tilde\nabla^2\tilde{\boldsymbol v}`)]}],
    meaning:['在这些假设下，动量方程只剩 Re 一个控制参数。运动黏度相同，保持 VL 不变即可匹配 Re。'],
    example:{title:'风洞缩比',text:'弦长从 2 m 缩到 1 m，风速从 30 m/s 提到 60 m/s，两者的 VL 都是 60 m²/s。'},
    conditions:['恒物性不可压缩牛顿流体，无体力。还需几何相似、无量纲初始与边界条件一致。'],
    related:['continuity','momentum','temperature-equation','flow-limits'],sources:[ref]
  },
  {
    id:'temperature-equation',name:'温度方程与热相似',italian:'Equazione della temperatura',symbol:'Ec / Re',category:'5.1 · 内能',
    summary:'从内能平衡得到温度方程，区分黏性耗散和热传导的系数。',question:'匹配雷诺数以后，怎样选择模型的温差？',
    equations:[
      Q('有量纲 · 耗散与净导热','ρc DT/Dt = τ:∇v + k∇²T',R`\rho c\frac{\mathrm DT}{\mathrm Dt}=\boldsymbol\tau:\nabla\boldsymbol v+k\nabla^2T`),
      Q('无量纲温度与耗散函数','T̃ = (T − T₀)/ΔT，Φ̃ = (τ:∇v)/[μ(V/L)²]',R`\tilde T=\frac{T-T_0}{\Delta T},\qquad\tilde\Phi=\frac{\boldsymbol\tau:\nabla\boldsymbol v}{\mu(V/L)^2}`),
      Q('埃克特数与普朗特数','Ec = V²/(cΔT)，Pr = μc/k = ν/α',R`\mathrm{Ec}=\frac{V^2}{c\Delta T},\qquad\mathrm{Pr}=\frac{\mu c}{k}=\frac{\nu}{\alpha}`),temp],
    terms:[common,tempKey,['c、k、α','比热容、导热系数、热扩散率 α = k/(ρc)。'],['T₀、ΔT','恒定参考温度与正的特征温差。']],
    steps:[{title:'把内能改写成温度',text:'不可压缩时压力膨胀功为零。用 c DT/Dt 表示单位质量内能的变化率，再代入 Fourier 导热定律。',equations:[
      Q('简单剪切的耗散功率密度','τₓᵧ ∂u/∂y = μ(∂u/∂y)²',R`\tau_{xy}\frac{\partial u}{\partial y}=\mu\left(\frac{\partial u}{\partial y}\right)^2`),
      Q('一维净导热','−∂qᵧ/∂y = k ∂²T/∂y²',R`-\frac{\partial q_y}{\partial y}=k\frac{\partial^2T}{\partial y^2}`)]},
      {title:'代入尺度，再同除以左侧系数',text:'耗散含两个速度梯度，导热含两次空间求导。除以 ρcVΔT/L 后，导热项的 ΔT 约去，耗散项的系数仍含 ΔT。',equations:[
        Q('代入后的完整方程','(ρcVΔT/L)DT̃/Dt̃ = (μV²/L²)Φ̃ + (kΔT/L²)∇̃²T̃',R`\frac{\rho cV\Delta T}{L}\frac{\mathrm D\tilde T}{\mathrm D\tilde t}=\frac{\mu V^2}{L^2}\tilde\Phi+\frac{k\Delta T}{L^2}\tilde\nabla^2\tilde T`),
        Q('恒定比热容下匹配 Ec','ΔT₂/ΔT₁ = (V₂/V₁)²',R`\frac{\Delta T_2}{\Delta T_1}=\left(\frac{V_2}{V_1}\right)^2`)]}],
    meaning:['Re 已匹配时，Pr 决定导热项的相对大小，Ec 决定黏性耗散项的相对大小。'],
    example:{title:'风速翻倍',text:'保留耗散且比热容相同，若要保持 Ec，原型的 10 K 温差对应模型的 40 K。'},
    conditions:['不可压缩牛顿流体、恒物性，无额外体积热源。温度场相似还要求无量纲热边界与初始条件一致。','若耗散可忽略，就不必靠调整温差来匹配 Ec。'],
    related:['internal-energy','entropy','flow-scales'],sources:[thermal]
  },
  {
    id:'flow-limits',name:'Euler 与 Stokes 流动',italian:'Flusso di Eulero e di Stokes',symbol:'Re ≫ 1 / ≪ 1',category:'5.2 · 极限近似',
    summary:'高雷诺数外流忽略黏性，低雷诺数缓慢流动忽略惯性。',question:'两种近似分别忽略了哪一项，壁面条件有什么不同？',
    equations:[
      Q('Euler · 无量纲','Dṽ/Dt̃ = −∇̃p̃',R`\frac{\mathrm D\tilde{\boldsymbol v}}{\mathrm D\tilde t}=-\tilde\nabla\tilde p`),
      Q('Euler · 有量纲，静止壁面不可穿透','Dv/Dt = −∇p/ρ，v·n = 0',R`\frac{\mathrm D\boldsymbol v}{\mathrm Dt}=-\frac1\rho\nabla p,\qquad\boldsymbol v\cdot\boldsymbol n=0`),
      Q('Stokes · 无量纲','∇̃p̃ = ∇̃²ṽ/Re',R`\tilde\nabla\tilde p=\frac1{\mathrm{Re}}\tilde\nabla^2\tilde{\boldsymbol v}`),
      Q('Stokes · 有量纲，静止壁面无滑移','∇p = μ∇²v，v = 0',R`\nabla p=\mu\nabla^2\boldsymbol v,\qquad\boldsymbol v=\boldsymbol 0`)],
    terms:[common,['n','壁面单位法向量。'],['p̃','(p − p₀)/(ρV²)，两种近似均沿用第 5.1 节的压力尺度。']],
    steps:[{title:'从同一条动量方程出发',text:'先比较整项。高 Re 时还要检查速度的二阶导数，低 Re 时还要检查局部加速度。',equations:[ns]},
      {title:'恢复量纲',text:'Euler 式中，压力梯度带出 L/(ρV²)，加速度带出 L/V²，约分后留下 1/ρ。Stokes 式两边乘以 ρ 后，ρν 恢复为 μ。'}],
    meaning:['Euler 方程允许切向滑动。Stokes 方程保留黏性扩散，壁面可以同时指定法向和切向速度。'],
    example:{title:'平板附近的内外流',text:'外流可近似无黏，贴近壁面时速度变化集中在很薄的一层里，仍要保留法向黏性扩散。'},
    conditions:['恒物性、不可压缩、无体力。Euler 近似要求黏性项相对很小，Stokes 近似要求对流和局部惯性都可忽略。'],
    related:['navier-stokes','flow-scales','boundary-layer'],sources:[{title:'5.2 · 两种极限',url:'./boundary-layer.html#limits'}]
  },
  {
    id:'boundary-layer',name:'边界层方程 · Prandtl',italian:'Equazioni dello strato limite',symbol:'UₑUₑ′',category:'5.2 · 数量级分析',
    summary:'用连续性估算法向速度，再用外流的 Euler 方程替换沿程压力梯度。',question:'为什么 v 很小却要保留 v uᵧ？UₑUₑ′ 从哪里来？',
    equations:[
      Q('连续性方程','uₓ + vᵧ = 0',R`u_x+v_y=0`),
      Q('跨层压力与外流加速度','pᵧ ≈ 0，−pₑ′/ρ = UₑUₑ′',R`p_y\simeq0,\qquad-\frac1\rho\frac{\mathrm dp_e}{\mathrm dx}=U_e\frac{\mathrm dU_e}{\mathrm dx}`),
      Q('切向动量 · 代入外流压力梯度','u uₓ + v uᵧ = UₑUₑ′ + νuᵧᵧ',R`u u_x+v u_y=U_e U_e^{\prime}+\nu u_{yy}`),
      Q('静止壁面与外缘匹配','u(x,0) = v(x,0) = 0，u → Uₑ',R`u(x,0)=v(x,0)=0,\qquad u(x,y)\to U_e(x)\quad(y/\delta\to\infty)`)],
    terms:[['u、v','此处为沿壁面和垂直壁面的两个速度分量。下标 x、y 表示偏导。'],['Uₑ、pₑ','外缘速度和压力，撇号表示对 x 求导。'],['ε、Re','ε = δ/L，δ 为层厚尺度，L 为沿程尺度。Re = UL/ν，U 为外流速度尺度。']],
    steps:[{title:'估算两个对流项',text:'由 vᵧ = −uₓ 得到 v 的尺度。法向速度虽小，但 uᵧ 比 uₓ 大，两个对流项同阶。',equations:[
      Q('连续性给出的速度尺度','v ∼ δU/L = εU，u uₓ ∼ v uᵧ ∼ U²/L',R`v\sim\frac{\delta U}{L}=\varepsilon U,\qquad u u_x\sim v u_y\sim\frac{U^2}{L}`)]},
      {title:'比较黏性扩散与对流',text:'沿程扩散比法向扩散小。令法向扩散与对流同阶，就能估算层厚。',equations:[
        Q('两个黏性项的尺度比','(νU/L²)/(νU/δ²) = ε²',R`\frac{\nu U/L^2}{\nu U/\delta^2}=\varepsilon^2`),
        Q('层流厚度尺度','(νU/δ²)/(U²/L) = 1/(Re ε²) ∼ 1 ⇒ δ/L ∼ 1/√Re',R`\frac{\nu U/\delta^2}{U^2/L}=\frac1{\mathrm{Re}\,\varepsilon^2}\sim1\quad\Rightarrow\quad\frac{\delta}{L}\sim\frac1{\sqrt{\mathrm{Re}}}`)]},
      {title:'用外流确定内层的压力项',text:'法向加速度只有 εU²/L 量级。再乘密度和厚度，跨层压差相对于 ρU² 至多为 ε² 量级，所以沿程压力梯度可从外流取得。',equations:[
        Q('替换前的切向动量','u uₓ + v uᵧ = −pₑ′/ρ + νuᵧᵧ',R`u u_x+v u_y=-\frac{p_e^{\prime}}{\rho}+\nu u_{yy}`)]}],
    meaning:['UₑUₑ′ 表示外流给出的压力作用。把它代入后仍要保留边界层内的黏性扩散。'],
    example:{title:'均匀外流',text:'Uₑ 为常数时 Uₑ′ = 0，压力梯度消失，边界层仍会沿程增厚。'},
    conditions:['二维、定常、不可压缩、恒物性，平直壁面上的薄层流边界层。还需给定适当的上游条件。'],
    related:['continuity','flow-limits','wall-shear','integral-thickness'],sources:[layer]
  },
  {
    id:'wall-shear',name:'流函数、壁面剪应力与分离',italian:'Sforzo alla parete e separazione',symbol:'τw',category:'5.3 · 近壁剖面',
    summary:'用速度剖面的斜率判断剪应力，用曲率判断压力梯度。',question:'在静止壁面处，速度为零，为什么剪应力仍可能非零？',
    equations:[
      Q('壁面剪应力 · 一阶导数','τw = μuᵧ(x,0)',R`\tau_w=\mu u_y(x,0)`),
      Q('壁面曲率 · 二阶导数','pₑ′ = −ρUₑUₑ′ = μuᵧᵧ(x,0)',R`p_e^{\prime}=-\rho U_e U_e^{\prime}=\mu u_{yy}(x,0)`),
      Q('典型分离点 · 顺流转为近壁回流','τw > 0 → τw(xₛ) = 0 → τw < 0',R`\tau_w>0\quad\to\quad\tau_w(x_s)=0\quad\to\quad\tau_w<0`)],
    terms:[['ψ','二维流函数，单位 m²/s。'],['xₛ、τw','分离位置与壁面剪应力。x 顺外流，y 垂直壁面指向流体。']],
    steps:[{title:'用流函数自动满足连续性',text:'令 u = ψᵧ，v = −ψₓ，混合偏导相消。代入切向动量方程。',equations:[
      Q('流函数定义','u = ψᵧ，v = −ψₓ',R`u=\psi_y,\qquad v=-\psi_x`),
      Q('流函数形式','ψᵧψₓᵧ − ψₓψᵧᵧ = −pₑ′/ρ + νψᵧᵧᵧ',R`\psi_y\psi_{xy}-\psi_x\psi_{yy}=-p_e^{\prime}/\rho+\nu\psi_{yyy}`)]},
      {title:'在壁面取值并展开',text:'u = v = 0 使两个对流项都消失。剩下的压力梯度确定二阶导数，一阶导数由剪应力给出。',equations:[
        Q('近壁 Taylor 展开','u = τw y/μ + pₑ′ y²/(2μ) + O(y³)',R`u(x,y)=\frac{\tau_w}{\mu}y+\frac{p_e^{\prime}}{2\mu}y^2+O(y^3)`)]}],
    meaning:['逆压梯度会使外流减速。判断分离还要检查壁面斜率是否从正变负。'],
    example:{title:'零压梯度',text:'外流速度恒定时，壁面二阶导数为零，一阶导数仍可为正。'},
    conditions:['二维定常薄边界层，静止、不可穿透、无滑移的平直壁面。单独一个剪应力零点不足以判定分离。'],
    related:['boundary-layer','integral-thickness'],sources:[profile]
  },
  {
    id:'integral-thickness',name:'积分厚度与形状因子',italian:'Spessori integrali e fattore di forma',symbol:'δ* · θ · H',category:'5.3 · 通量亏损',
    summary:'从边界层速度剖面分别计算位移厚度、动量厚度、能量厚度和形状因子。',question:'怎样把整条速度曲线造成的通量损失换算成一个长度？',
    equations:[
      Q('位移厚度 · 质量流量亏损','δ* = ∫₀∞ (1 − r) dy',R`\delta^*=\int_0^\infty(1-r)\,\mathrm dy`),
      Q('动量厚度','θ = ∫₀∞ r(1 − r) dy',R`\theta=\int_0^\infty r(1-r)\,\mathrm dy`),
      Q('能量厚度 · 动能通量亏损','δE = ∫₀∞ r(1 − r²) dy',R`\delta_E=\int_0^\infty r(1-r^2)\,\mathrm dy`),
      Q('形状因子','H = δ*/θ',R`H=\frac{\delta^*}{\theta}`)],
    terms:[['r','固定 x 时的速度比 u(x,y)/Uₑ(x)。'],['δ*、θ、δE','均为长度，H 无量纲。']],
    steps:[{title:'比较同一截面的质量流量',text:'单位宽度上，实际速度比 Uₑ 少 Uₑ − u。沿 y 积分，再除以 ρUₑ，得到位移厚度。',equations:[
      Q('质量流量亏损','ρUₑδ* = ρ∫₀∞ (Uₑ − u)dy',R`\rho U_e\delta^*=\rho\int_0^\infty(U_e-u)\,\mathrm dy`)]},
      {title:'沿实际质量流量计算动量和动能亏损',text:'每层流量为 ρu dy。分别乘以速度差和单位质量动能差，归一化后分别出现 r(1−r) 与 r(1−r²)。',equations:[
        Q('动量亏损','ρUₑ²θ = ρ∫₀∞ u(Uₑ − u)dy',R`\rho U_e^2\theta=\rho\int_0^\infty u(U_e-u)\,\mathrm dy`),
        Q('动能通量亏损','ρUₑ³δE/2 = ρ∫₀∞ u(Uₑ² − u²)dy/2',R`\frac12\rho U_e^3\delta_E=\frac12\rho\int_0^\infty u(U_e^2-u^2)\,\mathrm dy`)]}],
    meaning:['三种厚度对同一个速度剖面采用不同权重。H 反映剖面形状，不随整个剖面等比例拉伸而改变。'],
    example:{title:'线性速度剖面',text:'设 y ≤ δ 时 r = y/δ，外侧 r = 1。积分得到 δ* = δ/2，θ = δ/6，δE = δ/4，H = 3。'},
    conditions:['二维、恒密度，Uₑ 非零。积分上限表示已经进入外流，计算 H 时要求 θ 非零。'],
    related:['boundary-layer','wall-shear'],sources:[profile,{title:'MIT · Integral thicknesses',url:'https://ocw.mit.edu/courses/16-13-aerodynamics-of-viscous-fluids-fall-2003/dc6cf5c90f178aadf3e6fe67b77ec503_integral_thicknesses.pdf'}]
  }
].map(item=>({...item,group:'models'}));
