// 酸痛地圖｜「跑者」分頁：暖身、馬克操、收操、重訓
// RUN：每個類別有 id、名稱、說明 intro、動作 items：['名稱','建議量','示範id','主要肌群id']。
// 示範沿用 exercises.js / recovery.js 的動作，暖身與馬克操的新動作定義在下方 EX。
const RUN=[
{id:'warm',name:'暖身',intro:'跑前 8–10 分鐘。先輕鬆跑或快走 5 分鐘讓身體變熱，再做動態伸展；跑前不建議長時間靜態拉筋。',items:[
 ['輕鬆跑／原地慢跑','5 分鐘','jog','quads'],
 ['腿部前後擺盪','每腳 10–15 下','legSwing','iliopsoas'],
 ['腿部左右擺盪','每腳 10–15 下','legSwingSide','adductors'],
 ['髖關節開門','每腳 8–10 下','hipOpen','glute-med'],
 ['抱膝走','每腳 6–8 下','kneeHug','glute-max'],
 ['弓箭步加轉體','每腳 6–8 步','lungeTwist','quads'],
 ['直腿踢觸腳尖','每腳 6–8 下','frankWalk','hamstrings'],
 ['腳踝畫圈','每腳 10 圈','rAnkleCircle','peroneals']]},
{id:'drill',name:'馬克操',intro:'暖身後、主課表前做。每個動作 20–30 公尺或 15–20 秒，做 2 趟；重點是抬膝、步頻和落地在身體正下方，不求快。',items:[
 ['高抬腿','20 公尺 × 2','highKnees','iliopsoas'],
 ['後踢腿','20 公尺 × 2','buttKicks','hamstrings'],
 ['A 字跳（A-skip）','20 公尺 × 2','aSkip','iliopsoas'],
 ['B 字跳（B-skip）','20 公尺 × 2','bSkip','hamstrings'],
 ['直腿跑','20 公尺 × 2','straightLeg','hamstrings'],
 ['小步快跑','20 公尺 × 2','quickSteps','gastroc'],
 ['側併步','每邊 15 公尺','sideShuffle','glute-med'],
 ['交叉步（Carioca）','每邊 15 公尺','carioca','obliques']]},
{id:'cool',name:'收操',intro:'跑完先慢走 5 分鐘讓心跳降下來，再做靜態伸展，每個動作 30 秒、不要彈震。滾筒放鬆可以當天做，也可以隔天做。',items:[
 ['慢走','5 分鐘','rWalk','quads'],
 ['站姿股四頭肌伸展','每側 30 秒','rQuadStand','quads'],
 ['仰臥毛巾拉腿','每側 30 秒','rHamTowel','hamstrings'],
 ['直膝推牆伸展','每側 30 秒','rCalfWall','gastroc'],
 ['屈膝推牆伸展','每側 30 秒','rSoleusWall','soleus'],
 ['跪姿弓箭步伸展','每側 30 秒','halfKneel','iliopsoas'],
 ['仰臥 4 字形伸展','每側 30 秒','rFig4','glute-max'],
 ['交叉腿側彎伸展','每側 30 秒','rCrossSide','it-band'],
 ['滾筒放鬆小腿','60–90 秒','rRollCalf','gastroc'],
 ['滾足底','1–2 分鐘','rFootRoll','plantar']]},
{id:'str',name:'重訓',intro:'每週 2 次，排在輕鬆跑日或休息日，不要排在間歇、長距離等高強度課表的前一天。單腳動作能改善跑步時的穩定度，降低膝蓋與跟腱受傷的機會。',items:[
 ['單腳臀橋','3 × 10／側','slBridge','glute-max'],
 ['保加利亞分腿蹲','3 × 8／側','bss','quads'],
 ['單腳羅馬尼亞硬舉','3 × 8／側','slRdl','hamstrings'],
 ['登階','3 × 10／側','stepUp','quads'],
 ['蚌殼式','3 × 15／側','clam','glute-med'],
 ['彈力帶側走','3 × 12 步／向','bandWalk','glute-med'],
 ['單腳提踵','3 × 15／側','slCalf','gastroc'],
 ['屈膝單腳提踵','3 × 15／側','bentCalf','soleus'],
 ['離心提踵','3 × 15','eccCalf','achilles'],
 ['北歐腿彎舉','3 × 5','nordic','hamstrings'],
 ['側棒式','3 × 30 秒／側','sidePlank','obliques'],
 ['死蟲式','3 × 10／側','deadBug','abs'],
 ['哥本哈根側棒式','3 × 20 秒／側','copenhagen','adductors'],
 ['跳繩','3 × 1 分鐘','jumpRope','gastroc']]}
];
const RUN_KIND={warm:'暖身',drill:'馬克操',cool:'收操',str:'跑者重訓'};

