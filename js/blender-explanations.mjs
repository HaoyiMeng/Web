// Shared definitions for the full dictionary and in-lesson lookup.
// A repeated socket name is resolved in displayed input order, then output order.
const sockets = {
  "0": "编号为 0 时选用的分支",
  "1": "编号为 1 时选用的分支",
  "Geometry": "包含网格、曲线、点云或实例等的几何数据",
  "Selection": "决定哪些元素参与操作，真表示选中",
  "Attribute": "附在点、边或面等元素上的数据",
  "Mean": "数值总和除以数量",
  "Median": "按大小排序后处在中间的值",
  "Sum": "所有参与统计的数值之和",
  "Min": "最小值",
  "Max": "最大值",
  "Range": "最大值与最小值之差",
  "Standard Deviation": "描述数据偏离平均值的程度，单位与原值相同",
  "Variance": "各数值偏离均值的平方的平均值",
  "Point Count": "点或顶点的总数",
  "Edge Count": "边的总数",
  "Face Count": "面的总数",
  "Face Corner Count": "逐面统计的顶点使用次数，共享顶点会重复计数",
  "Value": "单个数值，可随元素或位置变化",
  "Iterations": "重复处理的次数",
  "Weight": "控制该元素参与计算的比重",
  "Name": "用来识别数据的名称",
  "Temperature": "用开尔文表示的温度",
  "Color": "红、绿、蓝等通道组成的颜色",
  "Fac": "控制效果的比例或变化程度",
  "Alpha": "覆盖率或不透明度，0 透明、1 不透明",
  "Red": "红色分量",
  "Green": "绿色分量",
  "Blue": "蓝色分量",
  "Factor": "控制两端之间的过渡比例",
  "A": "第一项数据",
  "B": "第二项数据",
  "Result": "当前运算得到的结果",
  "Relative": "决定位置以控制点为原点还是使用绝对坐标",
  "Left": "控制点左侧的手柄位置",
  "Right": "控制点右侧的手柄位置",
  "Curve": "由一条或多条有序路径组成的曲线",
  "Length": "沿路径累计的距离",
  "Tangent": "顺着曲线前进的方向",
  "Tilt": "截面绕切线的旋转角度",
  "Start Size": "从开头选取的控制点数",
  "End Size": "从末尾选取的控制点数",
  "Cyclic": "是否连接首尾形成闭环",
  "Index": "从 0 开始的顺序编号",
  "Resolution": "控制求值时将曲段分得多细",
  "Curves": "参与处理的曲线集合",
  "Curve Index": "指定或标识其中一条样条",
  "Position": "元素所在的空间坐标",
  "Normal": "垂直于局部表面的方向",
  "Radius": "控制点或截面的半径",
  "Offset": "在原位置上增加的位移",
  "Profile Curve": "沿主路径扫过的截面轮廓",
  "Scale": "乘在原尺寸上的缩放比例",
  "Fill Caps": "是否封住管道两端的开口",
  "Mesh": "由顶点、边和面组成的网格",
  "Count": "要生成的元素个数",
  "Points": "用来定位或承载属性的一组点",
  "Rotation": "描述空间朝向的旋转量",
  "Instances as Layers": "是否将不同实例转为独立图层",
  "Grease Pencil": "包含图层和笔画的蜡笔数据",
  "Group ID": "同一编号的元素一起处理，组间互不干扰",
  "Limit Radius": "自动缩小过大的圆角，避免相邻圆角重叠",
  "Guide Curves": "提供形状的参考曲线",
  "Guide Up": "参考曲线所用的向上方向",
  "Guide Group ID": "划分引导曲线的编号",
  "Point Up": "新曲线根部的向上方向",
  "Point Group ID": "指定新曲线能参考哪组引导线",
  "Max Neighbors": "每条新曲线最多参考多少条引导线",
  "Closest Index": "最近引导曲线的编号",
  "Closest Weight": "最近引导曲线对插值结果的贡献比例",
  "Cuts": "每个原有曲段插入多少个控制点",
  "Start": "起始位置",
  "End": "终止位置",
  "Start Angle": "圆弧从哪个角度开始",
  "Sweep Angle": "从起点转过的角度",
  "Connect Center": "是否把弧线端点连到圆心",
  "Invert Arc": "切换到另一个弧段",
  "Start Handle": "控制曲线离开起点时的方向与弯曲",
  "End Handle": "控制曲线接近终点时的方向与弯曲",
  "Rotations": "绕中心轴旋转的圈数",
  "Start Radius": "起点到中心轴的距离",
  "End Radius": "终点到中心轴的距离",
  "Height": "沿高度方向的尺寸",
  "Reverse": "切换螺旋的缠绕方向",
  "Middle": "控制弧度的中间控制点，曲线不一定经过它",
  "Width": "沿宽度方向的尺寸",
  "Inner Radius": "内凹顶点到中心的距离",
  "Outer Radius": "外侧尖端到中心的距离",
  "Twist": "内外两圈顶点之间的相对转角",
  "Outer Points": "标记位于外圈的尖端",
  "Point Index": "点在整份几何中的编号",
  "Index in Curve": "点在所属样条内的局部序号",
  "Is Valid Offset": "偏移后能否找到对应的点",
  "Weights": "决定候选元素排序的权值",
  "Sort Index": "按权值排序后选取第几项，从 0 开始",
  "Total": "当前组内的总数",
  "Opacity": "控制颜色遮住下层的程度",
  "Softness": "数值越高，笔画边沿过渡越柔和",
  "Layers as Instances": "是否把每个图层保留为独立实例",
  "Instances": "对原几何的引用，各自保留位置、朝向和比例",
  "ID": "用于跟踪元素的标识，可与顺序编号不同",
  "Exists": "指示所查找的数据是否存在",
  "True Normal": "不经平滑处理的几何法线",
  "Boolean": "只有真和假两种状态",
  "Float": "可带小数的数值",
  "Use Radius": "计算范围时是否把点或曲线半径也算进去",
  "Bounding Box": "包住几何的轴对齐长方体",
  "Convex Hull": "包住所有输入点的最小凸形外壳",
  "Amount": "每个选中元素生成的份数",
  "Duplicate Index": "同一来源的各副本序号，从 0 开始",
  "Distance": "两位置之间的直线距离",
  "Sort Weight": "决定元素的先后次序，改变编号而非位置",
  "Translation": "在三个轴上分别移动的距离",
  "Point Cloud": "不含连边和面的点集合",
  "Volume": "空间中按体素存储的密度等数据",
  "Inverted": "未满足选择条件的那部分几何",
  "Sample Position": "从哪里开始查找最近元素",
  "Sample Group ID": "限制查找范围，只考虑编号相同的组",
  "Is Valid": "本次采样是否找到了有效结果",
  "Has Neighbor": "组内是否有另一个可匹配的点",
  "Target Geometry": "射线需要检测的目标表面",
  "Source Position": "射线从哪个位置出发",
  "Ray Direction": "射线前进的方向",
  "Ray Length": "允许射线搜索的最远距离",
  "Is Hit": "是否在指定范围内撞到表面",
  "Hit Position": "第一个交点的位置",
  "Hit Normal": "交点处的表面朝向",
  "Hit Distance": "从射线起点到交点的距离",
  "Collection": "场景中一组物体的引用",
  "Image": "含颜色或其他通道的图像数据",
  "Integer": "不带小数的数值",
  "Material": "决定表面外观的材质数据",
  "Object": "场景中的物体引用",
  "String": "由字符组成的文本",
  "Vector": "一组分量，常表示坐标、方向或位移",
  "按组接口输出": "把节点组对外暴露的参数送入组内，各项随组定义变化",
  "Active Camera": "场景当前用来渲染的相机",
  "Camera": "要查询的摄像机物体",
  "Projection Matrix": "把相机空间的位置投影到画面所需的变换",
  "Focal Length": "镜头焦距，传感器不变时越长视野越窄",
  "Sensor": "决定取景范围的感光面尺寸",
  "Shift": "让取景框相对光轴偏移",
  "Clip Start": "比这个距离更近的部分会被裁掉",
  "Clip End": "比这个距离更远的部分会被裁掉",
  "Focus Distance": "相机对焦平面到相机的距离",
  "Is Orthographic": "是否使用没有近大远小的正交投影",
  "Orthographic Scale": "正交相机能覆盖的场景范围",
  "Separate Children": "是否让集合内的各物体成为可独立选择的实例",
  "Reset Children": "是否移除子物体各自原有的变换",
  "Frame": "时间轴上的帧编号",
  "Has Alpha": "图像是否含透明度通道",
  "Frame Count": "整段素材包含的帧数",
  "FPS": "每秒播放的帧数",
  "Is Viewport": "在视口中求值时为真，最终渲染时为假",
  "As Instance": "是否保留对物体的引用而不展开几何",
  "Transform": "同时记录位置、旋转与缩放的矩阵",
  "Location": "相对坐标原点的位置",
  "Seconds": "从时间轴基准换算出的秒数",
  "Self Object": "正在运行这个节点组的物体",
  "Mouse X": "鼠标在视口区域内的水平位置",
  "Mouse Y": "鼠标在视口区域内的垂直位置",
  "Region Width": "当前视口的像素宽度",
  "Region Height": "当前视口的像素高度",
  "Projection": "从观察空间映射到画面的投影矩阵",
  "View": "把世界坐标转换到观察者坐标的矩阵",
  "Up": "指定操控器的朝上方向",
  "Screen Space": "是否以屏幕尺寸为基准显示操控器",
  "Direction": "指定朝向或移动方向",
  "Instance": "要放到各点上的几何或实例集合",
  "Pick Instance": "是否从候选实例中逐点挑选一个",
  "Instance Index": "每个点使用哪个候选实例，从 0 开始",
  "Realize All": "是否展开所有嵌套层级",
  "Depth": "从外向内展开的层数",
  "Pivot Point": "旋转或缩放时保持不动的基准点",
  "Local Space": "是否按各实例自身坐标轴进行变换",
  "Center": "变化围绕的中心位置",
  "Old": "要查找的原材质",
  "New": "用于替换的新材质",
  "Material Index": "材质在槽位列表中的编号，从 0 开始",
  "Unsigned Angle": "两面之间的夹角大小，不区分凹凸",
  "Signed Angle": "带正负号的夹角，可区分内凹和外凸",
  "Vertex Index 1": "边的一端对应的顶点编号",
  "Vertex Index 2": "边的另一端对应的顶点编号",
  "Position 1": "第一个端点的空间位置",
  "Position 2": "第二个端点的空间位置",
  "Boundary Edges": "作为面组分界的边",
  "Face Group ID": "标识各面属于哪个分组",
  "Area": "当前面的面积",
  "Vertex Count": "与当前元素关联的顶点数量",
  "Threshold": "用来划定判断边界的数值",
  "Planar": "在给定容差内各顶点是否共面",
  "Smooth": "此处是否允许着色平滑过渡",
  "Island Index": "当前元素所在连通块的编号",
  "Island Count": "彼此不连通的网格块总数",
  "End Vertex": "标记允许路径到达的终点",
  "Edge Cost": "经过每条边需要付出的代价",
  "Next Vertex Index": "沿最优路线下一步到达的顶点编号",
  "Total Cost": "从当前顶点到终点的累计最小代价",
  "Face Set": "雕刻模式用来分区的面组编号",
  "UV Map": "面角在二维贴图中的位置",
  "Sample UV": "要在 UV 平面上查询的位置",
  "Remove Custom": "是否清除已有的自定义法线",
  "Edge Sharpness": "指定哪些边阻断平滑着色",
  "Face Sharpness": "指定哪些面使用硬边着色",
  "Shade Smooth": "开启时在相邻位置之间平滑过渡着色法线",
  "Keep Boundaries": "是否在生成对偶网格时保留开放边界",
  "Dual Mesh": "以原来的面为顶点重新连接出的网格",
  "Start Vertices": "标记从哪些顶点出发追踪路径",
  "Offset Scale": "控制挤出偏移的幅度",
  "Individual": "是否逐面独立挤出",
  "Top": "标出顶面，便于单独选择",
  "Side": "标出侧面，便于单独选择",
  "Mesh 1": "第一份网格，差集时作为被切割的主体",
  "Mesh 2": "参与求交、合并或切除的其他网格",
  "Density": "控制单位空间中的物质或点的多少",
  "Voxel Amount": "最长方向划分的体素数量，越多越精细",
  "Interior Band Width": "从外表面向内保留的体积带宽",
  "Level": "重复细分的层数，每级都会增加几何量",
  "Edge Crease": "保护选定边的锐度，减少细分后的圆化",
  "Vertex Crease": "让指定顶点在细分后保持尖锐",
  "Limit Surface": "是否让顶点靠近无限细分时的光滑表面",
  "Vertices": "绕一圈布置的顶点数，决定轮廓圆滑度",
  "Side Segments": "沿高度切分的段数",
  "Fill Segments": "端面从中心向外的分段数",
  "Radius Top": "顶面半径，减为零可形成尖顶",
  "Radius Bottom": "底面的半径",
  "Bottom": "标出底面，供后续单独处理",
  "Size": "控制整体尺寸或处理范围",
  "Vertices X": "X 方向排布的顶点数",
  "Vertices Y": "Y 方向排布的顶点数",
  "Vertices Z": "Z 方向排布的顶点数",
  "Size X": "X 方向的总长度",
  "Size Y": "Y 方向的总长度",
  "Subdivisions": "把每个三角形继续分割的层级",
  "Start Location": "直线第一点的位置",
  "Segments": "围绕球轴的经向分段数",
  "Rings": "从一极到另一极的纬向分段数",
  "Path": "指定要读取的文件",
  "Delimiter": "区分相邻字段的分隔符",
  "Edge Index": "边在网格中的编号",
  "Corner Index": "某个面上某个角的编号",
  "Face Index": "面在网格中的编号",
  "Vertex Index": "顶点在网格中的编号",
  "Next Edge Index": "沿面边界从当前角走出的边",
  "Previous Edge Index": "沿面边界进入当前角的边",
  "Index in Face": "当前角在所属面内的局部序号",
  "按组接口输入": "将组内计算结果传给使用这个组的外部节点或修改器",
  "Show": "控制是否显示提示",
  "Message": "条件成立时向使用者显示的文字",
  "Seed": "改变随机排列，同样的输入和种子可复现结果",
  "Curve Group ID": "同一编号的点连成一条曲线",
  "Format": "定义文字格式及变量插入位置的模板",
  "Strings": "依次要拼接的多段文本",
  "Key": "需要匹配的文本或模式",
  "Find": "要查找的原文字",
  "Replace": "用来替换匹配部分的新文字",
  "Search": "要定位的子串",
  "First Found": "首次匹配的起始位置，找不到时为 −1",
  "Character Spacing": "调节相邻字符的间距",
  "Word Spacing": "调节单词之间的距离",
  "Line Spacing": "调节相邻两行的间距",
  "Text Box Width": "限制单行排版宽度，影响换行",
  "Curve Instances": "各个字符的轮廓曲线实例",
  "Line": "字符所在的行号",
  "Decimals": "保留的小数位数",
  "Line Break": "插入后从下一行继续排版",
  "Tab": "插入水平制表符",
  "Color1": "图案的第一种颜色",
  "Color2": "图案的第二种颜色",
  "Mortar": "砖缝的颜色",
  "Mortar Size": "控制砖缝宽度",
  "Mortar Smooth": "控制砖面与砖缝交界的柔和程度",
  "Bias": "影响两种砖色的分布倾向",
  "Brick Width": "每块砖的横向尺寸",
  "Row Height": "每排砖的纵向尺寸",
  "Frequency": "控制局部条纹的疏密",
  "Anisotropy": "控制纹理沿特定方向排列的程度",
  "Orientation": "条纹的主方向",
  "Phase": "表示局部波纹在周期中的位置",
  "Intensity": "局部波纹信号的强弱",
  "Distortion": "先扭曲采样位置，使原有图案弯曲",
  "Detail": "叠加多少层更细的变化",
  "Roughness": "决定高频细节在总效果中的比重",
  "Lacunarity": "相邻细节层之间的频率倍数",
  "Randomness": "控制特征点偏离规则排列的程度",
  "Detail Scale": "控制扰动细节的疏密",
  "Detail Roughness": "控制细小扰动的相对强度",
  "Phase Offset": "沿波形周期平移条纹",
  "Output": "当前被选中的分支数据",
  "Menu": "选择要使用的菜单项",
  "Switch": "用真假值决定使用哪一路数据",
  "False": "条件为假时取这一路",
  "True": "条件为真时取这一路",
  "Rotate By": "在原朝向上追加的旋转",
  "Leading": "从组首累加到当前项，包含当前值",
  "Trailing": "从组首累加到当前项之前，不含当前值",
  "Primary Axis": "优先对齐的主方向",
  "Secondary Axis": "限定绕主轴的转角，以消除剩余的旋转自由度",
  "Axis": "围绕哪个方向旋转",
  "Angle": "绕指定轴转过的角度",
  "Euler": "依次绕坐标轴旋转的三个角度",
  "W": "四元数的实部",
  "X": "沿 X 轴的分量",
  "Y": "沿 Y 轴的分量",
  "Z": "沿 Z 轴的分量",
  "Column 1 Row 1": "X 轴基向量变换后在 X 轴上的分量",
  "Column 1 Row 2": "X 轴基向量变换后在 Y 轴上的分量",
  "Column 1 Row 3": "X 轴基向量变换后在 Z 轴上的分量",
  "Column 1 Row 4": "参与透视除法的 X 分量系数，普通仿射变换中为 0",
  "Column 2 Row 1": "Y 轴基向量变换后在 X 轴上的分量",
  "Column 2 Row 2": "Y 轴基向量变换后在 Y 轴上的分量",
  "Column 2 Row 3": "Y 轴基向量变换后在 Z 轴上的分量",
  "Column 2 Row 4": "参与透视除法的 Y 分量系数，普通仿射变换中为 0",
  "Column 3 Row 1": "Z 轴基向量变换后在 X 轴上的分量",
  "Column 3 Row 2": "Z 轴基向量变换后在 Y 轴上的分量",
  "Column 3 Row 3": "Z 轴基向量变换后在 Z 轴上的分量",
  "Column 3 Row 4": "参与透视除法的 Z 分量系数，普通仿射变换中为 0",
  "Column 4 Row 1": "仿射变换沿 X 的平移量",
  "Column 4 Row 2": "仿射变换沿 Y 的平移量",
  "Column 4 Row 3": "仿射变换沿 Z 的平移量",
  "Column 4 Row 4": "齐次坐标的常数项，普通仿射变换中为 1",
  "Matrix": "表示空间变换或线性运算的数值表",
  "Determinant": "反映变换对有向体积的缩放，等于零时矩阵不可逆",
  "Invertible": "是否存在能撤销该变换的逆矩阵",
  "Hash": "由输入确定的整数，同一输入与种子得到相同结果",
  "From Min": "原范围的起点，对应目标起点",
  "From Max": "原范围的终点，对应目标终点",
  "To Min": "原起点转换后的值",
  "To Max": "原终点转换后的值",
  "UV": "贴图平面上的二维位置",
  "Margin": "相邻 UV 岛之间预留的空隙",
  "Rotate": "允许转动 UV 岛以利用空白区域",
  "Seam": "指定沿哪些边切开表面",
  "Fill Holes": "展开计算时临时填补孔洞，减少边界畸变",
  "Adaptivity": "在较平坦处减少面数，保护起伏较大的区域",
  "Background": "指定体积范围外的默认值",
  "Resolution X": "沿 X 轴划分的体素数量",
  "Resolution Y": "沿 Y 轴划分的体素数量",
  "Resolution Z": "沿 Z 轴划分的体素数量",
  "AO": "局部开放程度，附近遮挡越强通常越暗",
  "View Vector": "相机观察当前着色点的方向向量",
  "View Z Depth": "沿相机前方测量的深度",
  "View Distance": "相机与着色点间的直线距离",
  "Is Strand": "当前着色点是否位于毛发曲线上",
  "Intercept": "从发根到发梢的相对进度",
  "Thickness": "控制或描述局部厚度",
  "Tangent Normal": "与发丝切线垂直的着色方向",
  "Random": "为每个元素提供可用于制造差异的数值",
  "IOR": "折射率，影响折射方向或界面的反射比例",
  "Incoming": "从着色点指向上一段光路来源的方向",
  "Parametric": "着色点在当前图元内部的局部坐标",
  "Backfacing": "当前射线遇到背面时为 1，正面时为 0",
  "Pointiness": "近似反映网格局部的凹凸程度",
  "Random Per Island": "同一连通块使用相同随机值，不同块可有差异",
  "Blend": "改变从正视到掠视时权重的变化曲线",
  "Fresnel": "视角变化造成的反射权重",
  "Facing": "依据视线与表面朝向的夹角区分正面与边缘",
  "Is Camera Ray": "是否为从相机直接发出的观察射线",
  "Is Shadow Ray": "是否在检测到光源的路径有无遮挡",
  "Is Diffuse Ray": "当前光路是否来自漫反射类散射",
  "Is Glossy Ray": "是否来自带方向性的光泽散射",
  "Is Singular Ray": "是否来自理想镜面等单一确定方向的散射",
  "Is Reflection Ray": "当前路径是否经过反射",
  "Is Transmission Ray": "当前路径是否经过透射",
  "Is Volume Scatter Ray": "当前路径是否来自体积散射",
  "Ray Depth": "此前发生的光线反弹次数，透明直通另计",
  "Diffuse Depth": "累计漫反射次数",
  "Glossy Depth": "累计光泽反弹次数",
  "Transparent Depth": "累计经过透明直通表面的次数",
  "Transmission Depth": "累计透射反弹次数",
  "Object Index": "物体设置的渲染通道编号",
  "Age": "从粒子诞生到现在经过的帧数",
  "Lifetime": "粒子从出生到消失的总帧数",
  "Velocity": "单位时间内的位置变化，含方向和快慢",
  "Angular Velocity": "旋转轴方向与单位时间转过的角度",
  "Generated": "按未变形模型的包围范围生成的三维坐标，通常为 0 到 1",
  "Window": "画面位置，左下为 (0, 0)，右上为 (1, 1)，随取景变化",
  "Reflection": "根据视线与表面法线得到的镜面反射方向",
  "Flame": "表示发生燃烧的区域及其强弱",
  "Surface": "决定光到达物体边界时怎样反射、透过或发出",
  "Color Fac": "控制节点颜色对线条颜色的影响比例",
  "Alpha Fac": "控制节点透明度对线条透明度的影响比例",
  "Displacement": "提供表面的位移信息，实际几何细节受渲染设置限制",
  "Shader": "描述光与表面或介质如何相互作用的着色结果",
  "Strength": "整体控制效果强弱",
  "BSDF": "描述表面把入射光反射或透向哪些方向、各占多少的着色结果",
  "Emission": "携带发出光的颜色和强度的着色结果",
  "RoughnessU": "控制沿发丝方向的高光展宽",
  "RoughnessV": "控制绕发丝截面的高光展宽",
  "Holdout": "让覆盖区域从渲染结果中扣除，便于后期填入其他内容",
  "Base Color": "非金属的漫反射底色或金属反射的颜色",
  "Edge Tint": "控制掠视金属边缘时的反射色",
  "Metallic": "在非金属和金属表面响应之间过渡",
  "Diffuse Roughness": "控制漫反射光随角度的分布",
  "Subsurface Weight": "控制有多少漫反射由表层内部的散射取代",
  "Subsurface Radius": "分别控制红绿蓝光在材料内部的典型传播距离",
  "Subsurface Scale": "统一放大或缩小各通道的散射距离",
  "Subsurface Anisotropy": "控制表层内部散射偏向前方还是后方",
  "Specular IOR Level": "调节非金属镜面反射相对于折射率默认值的强度",
  "Specular Tint": "给镜面反射着色",
  "Anisotropic": "控制高光沿不同方向拉伸的程度",
  "Anisotropic Rotation": "让拉长的高光绕表面法线转动",
  "Transmission Weight": "控制透过表面的光所占的比例",
  "Coat Weight": "控制最外层透明涂层的影响",
  "Coat Roughness": "控制涂层反光的清晰程度",
  "Coat IOR": "控制涂层界面随视角变化的反射比例",
  "Coat Tint": "控制穿过涂层时的颜色变化",
  "Coat Normal": "单独指定涂层的受光朝向",
  "Sheen Weight": "控制细纤维在边缘产生的柔光强度",
  "Sheen Roughness": "控制纤维光泽的分布范围",
  "Sheen Tint": "改变表层纤维反光的颜色",
  "Emission Color": "材质自身发出的光的颜色",
  "Emission Strength": "材质自身发光的强弱",
  "Thin Film Thickness": "改变薄膜内部光程差，影响干涉色",
  "Thin Film IOR": "影响薄膜内光的折射和干涉颜色",
  "Radial Roughness": "控制环绕发丝截面方向的反射宽度",
  "Coat": "控制发丝表面涂层的反光",
  "Random Roughness": "让不同毛发的粗糙度产生差异",
  "Color Attribute": "指定从哪个属性读取局部颜色",
  "Density Attribute": "指定从哪个属性读取空间中的密度变化",
  "Absorption Color": "控制介质对各波段的吸收，从而改变透过光的颜色",
  "Blackbody Intensity": "控制由温度产生的热辐射强度",
  "Blackbody Tint": "对温度决定的发光颜色再做染色",
  "Temperature Attribute": "指定提供局部温度的属性",
  "Specular": "控制非金属表面反射的颜色与强度",
  "Emissive Color": "表面自行发出的光的颜色",
  "Transparency": "增加时让更多背景透过表面",
  "Clear Coat": "控制透明涂层带来的额外反光",
  "Clear Coat Roughness": "决定涂层反射清晰还是模糊",
  "Clear Coat Normal": "单独控制外层涂层的受光方向",
  "BSSRDF": "描述光进入表层后从其他位置散出的着色结果",
  "Absorption Coefficients": "各颜色通道每单位距离因吸收而损失的程度",
  "Scatter Coefficients": "各颜色通道每单位距离发生散射的程度",
  "Emission Coefficients": "介质每单位距离向光路增加的各通道辐射",
  "Bright": "整体抬高或压低颜色数值",
  "Contrast": "扩大或缩小亮部与暗部的差距",
  "Gamma": "对通道值做幂变换，主要改变中间调",
  "Hue": "让颜色沿色环转动，改变色相",
  "Saturation": "控制颜色离灰色有多远，降到零时失去彩色",
  "Quadratic": "强度随距离的平方反比衰减，距离翻倍时约剩四分之一",
  "Linear": "强度随距离反比衰减，距离翻倍时约剩一半",
  "Constant": "强度不随距离衰减",
  "Val": "由颜色换算出的灰度亮度",
  "Wavelength": "以纳米指定可见光波长，决定对应的光谱颜色",
  "Filter Width": "控制估算高度变化时所用的采样范围",
  "Midlevel": "代表零位移的基准值，决定凸起和下陷的分界",
  "Dot": "两向量的点积，单位向量同向为 1、垂直为 0、反向为 −1",
  "Flaps": "光圈叶片数，决定散景多边形有几条边",
  "Roundness": "控制光圈轮廓从多边形过渡到圆形的程度",
  "Catadioptric Size": "控制散景中心被遮住的比例，产生环形亮斑",
  "Color Shift": "让不同颜色通道的光圈大小产生差异",
  "Dimensions": "图像所在区域的尺寸",
  "Uniform": "将坐标按统一比例换算，保留画面宽高关系",
  "Normalized": "横纵坐标分别按画面宽高归一化",
  "Pixel": "以像素为单位表示的位置",
  "Feather": "是否保留遮罩边缘的渐变过渡",
  "Motion Blur": "是否合并曝光期间不同时间的画面",
  "Samples": "用于估计效果的采样次数，更多采样通常更平滑",
  "Shutter": "快门开启的时间跨度，影响运动拖影的长度",
  "Mask": "用灰度指定各处受影响的程度",
  "Offset X": "画面在水平方向的补偿位移",
  "Offset Y": "画面在垂直方向的补偿位移",
  "RGBA": "包含红、绿、蓝和透明度的颜色",
  "Start Frame": "曲线开始生效的帧",
  "End Frame": "曲线结束的帧",
  "Invert Color": "是否反转颜色的各个通道",
  "Invert Alpha": "是否把透明度与不透明度对调",
  "Lift": "主要抬高或压低暗部，改变黑位",
  "Gain": "按比例放大或缩小颜色值，亮部变化更明显",
  "Midtones Start": "划分阴影与中间调的亮度界线",
  "Midtones End": "划分中间调与高光的亮度界线",
  "Exposure": "以档为单位调整线性亮度，增加一档亮度翻倍",
  "Black Level": "定义输入中应视为黑色的水平",
  "White Level": "定义输入中应视为白色的水平",
  "Light Adaptation": "控制色调映射对局部与整体亮度的依赖",
  "Chromatic Adaptation": "决定不同颜色通道在亮度适应中分开处理的程度",
  "Straight Alpha": "指明前景颜色是否还未乘过 Alpha，避免边缘重复变暗",
  "Use Alpha": "合并时是否考虑图像的透明度",
  "Anti-Alias": "是否平滑遮罩边界的锯齿",
  "Contrast Limit": "限制局部对比强烈时的边缘混合",
  "Corner Rounding": "调整拐角参与平滑的程度",
  "Albedo": "剔除光照影响后的表面底色，帮助区分材质纹理和噪点",
  "HDR": "允许降噪器处理超出普通显示亮度范围的数据",
  "Color Threshold": "像素和周围颜色相差多大才被当作异常",
  "Neighbor Threshold": "决定周围像素需要满足多大程度的差异才修复中心点",
  "Smoothness": "令阈值附近的变化更柔和",
  "Clamp": "是否限制过亮数值，减轻极亮点的影响",
  "Maximum": "允许保留的最大值",
  "Tint": "为生成的效果附加色彩",
  "Streaks": "从亮点向外伸出的光线数量",
  "Streaks Angle": "整组星芒的旋转角度",
  "Fade": "控制光线向外延伸时衰减的快慢",
  "Color Modulation": "改变各颜色通道沿光线的分布，形成彩色条纹",
  "Glare": "仅输出生成的光效，便于单独调色或叠加",
  "Highlights": "输出被提取出来、用来生成光效的高亮区域",
  "Uniformity": "影响局部区域在平滑时如何取得一致的颜色",
  "Sharpness": "控制平滑区域间过渡的锐利程度",
  "Eccentricity": "控制滤波区域沿局部方向拉长的程度",
  "Steps": "决定各颜色通道保留多少个离散层级",
  "Source": "放射光束在画面中的起始位置",
  "Determinator": "提供判断相邻像素能否混合的参考图",
  "Extend Bounds": "允许模糊结果向原始画框之外扩展",
  "Separable": "是否将二维模糊拆成横向和纵向两次处理",
  "Bokeh": "控制失焦亮点形状的光圈图案",
  "Bounding box": "限定执行散景模糊的区域",
  "Speed": "包含像素运动方向及幅度的速度数据",
  "Minimum": "允许保留的最小值",
  "Matte": "提取出的前景遮罩，白色保留，黑色剔除",
  "Key Color": "代表要去除的背景的颜色",
  "Falloff": "控制从透明到保留之间的过渡宽度",
  "Limit Strength": "调节限制溢色通道时采用的强度",
  "Use Spill Strength": "是否单独指定溢色补偿的强度",
  "Image 1": "含前景的待处理画面",
  "Image 2": "用作差异比较基准的背景画面",
  "Tolerance": "允许与目标颜色或数值相差的范围",
  "Blur Size": "决定计算遮罩前后平滑的范围",
  "Balance": "调节用于比较颜色通道的相对权重",
  "Garbage Matte": "强制排除不需要的区域",
  "Core Matte": "强制保留前景内部区域，防止出现空洞",
  "Dilate Size": "正负值控制遮罩向外扩张或向内收缩",
  "Feather Size": "控制遮罩边缘柔和过渡的宽度",
  "Edges": "单独输出识别出的边缘区域",
  "Screen": "根据跟踪点颜色插值得到的幕布底色图",
  "Pick": "供吸管区分不同物体或材质的预览图",
  "Crypto 00": "第一组对象标识与覆盖权重",
  "Crypto 01": "补充同一像素中其他对象的标识与覆盖权重",
  "Crypto 02": "进一步记录重叠对象的标识与覆盖权重",
  "Inner Mask": "指定完全保留的内边界",
  "Outer Mask": "指定渐变结束的外边界",
  "ID value": "包含每个像素所属对象或材质编号的通道",
  "Plane": "变形后平面所覆盖区域的遮罩",
  "Invert": "反向应用稳定变换，把原有相机运动加回去",
  "Degr": "指定画面转过的角度",
  "Upper Left": "左上角要映射到的位置",
  "Upper Right": "右上角要映射到的位置",
  "Lower Left": "左下角要映射到的位置",
  "Lower Right": "右下角要映射到的位置",
  "Alpha Crop": "是否只将裁剪区域以外变透明并保留画幅",
  "X Scale": "放大或减弱水平方向的偏移",
  "Y Scale": "放大或减弱垂直方向的偏移",
  "Flip X": "是否左右翻转",
  "Flip Y": "是否上下翻转",
  "Dispersion": "让各颜色通道产生不同的偏移，形成彩边",
  "Jitter": "随机分散采样位置，减少色散中的条带",
  "Fit": "调整图像缩放以减轻畸变造成的空边",
  "Std Dev": "衡量通道值偏离平均值的程度",
  "Off": "开关关闭时使用的图像",
  "On": "开关开启时使用的图像",
  "left": "左眼视图使用的图像",
  "right": "右眼视图使用的图像",
  "Coordinates": "在纹理中读取数据的位置",
  "Coordinate 1": "要测量的第一个位置",
  "Coordinate 2": "要测量的第二个位置",
  "Nabla": "估计高度变化时两个采样点的间距",
  "Texture": "参与重新采样的纹理",
  "Turns": "旋转圈数，一圈对应 360°",
  "Bricks 1": "砖块的第一种颜色",
  "Bricks 2": "砖块的第二种颜色",
  "Color 1": "图案的一端使用的颜色",
  "Color 2": "图案的另一端使用的颜色",
  "Turbulence": "控制随机扰动对原有图案的影响",
  "H": "控制各层细节的相对衰减速率",
  "Octaves": "叠加的噪声层数，增加时出现更小的细节",
  "iScale": "缩放纹理计算得到的强度",
  "W1": "最近特征点距离所占的权重",
  "W2": "第二近特征点距离所占的权重",
  "W3": "第三近特征点距离所占的权重",
  "W4": "第四近特征点距离所占的权重"
};

