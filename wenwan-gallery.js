(() => {
  const ORIGIN_NOTE = '产区配图展示常见搭配，不能凭外观判定矿源。';
  const ALL = 'all';

  // [slug, name, lead, [[filter, [[title, text], ...]], ...]]
  const DATA = [
    ['turquoise', '绿松石', '先比蓝与绿之间的过渡，再顺着铁线看它怎样分岔、结网。', [
      ['颜色', [
        ['天蓝', '明亮清透的蓝铺开在石面上，像晴天高处的天空。底色匀净，几乎不见深色纹路打扰。'],
        ['深蓝', '蓝色往深处沉了一层，显得更浓更稳。与前一幅并看，最容易分辨两者的明暗差别。'],
        ['苹果绿', '绿色里带着一点黄调，清新得像青苹果皮。它让人看到绿松石的色域并不止于蓝。'],
      ]],
      ['纹样', [
        ['枝状铁线', '深色细线从主干向外分出枝杈，走向舒展。沿着分岔处细看，线条有粗有细，末端渐渐收尖。'],
        ['网状铁线', '细密的深色线条彼此交接，把底色围成一格格小块。格子大小不一，连起来像一张铺开的网。'],
        ['褐色围岩', '成片的褐色岩石与蓝绿色石料挨在一起，交界处起伏不齐。可以留意两种颜色各自占了多少面积。'],
      ]],
      ['器形', [
        ['原石', '未经琢磨的石块保留着不规则的轮廓和粗糙表面。蓝绿色从石体间露出来，与周围的岩石相互嵌合。'],
        ['平安扣', '扁圆的环身中间开一个圆孔，内外两圈彼此呼应。视线绕着环面走一圈，看弧面是否圆润匀称。'],
        ['莲花雕件', '花瓣一层层向外舒展，瓣尖微微收拢。瓣与瓣交叠处的凹槽留住阴影，让花形有了前后层次。'],
      ]],
      ['产地', [
        ['湖北·竹山', '湖北十堰的竹山绿松石是地理标志产品，当地绿松石常被琢成珠串。这里用蓝绿色桶珠示意这种搭配，可以看看珠身中段微鼓的弧线。'],
        ['伊朗·内沙布尔', '伊朗东北部的内沙布尔是历史悠久的绿松石产地，“波斯蓝”如今也常被当作色名，并不能保证产地。图中以深蓝蛋面配印花布，弧面上的蓝色与布面花纹相互映衬。'],
        ['美国·亚利桑那', '美国亚利桑那州的金曼一带是知名的绿松石矿区，当地首饰常把绿松石与银器搭配。这幅配图里，带网纹的石面嵌在银镯上，冷亮的金属衬出细密纹路。'],
      ]],
    ]],
    ['nanhong', '南红', '留意红色偏橙还是偏粉，以及红与白在石中怎样缠绕。', [
      ['色调', [
        ['柿子红', '红色里透出暖暖的橙调，像熟透的柿子。色感饱满而温和，是南红里很有辨识度的一种红。'],
        ['锦红', '这是一种端正浓郁的红，少了橙味，多了几分沉稳。与柿子红对照着看，冷暖之别更清楚。'],
        ['樱桃红', '红中泛着粉意，整体显得轻盈水润。光线透进去的地方，颜色会显得更柔和。'],
      ]],
      ['纹饰', [
        ['冰飘红', '几缕红色浮在清透的底子里，边缘渐渐晕开。留白的部分让这些红显得像在飘动。'],
        ['红白缠丝', '红色与白色的细带相间排列，顺着走势弯转。顺着其中一条带子看下去，能体会缠丝的节奏。'],
        ['牡丹雕件', '宽大的牡丹花瓣层层翻卷，边缘带着起伏。花心与外瓣之间的深浅，撑起了整朵花的体积。'],
      ]],
    ]],
    ['hetian-jade', '和田玉', '看玉肉的温润光泽，也看皮色、糖色与墨色落在何处。', [
      ['玉色', [
        ['白玉留皮', '白色玉肉之外特意留下一片皮色，两种颜色在边界处相接。皮色的位置往往决定了整件作品的构图。'],
        ['青白玉镯', '白中带一点淡青，镯身圆转流畅。沿镯圈看那道柔和的高光，能感到玉质的细腻。'],
        ['碧玉', '沉静的绿色是碧玉最直观的特征。细看底色里细小的深浅变化，比只看整体更有意思。'],
      ]],
      ['纹饰', [
        ['糖白', '糖褐色与白色共处一体，交界处有一段自然的过渡。可以比较两色的比例和分界的走向。'],
        ['墨纹', '墨色在浅色玉地上散开，浓淡像落在纸上的水墨。聚拢处与疏散处形成了疏密对比。'],
        ['双鱼透雕', '两条鱼相互呼应，鱼身周围被镂空穿透。透过空隙看背景，鱼鳍和尾部的线条格外清楚。'],
      ]],
    ]],
    ['jadeite', '翡翠', '把颜色和通透感分开看，再观察色块怎样在底子里晕散。', [
      ['色调', [
        ['冰透无色', '几乎没有颜色，光可以穿过石体，像一块冰。内部细微的纹理和边缘的反光因此更显眼。'],
        ['翠绿', '鲜亮的绿色饱满而有生气。留意颜色浓处与浅处的过渡，能看出绿意的层次。'],
        ['紫罗兰', '柔和的紫色带着一点朦胧感。这种淡雅的色调在光线变化时，浓淡观感也会跟着改变。'],
      ]],
      ['色彩分布', [
        ['飘花', '色花零星浮在浅淡的底子上，形状不规则。色与底之间留出的空处，让画面显得轻巧。'],
        ['黄翡叶片', '暖黄色铺在一片叶子上，叶脉从中线向两侧伸展。叶缘较薄的地方，颜色看起来更透亮。'],
        ['春带彩', '紫色与绿色出现在同一块料上，行内把紫色叫作春、绿色叫作彩。两色相遇的地方最耐看。'],
      ]],
    ]],
    ['beeswax', '蜜蜡', '从奶白看到蜜糖黄，再找找蜡质里流动的纹理。', [
      ['色调', [
        ['奶白', '柔和的乳白色带着蜡质的温吞光泽，不刺眼。表面细微的明暗让这份白并不单调。'],
        ['柠檬黄', '清亮偏浅的黄色，像柠檬皮那样明快。放在奶白与蜜糖黄之间，正好看出色阶的变化。'],
        ['蜜糖黄', '黄色更深更暖，接近浓稠的蜂蜜。整体色感醇厚，带着温润的光。'],
      ]],
      ['肌理与工艺', [
        ['金绞蜜', '透明的部分与不透明的蜜色绞缠在一起，形成流动的纹路。两种质地的交界最值得细看。'],
        ['冰裂纹桶珠', '桶形珠身上布着细碎的裂纹，像冰面开片。裂纹在光下闪动，与圆润的外形形成对照。'],
        ['菊花雕件', '细长的花瓣从花心向外放射，排列紧密。瓣间的细缝投下浅影，勾出每一片花瓣。'],
      ]],
    ]],
    ['amber', '琥珀', '迎着光看琥珀的底色，再找藏在里面的小东西。', [
      ['色调', [
        ['金黄', '通透的金黄色像含着一束阳光。光穿过的地方更亮，边缘则略深一些。'],
        ['干邑色', '颜色介于橙与棕之间，像杯中的干邑。比起金黄，它显得更醇、更沉静。'],
        ['酒红', '深沉的红色里透着光，厚处近暗，薄处泛亮。这种明暗差让红色有了深度。'],
      ]],
      ['内外细节', [
        ['虫珀', '一只小虫被封存在透明的琥珀里。凑近看虫体的轮廓和细足，周围的通透底色把它衬得很清楚。'],
        ['碎面与气泡', '内部的碎裂面映出片状闪光，细小气泡散布其间。两者一扁一圆，在光下各有不同的反光。'],
        ['带皮开窗', '粗糙的外皮上磨开一小块窗口，露出里面的颜色与质地。外皮的哑和窗口的亮对比鲜明。'],
      ]],
    ]],
    ['pearl', '珍珠', '先找珠面上那一点高光，再看高光周围泛起的伴色。', [
      ['珠光', [
        ['粉白', '白色珠体上浮着一层淡淡的粉。高光边缘那圈柔光，最能看出珍珠的润泽。'],
        ['金色', '温暖的金色从珠面透出来，亮处浅、暗处浓。转动视线看这层渐变，光泽显得饱满。'],
        ['孔雀色', '深色底上泛出绿与紫红交织的光彩，像孔雀羽毛。伴色在高光四周流转，是这类珍珠的看点。'],
      ]],
      ['珠形', [
        ['水滴', '一端收窄、一端圆润，轮廓像将落未落的水滴。高光顺着弧面拉长，勾出流畅的线条。'],
        ['扁圆', '珠体像被轻轻压扁的圆，侧面看更显扁平。宽缓的顶面让反光铺得更开。'],
        ['巴洛克', '不规则的外形起伏自由，没有固定的对称。凹凸处的光影随之变化，每一面都不一样。'],
      ]],
    ]],
    ['agarwood', '沉香', '顺着深色油线的走向，看它在浅色木质里的疏密。', [
      ['油线', [
        ['疏线', '几道深色油线稀疏地分布在浅色木质上，彼此留有间隔。线条的走向因此一目了然。'],
        ['深浅交错', '深色油线与浅色木纹交替出现，宽窄不一。交错处形成斑驳而有节奏的纹理。'],
        ['深色结块', '深色部分聚成较集中的块面，几乎盖过浅色木质。块面边缘向四周散开的细纹也值得一看。'],
      ]],
      ['形态', [
        ['香片', '薄薄的香片保留着木料原本的形状。片面上的纹理顺着纤维展开，边缘并不规整。'],
        ['圆珠', '木料被车成圆润的珠子，油线沿着球面弯转。同一道纹理绕到侧面，形态又有变化。'],
        ['观音牌', '牌面上雕出观音形象，衣纹垂落舒缓。木料自身的深浅纹理与雕刻线条叠在一起。'],
      ]],
    ]],
    ['laoshan-sandalwood', '老山檀', '从横切面的内外色差，看到顺直细密的木纹。', [
      ['木色', [
        ['横切心边材', '横切面上，内圈的心材与外圈的边材颜色有别。两者相接的那一圈，是观察木段结构的好位置。'],
        ['金黄直纹', '金黄色的木面上，纹理细而平直地向前延伸。整体显得干净匀整。'],
        ['棕褐木段', '一段棕褐色的木料，色调比金黄更沉。木段表面的纹理和端面可以对照着看。'],
      ]],
      ['用料', [
        ['刨花', '刨下的薄木花卷曲成圈，轻薄而松散。卷边处能看到细细的木质纤维。'],
        ['手串', '一颗颗木珠串成环，色调彼此相近。逐颗比较，会发现每颗珠子的纹路各不相同。'],
        ['桃形木雕', '木料雕成饱满的桃形，顶端收出一个小尖。圆鼓的果面上，木纹随着弧度伸展。'],
      ]],
    ]],
    ['lobular-red-sandalwood', '小叶紫檀', '比较由橘红到紫黑的色泽变化，再凑近找细小的纹理。', [
      ['色泽', [
        ['橘红切面', '切面呈明亮的橘红色，木纹清晰可辨。这种鲜亮的颜色常见于新切开的紫檀表面。'],
        ['酒红素牌', '牌面不加雕饰，只留一片沉稳的酒红。平整的表面让木色和细纹成为主角。'],
        ['紫黑圆珠', '颜色深到近乎紫黑，珠面上的高光因此格外醒目。靠近亮处，仍能隐约看到纹理。'],
      ]],
      ['细节与工艺', [
        ['金色细点', '深色木质间散布着细小的金色亮点。这些小点疏密不定，在光下微微闪烁。'],
        ['桶珠', '珠身拉长成桶形，中段饱满、两端略收。较长的表面给了木纹更多舒展的空间。'],
        ['窗棂镂雕', '仿照窗棂的格心被镂空雕出，横竖线条规整相交。透过空格的光把木格的轮廓衬得很利落。'],
      ]],
    ]],
    ['hainan-huanghuali', '海南黄花梨', '跟着木纹走，看直线怎样弯成山峰、绕成节眼。', [
      ['木纹', [
        ['顺纹', '纹理大体朝同一方向平行延伸，流畅而平静。深浅线条之间的间距富有变化。'],
        ['山峰纹', '一层层弧形纹理叠成起伏的山峰形状。由外向内看，峰形逐渐收拢。'],
        ['节眼', '木纹在节疤周围打着旋，围出一个像眼睛的圆涡。周围的线条到这里都绕道而行。'],
      ]],
      ['器形', [
        ['对珠', '两颗珠子并置成对，适合比较彼此的纹理与色调。相似又不完全相同，正是成对的趣味。'],
        ['山形笔架', '笔架起伏如连绵山峦，峰间的凹处可以搁笔。木纹沿着山势铺展，为造型添了一层景致。'],
        ['笔筒', '直壁圆筒造型简洁，筒身像一幅展开的木纹画。可以沿着筒壁看看纹理如何连续变化。'],
      ]],
    ]],
    ['cypress', '崖柏', '看风化留下的沟壑，也看瘤花里拧转的纹理。', [
      ['肌理', [
        ['风化沟纹', '木表被侵蚀出一道道纵向沟槽，棱线起伏。粗糙干涩的质感记录着长年风化的痕迹。'],
        ['横切年轮', '横切面上一圈圈年轮由中心向外展开。圈与圈的宽窄并不完全一致。'],
        ['瘤花', '纹理在木瘤处聚拢旋转，形成一个个小涡。密集扭转的花纹与平直木纹截然不同。'],
      ]],
      ['器形', [
        ['手串', '打磨后的崖柏珠串在一起，表面比原料光润许多。每颗珠上的花纹走向都不相同。'],
        ['茶则', '狭长微凹的茶则用来盛取茶叶，线条简洁。顺着槽身看过去，木纹也一路延伸。'],
        ['根艺摆件', '顺着根材天然的扭曲姿态做成摆件，枝干盘曲伸展。凹凸与孔洞让轮廓富有动势。'],
      ]],
    ]],
    ['jiangzhenxiang', '降真香', '留意藤材的纤维感，切面和断口最能看出它的结构。', [
      ['藤材', [
        ['藤段', '截取的一段藤材保留着原本的粗细与表皮。整体形态朴素，带着藤本植物的自然弯曲。'],
        ['斜切面', '斜着切开后，截面被拉长成椭圆。切面上的纹理和色斑因此展示得更充分。'],
        ['纤维断口', '断口参差不齐，一丝丝纤维向外支棱。与平整的切面相比，更能看出藤材的纤维结构。'],
      ]],
      ['形态', [
        ['碎片', '大小不一的碎料散放在一起，边缘各有形状。零碎的小块上依然能辨出纹理。'],
        ['桶珠', '藤材被加工成桶形珠，外表变得规整光滑。珠身上的斑纹保留了原料的特点。'],
        ['葫芦挂件', '挂件做成上小下大的葫芦形，腰身处轻轻收束。圆润的轮廓上可以看到藤材纹理。'],
      ]],
    ]],
    ['golden-nanmu', '金丝楠木', '想象换个角度看光，木纹里的金色光泽会随之流动。', [
      ['光泽', [
        ['顺丝', '细密的丝状光泽顺着同一方向排列。亮泽均匀地铺在木面上，显得柔和顺畅。'],
        ['水波纹', '一道道起伏的纹理像水面的波纹。明暗相间的光带让平面看起来有了起伏。'],
        ['旋卷纹', '纹理卷曲回旋，光泽沿着涡旋打转。亮部与暗部相互环绕，层次丰富。'],
      ]],
      ['器形', [
        ['叶形茶则', '茶则取叶片的形状，一端渐尖，中间微凹。木面的光泽顺着叶形铺开。'],
        ['圆珠', '球形的珠面从各个角度接住光线，亮泽集中在弧顶附近。纹理绕着珠身自然弯转。'],
        ['盖盒', '盒身与盒盖上下相合，接缝处是一圈细线。平整的盒面适合欣赏成片的木纹光泽。'],
      ]],
    ]],
    ['bodhi', '菩提类', '把三种常见菩提放在一起，比较瓣纹、星点与光面。', [
      ['单颗', [
        ['金刚', '表面布满深深浅浅的沟壑，分瓣的纹路清楚。粗犷的肌理是金刚菩提最直观的特征。'],
        ['星月', '浅色珠身上散布着许多细小黑点，另有一个较大的圆眼。小点如星、圆眼如月，名字由此而来。'],
        ['菩提根', '浅色表面打磨得光洁细腻，与前两种的繁复纹理形成对比。简洁的外表更显出形状本身。'],
      ]],
      ['成串', [
        ['金刚手串', '多颗金刚菩提连成一串，粗粝的纹理连绵不断。颗与颗之间的纹路深浅可以逐一比较。'],
        ['星月手串', '成串之后，点点星斑铺满整圈。每颗珠上圆眼的位置不同，让排列多了变化。'],
        ['菩提根配红珠', '素净的浅色菩提根之间配入红珠，色彩一下子跳了出来。红与浅色的对照让整串更有节奏。'],
      ]],
    ]],
    ['walnut', '核桃类', '先看整体高矮，再凑近观察边缝、底脐和皮色。', [
      ['桩形与配对', [
        ['矮桩', '横宽大于身高，整体显得敦实低矮。视线落在向两侧舒展的肩部。'],
        ['高桩', '纵向拉长，身形挺拔修长。与矮桩对照，高与宽的比例差别十分明显。'],
        ['成对', '两只核桃放在一起，可以比较大小、轮廓和纹路是否呼应。细微的差异也很耐看。'],
      ]],
      ['局部', [
        ['边缝', '两半硬壳相接的地方隆起一道边。沿着这道边看它的宽窄和走向。'],
        ['底脐', '镜头转向核桃底部，中间是果柄脱落后留下的脐。周围的纹路从这里向外汇聚。'],
        ['红润皮色', '壳面呈温润的红褐色，凸起的纹路泛着光。凹下去的纹沟颜色更深，衬出立体感。'],
      ]],
    ]],
    ['other-seeds', '其他果核', '认识几种果核的本来面目，再看刻刀如何依形造像。', [
      ['核料', [
        ['橄榄核', '核身修长，两头收尖，像一枚梭子。纵向的浅沟顺着核身延伸。'],
        ['桃核', '表面沟纹深峻曲折，一端带尖。起伏强烈的硬壳本身就很有雕塑感。'],
        ['杏核', '外形小巧扁圆，表面相对平滑。边缘的一圈棱线勾出了它的轮廓。'],
      ]],
      ['雕工', [
        ['核舟', '小小的果核被雕成一艘船，船篷与舱窗依着核形排开。细部虽小，结构交代得很用心。'],
        ['莲花浮雕', '莲花从核面上浅浅浮起，保留了果核原有的弧度。花瓣的起伏借着侧光显现出来。'],
        ['罗汉头像', '方寸之间刻出罗汉的眉眼与神情。面部的转折处理得圆润，表情生动。'],
      ]],
    ]],
    ['gourd-shells', '瓜果壳类', '看葫芦天生的腰身曲线，以及烙、镂等装饰手法。', [
      ['葫芦器形', [
        ['长柄葫芦', '圆鼓的腹部上方伸出一段细长的柄。柄的长度和弯势决定了整体的姿态。'],
        ['配盖虫具', '葫芦身配上顶盖，成为容养鸣虫的器具。盖与口沿的接合处值得细看。'],
        ['小葫芦对', '两只小葫芦并排成对，腰身曲线相互照应。可以比一比上下两腹的比例。'],
      ]],
      ['装饰与用料', [
        ['竹纹烙画', '用热笔在葫芦皮上烙出竹枝竹叶，焦褐色浓淡相宜。深浅变化就像墨色一样。'],
        ['镂空葫芦', '葫芦壁被镂穿成通透的花纹，光从空隙里透进来。留下的外壁要兼顾图案与牢度。'],
        ['椰壳隔片', '椰壳切磨成薄薄的小隔片，常用来间隔串珠。片面上细碎的斑点是椰壳自带的纹理。'],
      ]],
    ]],
    ['blended-incense', '合香珠', '从松散的香料看到成型的珠与牌，留意表面的颗粒感。', [
      ['原料与质地', [
        ['香粉', '研磨后的香粉细碎松散地堆在一起。这是合香珠成型之前的样子。'],
        ['木片与花瓣', '木片与花瓣放在一处，一硬一柔。两种原料的形状和质地差别鲜明。'],
        ['粗颗粒', '表面能看到较粗的颗粒，质地显得朴拙。颗粒带来的细小起伏让表面不那么光滑。'],
      ]],
      ['形态', [
        ['圆珠手串', '一圈大小相近的圆珠，表面多为柔和的哑光。整体色调统一，看起来安静朴素。'],
        ['双锥珠', '珠体中间宽、向两头收窄，像两个相对的圆锥。腰间的转折让轮廓更有棱角感。'],
        ['花纹香牌', '香料压制成牌，牌面带有花纹。凸起与凹陷的纹样在哑光表面上显得含蓄。'],
      ]],
    ]],
    ['cinnabar', '朱砂', '观察这种鲜明的红色在矿物与饰物上的不同面貌。', [
      ['矿物形态', [
        ['晶簇', '多枚晶体簇拥着生长在一起，晶面折出亮光。棱角分明的形态很有精神。'],
        ['星散状', '红色颗粒星星点点地散布在岩石中。红点与周围底色的反差十分醒目。'],
        ['块状', '红色聚成较完整的块体，色感集中而厚重。表面的起伏带来深浅不一的红。'],
      ]],
      ['饰物', [
        ['圆珠手串', '成串的红色圆珠色泽鲜明饱满。珠面上圆润的高光让红色更显亮泽。'],
        ['莲花圆牌', '圆形牌面上饰有莲花图案，花形收在圆框之内。纹样的凹凸在一片红色中分出层次。'],
        ['卷云纹桶珠', '桶形珠身上环绕着卷曲的云纹。顺着云头的回旋看，纹样连绵不断。'],
      ]],
    ]],
    ['lacquer', '大漆', '漆层可以素净如镜，也可以雕琢、镶嵌或显出层次。', [
      ['漆面', [
        ['黑漆素髹', '通体黑漆，不加纹饰，全凭漆面本身取胜。光落在上面，映出沉静含蓄的光泽。'],
        ['剔红', '在层层堆起的红漆上雕刻花纹，层次深厚。刀口侧面和花纹深处能看出漆层的厚度。'],
        ['犀皮', '漆面呈现出流动回环的斑纹，如行云流水。不同颜色的漆层相互圈绕，变化自如。'],
      ]],
      ['装饰', [
        ['螺钿', '薄薄的贝片嵌进漆面，闪着虹彩般的光。深色漆地让贝光更加莹亮。'],
        ['描金', '金色线条在漆面上勾画出纹样，笔意流畅。金与漆地相衬，精巧而醒目。'],
        ['层纹漆珠', '珠子表面露出一圈圈层叠的漆纹。弧形的打磨面让各层颜色依次显现。'],
      ]],
    ]],
    ['antique-glass', '古法琉璃', '透过光看琉璃，留意透明、流色与朦胧的雾面。', [
      ['光感', [
        ['透光莲盏', '莲瓣围成一只小盏，光线穿过盏壁。厚薄不同处，颜色的浓淡也随之改变。'],
        ['流色山形', '几种颜色在山形内部交融流动，边界柔和。起伏的山脊让色彩有了纵深。'],
        ['雾面小鸟', '表面处理成朦胧的雾面，光线变得柔和含蓄。小鸟的轮廓因此显得温润可爱。'],
      ]],
      ['器形', [
        ['镂空龙佩', '龙身在佩饰中蜿蜒盘曲，周围留出镂空。光从空隙穿过，让龙形更加灵动。'],
        ['流苏云佩', '云朵形的佩饰下垂着流苏，上方圆转、下方柔垂。琉璃的莹润与穗子的柔软相互映衬。'],
        ['紫蓝花瓶', '紫色与蓝色在瓶身上交融过渡。沿着瓶身的曲线，可以看到色彩由浅入深。'],
      ]],
    ]],
  ];

  const SOURCES = {
    9: ['湖北省人民政府网 · 竹山绿松石', 'https://www.hubei.gov.cn/pphb/202307/t20230713_4744730.shtml'],
    10: ['GIA · 绿松石品质要素', 'https://www.gia.edu/turquoise-quality-factor?lang=en'],
    11: ['GIA · 十二月生辰石', 'https://www.gia.edu/birthstones/december-birthstones'],
  };

  const COVERS = {
    turquoise: 1, nanhong: 0, 'hetian-jade': 2, jadeite: 1, beeswax: 2, amber: 0, pearl: 1,
    agarwood: 1, 'laoshan-sandalwood': 1, 'lobular-red-sandalwood': 1, 'hainan-huanghuali': 1,
    cypress: 2, jiangzhenxiang: 1, 'golden-nanmu': 1, bodhi: 0, walnut: 2, 'other-seeds': 3,
    'gourd-shells': 0, 'blended-incense': 3, cinnabar: 0, lacquer: 1, 'antique-glass': 5,
  };

  function cropFor(cell) {
    const col = cell % 3;
    const row = Math.floor(cell / 3);
    return { col, row, size: '300% 200%', position: (col * 50) + '% ' + (row * 100) + '%' };
  }

  const subjects = DATA.map(([slug, name, lead, sets], order) => {
    const items = [];
    const filters = sets.map(([label, list]) => {
      const origin = slug === 'turquoise' && label === '产地';
      list.forEach(([title, text]) => {
        const index = items.length;
        const asset = slug === 'turquoise' && index >= 6 ? 'turquoise-more' : slug;
        const cell = index % 6;
        const source = slug === 'turquoise' ? SOURCES[index] : null;
        items.push(Object.assign({
          id: asset + '-' + cell,
          subject: slug,
          index,
          asset,
          cell,
          filter: label,
          filters: [label],
          title,
          text,
          alt: name + '，' + title + '。' + text.split('。')[0],
          source: source ? { label: source[0], href: source[1] } : null,
          origin,
        }, cropFor(cell)));
      });
      return { id: label, label, note: origin ? ORIGIN_NOTE : '' };
    });
    if (slug === 'turquoise') {
      const sky = items[0];
      sky.filters.push('纹样');
      sky.variants = {
        '纹样': {
          title: '天蓝 · 素面',
          text: '这幅天蓝几乎看不到铁线，在这里作为素面少纹的对照。再往后看枝状与网状铁线，纹路带来的变化会更明显。',
        },
      };
    }
    return { slug, name, lead, order, cover: COVERS[slug] || 0, filters, items };
  });
  const bySlug = new Map(subjects.map(subject => [subject.slug, subject]));
  const total = subjects.reduce((sum, subject) => sum + subject.items.length, 0);

  function subjectOf(slug) {
    return bySlug.get(slug) || subjects[0];
  }

  function normalizeFilter(slug, filter) {
    return subjectOf(slug).filters.some(f => f.id === filter) ? filter : ALL;
  }

  function itemsFor(slug, filter) {
    const subject = subjectOf(slug);
    const active = normalizeFilter(slug, filter);
    if (active === ALL) return subject.items.slice();
    return subject.items.filter(item => item.filters.indexOf(active) >= 0).map(item => {
      const variant = item.variants && item.variants[active];
      if (!variant) return item;
      return Object.assign({}, item, variant, { alt: subject.name + '，' + variant.title + '。' + variant.text.split('。')[0] });
    });
  }

  function filtersFor(slug) {
    const subject = subjectOf(slug);
    return [{ id: ALL, label: '全部', note: '', count: subject.items.length }].concat(
      subject.filters.map(f => Object.assign({}, f, { count: itemsFor(slug, f.id).length }))
    );
  }

  function plateOf(asset) {
    const plates = window.WenwanPlates;
    return plates && typeof plates[asset] === 'string' ? plates[asset] : '';
  }

  function applyCrop(node, item) {
    const src = plateOf(item.asset);
    node.setAttribute('data-asset', item.asset);
    node.setAttribute('data-cell', String(item.cell));
    node.setAttribute('data-col', String(item.col));
    node.setAttribute('data-row', String(item.row));
    node.style.backgroundImage = src ? 'url("' + src + '")' : '';
    node.style.backgroundSize = item.size;
    node.style.backgroundPosition = item.position;
    node.style.backgroundRepeat = 'no-repeat';
    return node;
  }

  function paint(node, slug, index) {
    const item = subjectOf(slug).items[index || 0];
    return item ? applyCrop(node, item) : node;
  }

  const pad = n => (n < 10 ? '0' : '') + n;

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function button(className, text, label) {
    const node = el('button', className, text);
    node.type = 'button';
    if (label) node.setAttribute('aria-label', label);
    return node;
  }

  function deco(tag, className, text) {
    const node = el(tag, className, text);
    node.setAttribute('aria-hidden', 'true');
    return node;
  }

  function focus(node) {
    if (node && node.focus) node.focus({ preventScroll: true });
  }

  let current = null;

  function dispose() {
    if (current) current.dispose();
  }

  function mount(detail, options) {
    dispose();
    if (!detail || typeof document === 'undefined') return function () {};
    const opts = typeof options === 'string' ? { subject: options } : (options || {});
    const groups = opts.groups || (window.Wenwan && window.Wenwan.groups) || [];
    const groupOf = new Map();
    groups.forEach(group => group.subjects.forEach(s => groupOf.set(s.slug, group)));
    const albumHref = opts.albumHref || (slug => '#collecting/gallery/' + slug);
    const guideHref = opts.guideHref || (slug => {
      const group = groupOf.get(slug);
      return group ? '#collecting/' + group.slug + '/' + slug : '#collecting';
    });

    const cleanups = [];
    const on = (target, type, fn, settings) => {
      target.addEventListener(type, fn, settings);
      cleanups.push(() => target.removeEventListener(type, fn, settings));
    };

    let subject = subjectOf(opts.subject);
    let filter = normalizeFilter(subject.slug, opts.filter);
    let items = [];
    let tiles = [];
    let viewing = -1;
    let zoomed = false;
    let drawer = false;
    let pendingScroll = Number(opts.scroll) || 0;
    let swipe = null;
    let swipedAt = 0;
    const expanded = new Set();

    const narrow = window.matchMedia ? window.matchMedia('(max-width: 820px)') : { matches: false };

    const root = el('div', 'wg-page');
    root.tabIndex = -1;

    // Header
    const top = el('header', 'wg-top');
    const back = el('a', 'wg-back');
    back.setAttribute('href', '#collecting');
    back.append(deco('span', 'wg-back-arrow', '←'), el('span', 'wg-back-text', '返回文玩手记'));
    const brand = el('h1', 'wg-brand');
    brand.id = 'wg-brand';
    brand.append(deco('span', 'wg-seal', '赏'), el('span', 'wg-brand-text', '文玩图赏'));
    const guide = el('a', 'wg-guide', '读入门图鉴 ↗');
    top.append(back, brand, guide);

    // Directory
    const body = el('div', 'wg-body');
    const scrim = el('div', 'wg-scrim');
    scrim.hidden = true;
    const nav = el('nav', 'wg-nav');
    nav.id = 'wg-nav';
    nav.setAttribute('aria-label', '文玩品类目录');
    const navHead = el('div', 'wg-nav-head');
    const navClose = button('wg-nav-close', '×', '关闭品类目录');
    navHead.append(el('span', 'wg-nav-heading', '切换品类'), navClose);
    const navList = el('div', 'wg-nav-list');
    nav.append(navHead, navList);

    const sections = groups.map(group => {
      const section = el('div', 'wg-cat');
      section.setAttribute('data-group', group.slug);
      const toggle = button('wg-cat-toggle');
      const list = el('ul', 'wg-cat-list');
      list.id = 'wg-cat-' + group.slug;
      toggle.setAttribute('aria-controls', list.id);
      toggle.append(el('span', 'wg-cat-name', group.name), deco('span', 'wg-cat-arrow'));
      const links = group.subjects.filter(s => bySlug.has(s.slug)).map(s => {
        const li = el('li', 'wg-cat-item');
        const link = el('a', 'wg-subject');
        link.setAttribute('href', albumHref(s.slug));
        link.setAttribute('data-subject', s.slug);
        const thumb = deco('span', 'wg-crop wg-thumb');
        link.append(thumb, el('span', 'wg-subject-name', s.name));
        li.append(link);
        list.append(li);
        return { slug: s.slug, link, thumb, painted: false };
      });
      section.append(toggle, list);
      navList.append(section);
      return { slug: group.slug, section, toggle, list, links };
    });

    // Stage
    const main = el('div', 'wg-main');
    const stage = el('article', 'wg-stage');
    const switcher = button('wg-switch');
    switcher.setAttribute('aria-controls', 'wg-nav');
    switcher.setAttribute('aria-expanded', 'false');
    switcher.setAttribute('aria-haspopup', 'dialog');
    const switchNow = el('span', 'wg-switch-now');
    switcher.append(el('span', 'wg-switch-label', '切换品类'), switchNow, deco('span', 'wg-cat-arrow'));

    const head = el('div', 'wg-head');
    const kicker = el('p', 'wg-kicker');
    const kickerGroup = el('span', 'wg-kicker-group');
    const kickerNum = el('span', 'wg-kicker-num');
    kicker.append(kickerGroup, kickerNum);
    const title = el('h2', 'wg-title');
    title.tabIndex = -1;
    const lead = el('p', 'wg-lead');
    head.append(kicker, title, lead);
    const bar = el('div', 'wg-filters');
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', '筛选图片');
    const note = el('p', 'wg-note');
    const noteTag = el('span', 'wg-note-tag');
    note.append(noteTag, el('span', 'wg-note-text', ORIGIN_NOTE));
    const grid = el('div', 'wg-grid');
    stage.append(switcher, head, bar, note, grid);
    main.append(stage);
    body.append(nav, main);

    // Lightbox
    const box = el('div', 'wg-lightbox');
    box.hidden = true;
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-labelledby', 'wg-lb-title');
    const boxBar = el('div', 'wg-lb-bar');
    const counter = el('span', 'wg-lb-count');
    counter.setAttribute('aria-live', 'polite');
    const zoomBtn = button('wg-lb-zoom', '放大');
    zoomBtn.setAttribute('aria-pressed', 'false');
    const closeBtn = button('wg-lb-close', '×', '关闭大图');
    boxBar.append(counter, zoomBtn, closeBtn);
    const prevBtn = button('wg-lb-prev', '‹', '上一幅');
    const nextBtn = button('wg-lb-next', '›', '下一幅');
    const figure = el('figure', 'wg-lb-figure');
    const frame = el('div', 'wg-lb-frame');
    const big = el('div', 'wg-crop wg-lb-img');
    big.setAttribute('role', 'img');
    frame.append(big);
    const caption = el('figcaption', 'wg-lb-caption');
    const capTitle = el('h3', 'wg-lb-title');
    capTitle.id = 'wg-lb-title';
    const capText = el('p', 'wg-lb-text');
    const capNote = el('p', 'wg-lb-note', ORIGIN_NOTE);
    const capSource = el('a', 'wg-lb-source');
    capSource.setAttribute('target', '_blank');
    capSource.setAttribute('rel', 'noopener noreferrer');
    caption.append(capTitle, capText, capNote, capSource);
    figure.append(frame, caption);
    box.append(boxBar, prevBtn, figure, nextBtn);

    root.append(top, body, scrim, box);

    const labelledBy = detail.getAttribute('aria-labelledby');
    detail.setAttribute('aria-labelledby', 'wg-brand');
    detail.append(root);

    function notify(keepHash) {
      if (typeof opts.onChange === 'function') {
        opts.onChange(subject.slug, { filter, scroll: main.scrollTop || 0, keepHash: !!keepHash });
      } else if (!keepHash && window.history) {
        try { window.history.replaceState(window.history.state, '', albumHref(subject.slug)); } catch (err) { /* ignore */ }
      }
    }

    function syncNav() {
      sections.forEach(sec => {
        const open = expanded.has(sec.slug);
        sec.toggle.setAttribute('aria-expanded', String(open));
        sec.list.hidden = !open;
        sec.links.forEach(entry => {
          if (open && !entry.painted) {
            paint(entry.thumb, entry.slug, subjectOf(entry.slug).cover);
            entry.painted = true;
          }
          if (entry.slug === subject.slug) entry.link.setAttribute('aria-current', 'page');
          else entry.link.removeAttribute('aria-current');
        });
      });
    }

    function revealCurrent() {
      const link = nav.querySelector('.wg-subject[aria-current]');
      if (!link || !navList.clientHeight) return;
      const a = link.getBoundingClientRect();
      const b = navList.getBoundingClientRect();
      if (a.top < b.top) navList.scrollTop -= b.top - a.top + 48;
      else if (a.bottom > b.bottom) navList.scrollTop += a.bottom - b.bottom + 12;
    }

    function replay(node) {
      node.classList.remove('wg-fade');
      void node.offsetWidth;
      node.classList.add('wg-fade');
    }

    function renderGrid() {
      items = itemsFor(subject.slug, filter);
      [...bar.children].forEach(btn => {
        btn.setAttribute('aria-pressed', String(btn.getAttribute('data-filter') === filter));
      });
      const originItem = items.find(item => item.origin);
      note.hidden = !originItem;
      noteTag.textContent = originItem ? originItem.filter : '';
      tiles = items.map((item, i) => {
        const tile = button('wg-item');
        tile.setAttribute('data-index', String(i));
        tile.setAttribute('data-plate', item.id);
        tile.setAttribute('aria-haspopup', 'dialog');
        const img = applyCrop(el('span', 'wg-crop wg-img'), item);
        img.setAttribute('role', 'img');
        img.setAttribute('aria-label', item.alt);
        const cap = el('span', 'wg-cap');
        cap.append(el('span', 'wg-cap-title', item.title), el('span', 'wg-cap-num', pad(item.index + 1)));
        tile.append(img, cap);
        return tile;
      });
      grid.replaceChildren(...tiles);
      grid.setAttribute('data-filter', filter);
      replay(grid);
    }

    function renderSubject() {
      const group = groupOf.get(subject.slug);
      root.setAttribute('data-subject', subject.slug);
      kickerGroup.textContent = group ? group.name : '';
      kickerNum.textContent = pad(subject.order + 1) + ' / ' + subjects.length;
      title.textContent = subject.name;
      lead.textContent = subject.lead;
      switchNow.textContent = subject.name;
      guide.setAttribute('href', guideHref(subject.slug));
      guide.setAttribute('aria-label', '读入门图鉴，' + subject.name);
      bar.replaceChildren(...filtersFor(subject.slug).map(f => {
        const btn = button('wg-filter');
        btn.setAttribute('data-filter', f.id);
        btn.append(el('span', 'wg-filter-name', f.label), document.createTextNode(' '), el('span', 'wg-filter-count', String(f.count)));
        return btn;
      }));
      if (group) expanded.add(group.slug);
      syncNav();
      renderGrid();
    }

    function setInert(nodes, value) {
      nodes.forEach(node => { node.inert = value; });
    }

    function openDrawer() {
      if (drawer) return;
      drawer = true;
      sections.forEach(sec => expanded.add(sec.slug));
      syncNav();
      root.classList.add('is-drawer');
      scrim.hidden = false;
      nav.setAttribute('role', 'dialog');
      nav.setAttribute('aria-modal', 'true');
      switcher.setAttribute('aria-expanded', 'true');
      setInert([top, main], true);
      revealCurrent();
      focus(nav.querySelector('.wg-subject[aria-current]') || navClose);
    }

    function closeDrawer(restore) {
      if (!drawer) return;
      drawer = false;
      root.classList.remove('is-drawer');
      scrim.hidden = true;
      nav.removeAttribute('role');
      nav.removeAttribute('aria-modal');
      switcher.setAttribute('aria-expanded', 'false');
      setInert([top, main], false);
      expanded.clear();
      const group = groupOf.get(subject.slug);
      if (group) expanded.add(group.slug);
      syncNav();
      if (restore) focus(switcher);
    }

    function select(slug) {
      if (!bySlug.has(slug)) return;
      const fromDrawer = drawer;
      if (slug !== subject.slug) {
        subject = bySlug.get(slug);
        filter = ALL;
        pendingScroll = 0;
        renderSubject();
        main.scrollTop = 0;
        notify(false);
      } else {
        main.scrollTop = 0;
        notify(false);
      }
      if (fromDrawer) closeDrawer(true);
      else revealCurrent();
    }

    function setFilter(next) {
      const value = normalizeFilter(subject.slug, next);
      if (value === filter) return;
      filter = value;
      renderGrid();
      notify(true);
    }

    function setZoom(value, x, y) {
      zoomed = !!value;
      frame.classList.toggle('is-zoomed', zoomed);
      big.style.transformOrigin = zoomed ? (x == null ? 50 : x) + '% ' + (y == null ? 50 : y) + '%' : '';
      zoomBtn.textContent = zoomed ? '还原' : '放大';
      zoomBtn.setAttribute('aria-pressed', String(zoomed));
    }

    function aim(event) {
      const r = frame.getBoundingClientRect();
      const clamp = v => Math.max(0, Math.min(100, v));
      return [clamp((event.clientX - r.left) / r.width * 100), clamp((event.clientY - r.top) / r.height * 100)];
    }

    function show(i) {
      viewing = (i + items.length) % items.length;
      const item = items[viewing];
      setZoom(false);
      applyCrop(big, item);
      big.setAttribute('aria-label', item.alt);
      box.setAttribute('data-plate', item.id);
      counter.textContent = (viewing + 1) + ' / ' + items.length;
      capTitle.textContent = item.title;
      capText.textContent = item.text;
      capNote.hidden = !item.origin;
      capSource.hidden = !item.source;
      if (item.source) {
        capSource.textContent = '延伸阅读 · ' + item.source.label + ' ↗';
        capSource.setAttribute('href', item.source.href);
      } else {
        if (document.activeElement === capSource) focus(closeBtn);
        capSource.textContent = '';
        capSource.removeAttribute('href');
      }
      caption.scrollTop = 0;
      replay(frame);
    }

    function openBox(i) {
      if (!items[i]) return;
      box.hidden = false;
      show(i);
      setInert([top, body], true);
      focus(closeBtn);
    }

    function closeBox() {
      if (viewing < 0) return;
      const tile = tiles[viewing];
      viewing = -1;
      swipe = null;
      setZoom(false);
      box.hidden = true;
      big.style.backgroundImage = '';
      setInert([top, body], false);
      focus(tile);
    }

    function escape() {
      if (viewing >= 0) { closeBox(); return true; }
      if (drawer) { closeDrawer(true); return true; }
      return false;
    }

    function trap(event, scope) {
      const list = [...scope.querySelectorAll('a[href], button')].filter(node => node.getClientRects().length);
      if (!list.length) return;
      const first = list[0];
      const last = list[list.length - 1];
      const now = document.activeElement;
      if (!scope.contains(now)) { event.preventDefault(); focus(first); }
      else if (event.shiftKey && now === first) { event.preventDefault(); focus(last); }
      else if (!event.shiftKey && now === last) { event.preventDefault(); focus(first); }
    }

    on(window, 'keydown', event => {
      if (viewing < 0 && !drawer) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
        escape();
        return;
      }
      if (event.key === 'Tab') { trap(event, viewing >= 0 ? box : nav); return; }
      if (viewing >= 0 && !event.altKey && !event.metaKey && !event.ctrlKey) {
        if (event.key === 'ArrowLeft') { event.preventDefault(); show(viewing - 1); }
        else if (event.key === 'ArrowRight') { event.preventDefault(); show(viewing + 1); }
      }
    }, true);

    on(root, 'click', event => {
      const target = event.target;
      if (!target || !target.closest) return;
      const link = target.closest('.wg-subject');
      if (link) {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        select(link.getAttribute('data-subject'));
        return;
      }
      const toggle = target.closest('.wg-cat-toggle');
      if (toggle) {
        const slug = toggle.parentNode.getAttribute('data-group');
        if (expanded.has(slug)) expanded.delete(slug);
        else expanded.add(slug);
        syncNav();
        return;
      }
      const chip = target.closest('.wg-filter');
      if (chip) { setFilter(chip.getAttribute('data-filter')); return; }
      const tile = target.closest('.wg-item');
      if (tile) { openBox(Number(tile.getAttribute('data-index'))); return; }
      if (target.closest('.wg-switch')) { openDrawer(); return; }
      if (target === scrim || target.closest('.wg-nav-close')) { closeDrawer(true); return; }
      if (viewing < 0) return;
      if (target.closest('.wg-lb-prev')) show(viewing - 1);
      else if (target.closest('.wg-lb-next')) show(viewing + 1);
      else if (target.closest('.wg-lb-close')) closeBox();
      else if (target.closest('.wg-lb-zoom')) setZoom(!zoomed);
      else if (Date.now() - swipedAt < 400) return;
      else if (target.closest('.wg-lb-frame')) {
        const [x, y] = aim(event);
        setZoom(!zoomed, x, y);
      } else if (target === box || target === boxBar || target === figure) closeBox();
    });

    on(frame, 'pointermove', event => {
      if (!zoomed || event.pointerType !== 'mouse') return;
      const [x, y] = aim(event);
      big.style.transformOrigin = x + '% ' + y + '%';
    });

    on(box, 'touchstart', event => {
      swipe = event.touches.length === 1 ? { x: event.touches[0].clientX, y: event.touches[0].clientY } : null;
    }, { passive: true });
    on(box, 'touchmove', event => {
      if (!zoomed || event.touches.length !== 1 || !frame.contains(event.target)) return;
      const [x, y] = aim(event.touches[0]);
      big.style.transformOrigin = x + '% ' + y + '%';
    }, { passive: true });
    on(box, 'touchend', event => {
      if (!swipe || viewing < 0) return;
      const t = event.changedTouches[0];
      const dx = t.clientX - swipe.x;
      const dy = t.clientY - swipe.y;
      swipe = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) {
        swipedAt = Date.now();
        if (!zoomed) show(viewing + (dx < 0 ? 1 : -1));
      }
    }, { passive: true });
    on(box, 'touchcancel', () => { swipe = null; }, { passive: true });

    const onNarrow = () => {
      if (!narrow.matches && drawer) {
        closeDrawer(false);
        revealCurrent();
        focus(title);
      }
    };
    if (narrow.addEventListener) on(narrow, 'change', onNarrow);

    function reveal() {
      if (pendingScroll) {
        main.scrollTop = pendingScroll;
        if (main.clientHeight) pendingScroll = 0;
      }
      revealCurrent();
    }

    renderSubject();
    reveal();

    const instance = {
      root,
      select,
      setFilter,
      escape,
      reveal,
      save: () => notify(true),
      dispose() {
        if (current !== instance) return;
        current = null;
        cleanups.splice(0).forEach(fn => fn());
        if (root.parentNode) root.parentNode.removeChild(root);
        if (labelledBy == null) detail.removeAttribute('aria-labelledby');
        else detail.setAttribute('aria-labelledby', labelledBy);
      },
    };
    current = instance;
    return instance.dispose;
  }

  const call = (name, fallback) => (...args) => (current ? current[name](...args) : fallback);

  window.WenwanGallery = {
    mount,
    dispose,
    subjects,
    total,
    originNote: ORIGIN_NOTE,
    cropFor,
    filtersFor,
    itemsFor,
    paint,
    select: call('select'),
    setFilter: call('setFilter'),
    escape: call('escape', false),
    reveal: call('reveal'),
    save: call('save'),
  };
})();