// 新動作：原地循環示範（跑步方向是 +z）
const ARM_A={shfL:-30,elL:90,shfR:40,elR:90},ARM_B={shfR:-30,elR:90,shfL:40,elL:90};
Object.assign(EX,{
jog:{n:'原地慢跑',cam:'side',t:.32,h:0,k:[{rx:4,hfL:35,knL:70,hfR:-10,knR:30,anR:15,...ARM_A},{rx:4,hfR:35,knR:70,hfL:-10,knL:30,anL:15,...ARM_B}],c:['用很輕鬆、可以講話的速度','步伐小、落地輕，手臂自然前後擺','慢慢讓身體變熱、微微出汗']},
legSwing:{n:'腿部前後擺盪',cam:'side',t:.55,h:.05,k:[{shaR:40,hfL:-25,knL:10,anL:15},{shaR:40,hfL:65,knL:5,anL:-10}],c:['單手扶牆，單腳站穩','另一腳放鬆往前、往後擺','幅度由小到大，上身保持直立']},
legSwingSide:{n:'腿部左右擺盪',cam:'front',t:.55,h:.05,k:[{shf:60,el:20,haL:35,hfL:8},{shf:60,el:20,haL:-15,hfL:15}],c:['面對牆，雙手扶牆','一腳往外側擺，再擺回身體前方交叉','骨盆朝前，不要跟著轉']},
hipOpen:{n:'髖關節開門',cam:'3q',t:.5,h:.1,k:[{sha:30},{sha:30,hfL:90,knL:90},{sha:30,hfL:80,knL:90,haL:55},{sha:30}],c:['單腳站，另一腳膝蓋抬到髖部高度','膝蓋往外打開畫一個圈再放下（開門）','也可以反方向從外往內做（關門）']},
kneeHug:{n:'抱膝走',cam:'side',t:.6,h:.25,k:[{},{hfL:120,knL:130,anL:20,anR:20,shf:55,el:105},{},{hfR:120,knR:130,anR:20,anL:20,shf:55,el:105}],c:['往前走一步，把另一腳膝蓋抱向胸口','支撐腳墊腳尖，停 1–2 秒','放下往前走，換腳做']},
lungeTwist:{n:'弓箭步加轉體',cam:'3q',t:.7,h:.2,k:[{shf:60,el:90},{shf:60,el:90,hfL:85,knL:95,anL:-10,hfR:-15,knR:95,anR:40,st:35},{shf:60,el:90},{shf:60,el:90,hfR:85,knR:95,anR:-10,hfL:-15,knL:95,anL:40,st:-35}],c:['往前跨一大步成弓箭步，後膝接近地面','上身往前腳那側轉，雙手跟著轉','站起來往前走，換腳做']},
frankWalk:{n:'直腿踢觸腳尖',cam:'side',t:.5,h:.1,k:[{},{hfL:80,anL:-10,shfR:95,shhR:-25},{},{hfR:80,anR:-10,shfL:95,shhL:-25}],c:['一邊走一邊把腿伸直往前踢高','用對側手去碰腳尖','膝蓋保持伸直，背不要駝']},
highKnees:{n:'高抬腿',cam:'side',t:.2,h:0,k:[{rx:-3,hfL:90,knL:95,anL:-15,anR:25,...ARM_A},{rx:-3,hfR:90,knR:95,anR:-15,anL:25,...ARM_B}],c:['大腿抬到與地面平行','用前腳掌輕快落地，身體挺直','手臂配合用力前後擺']},
buttKicks:{n:'後踢腿',cam:'side',t:.2,h:0,k:[{hfL:10,knL:130,anL:30,anR:20,...ARM_A},{hfR:10,knR:130,anR:30,anL:20,...ARM_B}],c:['腳跟往上踢向臀部','膝蓋朝下，大腿不往前抬','步頻要快，前腳掌落地']},
aSkip:{n:'A 字跳',cam:'side',t:.22,h:.02,k:[{up:.05,hfL:90,knL:95,anL:-20,anR:25,...ARM_A},{},{up:.05,hfR:90,knR:95,anR:-20,anL:25,...ARM_B},{}],c:['像跳步一樣，一腳膝蓋抬高、腳尖勾起','另一腳墊步輕跳','抬起的腳往下「踩」回身體正下方']},
bSkip:{n:'B 字跳',cam:'side',t:.2,h:0,k:[{},{up:.04,hfL:90,knL:95,anL:-15,anR:25,...ARM_A},{up:.04,hfL:75,knL:10,anL:-10,anR:25,...ARM_A},{hfL:5,knL:25},{},{up:.04,hfR:90,knR:95,anR:-15,anL:25,...ARM_B},{up:.04,hfR:75,knR:10,anR:-10,anL:25,...ARM_B},{hfR:5,knR:25}],c:['先做出 A 字跳的抬膝','小腿往前伸直，再像扒地一樣往下往後拉','練習落地時腳往後推的感覺']},
straightLeg:{n:'直腿跑',cam:'side',t:.25,h:0,k:[{hfL:55,anL:-10,hfR:-15,knR:5,anR:20,...ARM_A},{hfR:55,anR:-10,hfL:-15,knL:5,anL:20,...ARM_B}],c:['膝蓋保持伸直，用髖部帶動整條腿','前腳掌在身體正下方落地','身體挺直不後仰']},
quickSteps:{n:'小步快跑',cam:'side',t:.14,h:0,k:[{hfL:25,knL:40,anR:20,shfL:-15,elL:90,shfR:20,elR:90},{hfR:25,knR:40,anL:20,shfR:-15,elR:90,shfL:20,elL:90}],c:['步伐很小、步頻很快','前腳掌輕觸地面，像在踩熱的地板','手臂跟著快速擺動']},
sideShuffle:{n:'側併步',cam:'front',t:.25,h:0,k:[{rx:10,hf:30,kn:35,an:-15,ha:10,sha:20,el:60},{rx:10,hf:30,kn:35,an:-15,haL:28,haR:4,up:.03,sha:20,el:60},{rx:10,hf:30,kn:35,an:-15,ha:6,sha:20,el:60}],c:['半蹲，身體微前傾','往側邊滑步，雙腳不交叉、不碰在一起','臀部高度保持不變']},
carioca:{n:'交叉步',cam:'front',t:.28,h:0,k:[{shaL:40,shaR:40},{shaL:40,shaR:40,hfR:30,haR:-22,knR:30,st:20},{shaL:40,shaR:40},{shaL:40,shaR:40,hfR:-12,haR:-20,knR:20,st:-20}],c:['往側邊移動，後腳輪流從前方、後方交叉','髖部跟著左右轉，上身盡量朝前','手臂打開幫助平衡']}
});