const controls = {
  "目标物体": "测量距离的参照物",
  "距离范围": "设定距离映射到权重的起止区间",
  "源物体": "提供原始数据的模型",
  "数据类型": "选择传递顶点组、UV、颜色或法线等数据",
  "映射方式": "决定源元素和目标元素如何对应",
  "混合系数": "决定原数据被替换多少",
  "文件格式": "选择缓存的编码格式",
  "文件路径": "指定保存逐帧顶点位置的文件",
  "时间映射": "控制场景帧与缓存时间的对应关系",
  "缓存文件": "指定包含动画几何的外部文件",
  "物体路径": "选择文件层级中要读取的对象",
  "读取数据": "控制更新哪些几何属性",
  "径向或定向": "让法线从中心向外或朝向目标",
  "目标": "提供作用目标或参考位置",
  "混合": "调节原法线与新法线的比例",
  "加权模式": "决定按面面积、角度或两者加权",
  "权重": "调整相邻面对最终法线的影响差异",
  "保持锐边": "避免跨过锐边平滑",
  "UV 层": "选择要更改的贴图坐标层",
  "投影物体": "指定投射图案的方向与位置",
  "宽高比": "补偿贴图和投影范围的比例差",
  "起始与目标物体": "两物体的相对变换决定坐标偏移",
  "轴向": "决定沿哪条坐标轴处理",
  "顶点组": "以顶点权重限定影响区域与程度",
  "衰减曲线": "把原权重重新映射为新权重",
  "添加与移除阈值": "决定何时将顶点加入或移出组",
  "顶点组 A 和 B": "第一组接收结果，第二组提供参与计算的权重",
  "混合方式": "决定权重相加、相乘或替换等",
  "顶点集合": "限制哪些顶点参与混合",
  "距离模式": "选择与原点还是实际几何测距",
  "范围": "限制作用的起止区间",
  "色相": "在色环上移动颜色",
  "饱和度": "控制颜色鲜艳程度",
  "明度": "控制笔画明暗",
  "颜色": "指定要叠加的色彩",
  "系数": "决定原效果与新效果的混合比例",
  "影响范围": "限制受影响的图层、材质或笔画",
  "笔画或填充": "选择线条、内部色块或两者",
  "角度": "决定用来判断方向的角度",
  "模式": "选择处理方式，其他参数会随之变化",
  "帧偏移": "让笔画提前或延后出现",
  "缩放": "按比例放大或缩小",
  "偏移": "相对于原位置的位移",
  "适配方式": "决定按份数、长度还是曲线范围排列",
  "数量": "指定总份数，含原件",
  "相对偏移": "以自身包围尺寸为单位设置相邻副本间距",
  "合并": "焊接足够接近的对应顶点",
  "宽度": "决定削去原棱角的范围",
  "段数": "决定用多少段近似圆弧",
  "限制方式": "限定哪些边或点会倒角",
  "轮廓": "控制截面从内凹到外凸的形状",
  "运算": "并集合并体积，交集保留重叠，差集扣除重叠",
  "操作对象": "提供第二个体积或一组体积",
  "求解器": "选择处理交线与重叠面的算法",
  "开始帧": "从哪个时间点开始显示几何",
  "持续帧数": "决定显现过程持续多久",
  "随机顺序": "打乱元素出现的先后次序",
  "比率": "控制折叠模式希望保留的三角面比例",
  "对称": "尽量让两侧简化结果保持对应",
  "边角度": "超过此夹角的相邻面会拆开",
  "锐边": "按已标记的锐边拆开",
  "节点组": "指定处理几何的节点网络",
  "组输入": "调整节点组公开的参数",
  "视口与渲染开关": "分别控制预览和最终渲染是否使用这一步",
  "反转": "交换隐藏与保留两侧",
  "阈值": "决定达到什么数值才算满足条件",
  "镜像物体": "用另一个物体的原点和朝向定义镜像面",
  "限制范围": "限制编辑时中线顶点越过镜像平面",
  "源网格": "提供填充密度的几何外形",
  "体素大小": "越小越能保留细节，开销越大",
  "密度": "决定填充区域的浓度",
  "视口级别": "控制编辑预览的网格密度",
  "雕刻级别": "控制雕刻时可处理的细节尺度",
  "渲染级别": "控制最终渲染使用的几何精度",
  "自适应": "在平坦处减少面数",
  "螺距": "决定旋转同时沿轴前进的距离",
  "步数": "决定每段旋转生成多少层截面",
  "顶点半径": "逐点控制包裹截面的宽度和高度",
  "根节点": "为分支确定网格生成的起始位置",
  "平滑着色": "使相邻面之间的明暗连续",
  "厚度": "决定内外两层间的距离",
  "填充边缘": "连接开口处的内外两层",
  "均匀厚度": "尽量减小斜面交接处的厚度差",
  "细分方式": "平滑细分改变外形，简单细分只加密",
  "四边面方法": "选择沿哪条对角线划分四边形",
  "多边面方法": "选择多边形内部的切分规则",
  "最少顶点数": "只处理顶点数达到条件的面",
  "源体积": "提供带数值的体积数据",
  "栅格名": "选择读取哪一个体积场",
  "距离": "决定多近的顶点可以合为一个",
  "替换原物体": "决定只留下框架还是同时保留原面",
  "随机变换": "让各副本的位置、角度或尺寸产生差异",
  "建形顺序": "决定先画哪条笔画",
  "时间": "控制绘制进度或模拟所处时刻",
  "延迟": "推迟开始显现的时间",
  "起点": "控制笔画开头延伸或缩短多少",
  "终点": "控制笔画末尾延伸或缩短多少",
  "延伸模式": "选择按原长度比例或实际距离处理",
  "来源": "指定从哪些几何物体提取线条",
  "目标图层": "接收生成笔画的蜡笔图层",
  "笔画材质": "控制生成线条的外观",
  "边类型": "选择轮廓、折痕、交线等来源",
  "副本数": "决定每条线复制多少份",
  "间距": "调整相邻笔画之间的距离",
  "精度": "控制计算精细程度与开销",
  "级别": "决定增加控制点的次数",
  "类型": "选择是否同时平滑原笔画",
  "间隔": "控制跨过多少个点建立连接",
  "粗细": "控制生成线条的宽度",
  "材质": "控制新轮廓的颜色和外观",
  "采样长度": "采样越密，越能跟随小转折",
  "骨架物体": "提供骨骼的姿态变化",
  "保持体积": "减少变形造成的体积损失",
  "形状": "选择要趋近的几何外形",
  "半径": "限制变形影响的范围",
  "控制物体": "提供形变中心及参考坐标",
  "曲线物体": "提供弯曲的路径",
  "形变轴": "决定模型的哪个方向沿着路径展开",
  "纹理": "提供各处扰动的变化",
  "方向": "选择沿法线或坐标轴等方向移动",
  "强度": "控制变化相对于原始状态的幅度",
  "中间值": "等于此值的位置不发生位移",
  "衰减范围": "让影响随距离增大而减弱",
  "锚点组": "指定受约束的控制点",
  "迭代次数": "决定重复求解多少次",
  "绑定": "记录驱动对象与被驱动顶点的初始对应关系",
  "晶格物体": "指定控制形变的晶格",
  "控制笼": "提供驱动形变的外围网格",
  "贴合方式": "选择寻找最近点或沿指定方向投射",
  "偏移量": "让顶点与目标表面保持一定间距",
  "角度或系数": "控制变形幅度与正反方向",
  "重复次数": "多次执行会增强平滑并可能丢失细节",
  "静止状态": "提供用于判断形变偏差的参考外形",
  "目标表面": "提供驱动变形的网格",
  "衰减": "控制影响随距离如何减弱",
  "运动方向": "确定波峰在哪些方向传播",
  "速度": "决定波峰移动的快慢和正反",
  "高度": "控制最大起伏幅度",
  "采样": "决定在何处读取纹理",
  "位置": "控制笔画点的位置",
  "随机种子": "切换随机排列",
  "旋转": "改变笔画朝向",
  "自定义曲线": "指定线宽沿笔画长度如何变化",
  "线段": "决定可见短线的长度",
  "间隙": "决定空白段的长度",
  "质量步数": "控制每帧求解的精细程度",
  "刚度": "决定抵抗拉伸与弯折的能力",
  "固定组": "指定受约束的布料区域",
  "碰撞": "控制与其他物体或自身的接触",
  "缓存": "保存时间序列，供播放或重新计算",
  "摩擦": "限制接触后的滑动",
  "阻尼": "耗散运动能量，使振动逐渐停止",
  "画布或笔刷": "画布接收变化，笔刷施加影响",
  "表面类型": "选择记录颜料、湿度、位移或波纹",
  "粒子系统": "决定使用哪组粒子的状态与运动",
  "切割边": "允许在分界处切开原网格",
  "生命周期": "决定粒子从出生到消失的时间或阶段",
  "域或流源或作用器": "域规定计算空间，流源增减流体，作用器改变流动边界",
  "分辨率": "决定能分辨多小的结构",
  "波浪尺度": "调节波浪起伏幅度",
  "发射数量": "决定总共生成多少粒子",
  "渲染方式": "选择粒子在最终画面中的表现形式",
  "弹性": "控制抵抗拉伸和压缩的能力",
  "忽略锐边": "决定是否忽略手工标记的锐边"
};

const overrides = {
  "GeometryNodeAttributeStatistic": {
    "Attribute": "要在选区内统计的数值或向量，各分量分别统计"
  },
  "GeometryNodeBlurAttribute": {
    "Weight": "权重大的元素对相邻元素的平滑结果影响更大",
    "Value": [
      "要平滑的属性",
      "与邻近元素混合后的属性"
    ]
  },
  "GeometryNodeStoreNamedAttribute": {
    "Value": "写到选中元素上的数据，可按元素变化",
    "Geometry": [
      "要写入属性的几何",
      "所选元素上已记录指定名称和值的几何"
    ]
  },
  "ShaderNodeValToRGB": {
    "Fac": "沿色带取色的位置，0 对应左端，1 对应右端",
    "Color": "由色标位置、颜色和插值方式共同决定的颜色",
    "Alpha": "该位置的透明度，来自色标各自的 Alpha"
  },
  "ShaderNodeRGBCurve": {
    "Fac": "原结果与处理结果之间的混合量，0 保留原样，1 使用全部效果",
    "Color": [
      "提供各通道的原始强度",
      "按曲线重新映射通道强度后的颜色"
    ]
  },
  "ShaderNodeMix": {
    "A": "混合的起始值，类型由数据模式决定",
    "B": "混合的目标值，颜色模式下也可参与叠加等运算",
    "Factor": "普通混合时，0 取 A，1 取 B，中间值按比例过渡",
    "Result": "混合后的数值、向量、颜色或旋转"
  },
  "GeometryNodeCurveEndpointSelection": {
    "Selection": "每个元素是否符合条件，可接到后续节点的选区输入"
  },
  "GeometryNodeCurveHandleTypeSelection": {
    "Selection": "每个元素是否符合条件，可接到后续节点的选区输入"
  },
  "GeometryNodeSplineParameter": {
    "Factor": "从样条起点到当前位置的长度占整条样条的比例",
    "Length": "从当前样条起点走到这里的距离",
    "Index": "沿当前样条的点序号"
  },
  "GeometryNodeSampleCurve": {
    "Factor": "按总长的比例指定沿曲线取样的位置",
    "Value": [
      "要沿路径读取的数据",
      "在指定位置插值得到的数据"
    ],
    "Normal": "与切线垂直的参考方向，决定截面朝向"
  },
  "GeometryNodeCurveToMesh": {
    "Curve": "截面沿着移动的主路径，路径决定网格走向",
    "Scale": "放大或缩小路径各处的截面",
    "Mesh": "扫掠后的网格，未提供截面时只生成沿路径的边"
  },
  "GeometryNodeCurveToPoints": {
    "Normal": "各采样点上与切线垂直的参考方向",
    "Rotation": "由路径切线与法向确定的朝向，可用于排列实例"
  },
  "GeometryNodeFilletCurve": {
    "Radius": "拐角处圆弧的目标半径，越大过渡范围越宽",
    "Curve": [
      "含有转角的原始路径",
      "用圆弧或平滑过渡替代尖角的路径"
    ]
  },
  "GeometryNodeCurveArc": {
    "Radius": "从中心或中心轴到轮廓的距离"
  },
  "GeometryNodeCurvePrimitiveCircle": {
    "Radius": "从中心或中心轴到轮廓的距离"
  },
  "GeometryNodeCurveStar": {
    "Points": "外侧尖角的数量"
  },
  "GeometryNodeOffsetPointInCurve": {
    "Offset": "沿样条前进或后退的点数",
    "Point Index": [
      "用来计数的起始点编号",
      "偏移后找到的点编号"
    ]
  },
  "GeometryNodeInputNamedLayerSelection": {
    "Selection": "每个元素是否符合条件，可接到后续节点的选区输入"
  },
  "GeometryNodeJoinGeometry": {
    "Geometry": [
      "接纳多路几何，每路都可以包含不同组件",
      "同类组件并入同一结果，重叠的顶点仍然各自独立"
    ]
  },
  "GeometryNodeInputNamedAttribute": {
    "Name": "要查询的属性或顶点组的名称",
    "Attribute": "在当前元素上读到的属性值，具体类型由节点模式决定",
    "Exists": "属性存在时为真，可以区分属性不存在和数值为零"
  },
  "GeometryNodeInputNormal": {
    "Normal": "当前元素的法向方向，可能受平滑或自定义法线影响",
    "True Normal": "几何本身的法向方向，不计着色法线的修饰"
  },
  "GeometryNodeToolSelection": {
    "Boolean": "是否被选中",
    "Float": "用数值表示选中程度，可以保留部分选择的权重"
  },
  "GeometryNodeSetPosition": {
    "Position": "指定元素的新坐标。留空时以当前位置为起点",
    "Offset": "加到 Position 上的位移。零向量表示不再移动",
    "Geometry": [
      "提供原始位置的几何",
      "位置更新后的几何，连接关系保持不变"
    ]
  },
  "GeometryNodeToolSetSelection": {
    "Selection": "要写回编辑模式的选择状态，真选中、假取消选中",
    "Geometry": [
      "包含可选元素的原始几何",
      "已记录选中状态的几何，未选中的元素仍保留"
    ]
  },
  "GeometryNodeBoundBox": {
    "Min": "包围范围在各轴上的最小坐标",
    "Max": "包围范围在各轴上的最大坐标"
  },
  "GeometryNodeMergeByDistance": {
    "Distance": "允许合并的最大间距，增大时更多相邻顶点可能合为一点",
    "Geometry": [
      "提供可能互相靠近的点",
      "将距离足够近的点合并后的几何"
    ]
  },
  "GeometryNodeSeparateGeometry": {
    "Selection": [
      "逐元素判断归属的条件",
      "满足条件的那部分几何"
    ]
  },
  "GeometryNodeProximity": {
    "Geometry": "在这份目标几何上寻找最近位置",
    "Position": "目标上距离查询点最近的位置",
    "Distance": "从查询点到最近位置的距离"
  },
  "GeometryNodeIndexOfNearest": {
    "Index": "同组内距离最近的另一个元素的编号"
  },
  "GeometryNodeRaycast": {
    "Attribute": [
      "希望从目标表面读取的属性",
      "射线击中位置对应的属性值"
    ]
  },
  "GeometryNodeSampleIndex": {
    "Value": [
      "指定想读取的属性或计算结果",
      "在指定元素、位置或域上取得的值"
    ],
    "Index": "决定从哪一个元素读值，编号从 0 开始"
  },
  "GeometryNodeImageInfo": {
    "Width": "图像每行的像素数",
    "Height": "图像纵向像素数"
  },
  "GeometryNodeGizmoDial": {
    "Value": "圆形手柄控制的角度",
    "Radius": "视口操控环的大小"
  },
  "GeometryNodeGizmoLinear": {
    "Value": "由视口手柄直接调节的参数"
  },
  "GeometryNodeGizmoTransform": {
    "Value": "由视口手柄直接调节的参数"
  },
  "GeometryNodeInputInstanceBounds": {
    "Min": "包围范围在各轴上的最小坐标",
    "Max": "包围范围在各轴上的最大坐标"
  },
  "GeometryNodeMaterialSelection": {
    "Selection": "每个元素是否符合条件，可接到后续节点的选区输入"
  },
  "GeometryNodeInputMeshEdgeAngle": {
    "Signed Angle": "区分弯折方向，通常正值为凸折、负值为凹折"
  },
  "GeometryNodeInputMeshEdgeNeighbors": {
    "Face Count": "共享当前边的面数，只有一个相邻面时通常是开放边界"
  },
  "GeometryNodeInputMeshFaceNeighbors": {
    "Face Count": "与当前面相邻的面数"
  },
  "GeometryNodeInputMeshFaceIsPlanar": {
    "Threshold": "允许顶点偏离同一平面的误差"
  },
  "GeometryNodeInputMeshVertexNeighbors": {
    "Face Count": "与这个顶点相接的面数",
    "Vertex Count": "通过边直接相连的其他顶点数"
  },
  "GeometryNodeSampleNearestSurface": {
    "Value": [
      "指定想读取的属性或计算结果",
      "在指定元素、位置或域上取得的值"
    ]
  },
  "GeometryNodeSampleUVSurface": {
    "Value": [
      "指定想读取的属性或计算结果",
      "在指定元素、位置或域上取得的值"
    ]
  },
  "GeometryNodeEdgePathsToSelection": {
    "Selection": "每个元素是否符合条件，可接到后续节点的选区输入"
  },
  "GeometryNodeExtrudeMesh": {
    "Offset": "挤出方向和位移向量",
    "Top": "选出沿挤出方向移动的新顶端元素",
    "Side": "选出连接原位置和新位置的侧边或侧面",
    "Mesh": [
      "提供要挤出的点、边或面",
      "包含挤出部分及其连接结构的新网格"
    ]
  },
  "GeometryNodeMeshCone": {
    "Depth": "从底面到顶面的高度"
  },
  "GeometryNodeMeshCube": {
    "Size": "沿 X、Y、Z 三个方向的边长"
  },
  "GeometryNodeMeshCylinder": {
    "Radius": "从中心或中心轴到轮廓的距离",
    "Depth": "从底面到顶面的高度"
  },
  "GeometryNodeMeshIcoSphere": {
    "Radius": "从中心或中心轴到轮廓的距离"
  },
  "GeometryNodeMeshCircle": {
    "Radius": "从中心或中心轴到轮廓的距离"
  },
  "GeometryNodeMeshLine": {
    "Offset": "相邻顶点之间的位移向量，决定排列方向和间距"
  },
  "GeometryNodeMeshUVSphere": {
    "Radius": "从中心或中心轴到轮廓的距离"
  },
  "GeometryNodeOffsetCornerInFace": {
    "Offset": "沿当前面边界跨过的角数，可正向或逆向绕回起点",
    "Corner Index": [
      "用作起点的面角编号",
      "沿同一面边界移动给定步数后到达的面角编号"
    ]
  },
  "GeometryNodeDistributePointsOnFaces": {
    "Density": "单位面积上期望生成的点数",
    "Normal": "每个点所在表面的朝向",
    "Rotation": "用于使实例与所在表面对齐的旋转"
  },
  "GeometryNodePointsToCurves": {
    "Weight": "决定同一组中的点按什么顺序相连"
  },
  "GeometryNodePointsToVolume": {
    "Radius": "每个点对周围多大范围内的密度产生影响"
  },
  "FunctionNodeSliceString": {
    "Position": "从第几个字符开始截取，从 0 计数",
    "Length": "要保留的字符数量",
    "String": [
      "待截取的完整文本",
      "从起始位置取出指定长度的片段"
    ]
  },
  "FunctionNodeFindInString": {
    "Count": "目标子串出现的次数"
  },
  "FunctionNodeStringLength": {
    "Length": "文本的字符数量"
  },
  "GeometryNodeStringToCurves": {
    "Size": "控制字符轮廓的整体尺寸",
    "Pivot Point": "每个字形实例用于定位和变换的基准点"
  },
  "ShaderNodeTexBrick": {
    "Vector": "指定在哪个坐标取样。每个位置的输入可以不同",
    "Scale": "控制基础图案的疏密，增大时同一区域内出现更多、更小的纹理",
    "Fac": "把砖块和砖缝区域区分开的灰度信号"
  },
  "ShaderNodeTexChecker": {
    "Vector": "指定在哪个坐标取样。每个位置的输入可以不同",
    "Scale": "控制基础图案的疏密，增大时同一区域内出现更多、更小的纹理",
    "Fac": "用 0 和 1 区分两类方格，不受两种颜色的亮度影响"
  },
  "ShaderNodeTexGabor": {
    "Vector": "指定在哪个坐标取样。每个位置的输入可以不同",
    "Scale": "控制基础图案的疏密，增大时同一区域内出现更多、更小的纹理",
    "Fac": "用单个数值表示图案在当前位置的变化，便于控制遮罩或强度"
  },
  "ShaderNodeTexGradient": {
    "Vector": "指定在哪个坐标取样。每个位置的输入可以不同",
    "Scale": "控制基础图案的疏密，增大时同一区域内出现更多、更小的纹理",
    "Fac": "用单个数值表示图案在当前位置的变化，便于控制遮罩或强度"
  },
  "GeometryNodeImageTexture": {
    "Vector": "指定在哪个坐标取样。每个位置的输入可以不同",
    "Scale": "控制基础图案的疏密，增大时同一区域内出现更多、更小的纹理",
    "Fac": "用单个数值表示图案在当前位置的变化，便于控制遮罩或强度",
    "Color": "在指定坐标读到的图像颜色",
    "Alpha": "该处透明度通道。无透明通道的普通图像通常输出 1"
  },
  "ShaderNodeTexMagic": {
    "Vector": "指定在哪个坐标取样。每个位置的输入可以不同",
    "Scale": "控制基础图案的疏密，增大时同一区域内出现更多、更小的纹理",
    "Fac": "用单个数值表示图案在当前位置的变化，便于控制遮罩或强度"
  },
  "ShaderNodeTexNoise": {
    "Vector": "指定在哪个坐标取样。每个位置的输入可以不同",
    "Scale": "控制基础图案的疏密，增大时同一区域内出现更多、更小的纹理",
    "Fac": "一个随坐标连续起伏的数值。用它控制单一强度时，相邻位置通常变化平缓",
    "Color": "由多个不同的噪声分量组成，可分别驱动不同方向或颜色通道",
    "Detail": "控制叠加多少层更细的噪声。增加时会保留大结构并丰富局部",
    "Roughness": "控制细层的相对强度，调高时小尺度起伏更明显",
    "Lacunarity": "相邻两层的频率比，越大则下一层的纹理越细",
    "Distortion": "先扰动坐标再计算噪声，调高时轮廓更弯曲"
  },
  "ShaderNodeTexVoronoi": {
    "Vector": "指定在哪个坐标取样。每个位置的输入可以不同",
    "Scale": "控制基础图案的疏密，增大时同一区域内出现更多、更小的纹理",
    "Fac": "用单个数值表示图案在当前位置的变化，便于控制遮罩或强度",
    "Distance": "由当前特征模式计算出的距离值，可用来划分单元边缘",
    "Color": "各特征点对应的颜色，可用来区分相邻单元",
    "Position": "与该单元对应的特征点位置"
  },
  "ShaderNodeTexWave": {
    "Vector": "指定在哪个坐标取样。每个位置的输入可以不同",
    "Scale": "控制基础图案的疏密，增大时同一区域内出现更多、更小的纹理",
    "Fac": "用单个数值表示图案在当前位置的变化，便于控制遮罩或强度"
  },
  "ShaderNodeTexWhiteNoise": {
    "Vector": "指定在哪个坐标取样。每个位置的输入可以不同",
    "Scale": "控制基础图案的疏密，增大时同一区域内出现更多、更小的纹理",
    "Fac": "用单个数值表示图案在当前位置的变化，便于控制遮罩或强度"
  },
  "FunctionNodeAlignEulerToVector": {
    "Vector": "指定局部轴需要对准的目标方向",
    "Factor": "从原朝向转向目标朝向的比例",
    "Rotation": [
      "决定对齐前的初始朝向",
      "选定轴向目标方向转动后的欧拉旋转"
    ]
  },
  "GeometryNodeAccumulateField": {
    "Total": "组内所有元素的数值总和，组内每项得到相同结果"
  },
  "GeometryNodeFieldAtIndex": {
    "Value": [
      "指定想读取的属性或计算结果",
      "在指定元素、位置或域上取得的值"
    ]
  },
  "GeometryNodeFieldOnDomain": {
    "Value": [
      "指定想读取的属性或计算结果",
      "在指定元素、位置或域上取得的值"
    ]
  },
  "FunctionNodeAlignRotationToVector": {
    "Vector": "指定局部轴需要对准的目标方向",
    "Factor": "从原朝向转向目标朝向的比例",
    "Rotation": [
      "决定对齐前的初始朝向",
      "指定轴按权重靠近目标方向后的旋转"
    ]
  },
  "FunctionNodeRotationToQuaternion": {
    "X": "四元数向量部分的第一分量",
    "Y": "四元数向量部分的第二分量",
    "Z": "四元数向量部分的第三分量"
  },
  "FunctionNodeQuaternionToRotation": {
    "X": "四元数向量部分的第一分量",
    "Y": "四元数向量部分的第二分量",
    "Z": "四元数向量部分的第三分量"
  },
  "FunctionNodeMatrixMultiply": {
    "Matrix": [
      "左侧矩阵。作用于列向量时这一步后执行",
      "右侧矩阵。作用于列向量时这一步先执行",
      "按顺序组合得到的矩阵，交换输入通常会改变结果"
    ]
  },
  "FunctionNodeProjectPoint": {
    "Vector": [
      "待投影的三维位置",
      "投影并完成透视除法后的位置"
    ]
  },
  "FunctionNodeTransformPoint": {
    "Vector": [
      "原始坐标",
      "应用变换后的坐标，包含平移的影响"
    ]
  },
  "ShaderNodeClamp": {
    "Min": "低于此值的输入会被抬高到这里",
    "Max": "高于此值的输入会被压低到这里",
    "Result": "范围内的值保持原样，范围外的值停在边界"
  },
  "ShaderNodeMapRange": {
    "Value": "待换算的原始数值",
    "Result": "按输入在原区间的相对位置求得的新值。启用 Clamp 可限制在目标区间内"
  },
  "ShaderNodeVectorCurve": {
    "Fac": "原结果与处理结果之间的混合量，0 保留原样，1 使用全部效果",
    "Vector": [
      "提供各分量的原值",
      "各分量按对应曲线重新映射后的向量"
    ]
  },
  "GeometryNodeVolumeToMesh": {
    "Threshold": "提取哪一个密度值所对应的表面"
  },
  "GeometryNodeVolumeCube": {
    "Min": "体积包围盒的最小坐标",
    "Max": "体积包围盒的最大坐标"
  },
  "ShaderNodeAmbientOcclusion": {
    "Distance": "在多远的范围内查找遮挡物。较小值只看附近的缝隙",
    "Color": [
      "被遮蔽前的颜色",
      "已经按遮挡程度压暗的颜色"
    ]
  },
  "ShaderNodeAttribute": {
    "Color": "将属性作为颜色读取",
    "Vector": "将属性作为三个数值分量读取",
    "Fac": "将属性作为单个数值读取"
  },
  "ShaderNodeBevel": {
    "Radius": "边缘附近多宽的区域会出现圆滑的受光过渡",
    "Normal": [
      "作为计算起点的着色法线",
      "模拟圆角后的法线，轮廓几何不变"
    ]
  },
  "ShaderNodeHairInfo": {
    "Length": "整根毛发的长度",
    "Thickness": "当前着色位置的发丝粗细"
  },
  "ShaderNodeFresnel": {
    "Fac": "此角度下界面反射的比例，越贴近表面观察通常越高"
  },
  "ShaderNodeNewGeometry": {
    "Position": "当前受光位置的空间坐标",
    "Normal": "计算明暗所用的表面朝向，会受着色平滑影响",
    "Tangent": "沿表面延伸、与法线垂直的方向，可用于确定各向异性的朝向"
  },
  "ShaderNodeLightPath": {
    "Ray Length": "从上一处交点或光线起点到这里所走的距离"
  },
  "ShaderNodeTexCoord": {
    "Normal": "物体局部空间的表面朝向，可据此按方向区分表面",
    "UV": "模型展开后的二维贴图坐标，图案能跟随表面变形",
    "Object": "以指定物体为参照的三维坐标，移动参照物会改变图案的位置",
    "Camera": "从相机自身坐标系描述三维位置，保留深度信息",
    "Reflection": "视线在表面反射后的方向，可按方向读取环境图"
  },
  "ShaderNodeWireframe": {
    "Size": "被视为网格边缘的范围，越大线条越粗",
    "Fac": "边缘与内部的区分遮罩，可用来混合两种外观"
  },
  "ShaderNodeOutputMaterial": {
    "Volume": "描述物体内部怎样吸收、散射或发出光",
    "Thickness": "为支持它的渲染引擎提供近似厚度，影响透光等计算，不会给网格增加几何厚度"
  },
  "ShaderNodeOutputWorld": {
    "Surface": "定义环境从不同方向呈现的颜色和亮度",
    "Volume": "定义相机与物体之间环境介质的吸收和散射"
  },
  "ShaderNodeAddShader": {
    "Shader": [
      "第一种着色贡献",
      "直接叠加的第二种贡献，不会自动减弱第一路",
      "两个着色器贡献之和，整体亮度可能提高"
    ]
  },
  "ShaderNodeBackground": {
    "Color": "决定发出光的颜色以及各处的亮暗分布",
    "Strength": "将颜色各通道同时乘上这个强度。为 0 时没有自发光，增加时亮度随之提高"
  },
  "ShaderNodeBsdfDiffuse": {
    "Roughness": "改变漫反射随角度的分布，影响粗糙表面的受光过渡"
  },
  "ShaderNodeEmission": {
    "Color": "决定发出光的颜色以及各处的亮暗分布",
    "Strength": "将颜色各通道同时乘上这个强度。为 0 时没有自发光，增加时亮度随之提高"
  },
  "ShaderNodeBsdfGlass": {
    "IOR": "折射率决定光线穿过界面时偏折多少，也影响反射与透射各占多少",
    "Color": "控制各颜色分量保留多少。白色不额外染色，深色会削弱通过的光",
    "Normal": "局部界面的朝向。改变它会改变折射方向",
    "Roughness": "决定光线方向有多分散。接近 0 时透过的图案清晰，增大时细节模糊",
    "BSDF": "同时包含反射和透射的玻璃着色结果，随观察角度变化"
  },
  "ShaderNodeBsdfAnisotropic": {
    "Roughness": "控制反射或散射的分布范围，增大通常会让光泽更宽、更柔和",
    "Anisotropy": "让反射沿一个方向拉长，产生方向性光泽",
    "Rotation": "控制方向性高光绕法线转过的角度",
    "Tangent": "沿表面的参考方向，决定各向异性高光朝哪一侧拉伸"
  },
  "ShaderNodeBsdfHair": {
    "Offset": "偏移发丝的高光方向，改变亮带所在位置",
    "Tangent": "沿着发丝的方向，决定光泽随发丝如何延展"
  },
  "ShaderNodeBsdfMetallic": {
    "Roughness": "控制反射或散射的分布范围，增大通常会让光泽更宽、更柔和",
    "Anisotropy": "让反射沿一个方向拉长，产生方向性光泽",
    "Rotation": "控制方向性高光绕法线转过的角度",
    "Tangent": "沿表面的参考方向，决定各向异性高光朝哪一侧拉伸"
  },
  "ShaderNodeMixShader": {
    "Fac": "决定第二路的权重。0 只保留第一路，1 只保留第二路，0.5 时两者权重相同。接入灰度图可以让比例随位置变化",
    "Shader": [
      "上方输入提供第一种材质响应，权重为 1 − Fac",
      "下方输入提供第二种材质响应，权重为 Fac",
      "合成后的光照响应，可继续与其他着色器混合或作为材质输出"
    ]
  },
  "ShaderNodeBsdfPrincipled": {
    "Roughness": "控制反射或散射的分布范围，增大通常会让光泽更宽、更柔和",
    "Tangent": "沿表面的参考方向，决定各向异性高光朝哪一侧拉伸"
  },
  "ShaderNodeBsdfHairPrincipled": {
    "Roughness": "控制反射或散射的分布范围，增大通常会让光泽更宽、更柔和",
    "Offset": "偏移发丝的高光方向，改变亮带所在位置"
  },
  "ShaderNodeVolumePrincipled": {
    "Anisotropy": "决定光线散射时偏向原前进方向还是反方向。为 0 时没有前后偏好"
  },
  "ShaderNodeBsdfRayPortal": {
    "Position": "光线重新出发的位置",
    "Direction": "光线从新位置继续前进的方向"
  },
  "ShaderNodeBsdfRefraction": {
    "IOR": "两种介质折射率的差异决定光线偏折程度。斜着看时更容易看到偏移",
    "Color": "控制各颜色分量保留多少。白色不额外染色，深色会削弱通过的光",
    "Normal": "局部界面的朝向。改变它会改变折射方向",
    "Roughness": "决定光线方向有多分散。接近 0 时透过的图案清晰，增大时细节模糊"
  },
  "ShaderNodeBsdfSheen": {
    "Roughness": "控制反射或散射的分布范围，增大通常会让光泽更宽、更柔和"
  },
  "ShaderNodeEeveeSpecular": {
    "Roughness": "控制反射或散射的分布范围，增大通常会让光泽更宽、更柔和"
  },
  "ShaderNodeSubsurfaceScattering": {
    "Roughness": "控制反射或散射的分布范围，增大通常会让光泽更宽、更柔和",
    "Anisotropy": "决定光线散射时偏向原前进方向还是反方向。为 0 时没有前后偏好",
    "Scale": "整体放大或缩小光在材料内部传播的典型距离",
    "Radius": "红绿蓝三个通道在表层内部的相对扩散距离"
  },
  "ShaderNodeBsdfToon": {
    "Size": "控制亮区覆盖的角度范围，数值越大亮区越宽",
    "Smooth": "控制明暗交界的过渡宽度，越小越接近硬边"
  },
  "ShaderNodeBsdfTransparent": {
    "Color": "控制直穿表面的光保留多少。白色全部透过，黑色不透过，有色值会过滤各通道",
    "BSDF": "沿原方向透过表面的着色结果，背景不会因折射而错位"
  },
  "ShaderNodeVolumeScatter": {
    "Anisotropy": "决定光线散射时偏向原前进方向还是反方向。为 0 时没有前后偏好"
  },
  "ShaderNodeVolumeCoefficients": {
    "Anisotropy": "决定光线散射时偏向原前进方向还是反方向。为 0 时没有前后偏好"
  },
  "ShaderNodeGamma": {
    "Gamma": "指数为 1 时不变。对 0 到 1 之间的正值，大于 1 时压暗，小于 1 的正指数会提亮。0 和 1 保持原值",
    "Color": [
      "提供各通道的原始强度",
      "经幂函数调整后的颜色，中间调的变化通常最明显"
    ]
  },
  "ShaderNodeHueSaturation": {
    "Fac": "原结果与处理结果之间的混合量，0 保留原样，1 使用全部效果",
    "Hue": "改变颜色在色环上的位置，0.5 保持原色相",
    "Value": "整体缩放明度，1 保留原明度",
    "Color": [
      "提供原来的色相、饱和度和明度",
      "改变色调、鲜艳程度或明暗后的颜色"
    ]
  },
  "ShaderNodeInvert": {
    "Fac": "原结果与处理结果之间的混合量，0 保留原样，1 使用全部效果",
    "Color": [
      "待反相的原始颜色",
      "反相结果与原色按权重混合得到的颜色"
    ]
  },
  "ShaderNodeLightFalloff": {
    "Smooth": "减小光源附近的极端亮度变化"
  },
  "ShaderNodeTexEnvironment": {
    "Vector": "指定要查询光照分布的空间方向",
    "Fac": "这个方向对应的光强权重"
  },
  "ShaderNodeTexIES": {
    "Vector": "指定要查询光照分布的空间方向",
    "Fac": "这个方向对应的光强权重"
  },
  "ShaderNodeTexImage": {
    "Vector": "指定在哪个坐标取样。每个位置的输入可以不同",
    "Scale": "控制基础图案的疏密，增大时同一区域内出现更多、更小的纹理",
    "Fac": "用单个数值表示图案在当前位置的变化，便于控制遮罩或强度",
    "Color": "在指定坐标读到的图像颜色",
    "Alpha": "该处透明度通道。无透明通道的普通图像通常输出 1"
  },
  "ShaderNodeTexPointDensity": {
    "Vector": "指定在哪个坐标取样。每个位置的输入可以不同",
    "Scale": "控制基础图案的疏密，增大时同一区域内出现更多、更小的纹理",
    "Fac": "用单个数值表示图案在当前位置的变化，便于控制遮罩或强度"
  },
  "ShaderNodeBump": {
    "Height": "用相邻位置的高度差计算倾斜，不直接移动顶点",
    "Distance": "将高度值的变化换算为起伏幅度",
    "Strength": "控制原法线与凹凸法线之间的混合比例",
    "Normal": [
      "原始受光方向",
      "根据高度起伏修正后的着色法线"
    ]
  },
  "ShaderNodeDisplacement": {
    "Scale": "把相对基准值的差放大或缩小，控制最终位移幅度",
    "Height": "表面各处的高度值，减去基准值后决定凸起还是凹陷"
  },
  "ShaderNodeMapping": {
    "Vector": [
      "输入的原始坐标或方向",
      "经过坐标变换后的位置或方向"
    ],
    "Scale": "逐轴调整输入尺度，读取纹理时会改变图案的重复频率",
    "Location": "沿各轴平移坐标，影响图案的取样位置"
  },
  "ShaderNodeNormal": {
    "Normal": [
      "用于比较的方向",
      "指定的参考方向"
    ]
  },
  "ShaderNodeNormalMap": {
    "Color": "用 RGB 三个通道编码的方向数据",
    "Normal": "解码得到的受光方向，可改变明暗而不改变轮廓"
  },
  "ShaderNodeVectorDisplacement": {
    "Scale": "把相对基准值的差放大或缩小，控制最终位移幅度",
    "Height": "表面各处的高度值，减去基准值后决定凸起还是凹陷"
  },
  "CompositorNodeBokehImage": {
    "Angle": "旋转光圈轮廓，改变散景多边形的朝向"
  },
  "CompositorNodeImageInfo": {
    "Resolution": "画面的像素宽度与高度"
  },
  "CompositorNodeMovieClip": {
    "Angle": "稳定画面时需要补偿的旋转角度"
  },
  "CompositorNodeRLayers": {
    "Image": "所选场景和视图层渲染出的彩色画面，包含该层的透明信息",
    "Alpha": "单独取出的覆盖率。白色完全覆盖，黑色透明，灰色表示部分覆盖"
  },
  "CompositorNodeTime": {
    "Fac": "当前帧在时间曲线上对应的数值，可用来控制其他效果的变化"
  },
  "CompositorNodeComposite": {
    "Image": "最终交给渲染结果的画面。没有接入的合成分支不会出现在这里"
  },
  "CompositorNodeViewer": {
    "Image": "临时查看的中间结果。更换这里的输入只会改变预览"
  },
  "CompositorNodeOutputFile": {
    "Image": "要单独写入文件的画面或通道，可按需增加多个输入"
  },
  "CompositorNodeSetAlpha": {
    "Alpha": "替换模式直接采用这个透明度，应用模式会用它进一步限制原有覆盖",
    "Image": [
      "提供原色及原有透明度",
      "透明度已替换或与新遮罩相乘的图像"
    ]
  },
  "CompositorNodeInvert": {
    "Fac": "原结果与处理结果之间的混合量，0 保留原样，1 使用全部效果",
    "Color": [
      "提供待反相的颜色及透明度",
      "所选通道反相后与原色按权重混合的结果"
    ]
  },
  "CompositorNodeColorBalance": {
    "Fac": "原结果与处理结果之间的混合量，0 保留原样，1 使用全部效果",
    "Lift": [
      "控制暗部的明暗",
      "控制暗部的色偏"
    ],
    "Gamma": [
      "控制中间调的明暗",
      "控制中间调的色偏"
    ],
    "Gain": [
      "控制高光的明暗",
      "控制高光的色偏"
    ],
    "Image": [
      "提供阴影、中间调和高光的原始颜色",
      "不同亮度区域分别校色后的画面"
    ]
  },
  "CompositorNodeColorCorrection": {
    "Saturation": [
      "调节整体的色彩浓淡",
      "调节高光的色彩浓淡",
      "调节中间调的色彩浓淡",
      "调节阴影的色彩浓淡"
    ],
    "Contrast": [
      "调节整体的明暗差距",
      "调节高光的明暗差距",
      "调节中间调的明暗差距",
      "调节阴影的明暗差距"
    ],
    "Gamma": [
      "调节整体的非线性明暗过渡",
      "调节高光的非线性明暗过渡",
      "调节中间调的非线性明暗过渡",
      "调节阴影的非线性明暗过渡"
    ],
    "Gain": [
      "调节整体的亮度的乘数",
      "调节高光的亮度的乘数",
      "调节中间调的亮度的乘数",
      "调节阴影的亮度的乘数"
    ],
    "Lift": [
      "调节整体的亮度的偏移量",
      "调节高光的亮度的偏移量",
      "调节中间调的亮度的偏移量",
      "调节阴影的亮度的偏移量"
    ],
    "Red": "是否处理红通道",
    "Green": "是否处理绿通道",
    "Blue": "是否处理蓝通道",
    "Image": [
      "要分区调色的原图",
      "在遮罩和通道允许的范围内，分别校正各亮度区间的结果"
    ]
  },
  "CompositorNodeGamma": {
    "Gamma": "指数为 1 时不变。对 0 到 1 之间的正值，大于 1 时压暗，小于 1 的正指数会提亮。0 和 1 保持原值",
    "Image": [
      "提供各像素的原始强度",
      "经幂函数调整后的图像，改变中间调相对亮暗"
    ]
  },
  "CompositorNodeHueCorrect": {
    "Fac": "原结果与处理结果之间的混合量，0 保留原样，1 使用全部效果",
    "Image": [
      "用各像素的原色相查找曲线位置",
      "按色相范围选择性调整颜色的结果"
    ]
  },
  "CompositorNodeHueSat": {
    "Fac": "原结果与处理结果之间的混合量，0 保留原样，1 使用全部效果",
    "Hue": "改变颜色在色环上的位置，0.5 保持原色相",
    "Value": "整体缩放明度，1 保留原明度",
    "Image": [
      "提供原始色相、饱和度和明度",
      "整幅图像改变色调、鲜艳程度或明暗后的结果"
    ]
  },
  "CompositorNodeCurveRGB": {
    "Fac": "原结果与处理结果之间的混合量，0 保留原样，1 使用全部效果",
    "Image": [
      "提供各通道的原始数值",
      "重新设定黑白点并按曲线映射后的画面"
    ]
  },
  "CompositorNodeAlphaOver": {
    "Image": [
      "位于底层的背景",
      "覆盖在背景之上的前景，使用其 Alpha 判断覆盖程度",
      "合成后的画面及透明度"
    ],
    "Fac": "控制前景整体参与程度。0 只显示背景，1 按前景原始透明度叠加"
  },
  "CompositorNodeZcombine": {
    "Image": [
      "第一层画面",
      "第二层画面",
      "逐像素比较深度后合并的画面"
    ],
    "Z": [
      "第一层对应的深度",
      "第二层对应的深度",
      "合成后保留下来的深度信息"
    ]
  },
  "CompositorNodeAntiAliasing": {
    "Threshold": "相邻像素差异达到多大才被当作需要平滑的边缘",
    "Image": [
      "带有阶梯状边缘的图像",
      "对检测到的锯齿边缘进行平滑后的结果"
    ]
  },
  "CompositorNodeDenoise": {
    "Normal": "帮助识别朝向不同的表面，避免降噪时把边界两侧混在一起",
    "Image": [
      "带有采样噪点的渲染画面",
      "结合颜色和可选辅助通道估算出的低噪画面"
    ],
    "Albedo": "材质本身的颜色，帮助保留不随光照变化的纹理和色块边界"
  },
  "CompositorNodeDespeckle": {
    "Fac": "原结果与处理结果之间的混合量，0 保留原样，1 使用全部效果",
    "Image": [
      "可能含有孤立亮点或暗点的图像",
      "异常点被邻近像素修正后的图像"
    ]
  },
  "CompositorNodeDilateErode": {
    "Size": "正值使白色区域向外扩张，负值使白色区域向内收缩",
    "Mask": [
      "亮部表示作用区域的灰度遮罩",
      "亮部边界向外扩大或向内收缩后的遮罩"
    ]
  },
  "CompositorNodeInpaint": {
    "Size": "从有效图像边缘向透明区域补色的范围",
    "Image": [
      "用透明区域标记缺失部分的图像",
      "从周围像素向透明区域延伸颜色后的结果"
    ]
  },
  "CompositorNodeFilter": {
    "Fac": "原结果与处理结果之间的混合量，0 保留原样，1 使用全部效果",
    "Image": [
      "提供待滤波的像素及其邻域",
      "根据滤镜类型平滑、锐化或提取边缘的结果"
    ]
  },
  "CompositorNodeGlare": {
    "Threshold": "决定从多亮的区域开始生成光效，调高后只剩更亮的区域参与",
    "Strength": "控制生成的光效有多亮，不改变场景灯光本身",
    "Image": [
      "用来提取高光的原画面",
      "原画面叠加光效后的合成结果"
    ],
    "Iterations": "控制星芒等效果向外延伸的计算次数"
  },
  "CompositorNodeKuwahara": {
    "Size": "决定每片简化色块参考多大范围的像素",
    "Image": [
      "原始图像，提供局部颜色分布",
      "按邻域颜色差异平滑细节后形成的色块"
    ]
  },
  "CompositorNodePixelate": {
    "Size": "每个马赛克方块覆盖的像素范围，越大细节越少",
    "Color": [
      "需要降低局部细节的画面",
      "同一像素块共用颜色的结果"
    ]
  },
  "CompositorNodeSunBeams": {
    "Length": "决定光束从起点向外延伸多远",
    "Image": [
      "提供沿放射方向采样的明暗图案",
      "从指定光源位置向外放射的光束效果"
    ]
  },
  "CompositorNodeBilateralblur": {
    "Threshold": "限制参考图上可混合的颜色差异，减小时更容易保住边界",
    "Size": "参与局部平滑的邻域范围",
    "Image": [
      "要柔化的画面",
      "在引导图差异较小的区域内平滑，保留明显边界"
    ]
  },
  "CompositorNodeBlur": {
    "Image": [
      "原画面或灰度遮罩",
      "邻近像素按滤波权重混合后的结果"
    ],
    "Size": "决定每个像素参考多远的邻居。范围越大，边界越柔和，小于该尺度的细节更容易消失"
  },
  "CompositorNodeBokehBlur": {
    "Size": "控制散景光斑的尺寸",
    "Image": [
      "提供各位置的颜色和亮度",
      "亮点按光圈形状扩散后的画面"
    ]
  },
  "CompositorNodeDefocus": {
    "Z": "提供各像素的景深距离，关闭深度模式时可用灰度直接控制模糊量",
    "Image": [
      "要模拟景深的清晰画面",
      "按深度或模糊半径生成虚实差异的图像"
    ]
  },
  "CompositorNodeDBlur": {
    "Amount": "拖影沿指定方向移动多远",
    "Direction": "线性拖影指向的方向",
    "Scale": "控制向外放射或向内收缩的拖影",
    "Image": [
      "提供原始像素",
      "沿指定方向、旋转或缩放路径累积形成拖影的画面"
    ]
  },
  "CompositorNodeVecBlur": {
    "Z": "利用前后深度关系处理移动物体的遮挡",
    "Image": [
      "提供单帧渲染的原始颜色",
      "使用运动矢量和深度估算出的动态模糊画面"
    ]
  },
  "CompositorNodeChannelMatte": {
    "Minimum": "进入透明与保留之间过渡带的下界",
    "Maximum": "过渡带的上界，与下界一起决定过渡范围",
    "Image": [
      "通过颜色通道差异判断背景的原图",
      "根据通道比较结果改变透明度的图像"
    ]
  },
  "CompositorNodeChromaMatte": {
    "Minimum": "进入透明与保留之间过渡带的下界",
    "Maximum": "过渡带的上界，与下界一起决定过渡范围",
    "Image": [
      "包含单色背景的素材",
      "按色度与键色的接近程度去除背景的结果"
    ]
  },
  "CompositorNodeColorMatte": {
    "Hue": "与目标色相比可容许的色相差",
    "Saturation": "与目标色相比可容许的饱和度差",
    "Value": "与目标色相比可容许的明度差",
    "Image": [
      "要按颜色范围抠图的素材",
      "指定色相、饱和度和明度范围内的像素被设为透明的图像"
    ]
  },
  "CompositorNodeColorSpill": {
    "Fac": "原结果与处理结果之间的混合量，0 保留原样，1 使用全部效果",
    "Image": [
      "前景边缘受到背景颜色污染的素材",
      "多余颜色分量被削弱的图像，便于与新背景合成"
    ]
  },
  "CompositorNodeKeying": {
    "Blur Size": [
      "抠像前平滑色度，降低背景噪点干扰",
      "抠像后平滑遮罩边缘"
    ],
    "Balance": [
      "决定计算前景遮罩时其余两通道的相对权重",
      "控制抑制背景溢色时的通道权重"
    ],
    "Size": "判断边缘时参考的邻域大小",
    "Strength": "抑制幕布反光残留颜色的程度",
    "Image": [
      "提供前景和待移除背景的原画面",
      "结合遮罩修整和溢色处理得到的透明前景"
    ]
  },
  "CompositorNodeKeyingScreen": {
    "Smoothness": "控制采样点之间底色变化的平滑程度"
  },
  "CompositorNodeLumaMatte": {
    "Minimum": "进入透明与保留之间过渡带的下界",
    "Maximum": "过渡带的上界，与下界一起决定过渡范围",
    "Image": [
      "提供各像素的亮度",
      "按亮度范围改变透明度后的图像"
    ]
  },
  "CompositorNodeBoxMask": {
    "Value": "形状内部写入的灰度或遮罩强度",
    "Position": "形状中心在画面中的位置",
    "Size": "形状横向和纵向的尺寸",
    "Mask": [
      "要与矩形合并的原遮罩",
      "根据合并方式加入或扣除矩形区域的遮罩"
    ]
  },
  "CompositorNodeEllipseMask": {
    "Value": "形状内部写入的灰度或遮罩强度",
    "Position": "形状中心在画面中的位置",
    "Size": "形状横向和纵向的尺寸",
    "Mask": [
      "要与椭圆合并的原遮罩",
      "根据合并方式加入或扣除椭圆区域的遮罩"
    ]
  },
  "CompositorNodeIDMask": {
    "Index": "只提取与该编号相符的区域"
  },
  "CompositorNodeTrackPos": {
    "X": "跟踪标记在图像中的水平位置",
    "Y": "跟踪标记在图像中的垂直位置"
  },
  "CompositorNodeScale": {
    "X": "水平方向的尺寸或倍率，由缩放模式决定",
    "Y": "垂直方向的尺寸或倍率，可与水平方向独立控制",
    "Image": [
      "提供原有画面和尺寸",
      "按目标大小或横纵比例重新采样后的图像"
    ]
  },
  "CompositorNodeTransform": {
    "X": "沿水平方向平移的距离",
    "Y": "沿垂直方向平移的距离",
    "Image": [
      "原始画面",
      "组合平移、旋转与缩放后的图像"
    ]
  },
  "CompositorNodeTranslate": {
    "X": "沿水平方向平移的距离",
    "Y": "沿垂直方向平移的距离",
    "Image": [
      "原始画面",
      "整体沿横纵方向移动后的图像，内容尺寸不变"
    ]
  },
  "CompositorNodeCrop": {
    "X": "裁剪区域的横向位置",
    "Y": "裁剪区域的纵向位置",
    "Image": [
      "提供取景前的完整画面",
      "只保留裁剪范围内内容的图像"
    ]
  },
  "CompositorNodeDisplace": {
    "Vector": "为每个像素提供横向与纵向的采样偏移，决定画面在哪里弯曲",
    "Image": [
      "提供待扭曲的画面",
      "每个位置按位移向量从不同位置重新取色的结果"
    ]
  },
  "CompositorNodeLensdist": {
    "Distortion": "控制画面边缘向外鼓起或向内收缩，直线会随之弯曲",
    "Image": [
      "未经本节点处理的原画面",
      "模拟镜头弯曲与颜色通道错位的图像"
    ]
  },
  "CompositorNodeNormalize": {
    "Value": [
      "要比较的灰度或深度数据",
      "输入最小值映射到 0，最大值映射到 1，中间按比例分布"
    ]
  },
  "CompositorNodeSplit": {
    "Factor": "控制两幅画面的分界位置",
    "Image": [
      "分界一侧的画面",
      "分界另一侧的画面",
      "并排显示两路内容的画面"
    ]
  },
  "CompositorNodeRelativeToPixel": {
    "Value": [
      "相对于图像尺寸的比例",
      "换算后的像素数量"
    ]
  },
  "CompositorNodeNormal": {
    "Normal": [
      "用于比较的方向",
      "指定的参考方向"
    ]
  },
  "TextureNodeHueSaturation": {
    "Hue": "改变颜色在色环上的位置，0.5 保持原色相",
    "Value": "整体缩放明度，1 保留原明度",
    "Color": [
      "提供纹理的原始颜色",
      "按权重调整色相、饱和度与明度后的纹理颜色"
    ]
  },
  "TextureNodeCurveRGB": {
    "Fac": "原结果与处理结果之间的混合量，0 保留原样，1 使用全部效果",
    "Color": [
      "提供纹理的原始颜色",
      "由曲线控制各通道强度后的颜色"
    ]
  },
  "TextureNodeValToRGB": {
    "Fac": "决定从色带的哪个位置取色，0 为最左端，1 为最右端",
    "Color": "由色标位置、颜色和插值方式共同决定的颜色",
    "Alpha": "该位置的透明度，来自色标各自的 Alpha"
  },
  "TextureNodeValToNor": {
    "Val": "作为表面高度读取的灰度值"
  },
  "TextureNodeBricks": {
    "Thickness": "砖块之间的缝隙宽度"
  },
  "TextureNodeChecker": {
    "Size": "控制单个纹理特征的尺寸，改变图案的疏密"
  },
  "TextureNodeTexClouds": {
    "Size": "控制单个纹理特征的尺寸，改变图案的疏密"
  },
  "TextureNodeTexDistNoise": {
    "Size": "控制单个纹理特征的尺寸，改变图案的疏密"
  },
  "TextureNodeTexMarble": {
    "Size": "控制单个纹理特征的尺寸，改变图案的疏密"
  },
  "TextureNodeTexMusgrave": {
    "Size": "控制单个纹理特征的尺寸，改变图案的疏密"
  },
  "TextureNodeTexStucci": {
    "Size": "控制单个纹理特征的尺寸，改变图案的疏密"
  },
  "TextureNodeTexVoronoi": {
    "Size": "控制单个纹理特征的尺寸，改变图案的疏密"
  },
  "TextureNodeTexWood": {
    "Size": "控制单个纹理特征的尺寸，改变图案的疏密"
  },
  "UV_WARP": {
    "轴向": "指定空间轴的变化如何影响 UV 的横纵坐标"
  },
  "VERTEX_WEIGHT_EDIT": {
    "顶点组": "指定将被改写权重的顶点组"
  },
  "VERTEX_WEIGHT_PROXIMITY": {
    "顶点组": "指定将被改写权重的顶点组",
    "目标": "用来测量距离的参考物体",
    "范围": "最近和最远距离决定权重变化的区间"
  },
  "GREASE_PENCIL_OPACITY": {
    "系数": "降低时让原笔画或填充更透明"
  },
  "GREASE_PENCIL_TIME": {
    "模式": "选择正常、反向、定格或循环等播放方式",
    "缩放": "改变源帧随时间推进的速率"
  },
  "GREASE_PENCIL_TEXTURE": {
    "缩放": "改变图案重复的疏密",
    "偏移": "移动纹理起点，不移动笔画本身"
  },
  "DECIMATE": {
    "模式": "选择折叠边、反细分或溶解近似共面的区域"
  },
  "MASK": {
    "模式": "按顶点组或骨骼决定哪些区域可见"
  },
  "MIRROR": {
    "轴向": "选定镜像平面的垂直方向"
  },
  "REMESH": {
    "模式": "决定用体素重建还是其他方式保留块面、锐边或光滑形状"
  },
  "SCREW": {
    "角度": "控制截面绕轴扫过的角度"
  },
  "SOLIDIFY": {
    "偏移": "决定厚度分布在原表面的哪一侧，零表示向两侧对称扩展"
  },
  "VOLUME_TO_MESH": {
    "阈值": "指定沿哪个密度值提取表面"
  },
  "WELD": {
    "模式": "决定是检查所有邻近点还是只检查连通的点"
  },
  "WIREFRAME": {
    "厚度": "决定沿原网格边生成的框条宽度",
    "偏移": "调整框条相对原表面的位置"
  },
  "GREASE_PENCIL_SIMPLIFY": {
    "模式": "决定按固定间隔、形状误差或距离等方式删减或重排笔画点"
  },
  "GREASE_PENCIL_ENVELOPE": {
    "模式": "选择包络形状如何转为变形、分段或填充效果"
  },
  "GREASE_PENCIL_OUTLINE": {
    "厚度": "沿原笔画外缘生成的轮廓线宽度"
  },
  "ARMATURE": {
    "顶点组": "用与骨骼同名的权重组决定各点受哪根骨骼影响"
  },
  "HOOK": {
    "目标": "提供牵引动作的物体或骨骼"
  },
  "SHRINKWRAP": {
    "目标": "指定顶点或笔画要附着的网格表面"
  },
  "SIMPLE_DEFORM": {
    "模式": "选择弯曲、扭转、拉伸或渐缩"
  },
  "WARP": {
    "起始与目标物体": "两者的相对位置与朝向决定局部形变"
  },
  "WAVE": {
    "宽度": "控制每个波峰横向覆盖的范围"
  },
  "GREASE_PENCIL_HOOK": {
    "目标": "提供牵引动作的物体或骨骼"
  },
  "GREASE_PENCIL_NOISE": {
    "强度": "让笔画的不透明度产生随机变化",
    "位置": "控制笔画点随机偏离原位置的幅度",
    "粗细": "控制线宽随机变化的幅度"
  },
  "GREASE_PENCIL_THICKNESS": {
    "厚度": "直接增加或减小线宽",
    "系数": "按比例统一改变原有宽度"
  },
  "GREASE_PENCIL_DASH": {
    "偏移": "沿笔画移动虚线的起点"
  },
  "GREASE_PENCIL_ARMATURE": {
    "顶点组": "用与骨骼同名的权重组决定各点受哪根骨骼影响"
  },
  "GREASE_PENCIL_SHRINKWRAP": {
    "目标": "指定顶点或笔画要附着的网格表面"
  },
  "COLLISION": {
    "厚度": "在表面外保留的接触距离，过大会使碰撞物看似悬空"
  },
  "PARTICLE_INSTANCE": {
    "源物体": "提供粒子系统的物体"
  },
  "SOFT_BODY": {
    "目标": "控制顶点向原始或动画位置回归的程度"
  },
  "SmoothByAngle": {
    "角度": "超过此夹角的相邻面之间保留硬折"
  },
  "GeometryNodeCaptureAttribute": {
    "Geometry": [
      "计算属性时所依据的几何",
      "携带已捕捉属性的几何，后续可在这条分支上读取它"
    ]
  },
  "GeometryNodeRemoveAttribute": {
    "Geometry": [
      "可能带有指定属性的几何",
      "移除了该名称对应数据的几何"
    ]
  },
  "GeometryNodeSetCurveNormal": {
    "Curve": [
      "提供路径及其控制点",
      "法线朝向已更新的曲线，影响沿线截面的朝向"
    ]
  },
  "GeometryNodeSetCurveRadius": {
    "Curve": [
      "要设定粗细的路径",
      "携带新半径的曲线，生成截面时决定各处粗细"
    ]
  },
  "GeometryNodeSetCurveTilt": {
    "Curve": [
      "要调整局部朝向的路径",
      "截面绕切线旋转后的曲线，路径位置不变"
    ]
  },
  "GeometryNodeSetCurveHandlePositions": {
    "Curve": [
      "带有贝塞尔控制柄的曲线",
      "控制柄移到新位置后的曲线，改变相邻段的弯曲方式"
    ]
  },
  "GeometryNodeCurveSetHandles": {
    "Curve": [
      "要改变控制柄约束的贝塞尔曲线",
      "具有新控制柄类型的曲线，影响切线如何衔接"
    ]
  },
  "GeometryNodeSetSplineCyclic": {
    "Geometry": [
      "包含开放或闭合样条的几何",
      "按选区连接或断开样条首尾后的几何"
    ]
  },
  "GeometryNodeSetSplineResolution": {
    "Geometry": [
      "包含待求值样条的几何",
      "以新密度计算曲线路径的几何，原控制点数不变"
    ]
  },
  "GeometryNodeCurveSplineType": {
    "Curve": [
      "原有样条及其控制点",
      "以目标样条类型表示的曲线，插值方式可能改变"
    ]
  },
  "GeometryNodeDeformCurvesOnSurface": {
    "Curves": [
      "绑定在表面上的原始曲线",
      "随表面变形而更新位置和方向的曲线"
    ]
  },
  "GeometryNodeResampleCurve": {
    "Curve": [
      "要沿长度重新取点的路径",
      "按采样间距或数量重新生成控制点的折线"
    ]
  },
  "GeometryNodeReverseCurve": {
    "Curve": [
      "提供原始起点和终点",
      "选中样条的点序反转，起点和终点对调"
    ]
  },
  "GeometryNodeSubdivideCurve": {
    "Curve": [
      "需要增加控制点的路径",
      "在原有点间插入新点的曲线"
    ]
  },
  "GeometryNodeTrimCurve": {
    "Curve": [
      "用于确定裁剪起止位置的完整路径",
      "选中样条仅保留起止位置之间的部分"
    ]
  },
  "GeometryNodeSetGreasePencilColor": {
    "Grease Pencil": [
      "提供要上色的笔画或填充",
      "写入新颜色和不透明度的蜡笔数据"
    ]
  },
  "GeometryNodeSetGreasePencilDepth": {
    "Grease Pencil": [
      "包含相互叠放的笔画",
      "使用新深度排序方式的笔画，影响遮挡关系"
    ]
  },
  "GeometryNodeSetGreasePencilSoftness": {
    "Grease Pencil": [
      "提供要调整边缘的笔画",
      "修改边缘过渡宽度后的笔画"
    ]
  },
  "GeometryNodeMergeLayers": {
    "Grease Pencil": [
      "提供多个独立图层",
      "合并所选图层后保留的笔画和图层"
    ]
  },
  "GeometryNodeSetGeometryName": {
    "Geometry": [
      "待命名的几何数据",
      "带新名称的几何，形状保持不变"
    ]
  },
  "GeometryNodeSetID": {
    "Geometry": [
      "提供待标识的元素",
      "带有指定 ID 的几何，可以按标识而非当前排列顺序引用元素"
    ]
  },
  "GeometryNodeBake": {
    "Geometry": [
      "需要缓存的上游计算结果",
      "有有效缓存时读出保存的几何，否则传递当前结果"
    ]
  },
  "GeometryNodeDeleteGeometry": {
    "Geometry": [
      "删除前的完整几何",
      "移除选中元素后剩下的部分"
    ]
  },
  "GeometryNodeDuplicateElements": {
    "Geometry": [
      "提供要复制的元素",
      "由选中元素的副本组成的几何"
    ]
  },
  "GeometryNodeSortElements": {
    "Geometry": [
      "提供原有元素和顺序",
      "依据权重重新排列编号后的几何，位置保持不变"
    ]
  },
  "GeometryNodeTransform": {
    "Geometry": [
      "整组需要变换的几何",
      "统一应用平移、旋转和缩放后的几何"
    ]
  },
  "GeometryNodeSplitToInstances": {
    "Group ID": [
      "分组依据，编号相同的元素归入同一组",
      "标明每个新实例来自哪个组"
    ]
  },
  "GeometryNodeRealizeInstances": {
    "Geometry": [
      "包含实例引用的几何",
      "所选实例已转换成可直接编辑的几何元素"
    ]
  },
  "GeometryNodeRotateInstances": {
    "Instances": [
      "提供已有的实例及朝向",
      "绕枢轴转动后的实例，源物体保持不变"
    ]
  },
  "GeometryNodeScaleInstances": {
    "Instances": [
      "提供实例及原始尺寸",
      "相对指定中心缩放后的实例，偏离中心时位置也会变化"
    ]
  },
  "GeometryNodeTranslateInstances": {
    "Instances": [
      "提供实例及原始位置",
      "按位移移动后的实例，旋转和比例不变"
    ]
  },
  "GeometryNodeSetInstanceTransform": {
    "Instances": [
      "提供要修改的实例",
      "使用新变换矩阵的实例"
    ]
  },
  "GeometryNodeReplaceMaterial": {
    "Geometry": [
      "带有原材质分配的几何",
      "旧材质被替换为新材质，其他材质保留"
    ]
  },
  "GeometryNodeSetMaterial": {
    "Geometry": [
      "提供要分配材质的元素",
      "所选部分使用指定材质的几何"
    ]
  },
  "GeometryNodeSetMaterialIndex": {
    "Geometry": [
      "包含材质槽的几何",
      "所选元素指向新材质槽的几何"
    ]
  },
  "GeometryNodeSetMeshNormal": {
    "Mesh": [
      "提供需要计算法线的网格",
      "法线或锐边标记更新后的网格，顶点位置不变"
    ]
  },
  "GeometryNodeSetShadeSmooth": {
    "Geometry": [
      "提供表面和原有着色状态",
      "改用平滑或平直着色的几何，网格密度不变"
    ]
  },
  "GeometryNodeToolSetFaceSet": {
    "Mesh": [
      "提供待分组的面",
      "记录了面组编号的网格，便于按组选择"
    ]
  },
  "GeometryNodeFlipFaces": {
    "Mesh": [
      "提供原有面朝向",
      "所选面的顶点顺序颠倒，正反面随之互换"
    ]
  },
  "GeometryNodeScaleElements": {
    "Geometry": [
      "提供需要改变尺寸的面或边",
      "元素围绕各自中心或连通区域中心缩放后的几何"
    ]
  },
  "GeometryNodeSplitEdges": {
    "Mesh": [
      "原本沿边相连的面",
      "沿选中边断开连接的网格，重合的点可以独立移动"
    ]
  },
  "GeometryNodeSubdivideMesh": {
    "Mesh": [
      "待细分的原始网格",
      "增加顶点与面的网格，原有平面轮廓保留"
    ]
  },
  "GeometryNodeSubdivisionSurface": {
    "Mesh": [
      "决定整体形状的控制网格",
      "根据细分等级和折痕计算出的平滑网格"
    ]
  },
  "GeometryNodeTriangulate": {
    "Mesh": [
      "包含四边形或多边形面的网格",
      "将所选面拆成三角形后的网格"
    ]
  },
  "GeometryNodeWarning": {
    "Show": [
      "决定是否触发消息的条件",
      "传递该判断结果，供其他节点继续使用"
    ]
  },
  "GeometryNodeSetPointRadius": {
    "Points": [
      "提供需要设置半径的点",
      "带新半径的点，点中心位置不变"
    ]
  },
  "FunctionNodeReplaceString": {
    "String": [
      "待查找的原文",
      "将匹配片段替换为新内容后的文本"
    ]
  },
  "FunctionNodeRotateEuler": {
    "Rotation": [
      "叠加旋转之前的朝向",
      "按指定空间和顺序组合后的欧拉旋转"
    ]
  },
  "FunctionNodeInvertRotation": {
    "Rotation": [
      "要抵消的原旋转",
      "能将原旋转还原的反向旋转"
    ]
  },
  "FunctionNodeRotateRotation": {
    "Rotation": [
      "起始朝向",
      "在起始朝向上叠加第二次旋转后的朝向"
    ]
  },
  "FunctionNodeRotateVector": {
    "Vector": [
      "需要改变朝向的向量",
      "旋转后的向量，长度保持不变"
    ]
  },
  "FunctionNodeInvertMatrix": {
    "Matrix": [
      "原始变换矩阵",
      "能撤销原变换的逆矩阵，矩阵不可逆时需检查可逆性输出"
    ]
  },
  "FunctionNodeTransformDirection": {
    "Direction": [
      "原始方向向量",
      "受矩阵的旋转和缩放影响的方向，忽略平移"
    ]
  },
  "FunctionNodeTransposeMatrix": {
    "Matrix": [
      "待交换行和列的矩阵",
      "原矩阵的第几行就成为结果的第几列"
    ]
  },
  "ShaderNodeFloatCurve": {
    "Value": [
      "用作曲线横坐标的原始数值",
      "按曲线纵坐标映射、再按权重混合后的数值"
    ]
  },
  "GeometryNodeUVPackIslands": {
    "UV": [
      "提供原来的二维展开坐标",
      "各岛重新排列后的坐标，三维网格位置保持不变"
    ]
  },
  "ShaderNodeVectorRotate": {
    "Vector": [
      "需要绕中心旋转的位置或向量",
      "绕指定中心和转轴转动后的坐标"
    ]
  },
  "ShaderNodeBrightContrast": {
    "Color": [
      "提供原始颜色和明暗",
      "整体亮度和明暗差异调整后的颜色"
    ]
  },
  "ShaderNodeVectorTransform": {
    "Vector": [
      "在起始坐标系中表示的点、方向或法线",
      "同一几何量在目标坐标系中的分量"
    ]
  },
  "CompositorNodePremulKey": {
    "Image": [
      "携带透明度的原始图像",
      "在直通与预乘表示之间转换的图像，改变 RGB 是否已乘 Alpha"
    ]
  },
  "CompositorNodeConvertColorSpace": {
    "Image": [
      "用源色彩空间编码的画面",
      "转换到目标色彩空间的像素值"
    ]
  },
  "CompositorNodeBrightContrast": {
    "Image": [
      "原始明暗分布",
      "整体亮度和明暗差异调整后的画面"
    ]
  },
  "CompositorNodeExposure": {
    "Image": [
      "提供场景中的线性颜色值",
      "按曝光档数统一缩放亮度后的图像，每增加一档数值翻倍"
    ]
  },
  "CompositorNodeTonemap": {
    "Image": [
      "含有大范围亮度变化的图像",
      "将高动态范围压缩到较小显示范围的画面"
    ]
  },
  "CompositorNodePosterize": {
    "Image": [
      "具有连续色调变化的画面",
      "每个颜色通道只保留有限层级的画面"
    ]
  },
  "CompositorNodeDistanceMatte": {
    "Image": [
      "要与键色比较的素材",
      "根据颜色距离生成透明过渡后的图像"
    ]
  },
  "CompositorNodeCryptomatteV2": {
    "Image": [
      "提供要保留的原画面颜色",
      "用所选对象或材质的遮罩分离出的图像"
    ]
  },
  "CompositorNodeCryptomatte": {
    "Image": [
      "与旧版 Crypto 通道对应的原图",
      "按所选标识分离出的图像"
    ]
  },
  "CompositorNodePlaneTrackDeform": {
    "Image": [
      "要贴合跟踪平面的画面",
      "四角跟随跟踪平面移动和变形的图像"
    ]
  },
  "CompositorNodeStabilize": {
    "Image": [
      "包含镜头抖动的源画面",
      "按跟踪数据补偿运动或反向应用运动的图像"
    ]
  },
  "CompositorNodeRotate": {
    "Image": [
      "提供待旋转的画面",
      "围绕画面中心旋转后的图像"
    ]
  },
  "CompositorNodeCornerPin": {
    "Image": [
      "提供四个原始角点和内部图案",
      "四角分别对齐目标点后产生透视变形的画面"
    ]
  },
  "CompositorNodeFlip": {
    "Image": [
      "提供原来的像素排列",
      "左右或上下镜像翻转后的图像"
    ]
  },
  "CompositorNodeMapUV": {
    "Image": [
      "按 UV 坐标从中读取颜色的源图",
      "把源图贴到 UV 通道指定的位置后得到的画面"
    ]
  },
  "CompositorNodeMovieDistortion": {
    "Image": [
      "要匹配实拍镜头的图像",
      "按镜头标定数据增加或消除畸变的画面"
    ]
  },
  "TextureNodeInvert": {
    "Color": [
      "提供纹理取样得到的原色",
      "各颜色通道反相后的颜色"
    ]
  },
  "TextureNodeMath": {
    "Value": [
      "参与运算的第一个纹理值",
      "二元运算使用的第二个纹理值",
      "在当前取样位置计算出的标量"
    ]
  },
  "TextureNodeAt": {
    "Texture": [
      "提供可按位置读取的纹理",
      "使用新坐标取样得到的纹理"
    ]
  },
  "TextureNodeRotate": {
    "Color": [
      "提供原纹理图案",
      "旋转取样坐标后读取的颜色"
    ]
  },
  "TextureNodeScale": {
    "Color": [
      "提供原纹理图案",
      "按各轴倍率缩放取样坐标后读取的颜色"
    ]
  },
  "TextureNodeTranslate": {
    "Color": [
      "提供原纹理图案",
      "将取样坐标平移后读取的颜色"
    ]
  },
  "ShaderNodeTangent": {
    "Tangent": "沿表面延伸、与法线垂直的方向，可用于确定各向异性的朝向"
  }
};

const operations = {
  "FunctionNodeBitMath": {
    "And": "只保留两个整数在同一位都为 1 的位。",
    "Or": "同一位只要有一个为 1 就保留。",
    "Exclusive Or": "同一位不同时为 1，相同时为 0。",
    "Not": "把每一位的 0 和 1 对调。",
    "Shift": "把二进制位向左或右移动，移出范围的位被舍弃。",
    "Rotate": "移动二进制位时，把移出去的位从另一端补回。"
  },
  "FunctionNodeBooleanMath": {
    "And": "两个条件同时成立才为真，对应选区交集。",
    "Or": "任一条件成立即为真，对应选区并集。",
    "Not": "把真和假对调，得到原选区的补集。",
    "Not And": "仅当两个条件同时成立时为假。",
    "Nor": "仅当两个条件都不成立时为真。",
    "Equal": "两项状态相同时为真，包括同时为假。",
    "Not Equal": "仅保留恰好满足一个条件的部分。",
    "Imply": "仅当第一项为真且第二项为假时为假。",
    "Subtract": "保留第一项中没有被第二项选中的部分。"
  },
  "FunctionNodeIntegerMath": {
    "Add": "合并两个整数数量。",
    "Subtract": "从第一项扣除第二项，保留差的正负。",
    "Multiply": "计算两个整数的乘积。",
    "Divide": "将商的小数部分去掉，向零取整。",
    "Multiply Add": "先乘两项再加第三项，常用于编号分组与偏移。",
    "Absolute": "保留大小并去掉负号。",
    "Negate": "交换正负号，零保持不变。",
    "Power": "将第一项提升到第二项指定的幂。",
    "Minimum": "保留较小值，可限制最大数量。",
    "Maximum": "保留较大值，可保证最低数量。",
    "Sign": "只保留正负或零的状态。",
    "Divide Round": "将商舍入到最接近的整数。",
    "Divide Floor": "将商向负无穷取整。",
    "Divide Ceiling": "将商向正无穷取整，未满一组的余量也计作一组。",
    "Floored Modulo": "先把商向下取整再求余数，正周期下结果非负。",
    "Modulo": "先把商向零取整再求余数，负输入可能保留负余数。",
    "Greatest Common Divisor": "求能同时整除两个数的最大正整数。",
    "Least Common Multiple": "求两个周期再次对齐的最短公共周期。"
  },
  "FunctionNodeCompare": {
    "Less Than": "只保留 A 比 B 小的项，不含边界。",
    "Less Than or Equal": "保留 A 比 B 小或相等的项，包含边界。",
    "Greater Than": "只保留 A 比 B 大的项，不含边界。",
    "Greater Than or Equal": "保留 A 比 B 大或相等的项，包含边界。",
    "Equal": "判断两项是否相同。支持误差的类型可用容差吸收微小偏差。",
    "Not Equal": "判断两项是否不同。设置容差后只保留超出容差的差异。",
    "Brighter": "比较颜色的整体亮度，A 比 B 亮时为真。",
    "Darker": "比较颜色的整体亮度，A 比 B 暗时为真。"
  },
  "ShaderNodeMath": {
    "Add": "把两个数相加，可叠加影响或整体抬高基准。",
    "Subtract": "从第一项中扣除第二项，得到有正负的差值。",
    "Multiply": "按比例放大、减弱或反转一个量。与遮罩相乘可以只保留指定区域。",
    "Divide": "计算第一项相对于第二项的倍数，可把绝对量换成比例。",
    "Multiply Add": "把第一项乘第二项后加第三项，同时控制倍率和基准。",
    "Power": "以第一项为底、第二项为指数，改变数值增长的快慢。",
    "Logarithm": "求底数需要取几次幂才能得到输入值，将倍数差换成加法差。",
    "Square Root": "求非负数的平方根，压缩大值之间的间隔。",
    "Inverse Square Root": "取平方根的倒数，数值越接近零，正值的结果越大。",
    "Absolute": "去掉正负号，仅保留数值离零有多远。",
    "Exponent": "计算 e 的输入次幂，可描述连续增长或衰减。",
    "Minimum": "取两数中较小的值，可把变化限制在上限以下。",
    "Maximum": "取两数中较大的值，可让数值不低于指定下限。",
    "Less Than": "第一项小于第二项时输出 1，否则输出 0。",
    "Greater Than": "第一项大于第二项时输出 1，否则输出 0。",
    "Sign": "把负数、零、正数分别映射到 −1、0、1。",
    "Compare": "两数相差不超过允许误差时输出 1，否则输出 0。",
    "Smooth Minimum": "接近较小值，但在两数接近时平滑过渡，减轻硬折角。",
    "Smooth Maximum": "接近较大值，但在两数接近时平滑过渡，减轻硬折角。",
    "Round": "取最接近的整数，适合把连续值分成离散档位。",
    "Floor": "向负无穷取整，负的小数会走向更小的整数。",
    "Ceil": "向正无穷取整，正的小数会走向更大的整数。",
    "Truncate": "去掉小数部分，向零靠拢。",
    "Fraction": "减去向下取整后的整数，输出在 0 到 1 之间循环的值，不含 1。",
    "Truncated Modulo": "商向零取整后求余数，非零余数与被除数同号。",
    "Floored Modulo": "商向下取整后求余数，正周期下负输入也会回到非负区间。",
    "Wrap": "超过区间末端时从起点继续，低于起点时从末端继续。",
    "Snap": "按指定的正步长向下对齐到整数倍，形成阶梯变化。",
    "Ping-Pong": "在零与指定上限之间往返，碰到边界就反向。",
    "Sine": "把弧度变成周期起伏值，零角时从 0 开始上升。",
    "Cosine": "把弧度变成周期起伏值，零角时从 1 开始。",
    "Tangent": "计算正弦与余弦的比值，可由方向角求斜率。",
    "Arcsine": "由正弦值反求弧度，主值在 −π/2 到 π/2 之间。",
    "Arccosine": "由余弦值反求弧度，主值在 0 到 π 之间。",
    "Arctangent": "由斜率求角度，不能单独区分相反的两个方向。",
    "Arctan2": "用两个带符号的分量求方向角，能区分四个象限。",
    "Hyperbolic Sine": "计算双曲正弦，正负两侧对称反向，绝对值随距离迅速增长。",
    "Hyperbolic Cosine": "计算双曲余弦，在零点取最小值 1，向两侧对称增长。",
    "Hyperbolic Tangent": "平滑压缩大幅度的正负输入，结果逐渐接近 1 或 −1。",
    "To Radians": "把角度值换成弧度，用于三角函数或旋转计算。",
    "To Degrees": "把弧度换成角度值，便于阅读和显示。"
  },
  "ShaderNodeVectorMath": {
    "Add": "对应分量相加。位置加位移得到新位置，两个位移相加得到合位移。",
    "Subtract": "逐分量计算 A − B。两个位置相减得到从 B 指向 A 的位移。把一个位置当作新原点时，差值表示另一个位置相对它的坐标。",
    "Multiply": "各分量分别相乘。每个轴可以有独立的倍率，负数反转该轴的方向，零消除该轴的分量。用于颜色时可分别调节红、绿、蓝。",
    "Divide": "将 A 的每个分量除以 B 的对应分量，可将不同轴的量换到各自的尺度。",
    "Multiply Add": "逐分量先乘再加，即 A × B + C。B 调整变化幅度，C 调整整体基准。",
    "Cross Product": "得到同时垂直于两个输入的向量。交换输入会反向，平行时结果为零向量。",
    "Project": "只保留 A 沿 B 方向的部分，去掉垂直于 B 的部分。",
    "Reflect": "以第二个向量作为表面法线，得到入射方向经镜面反射后的方向。",
    "Refract": "由入射方向、界面法线和折射率比求折射方向。发生全反射时返回零向量。",
    "Faceforward": "根据参考法线与入射方向的点积，在原向量和反向量之间选择，使朝向保持一致。",
    "Dot Product": "得到一个数，衡量两向量在同一方向上的重合程度。单位向量同向为 1，垂直为 0，反向为 −1。",
    "Distance": "输出两点之间的直线距离，等于 A − B 的长度，不保留方向。",
    "Length": "输出向量本身的大小。若输入是位置，结果就是它到坐标原点的距离。",
    "Scale": "用同一个数乘三个分量，统一改变长度。正倍率保留方向，负倍率反向，零使向量归零。",
    "Normalize": "保留方向，把非零向量的长度变为 1。这样方向与大小就可以分开控制。",
    "Absolute": "对各分量分别取绝对值，把坐标负半轴折到正半轴。",
    "Power": "用第二个向量的各分量作为指数，对第一组分量分别做幂运算。",
    "Sign": "分别把负、零、正分量变成 −1、0、1，仅保留各轴的符号。",
    "Minimum": "每一轴取两个输入中较小的分量。第二个输入可作为逐轴上限，超过上限的差异将消失。它不比较两个向量的总长度。",
    "Maximum": "每一轴取两个输入中较大的分量。第二个输入可作为逐轴下限。",
    "Floor": "各分量向下取整，得到不大于原值的最大整数，可将连续坐标分入网格。",
    "Ceil": "各分量向上取整，得到不小于原值的最小整数。",
    "Fraction": "每个分量减去向下取整后的值，保留其在当前单位区间内的位置。",
    "Modulo": "各轴分别取余，使坐标按各自周期重复。负输入的余数可能为负。",
    "Wrap": "各轴超出上下界后从区间另一头继续，保持周期连续重复。",
    "Snap": "对每个轴按指定步长向下对齐，让连续移动变成离散步进。",
    "Sine": "分别对各分量求正弦，得到在 −1 与 1 之间平滑重复的变化。角度以弧度表示。",
    "Cosine": "分别对各分量求余弦。与正弦同周期，但起始相位相差四分之一周期。",
    "Tangent": "分别对各分量求正切。靠近奇数倍的 π/2 时数值会急剧变化。"
  }
};

function element(tag,cls,text) {
  const node=document.createElement(tag);
  node.className=cls;
  if(text) node.textContent=text;
  return node;
}

const unary = new Set(['Not','Absolute','Normalize','Length','Sign','Floor','Ceil','Fraction','Sine','Cosine','Tangent','Round','Truncate','Square Root','Inverse Square Root','Exponent','Arcsine','Arccosine','Arctangent','Hyperbolic Sine','Hyperbolic Cosine','Hyperbolic Tangent','To Radians','To Degrees','Negate']);
const triple = new Set(['Multiply Add','Refract','Faceforward','Wrap','Compare','Smooth Minimum','Smooth Maximum']);

function operationPorts(entry,op) {
  const vector=entry.id==='ShaderNodeVectorMath';
  const bool=entry.id==='FunctionNodeBooleanMath';
  const compare=entry.id==='FunctionNodeCompare';
  const bit=entry.id==='FunctionNodeBitMath';
  const type=vector?'Vector':bool?'Boolean':'Value';
  let out=compare?'Result':vector&&['Distance','Length','Dot Product'].includes(op)?'Value':type;
  const count=unary.has(op)?1:triple.has(op)?3:2;
  const names=Array(count).fill(type);
  if(bit||compare) { names[0]='A'; if(count===2) names[1]=['Shift','Rotate'].includes(op)?'Shift':'B'; }
  if(vector && op==='Scale') names[1]='Scale';
  if(vector && op==='Refract') names[2]='Scale';
  if(compare && ['Equal','Not Equal'].includes(op)) names.push('Epsilon');
  const meanings={
    Add:vector?['起始位置或第一段位移','叠加到各分量上的位移或增量']:['原始数值','要叠加的增量'],
    Length:['要测量大小的向量'],
    Modulo:['待求余的量','除数，决定重复周期'],
    'Truncated Modulo':['待求余的数','除数，决定重复周期'],
    'Floored Modulo':['待求余的数','除数，决定重复周期'],
    'Ping-Pong':['持续变化的量','往返区间的上界'],
    Scale:['被缩放的向量','统一乘在所有分量上的倍数'],
    Normalize:['只需要保留方向的向量'],
    Distance:['第一个位置','第二个位置'],
    Subtract:bool?['原始条件','需要排除的条件']:['被减数或终点','减去的基准或起点'],
    Multiply:vector?['待调整的向量','各轴分别使用的倍率']:['被缩放的数值','缩放倍率'],
    'Multiply Add':['原始量','乘数','最后叠加的偏移'],
    Divide:['被除数','除数，避免为零'],
    Minimum:['待限制的量','与第一项比较的上限'],
    Maximum:['待限制的量','与第一项比较的下限'],
    Power:['底数','指数'],
    Logarithm:['真数','对数的底数'],
    Project:['待分解的向量','要保留的方向'],
    Reflect:['入射方向','界面的法线方向'],
    Refract:['入射方向','界面的法线方向','入射介质与透射介质的折射率之比'],
    Faceforward:['待调整朝向的向量','用来判断的入射方向','与入射方向比较的参考法线'],
    'Dot Product':['第一个向量','与第一项比较方向和长度的向量'],
    'Cross Product':['决定平面的第一条方向','第二条方向，顺序决定法向正反'],
    'Smooth Minimum':['第一项','第二项','两项接近时的平滑过渡范围'],
    'Smooth Maximum':['第一项','第二项','两项接近时的平滑过渡范围'],
    Compare:['参与比较的第一项','参与比较的第二项','允许的绝对误差'],
    Wrap:['要循环的量','循环区间的上界','循环区间的下界'],
    Snap:['待对齐的量','步长，控制相邻档位的间距'],
    Arctan2:['纵向分量 Y','横向分量 X'],
    Shift:['待移动的整数位串','带方向的位移数量'],
    Rotate:['待循环移动的整数位串','带方向的位移数量']
  };
  const labels=meanings[op] || (count===1?['参与运算的原始值']:['第一项','第二项','浮点比较允许的误差，是否显示取决于数据类型']);
  const result=out==='Vector'?'计算后的向量':bool||compare?'条件是否成立':vector?'运算得到的单个标量':'运算得到的数值';
  return [names.map((name,i)=>[name,labels[i]]),[[out,result]]];
}

function list(title,items) {
  const section=element('section','dict-parts');
  section.append(element('h4','',title));
  const dl=element('dl','');
  const seen=new Map();
  for(const [name,meaning] of items) {
    const n=(seen.get(name)||0)+1;
    seen.set(name,n);
    const label=items.filter(item=>item[0]===name).length>1 ? name+' '+n : name;
    dl.append(element('dt','',label),element('dd','',meaning));
  }
  section.append(dl);
  return section;
}

export function portRows(entry) {
  const local=overrides[entry.id] || {};
  const seen=new Map();
  const labels=entry.controls ? controls : sockets;
  return (entry.controls?[entry.controls]:entry.sockets||[]).map((names,side)=>names.map(name=>{
    const n=seen.get(name)||0;
    seen.set(name,n+1);
    const hint=local[name];
    const role=Array.isArray(hint)?hint[n]:hint;
    return [name,role||labels[name]];
  }));
}

const overviews = {
  ShaderNodeVectorMath: [
    [['Vector','每个向量包含 X、Y、Z 三个分量。位置描述在哪里，位移描述向哪边移动多远，方向只关心朝向。运算方式决定需要一到三个向量。'],['Scale','缩放时是统一倍率，折射时是两侧介质的折射率之比。只在需要单个数值时出现。']],
    [['Vector','加减、投影、反射等运算保留三个分量，结果可以继续作为位置、位移或方向使用。'],['Value','长度、距离和点积把分量合成一个数。长度衡量一个向量的大小，距离衡量两点相隔多远，点积反映方向和大小的关系。']]
  ],
  ShaderNodeMath: [
    [['Value','基础运算处理一个或两个数。乘加、区间循环和平滑比较还需要第三个数。输入的顺序会影响减法、除法和大小判断。']],
    [['Value','返回计算值。比较的结果为 0 或 1，可当作开关。启用 Clamp 会把输出限制在 0 到 1。']]
  ],
  FunctionNodeBitMath: [
    [['A','按二进制位读取的整数。每一位都可独立表示一种状态。'],['B / Shift','逻辑运算逐位比较第二个整数，移动运算则读取移动位数。']],
    [['Value','把结果的各个位重新合成一个整数。']]
  ],
  FunctionNodeBooleanMath: [
    [['Boolean','每路输入都是一个真或假条件。取反只需要一路，交集、并集和排除等运算需要两路。']],
    [['Boolean','组合后的判断结果。接到 Selection 时，真表示选中该元素。']]
  ],
  FunctionNodeIntegerMath: [
    [['Value','用整数表示个数、索引或周期。运算方式决定后续输入是增量、倍率、除数还是另一组数。']],
    [['Value','返回整数。除法决定保留多少整组，取余决定组内的位置，最大公约数与最小公倍数描述周期之间的关系。']]
  ],
  FunctionNodeCompare: [
    [['A / B','左侧是被比较的量，右侧是参照量。数据类型决定比较的是数值、颜色亮度还是向量关系。'],['Epsilon','允许两项存在多大差异仍视为相等。仅部分数据类型和相等判断使用。']],
    [['Result','关系成立时为真，否则为假。这个判断可以控制选区或决定后续采用哪个分支。']]
  ]
};
const normalize=s=>s.toLowerCase().replace(/[^a-z0-9\u3400-\u9fff]/g,'');
export function explain(container,entry,term='') {
  const wrap=element('div','dict-guide');
  const parts=element('div','dict-sections');
  function render(rows) {
    parts.replaceChildren();
    rows.forEach((items,i)=>{
      if(items.length) parts.append(list(entry.controls?'主要参数':i?'输出 · Output':'输入 · Input',items));
    });
  }
  if(entry.modes) {
    const label=element('label','dict-mode','运算方式 · '+entry.modes.length+' 种');
    const select=element('select','');
    select.add(new Option('概览 · 输入与输出',''));
    const note=element('p','dict-op');
    note.setAttribute('aria-live','polite');
    const tokens=term.trim().split(/\s+/).map(normalize).filter(Boolean);
    let match='';
    for(const mode of entry.modes) {
      const [op,zh]=mode.split(' · ');
      select.add(new Option(mode,op));
      if([op,zh].some(t=>[normalize(term),...tokens].includes(normalize(t)))) match=op;
    }
    // A phrase such as "Multiply Add" takes priority over its individual words.
    const exact=entry.modes.find(m=>m.split(' · ').some(t=>normalize(t)===normalize(term)));
    if(exact) match=exact.split(' · ')[0];
    if(match) select.value=match;
    const change=()=>{
      note.hidden=!select.value;
      note.textContent=operations[entry.id][select.value]||'';
      render(select.value ? operationPorts(entry,select.value) : overviews[entry.id]);
    };
    select.addEventListener('change',change);
    label.append(select);
    wrap.append(label,note);
    change();
  } else render(portRows(entry));
  if(entry.tip) wrap.append(element('p','dict-note',entry.tip));
  wrap.append(parts);
  if(entry.modes) {
    const all=element('details','dict-all');
    all.append(element('summary','','对照全部 '+entry.modes.length+' 种运算'));
    const rows=entry.modes.map(mode=>[mode,operations[entry.id][mode.split(' · ')[0]]]);
    all.append(list('运算含义',rows));
    wrap.append(all);
  }
  container.append(wrap);
}
