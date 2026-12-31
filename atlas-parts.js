/* Custom miniature studies. Local origin is the centre of each site, north is -z. */
window.atlasPieces=function(s){
const {box:B,cyl:C,rod:R,line:L,tree:T,rock:K,roof:F,building:H,orb:O,hero,at:A,slab:S,path:P,rand:u,quad:Q,tri}=s;
const {sin,cos,sqrt,PI,abs,max,min,atan2,hypot,pow}=Math;
const gold=0xffce54,tile=0xe89a21,red=0xb73721,dark=0x7d2922,green=0x20775f,leaf=0x8fbc68,moss=0x699442,iron=0x394c58,ink=0x18333c,aqua=0x108c85,blue=0x216197,wall=0xb8b0a1,grey=0x827c71,ivory=0xfff2d7,white=0xfffbeb,sand=0xd5b388,ochre=0xaa6243,wood=0x6b4131,bark=0x52352a,water=0x25bfca,foam=0xc7f7f3;
const rep=(n,fn)=>{for(let j=0;j<n;j++)fn(j,n===1?0:j/(n-1))},both=fn=>[-1,1].forEach(f=>fn(f)),radial=(n,fn)=>rep(n,i=>{const a=2*PI*i/n;fn(a,sin(a),cos(a),i)}),go=(x,z,m,fn,a=0,y=0)=>A(x,y,z,m,a,fn);
const disk=(x,y,z,r,h,k,d=1,n=24)=>C(x,y+h/2,z,r,r,h,k,n,d);
function steps(x,z,w,h,d,n=8,y=0){
 rep(n,(i,t)=>B(x,y+h*(i+.5)/n,z-d*(i+.5)/n,w,h/n+.005,d/n+.004,i%2?white:0xe5d5ba));
 both(f=>R([x+f*w*.5,y+.03,z],[x+f*w*.5,y+h+.033,z-d],.019,ivory,5))
}
function rail(x,y,z,w,n=14,k=white){B(x,y+.063,z,w,.018,.017,k);rep(n,(i,t)=>{B(x+w*(t-.5),y+.042,z,.018,.093,.018,k);if(hero)O(x+w*(t-.5),y+.096,z,.014,.016,.014,k,6)})}
function segments(points,fn){for(let j=1;j<points.length;j++)fn(points[j-1],points[j],j)}
function arcWall(pts,width,height,stone=wall,teeth=true){
 segments(pts,([a,y,b],[x,h,z])=>{let d=hypot(x-a,z-b),n=Math.ceil(d/.062),ang=-atan2(z-b,x-a);
 rep(n,(i)=>{let t=(i+.5)/n;go(a+t*(x-a),b+t*(z-b),1,()=>{let k=y+t*(h-y);
 B(0,k/2,0,d/n+.01,k,width,stone);B(0,k,0,d/n+.009,.021,width+.014,0xd5cab2);if(teeth)both(f=>B(0,k+.029,f*width*.465,d/n*.99,i%2?.105:.05,.029,stone))},ang)})
 })
}
function roofRound(x,y,z,r,h,k,n=8,trim=gold){
 C(x,y+.008,z,r*.98,r,.025,trim,n);C(x,y+h*.17,z,r,r*.62,h*.31,k,n);C(x,y+h*.6,z,r*.626,r*.092,h*.61,k,n);
 radial(n>16?16:n,(a,t,v)=>L([[x+r*t,y+.022,z+r*v],[x+r*.62*t,y+h*.33,z+r*.62*v],[x+.08*r*t,y+h*.92,z+r*.08*v]],.008,trim,4));
}
function finial(x,y,z,h=.144){C(x,y+h/2,z,.032,.006,h,gold,8);O(x,y+.03,z,.043,.045,.043,gold,8)}
function pagoda(levels=7,c=ivory,k=iron,w=.34,h=1.32,n=8){
 disk(0,0,0,w,.086,wall,1,n);let dh=(h-.19)/levels;
 rep(levels,(i,t)=>{const r=w*(1-.55*t),y=.074+i*dh;
 C(0,y+.34*dh,0,r*.712,r*.655,dh*.8,c,n);disk(0,y,0,r*.833,.026,ivory,1,n);
 radial(n,(a,f,b,j)=>{let an=a+PI/n;
 B(r*.641*sin(an),y+dh*.387,r*.641*cos(an),r*.204,.384*dh,.022,ink,an)});
 roofRound(0,y+dh*.666,0,r,dh*.465,k,n,c===red?gold:grey)
 });finial(0,h-.119,0,.172)
}
function hall(w,d,y,roofColor,has2,wallColor=red){
 const h=w*.235;
 B(0,y+h/2,0,w*.774,h,d*.693,wallColor);
 for(let side of [-1,1]){
 let z=side*d*.354;
 rep(11,(i,t)=>{let x=w*(t-.5)*.708;
 B(x,y+h*.449,z,w*.058,h*.731,.022,0x652b1f);
 B(x,y+h*.536,z+side*.012,w*.051,h*.446,.01,ink);
 if(hero)rep(3,k=>B(x+(k-1)*w*.014,y+h*.526,z+side*.02,.004,h*.42,.003,tile));
 });
 rep(12,(i,t)=>{const x=(t-.5)*w*.776;C(x,y+h/2,z*1.071,w*.012,w*.011,h,wallColor,8);
 if(hero){B(x,y+h*.9,z*1.115,.049,.061,.081,aqua);B(x,y+h*.965,z*1.139,.071,.018,.09,gold)}});
 B(0,y+h*.931,z*1.127,w*.84,h*.13,.052,0x136a72);B(0,y+h*.822,z*1.145,.137,.067,.053,gold);B(0,y+h*.822,z*1.171,.125,.056,.055,0x13395d);
 }
 F(0,y+h,0,w,d,w*(has2?.112:.195),roofColor,gold);
 if(has2){
 B(0,y+h+w*.086,0,w*.687,w*.085,d*.561,red);B(0,y+h+w*.125,0,w*.71,w*.022,d*.6,aqua);
 F(0,y+h+w*.14,0,w*.909,d*.823,w*.19,roofColor,gold);
 both(f=>{if(hero)rep(10,(i,t)=>{const a=w*f*(.25+.185*t);O(a,y+h+w*(.17+.123*(1-t)**2),d*(.052+.336*t),.013,.025,.012,gold,6)})})
 }}
function pagodaHall(n=5,k=tile,w=1,h=1.32,style='red'){
 disk(0,.006,0,w*.57,.086,ivory,.738,8);rep(n,(i,t)=>{let sw=w*(1-t*.337),y=.08+i*h/n;
 H(0,y,0,sw,h/n*1.16,sw*.745,style,k);
 if(hero)rail(0,y+.02,sw*.322,sw*.728,10,i%2?red:ivory)});finial(0,h+.111,0,.096)
}
function pavilion(x,z,sc=1,shade=tile,y=0){
 go(x,z,sc,()=>{disk(0,0,0,.248,.045,ivory,1,8);
 radial(6,(a,t,v)=>C(t*.169,.17,v*.169,.016,.014,.268,red,6));
 roofRound(0,.302,0,.284,.188,shade,6);finial(0,.461,0,.072)},0,y)
}
function lantern(x,y,z){C(x,y,z,.022,.02,.114,gold,6);O(x,y,z,.044,.043,.044,0xe14424,8);B(x,y-.075,z,.008,.043,.009,red)}
function arch(n=1,c=ivory,k=iron){
 let spacing=n===1?.56:.355;
 rep(n+1,(i,t)=>{const x=spacing*(i-n/2);B(x,.331,0,.064,.664,.07,c);B(x,.095,0,.1,.192,.163,wall)});
 rep(n,(i,t)=>{const x=spacing*(i-(n-1)/2),h=i===(n-1)/2?.725:.57;
 B(x,h-.109,0,spacing+.066,.158,.087,c);B(x,h-.126,.046,spacing*.684,.066,.03,dark);
 F(x,h-.016,0,spacing+.168,.29,.134,k,c===ivory?wall:gold);
 if(hero)rep(3,(j,t)=>B(x+(t-.5)*spacing*.438,h-.12,.063,.027,.028,.01,gold))})
}
function gate(k=iron,w=1.12,h=.32){
 B(0,h/2,0,w,h,.43,0x827964);B(0,h,0,w+.046,.054,.462,wall);
 rep(12,(j,t)=>B(w*(t-.5),h+.057,.209,.06,.081,.045,wall));
 [0,.219,-.219].forEach((x,i)=>{let r=i?.055:.086;B(x,h*.277,.22,2*r,h*.556,.022,ink);O(x,h*.554,.22,r,r,.018,ink)});
 H(0,h+.032,0,w*.851,.381,.516,'wood',k)
}
function bridge(n=1,w=1.48,h=.245,d=.188,col=ivory,rails=true){
 let span=w/n,profile=t=>.068+h*(1-(2*t-1)**2),N=hero?max(30,7*n):max(14,5*n);
 rep(N,(i)=>{const t=i/N,v=(i+1)/N,xa=(t-.5)*w,xb=(v-.5)*w;
 const low=a=>{const l=2*(a*n%1)-1;return(profile(a)-.038)*sqrt(max(0,1-l*l))};
 const x=(xa+xb)/2,H=profile((t+v)/2),bottom=low((v+t)/2);
 B(x,(H+bottom)/2,0,w/N+.002,H-bottom,d,col);
 if(rails)both(f=>{R([xa,profile(t)+.053,d*.495*f],[xb,profile(v)+.053,d*.495*f],.009,col,5);
 if(i%2===0)B(x,H+.029,d*.49*f,.014,.077,.014,col)});
 });
 rep(n+1,(i,t)=>{let hh=profile(t);B(w*(t-.5),hh/2,0,.034,hh,d+.022,col)})
}
function boat(sail=false,mastColor=ivory){
 C(0,.066,0,.225,.324,.117,wood,14,.317);disk(0,.113,0,.285,.014,0xd6a166,.252,14);
 if(sail){R([-.056,.104,0],[-.056,.752,0],.014,bark);
 tri([-.04,.699,0],[-.04,.173,0],[.266,.173,0],mastColor);tri([-.071,.585,0],[-.259,.167,0],[-.071,.167,0],tile);
 }else{
 R([-.307,.177,0],[-.506,.002,.209],.013,ochre);
 rep(10,(i,t)=>{const y=.126+.103*sin(t*PI),z=.09*cos(t*PI);B(.041,y,z,.293,.024,.031,iron)});
 both(f=>B(.041,.179,.078*f,.285,.105,.017,bark))
 }}
function lanternBoat(){boat();H(0,.127,0,.48,.191,.183,'red',tile);both(f=>lantern(f*.19,.186,.084))}
function village(n=4,style='white',tall=false){
 rep(n,(i,t)=>{let w=1.53/n,h=(tall?.51:.313)*(.858+u()*.302);
 H((t-.5)*(1.484-w),0,(u()-.5)*.155,w*1.05,h,.415,style);
 if(style==='white')B((t-.5)*(1.484-w)+w*.412,h*.529,.004,.028,h*.973,.339,ivory);
 if(style==='wood')lantern((t-.5)*(1.484-w)+.073,h*.58,.195)})
}
function homes(hue='white'){
 H(0,0,-.194,.878,.426,.41,hue);both(f=>go(f*.451,.147,.73,()=>H(0,0,0,.725,.412,.409,hue),f*PI/2));
 T(-.251,.004,.157,.353,'round')
}
function watch(k=iron){
 C(0,.206,0,.354,.294,.411,grey,4,1,PI/4);
 rep(3,(i,t)=>B((t-.5)*.258,.263,.229,.061,.109,.034,ink));B(0,.415,0,.546,.073,.513,wall);
 H(0,.438,0,.474,.243,.402,'wood',k)
}
function ridgeWall(end=false){
 const pts=[[-.86,.11,.182],[-.61,.315,.073],[-.244,.407,.203],[.096,.586,.01],[.337,.672,-.222],[.663,.542,-.317],[.841,.35,-.149]];
 rep(14,(i,t)=>{let y=.235+.361*sin(t*2.71);K(t*1.562-.781,-.009,-.116,.165,y*.79,.336,0x73945b)});
 arcWall(pts,.163,.5);
 [1,3,5].forEach(i=>{let [x,y,z]=pts[i];go(x,z,.575,()=>watch(end?red:iron),.05,y-.075)});
}
function palace(){
 rep(3,(i)=>{let h=.075*(i+1),w=1.485-i*.097,d=.89-i*.071;B(0,h-.038,-.101,w,.079,d,0xe5d7bf);B(0,h,-.101,w+.024,.016,d+.023,white);
 both(f=>{rail(f*w*.329,h,d*.51-.093,w*.298,hero?9:4);steps(f*.495,.494-i*.09,.158,h,.193-i*.022,5)})});
 steps(0,.716,.325,.229,.47,14);
 rep(14,(i)=>B(0,.229*(i+.5)/14+.01,.716-.47*(i+.5)/14,.118,.016,.036,ivory));
 go(0,-.105,1,()=>hall(1.365,.826,.234,0xf5a22d,true));
 both(f=>{H(f*.698,.002,-.426,.252,.309,.268,'red');T(f*.753,.003,.241,.277,'pine');C(f*.316,.294,.293,.055,.061,.113,0x966432,10)});
}
function altar(){
 rep(3,i=>{let r=.681-.07*i,y=.074*i;
 disk(0,y,0,r,.073,white);radial(hero?48:20,(a,t,v)=>{if(abs(t)>.174)B(r*t,y+.102,r*v,.013,.077,.015,white,a)})});
 steps(0,.778,.199,.222,.298,10);
 rep(3,i=>{let y=[.226,.746,1.033][i],r=.471-.076*i,h=i?.156:.345;
 C(0,y+h/2,0,r*.797,r*.765,h,red,28);
 radial(22,(a,t,v)=>{B(r*.776*t,y+h*.42,r*.776*v,r*.111,h*.666,.018,0x6e281d,a);B(r*.81*t,y+h*.79,r*.81*v,r*.242,.068,.025,aqua,a)});
 disk(0,y+h,0,r*.96,.03,0x115481);
 C(0,y+h+.028,0,r*.8,r*.76,.042,red,28);
 roofRound(0,y+h+.042,0,r*1.08,i===2?.188:.146,0x155398,32,0x5790b9)
 });finial(0,1.392,0,.152);both(f=>T(f*.63,0,-.244,.325,'pine'))
}
function summer(){
 K(-.179,0,-.322,.568,.383,.357,leaf);B(-.181,.184,-.229,.601,.359,.414,0xa5442a);
 go(-.181,-.239,.606,()=>pagodaHall(3,tile,.914,1.13),0,.367);
 H(.343,.014,-.265,.585,.238,.237,'teal');
 go(.144,.199,.868,()=>bridge(17,1.803,.139,.136),-.24);
 go(-.451,.437,.533,()=>boat(true));
}
function rockery(){rep(7,(i,t)=>{let x=t-.5;K(x,0,(u()-.5)*.261,.115,.245+u()*.431,.148,grey)})}
function moon(){
 const n=28;rep(n,i=>{let a=PI*2*i/n;B(.242*cos(a),.26+.242*sin(a),0,.091,.067,.132,0xdad5c5,0,a)});
 both(f=>{B(.49*f,.264,0,.43,.527,.121,white);B(.49*f,.542,0,.455,.054,.161,iron)})
}

function person(x,z,h=.22,robe=0x3d4d6a,skin=0xe6c2a0,yaw=0){
 go(x,z,1,()=>{C(0,h*.36,0,.03,.026,h*.52,robe,6);O(0,h*.74,0,.034,.036,.032,skin,6);if(hero)B(0,h*.5,.03,.05,.04,.02,robe)},yaw)
}
function flagPole(x,z,h=.78,cloth=0xd4231a){
 C(x,h/2,z,.012,.009,h,ivory,6);B(x+.11,h-.09,z,.2,.13,.012,cloth);
 if(hero){O(x+.05,h-.06,z+.008,.014,.014,.006,gold,5);O(x+.09,h-.04,z+.008,.008,.008,.005,gold,5)}
}
function star5(x,y,z,r,k=0xd4231a,face=0){
 const pts=[];rep(10,i=>{const a=-PI/2+i*PI/5,rr=i%2?r*.4:r;pts.push([x+rr*cos(a),y+rr*sin(a),z])});
 A(0,0,0,1,face,()=>{rep(10,i=>tri([x,y,z],pts[i],pts[(i+1)%10],k))})
}
function beast(x,z,yaw=0,k=0xcfc6b4){
 go(x,z,1,()=>{B(0,.1,0,.08,.09,.18,k);O(0,.17,.08,.042,.046,.05,k,6);O(0,.2,.12,.028,.03,.03,k,6);
 both(f=>{C(f*.028,.045,.05,.013,.011,.09,k,5);C(f*.028,.045,-.05,.013,.011,.09,k,5)});
 if(hero)B(0,.14,-.1,.03,.05,.06,k)},yaw)
}
function horseWalls(x,z,w,h,d,k=ivory){
 H(x,0,z,w,h,d,'white');both(f=>{B(x+f*w*.46,h*.62,z,.045,h*.78,d*.9,k);B(x+f*w*.46,h*1.02,z,.07,.05,d*.22,iron)});
 B(x,h*.98,z,w*.92,.035,d*.18,0x4a5560)
}
function deck(x,z,w,d,y=.04,k=wood){B(x,y,z,w,.028,d,k);if(hero)rep(max(4,Math.round(w/.08)),(i,t)=>B(x+w*(t-.5),y+.016,z,.01,.01,d*.96,bark))}
function posts(n,x0,x1,z,h,k=wood){rep(n,(i,t)=>C(x0+(x1-x0)*t,h/2,z,.016,.014,h,k,6))}
function waterPad(x,z,rx,rz,y=.012){disk(x,y,z,rx,.01,water,rz/rx,hero?22:12)}
function bloom(x,z,h=.42){T(x,.002,z,h,'pink');if(hero)rep(5,i=>O(x+(i-2)*.03,h*.72+(i%2)*.03,z+.04,.03,.024,.028,i%2?0xf0b7c6:0xe7a0b4,6))}
function snowCap(x,y,z,w,d){B(x,y,z,w,.03,d,white)}
function windowsGrid(x,y,z,w,h,cols,rows,k=ink){
 const c=hero?cols:max(2,cols-1),r=hero?rows:max(2,rows-1);
 rep(c,i=>rep(r,j=>B(x+w*((i+.5)/c-.5),y+h*((j+.5)/r),z,w/c*.42,h/r*.38,.016,k)))
}
function stupaWhite(sc=1,k=white){
 go(0,0,sc,()=>{disk(0,0,0,.16,.04,ivory,1,8);C(0,.12,0,.09,.07,.16,k,8);O(0,.24,0,.08,.07,.08,k,8);C(0,.34,0,.03,.008,.12,gold,6)})
}
function cabinBoat(col=red){boat();H(0,.12,0,.46,.18,.17,'red',col);both(f=>lantern(f*.18,.18,.08))}
function plankPath(pts,w=.12,y=.08,k=wood){
 segments(pts,(a,b)=>{const d=hypot(b[0]-a[0],b[2]-a[2]),n=max(3,Math.ceil(d/.07)),ang=-atan2(b[2]-a[2],b[0]-a[0]);
  rep(n,i=>{const t=(i+.5)/n;go(a[0]+t*(b[0]-a[0]),a[2]+t*(b[2]-a[2]),1,()=>{B(0,y,0,d/n+.01,.02,w,k)},ang)})
 })}

function greatwall(){
 ridgeWall();
 T(-.74,.01,.3,.3,'pine');T(.7,.01,.24,.28,'pine');T(-.2,.02,-.42,.26,'pine');
 P([[-.7,.28],[-.2,.12],[.35,-.08],[.72,-.18]],.07,.03,0xc2b49a)
}
function rampart(){
 ridgeWall(true);
 go(-.08,.22,.48,()=>{watch(tile);F(0,.7,0,.42,.34,.12,0x8a3a22,gold)},-.18,.34);
 go(.52,-.28,.4,()=>{C(0,.18,0,.16,.13,.34,grey,6);roofRound(0,.36,0,.2,.12,tile,6)},.3,.5);
 T(-.72,.01,.32,.32,'gold');T(.68,.01,.22,.3,'gold');T(.12,.02,-.4,.28,'gold');
 P([[-.62,.34],[-.1,.08],[.4,-.2],[.78,-.12]],.06,.028,0xb08958)
}

function mazu(){
 K(0,0,.02,.46,.24,.34,0x9a9488);K(.22,.02,.14,.2,.14,.16,0x8b857a);K(-.2,0,-.1,.18,.12,.15,0xa39c90);
 C(0,.5,.02,.17,.12,.52,0xc9c3b6,10);O(0,.82,.02,.095,.1,.09,0xd5cfc2,8);
 B(0,.93,.02,.18,.055,.13,0xc4beb2);B(0,.97,.02,.22,.028,.15,0xb7b1a4);
 both(f=>R([f*.1,.68,.04],[f*.03,.56,.16],.028,0xc9c3b6,6));
 B(0,.55,.18,.14,.028,.05,0xd0cabd);O(0,.55,.21,.03,.02,.03,0xd0cabd,6);
 if(hero){B(0,.62,.12,.16,.08,.04,0xbfb9ac);disk(0,.24,.02,.2,.03,0xb0aaa0,1,10)}
 T(-.42,.01,-.22,.28,'pine');T(.44,.01,-.18,.26,'round')
}
function arcstreet(){
 P([[-.08,.62],[.02,.2],[-.04,-.28],[.06,-.62]],.22,.02,0x8d8880);
 both(f=>{
  rep(9,(i,t)=>{const z=.58-t*1.16,h=.28+.04*(i%3);B(f*.34,h/2,z,.22,h,.12,0x8a8478);
   if(hero)rep(3,k=>B(f*.34,h*(.25+k*.22),z+.062,.18,.03,.02,0x7a746a))});
  B(f*.34,.34,0,.08,.68,1.28,0x7d776e)
 });
 H(-.12,0,-.48,.42,.32,.28,'white');T(.28,.01,.42,.26,'round')
}
function avenue(){
 P([[0,.523],[0,-.62]],.16,.018,0xd8cbb4);
 rep(5,(i,t)=>{const z=.46-t*.98;both(f=>{beast(f*.28,z,f>0?-PI/2:PI/2);if(i%2)C(f*.42,.22,z,.03,.028,.44,ivory,8)})});
 both(f=>T(f*.58,.01,-.2,.3,'pine'))
}
function battlement(){
 B(0,.22,0,1.42,.44,.28,grey);B(0,.46,0,1.48,.05,.32,wall);
 rep(16,(i,t)=>B(1.4*(t-.5),.54,.12,.06,i%2?.1:.05,.04,wall));
 both(f=>{go(f*.52,0,.72,()=>{B(0,.28,0,.38,.56,.34,grey);windowsGrid(0,.12,.18,.28,.36,2,2);H(0,.56,0,.42,.28,.36,'wood',iron)},0)});
 gate(iron,.7,.28);T(-.7,.01,.28,.24,'pine')
}
function beacon(){flagPole(0,.04,.92);K(-.18,0,.08,.16,.1,.12,grey);T(.28,.01,-.16,.26,'pine');disk(0,0,0,.22,.03,wall,1,10)}
function blossom(){bloom(-.22,.08,.52);bloom(.18,-.12,.48);bloom(.02,.22,.4);bloom(-.08,-.24,.36);if(hero)rep(8,i=>O((i-3.5)*.08,.02,.28,.03,.012,.03,0xf0b7c6,5))}
function boardwalk(){
 const pts=[[-.62,.42],[-.28,.18],[.08,.06],[.42,-.12],[.68,-.28]];
 plankPath(pts,.16,.07);segments(pts,(a,b)=>{both(f=>{R([a[0],.16,a[2]+f*.09],[b[0],.16,b[2]+f*.09],.01,wood,5)})});
 posts(6,-.6,.66,.1,.12);T(-.5,.01,-.28,.24,'round');O(.3,.03,.22,.08,.02,.06,leaf,6)
}
function brickpalace(){
 B(0,.28,0,1.18,.56,.62,0xe6d3a0);B(0,.58,0,1.22,.05,.66,0xd8c48c);
 F(0,.6,0,1.28,.72,.22,0xb4332a,0xd9cbb6);
 windowsGrid(0,.18,.32,1.02,.42,6,2,0x3a4a52);
 both(f=>C(f*.22,.22,.36,.03,.028,.4,ivory,8));
 B(0,.08,.4,.5,.08,.18,0xd8c48c);steps(0,.52,.28,.1,.16,4);
 B(0,.72,0,.28,.16,.22,0xe6d3a0);F(0,.8,0,.36,.28,.1,0xb4332a,gold);
 T(-.62,.01,.22,.26,'round')
}
function cables(){
 const half=.5,deck=.24,sag=.4,peak=.74,cableY=x=>sag+(peak-sag)*(x/half)**2;
 both(f=>{B(f*half,.38,0,.07,.76,.09,0xc43a2a);B(f*half,.78,0,.13,.05,.12,0xa83224);B(f*.58,.1,0,.12,.14,.12,grey)});
 B(0,deck,0,1.18,.045,.16,0xc43a2a);both(f=>B(0,.28,f*.08,1.18,.018,.018,0xa83224));
 const arcN=hero?18:10,arc=(z,r,k)=>{const pts=[];rep(arcN+1,i=>{const x=half*(2*i/arcN-1);pts.push([x,cableY(x),z])});L(pts,r,k,5)};
 arc(0,.012,0xc43a2a);arc(.035,.008,0xa83224);
 const n=hero?14:8;rep(n,(i,t)=>{const x=half*1.7*(t-.5),y=cableY(x);both(f=>R([x,y,f*.03],[x,deck+.03,f*.07],.005,0xd8d0c4,4))});
 K(-.7,0,-.06,.12,.22,.11,0x6a7a58);K(.7,0,.05,.12,.2,.11,0x6a7a58)
}
function castle(){
 B(0,.38,0,.92,.76,.7,0xb08958);B(0,.78,0,.98,.06,.76,0x9a7348);
 windowsGrid(0,.12,.36,.78,.62,5,4,ink);windowsGrid(.47,.12,0,.01,.62,1,4,ink);
 both(f=>{B(f*.5,.5,0,.12,.9,.12,0xa67c4e);B(f*.5,.98,0,.16,.08,.16,0x8d6840)});
 H(0,.8,0,.7,.28,.52,'wood',iron);gate(iron,.55,.22);T(-.58,.01,.28,.24,'round')
}
function causeway(){
 B(0,.05,0,1.62,.1,.28,0x6a8a48);B(0,.11,0,1.62,.03,.22,0x7a9a52);
 go(0,0,.42,()=>bridge(1,.7,.16,.2,ivory));
 both(f=>rep(4,i=>T(f*(.28+i*.16),.02,(i%2)*.08-.04,.28,'willow')));
 waterPad(0,.28,.7,.18);waterPad(0,-.28,.7,.18)
}
function chengde(){
 waterPad(0,.18,.7,.28);
 pavilion(-.28,.16,.9,tile,.02);pavilion(.06,.22,1.05,tile,.02);pavilion(.34,.12,.86,tile,.02);
 go(-.02,.18,.7,()=>bridge(3,1.1,.1,.12,ivory));
 K(.22,0,-.32,.42,.28,.28,leaf);
 H(-.18,.18,-.38,.42,.34,.32,'tibet');H(.28,.22,-.42,.36,.4,.28,'tibet');
 roofRound(.28,.62,-.42,.16,.1,gold,8);T(-.5,.01,-.2,.26,'pine')
}
function cinema(){
 B(0,.16,0,1.48,.32,.7,0x3a342c);steps(0,.48,.7,.16,.28,7);
 both(f=>{B(f*.58,.42,-.08,.22,.84,.22,0x2c2824);F(f*.58,.84,-.08,.3,.28,.12,iron,grey)});
 B(0,.5,-.12,1.22,.7,.5,red);F(0,.86,-.12,1.38,.62,.22,iron,gold);
 B(0,.42,.16,.42,.5,.08,0x6a1c16);both(f=>C(f*.28,.4,.16,.04,.036,.5,dark,8));
 lantern(-.2,.62,.2);lantern(.2,.62,.2)
}
function cliffhall(){
 K(-.08,0,-.12,.5,.86,.28,0x8a7a68);K(.22,.1,-.18,.28,.62,.2,0x7a6a58);
 both(f=>C(f*.16,.28,.16,.02,.018,.5,wood,6));
 H(0,.42,.12,.7,.36,.32,'wood',iron);F(0,.78,.12,.82,.4,.14,iron,grey);
 B(0,.4,.28,.74,.04,.12,wood);rail(0,.42,.34,.7,8,ivory);
 T(.4,.01,.22,.24,'pine')
}
function clock(){
 B(0,.46,0,.38,.92,.38,0xc4b49a);B(0,.94,0,.44,.08,.44,0xb0a088);
 C(0,1.08,0,.16,.02,.12,0x8a3030,8);finial(0,1.16,0,.12);
 disk(0,.62,.2,.12,.02,ivory,1,16);B(0,.62,.214,.01,.08,.01,ink);B(.03,.62,.214,.06,.01,.01,ink);
 windowsGrid(0,.16,.2,.26,.36,2,2);steps(0,.28,.22,.08,.12,3);T(.36,.01,.18,.24,'round')
}
function courtyard(){
 if(s.id==='重庆-2'){
   B(0,.028,0,1.31,.052,.95,0xa18b6c);
   both(f=>{
     H(0,.04,f*.339,1.28,f<0?.391:.265,.263,'wood',iron);
     go(f*.471,0,1,()=>H(0,.046,0,.532,.311,.29,'wood',iron),PI/2);
     lantern(f*.208,.274,.487)
   });
   H(0,.041,.419,.341,.328,.186,'wood',iron);return
 }
 B(0,.02,0,1.46,.04,.18,0xcfc6b6);
 both(f=>{H(f*.42,0,-.28,.5,.38,.34,'white');H(f*.42,0,.22,.5,.34,.32,'white');
  B(f*.68,.2,0,.08,.4,.7,grey)});
 H(0,0,-.42,.7,.42,.3,'white');H(0,0,.4,.62,.3,.26,'white');
 moon();T(-.2,.01,.02,.22,'round');
 if(hero)both(f=>B(f*.42,.2,.02,.46,.02,.04,wood))
}
function covered(){
 go(0,0,1,()=>bridge(3,1.52,.2,.22,wood));
 B(0,.28,0,1.42,.04,.28,wood);both(f=>posts(8,-.66,.66,f*.12,.28));
 F(0,.42,0,1.5,.34,.12,0x4a5560,grey);
 pavilion(0,0,.7,0x4a5560,.28);pavilion(-.42,0,.55,0x4a5560,.22);pavilion(.42,0,.55,0x4a5560,.22);
 waterPad(0,.22,.7,.12)
}
function curvewall(){
 arcWall([[-.78,.08,.22],[-.42,.18,-.08],[-.02,.22,-.28],[.4,.16,-.12],[.76,.1,.18]],.16,.42,grey);
 both(f=>{C(f*.62,.2,.16,.16,.14,.36,grey,10);B(f*.62,.4,.16,.2,.05,.2,wall)});
 H(.1,.22,-.22,.4,.26,.28,'wood',iron);T(-.5,.01,.32,.24,'round')
}
function farm(){
 H(-.08,0,-.12,.7,.36,.42,'white');B(-.08,.08,.12,.74,.16,.08,0xc4a882);
 both(f=>B(f*.42,.12,.18,.08,.24,.42,0xc4a882));
 B(0,.02,.28,.7,.03,.28,0xc2b49a);T(.4,.01,-.22,.28,'round');
 if(hero){O(.22,.04,.3,.06,.03,.05,leaf,6);B(-.28,.06,.3,.12,.08,.08,wood)}
}
function fivebridge(){
 go(0,0,1,()=>bridge(15,1.56,.16,.24,ivory));
 pavilion(0,0,1.18,tile,.16);both(f=>{pavilion(f*.4,0,.86,tile,.1);pavilion(0,f*.28,.86,tile,.1)});
 waterPad(0,.28,.72,.16);waterPad(0,-.28,.72,.16)
}
function flaghall(){
 K(0,0,-.08,.5,.22,.3,0x8a7a58);
 B(0,.28,.02,.08,.5,.08,grey);
 Q([-.02,.52,.06],[.42,.62,.06],[.38,.28,.06],[-.02,.22,.06],0xd4231a);
 star5(.12,.46,.07,.07,gold);
 steps(0,.28,.3,.16,.2,6);T(-.4,.01,.2,.26,'gold')
}
function flatboat(){
 C(0,.04,0,.16,.28,.06,wood,12,.28);disk(0,.07,0,.2,.01,0xd6a166,.24,12);
 R([-.22,.08,0],[-.4,.02,.12],.01,ochre);waterPad(0,.1,.4,.16)
}
function foundation(){
 rep(4,i=>{const w=1.42-i*.18,d=.9-i*.12,h=.1*(i+1);B(0,h-.05,-.04,w,.1,d,0xc4b49a);B(0,h,-.04,w+.03,.02,d+.03,0xd8cbb4)});
 steps(0,.5,.4,.4,.36,10);both(f=>B(f*.5,.22,-.1,.1,.36,.1,0xb8b0a1));
 T(-.62,.01,.28,.24,'pine');K(.58,0,.22,.12,.1,.1,grey)
}
function gatewaywood(){
 both(f=>C(f*.28,.32,0,.035,.03,.64,wood,6));
 B(0,.62,0,.7,.08,.12,wood);F(0,.66,0,.86,.28,.16,0x4a4038,0x8a6844);
 B(0,.28,.02,.18,.4,.04,dark);if(hero)both(f=>lantern(f*.22,.5,.08));
 T(-.46,.01,.2,.24,'round')
}
function glass(){
 const g=0x7ec8c4,e=0xc7f7f3;
 B(0,.1,-.22,1.12,.03,.16,g);both(f=>B(f*.48,.1,.1,.16,.03,.64,g));
 both(f=>{B(0,.2,-.22-f*.07,1.12,.02,.012,e);B(f*.48,.2,.1,.012,.02,.64,e)});
 posts(7,-.5,.5,-.22,.1,e);T(-.58,.01,.28,.22,'round')
}
function golden(){
 K(0,0,-.1,.4,.2,.28,leaf);hall(.9,.52,.16,gold,true,red);
 roofRound(0,.62,0,.28,.16,gold,8);finial(0,.8,0,.1);
 steps(0,.4,.28,.16,.22,6);T(-.46,.01,.22,.26,'pine');T(.48,.01,.18,.24,'pine')
}
function hillside(){
 K(0,0,-.16,.7,.42,.4,0x8a7a58);
 rep(4,(i,t)=>{const y=.06+t*.28,z=.28-t*.22;H(-.28+t*.12,y,z,.5,.28,.28,'wood');
  both(f=>C(-.28+t*.12+f*.16,y*.5,z+.12,.016,.014,y+.04,bark,5))});
 T(.42,.08,-.28,.26,'round');P([[-.4,.4],[.1,.1],[.3,-.2]],.08,.03,0xc2b49a)
}
function icecastle(){
 B(0,.22,0,.9,.44,.6,0xd7eef6);B(0,.46,0,.96,.05,.66,0xeaf7fb);
 both(f=>{C(f*.38,.5,0,.12,.08,.7,0xc5e6f2,8);C(f*.38,.9,0,.1,.02,.16,white,8)});
 C(0,.62,0,.16,.1,.7,0xd7eef6,8);C(0,1.02,0,.12,.02,.18,white,8);
 snowCap(0,.46,0,.96,.66);windowsGrid(0,.16,.31,.7,.3,4,2,0x9ec4d4);
 T(-.55,.01,.22,.22,'pine',0xdde8ea)
}
function jetty(){
 deck(0,.08, .22,1.15,.06);both(f=>posts(8,-.02,.02,0,.1));
 rep(8,(i,t)=>both(f=>C(f*.1,.05,.5-t*1.05,.014,.012,.1,bark,5)));
 go(.02,.52,.45,()=>boat());T(-.28,.01,-.42,.22,'round')
}
function jin(){
 waterPad(0,.08,.42,.32);
 B(0,.08,.08,.7,.04,.12,ivory);B(0,.08,.08,.12,.04,.62,ivory);
 both(f=>rail(0,.1,.08+f*.28,.66,8));rail(0,.1,.08,.12,4);
 hall(.95,.5,.02,tile,true);T(-.48,.01,-.22,.42,'round');T(.5,.01,-.18,.36,'round');
 steps(0,.42,.28,.08,.16,4)
}
function kiln(){
 C(0,.28,0,.32,.22,.5,0xc4a070,12,.86);C(0,.56,0,.22,.08,.16,0xb08958,10);
 C(.28,.5,-.12,.05,.04,.7,0x8a6844,8);C(.28,.88,-.12,.06,.03,.08,grey,8);
 B(0,.08,.28,.2,.12,.08,ink);if(hero)rep(4,i=>O(-.3+i*.12,.04,.32,.05,.04,.05,0xd8d0c4,6));
 T(-.46,.01,-.16,.22,'round')
}
function lane(){
 village(5,'white');
 rep(5,(i,t)=>{const x=(t-.5)*1.2;both(f=>B(x+f*.14,.34,(u()-.5)*.08,.04,.42,.28,ivory));B(x,.5,0,.3,.04,.08,iron)});
 P([[0,.42],[0,-.2]],.14,.02,0xcfc6b6);T(-.62,.01,.28,.24,'round');lantern(.4,.28,.22)
}
function lanterns(){
 R([-.62,.5,.1],[.62,.5,.1],.008,bark,4);
 rep(hero?9:5,(i,t)=>lantern(.56*(t-.5)*2,.42,.1));
 both(f=>C(f*.62,.26,.1,.016,.014,.52,wood,6));T(-.4,.01,-.2,.24,'round')
}
function library(){
 H(0,0,-.08,.86,.52,.5,'wood',0x6a5348);B(0,.54,-.08,.9,.04,.54,0x5a4638);
 windowsGrid(0,.16,.18,.7,.32,4,2);F(0,.52,-.08,.96,.58,.16,0x4a4038,0x8a6844);
 waterPad(0,.32,.36,.16);T(-.48,.01,.2,.26,'round');rail(0,.04,.22,.5,6,ivory)
}
function lighthouse(){
 C(0,.42,0,.12,.08,.84,white,10);rep(4,i=>C(0,.16+i*.18,0,.125,.125,.06,0xd4231a,10));
 C(0,.9,0,.1,.1,.12,0x2a3d42,8);O(0,.98,0,.06,.05,.06,gold,8);roofRound(0,.96,0,.12,.1,0xb4332a,8);
 K(.22,0,.16,.16,.1,.12,grey);waterPad(0,.28,.5,.16)
}
function lodge(){
 C(0,.16,0,.28,.22,.28,0xe8dcc0,8);roofRound(0,.3,0,.32,.16,0xc4a070,8,ivory);
 B(0,.1,.24,.12,.16,.04,wood);T(-.36,.01,-.12,.2,'round');
 if(hero)O(.28,.04,.16,.08,.03,.06,leaf,6)
}
function loghouse(){
 B(0,.2,0,.7,.4,.46,wood);rep(5,i=>B(0,.06+i*.07,.24,.72,.03,.02,bark));
 F(0,.4,0,.82,.56,.18,0x5a4638,ivory);snowCap(0,.58,0,.7,.4);
 B(0,.12,.24,.12,.2,.03,dark);windowsGrid(0,.16,.24,.5,.18,2,1);
 T(-.42,.01,.16,.24,'pine',0xdde8ea);snowCap(-.42,.22,.16,.16,.16)
}
function loom(){
 B(0,.08,0,.5,.04,.28,wood);both(f=>C(f*.22,.2,0,.016,.014,.28,bark,5));
 B(0,.28,0,.48,.03,.04,wood);
 const cols=[0xd4231a,0xe89a21,0xf0d24a,0x3f8a45,0x216197,0x7a3d8a];
 rep(hero?12:6,(i,t)=>B(.4*(t-.5),.16,.02,.028,.16,.02,cols[i%6]));
 person(.28,.16,.2,0xc45a3a);T(-.4,.01,-.16,.22,'palm')
}
function lu(){
 H(-.16,0,-.22,.7,.38,.4,'white');B(-.16,.2,.0,.16,.28,.04,dark);
 B(-.42,.22,-.08,.08,.44,.36,ivory);B(.1,.22,-.08,.08,.44,.36,ivory);
 T(-.46,.01,.22,.3,'round');T(-.28,.01,.32,.26,'round');T(.08,.01,.28,.22,'pink');
 go(.38,.28,.55,()=>bridge(1,.8,.16,.16,ivory));T(.52,.01,.12,.3,'willow');
 P([[-.1,.1],[.2,.22]],.08,.02,0xcfc6b6)
}
function mansion(){
 both(f=>B(f*.62,.22,0,.1,.44,1.1,red));B(0,.22,-.52,1.3,.44,.1,red);
 H(0,0,-.22,.9,.46,.42,'red');H(0,0,.18,.7,.34,.32,'red');
 gate(tile,.7,.22);moon();T(-.4,.01,.32,.24,'pine');T(.42,.01,.3,.22,'round')
}
function marble(){
 arch(3);B(0,.02,0,1.2,.03,.3,ivory);steps(0,.28,.4,.06,.16,3);
 both(f=>T(f*.55,.01,-.2,.26,'pine'));disk(0,0,-.28,.16,.04,wall,1,10)
}
function marker(){
 B(0,.08,0,.36,.16,.22,grey);B(0,.42,0,.22,.56,.1,0xb8b0a1);
 B(0,.72,0,.26,.06,.12,wall);if(hero)B(0,.46,.06,.12,.2,.01,ink);
 T(.28,.01,-.16,.24,'pine',0xdde8ea);K(-.22,0,.12,.12,.08,.1,grey)
}
function market(){
 P([[0,.5],[0,-.5]],.2,.02,0xc4a070);
 both(f=>rep(4,(i,t)=>{const z=.42-t*.84;H(f*.38,0,z,.32,.3,.24,'wood');lantern(f*.22,.28,z+.1);
  if(hero)B(f*.22,.2,z,.1,.08,.02,tile)}));
 T(-.58,.01,.4,.22,'round')
}
function memorial(){
 B(0,.06,0,.7,.12,.4,0xd8d2c6);B(0,.55,0,.16,.9,.1,0xe8e2d6);
 B(0,1.02,0,.22,.06,.12,0xd0cac0);steps(0,.32,.36,.08,.16,4);
 H(-.42,0,-.18,.5,.32,.3,'white');T(.46,.01,.18,.24,'round')
}
function monastery(){
 H(0,0,-.22,.8,.42,.4,'red');both(f=>H(f*.46,0,.08,.4,.32,.3,'red'));
 go(-.28,-.28,.5,()=>pagoda(5,ivory,iron,.28,1.05));
 H(.34,0,-.32,.36,.5,.28,'tibet');gate(tile,.6,.2);
 T(-.55,.01,.28,.24,'pine');T(.55,.01,.26,.22,'pine')
}
function mudgate(){
 B(0,.28,0,1.1,.56,.28,0xc4a070);B(0,.58,0,1.16,.06,.32,0xb08958);
 B(0,.2,.15,.28,.36,.04,ink);O(0,.4,.15,.14,.14,.03,ink,8);
 both(f=>B(f*.62,.18,.04,.28,.36,.2,0xb89568));
 if(hero)rep(8,i=>B(-.48+i*.14,.5,.15,.08,.04,.02,0xa67c4e));
 T(.5,.01,.28,.2,'round')
}
function mudhouse(){
 B(0,.28,0,.7,.56,.5,0xc4a070);B(0,.58,0,.74,.05,.54,0xb08958);
 windowsGrid(0,.18,.26,.5,.32,3,2,0x6b4131);
 if(hero)rep(3,i=>B(-.16+i*.16,.34,.27,.1,.12,.02,wood));
 B(.42,.22,-.08,.28,.44,.28,0xb89568);rep(4,i=>B(.42,.1+i*.08,.07,.22,.03,.02,ink));
 T(-.42,.01,.18,.22,'round')
}
function museumship(){
 const n=hero?5:5;rep(n,(i,t)=>{const x=.7*(t-.5)*2;C(x,.28,0,.16,.16,.5,0xc5ced4,10,.7);
  roofRound(x,.52,0,.18,.12,0xd5dde2,8,0xe8eef0)});
 B(0,.08,.28,1.2,.06,.28,0xb8c0c4);
 go(0,.22,.7,()=>{C(0,.06,0,.12,.22,.08,wood,10,.3);disk(0,.1,0,.16,.01,0xd6a166,.26,10)});
 T(.58,.01,-.22,.22,'palm')
}
function netboat(){
 boat();
 const n=hero?10:6;rep(n,(i,t)=>{const a=PI*(t-.5);L([[.1,.16,0],[.1+.28*sin(a),.08,.22*cos(a)],[.1+.34*sin(a),.02,.28*cos(a)]],.004,0xd8d0c4,4)});
 person(-.12,.02,.18,0x3a5a6a);waterPad(0,.2,.4,.16)
}
function octagon(){
 C(0,.22,0,.42,.38,.44,0xc4b49a,8);C(0,.46,0,.46,.4,.06,0xb0a088,8);
 roofRound(0,.48,0,.5,.2,0xb4332a,8,gold);star5(0,.78,.02,.1,0xd4231a);
 windowsGrid(0,.12,.3,.5,.24,4,1);steps(0,.4,.28,.08,.14,3);T(-.5,.01,.2,.24,'pine')
}
function oldtree(){
 T(0,.002,0,.78,'round');C(0,.16,0,.07,.05,.32,bark,7);
 if(hero){R([0,.28,0],[.22,.4,.08],.02,bark,5);R([0,.3,0],[-.2,.42,-.06],.018,bark,5);O(.18,.46,.06,.12,.08,.1,leaf,7)}
 K(.28,0,.16,.1,.08,.08,grey)
}
function palm(){T(0,.002,0,.7,'palm');if(hero){O(.08,.04,.1,.06,.02,.05,sand,6);K(-.12,0,.08,.08,.05,.06,0xc2b49a)}}
function pass(){
 K(-.5,0,-.16,.4,.5,.28,0x6a7a58);K(.52,0,-.18,.38,.46,.26,0x6a7a58);
 arcWall([[-.7,.2,.1],[-.3,.34,-.08],[.3,.32,-.1],[.68,.18,.08]],.14,.4,grey);
 gate(iron,.7,.3);H(0,.32,0,.5,.28,.34,'wood',iron);
 T(-.2,.1,-.3,.24,'pine')
}
function pinkbridge(){
 go(0,0,1,()=>bridge(1,1.2,.2,.18,ivory));
 bloom(-.4,.18,.46);bloom(.42,.12,.5);bloom(-.28,-.22,.38);bloom(.3,-.2,.4);
 waterPad(0,.22,.55,.14)
}
function plank(){
 K(-.2,0,-.1,.3,.9,.22,0x8a8478);
 const pts=[[-.5,.28],[-.2,.1],[.1,-.02],[.4,-.16]];
 plankPath(pts,.1,.42,wood);both(f=>R([-.5,.52,.28+f*.05],[.4,.52,-.16+f*.05],.008,ivory,4));
 posts(5,-.46,.36,.06,.42)
}
function pullers(){
 go(-.08,.08,.9,()=>{C(0,.05,0,.1,.26,.07,wood,10,.26);disk(0,.09,0,.14,.01,0xd6a166,.22,10);R([.2,.1,0],[.42,.04,.1],.008,bark,4)});
 person(.38,.22,.2,0x6a4a32);person(.52,.28,.2,0x5a4030);
 R([.18,.1,.08],[.5,.16,.26],.006,bark,4);waterPad(0,.2,.5,.16)
}
function punt(){boat();waterPad(0,.18,.4,.16);T(.32,.01,-.16,.24,'willow')}
function qiang(){
 C(0,.4,0,.2,.12,.8,0x8a8478,4,1,PI/4);C(0,.82,0,.14,.1,.12,0x7a746a,4,1,PI/4);
 windowsGrid(0,.2,.16,.16,.5,1,3);B(0,.1,.16,.1,.16,.03,ink);
 H(.32,0,.16,.36,.28,.26,'white');T(-.36,.01,.18,.22,'round')
}
function qinhuai(){
 waterPad(0,.02,.28,.7);
 both(f=>{H(f*.42,0,-.22,.4,.36,.3,'red');H(f*.42,0,.2,.4,.32,.28,'red');
  lantern(f*.22,.3,-.1);lantern(f*.22,.28,.22);B(f*.42,.04,0,.28,.04,.7,0xc4a070)});
 hall(.7,.36,.02,tile,false);go(0,.28,.5,()=>cabinBoat());
 go(0,-.28,.45,()=>bridge(1,.7,.12,.14,ivory))
}
function raft(){
 rep(8,i=>{
   const x=(i-3.5)*.038;
   R([x,.056,-.33],[x,.056,.291],.019,i%2?0xbd8c49:0xe0b866,6);
   R([x,.056,.291],[x,.105,.366],.019,0xd4ac68,6)
 });
 both(f=>B(0,.074,f*.241,.312,.011,.019,wood));
 rep(2,j=>{
   const z=.135-j*.165;
   B(0,.112,z,.256,.035,.085,ochre);
   B(0,.15,z-.047,.256,.116,.017,wood)
 });
 go(0,-.268,1,()=>person(0,0,.262,0xa94324),0,.07);
 C(0,.328,-.268,.083,.01,.045,0xe6b74e,8);
 R([.241,.025,.093],[.048,.325,-.328],.011,bark,5)
}
function rainbow(){
 go(0,0,1,()=>bridge(1,1.4,.28,.22,wood));
 both(f=>R([-.66,.22,f*.12],[.66,.22,f*.12],.012,0xd4231a,5));
 rep(10,(i,t)=>both(f=>B(1.3*(t-.5),.2,f*.12,.016,.12,.016,0xd4231a)));
 go(.2,.28,.4,()=>boat());T(-.5,.01,-.2,.24,'willow')
}
function rainbowpost(){
 const cols=[0xd4231a,0xe07a2a,0xf0d24a,0x3f8a45,0x216197,0x5a3d8a,0xd4231a];
 B(0,.4,0,.28,.8,.08,ivory);rep(7,(i,t)=>B(0,.12+t*.64,.05,.22,.08,.02,cols[i]));
 person(0,.12,.28,0xd4231a);T(-.32,.01,-.12,.22,'round')
}
function redboat(){cabinBoat(0xb4332a);both(f=>lantern(f*.16,.22,.1));waterPad(0,.16,.42,.18);T(-.36,.01,-.2,.24,'willow')}
function retreat(){
 waterPad(.1,.08,.55,.32);
 B(-.28,.08,-.1,.16,.04,.7,wood);both(f=>posts(6,-.28,-.28,f*.28,.12));
 F(-.28,.22,-.1,.22,.74,.08,0x4a5560,grey);
 go(.22,.18,.55,()=>{const pts=[];rep(7,i=>{const t=i/6;pts.push([(t-.5)*.7,.08,.12*sin(t*PI*2)])});plankPath(pts,.1,.08,ivory)});
 K(.4,.02,-.22,.16,.28,.12,0xd8d2c6);K(.28,.01,-.3,.12,.2,.1,0xcfc6b6);
 pavilion(-.1,-.28,.7,tile);T(.42,.01,.28,.26,'willow')
}
function ringcity(){
 radial(16,(a,t,v)=>{B(.62*t,.1,.5*v,.16,.2,.1,grey,a);if(hero)H(.5*t,.12,.4*v,.18,.16,.14,'white')});
 waterPad(0,0,.78,.58);disk(0,.01,0,.42,.02,0xcfc6b6,1.1,16);
 H(0,.02,0,.4,.28,.28,'white');T(-.2,.02,.1,.2,'round')
}
function rings(){
 [0.72,0.48,0.26].forEach((r,i)=>{disk(0,.02,0,r,.03,i%2?0x6a8a48:0xc4a070,0.78,hero?28:16);
  disk(0,.025,0,r-.08,.02,water,0.78,hero?24:14)});
 disk(0,.03,0,.16,.04,0xc4a070,0.8,12);H(0,.04,0,.22,.16,.16,'wood');
 go(-.2,-.1,.35,()=>watch())
}
function sail(){boat(true,white);waterPad(0,.16,.4,.16)}
function seaWall(){
 K(-.5,0,-.1,.4,.28,.24,0x6a7a58);
 arcWall([[-.7,.12,-.2],[-.3,.16,-.05],[.1,.14,.12],[.42,.1,.28]],.16,.4,grey);
 go(.5,.34,.7,()=>{watch(iron);B(0,.2,.2,.3,.2,.08,grey)},.4);
 waterPad(.2,.4,.6,.22);K(.7,.01,.42,.14,.1,.1,grey)
}
function sevenbridge(){
 go(0,0,1,()=>bridge(7,1.58,.14,.18,0xb8b0a1));
 waterPad(0,.2,.7,.12);T(-.55,.01,-.2,.28,'round');T(.52,.01,-.18,.26,'round');
 K(.4,.01,.22,.12,.1,.1,grey)
}
function ship(){
 C(0,.1,0,.2,.42,.16,wood,12,.28);disk(0,.18,0,.28,.02,0xd6a166,.24,12);
 R([-.04,.16,0],[-.04,.86,0],.016,bark);R([.16,.16,0],[.16,.7,0],.012,bark);
 tri([-.02,.8,0],[-.02,.22,0],[.28,.22,0],ivory);tri([.18,.64,0],[.18,.22,0],[.4,.22,0],ivory);
 tri([-.06,.7,0],[-.28,.22,0],[-.06,.22,0],tile);
 H(0,.18,-.08,.28,.16,.16,'wood');waterPad(0,.2,.5,.18)
}
function skybridge(){
 K(-.62,0,-.08,.22,.5,.18,0x7a7468);K(.62,0,.06,.22,.48,.18,0x7a7468);
 L([[-.6,.5,0],[-.3,.62,0],[0,.58,0],[.3,.62,0],[.6,.5,0]],.01,ivory,5);
 plankPath([[-.58,.0],[-.2,.02],[.2,-.02],[.58,0]],.1,.5,wood);
 const n=hero?10:6;rep(n,(i,t)=>{const x=1.1*(t-.5);R([x,.6,0],[x,.52,0],.005,ivory,4)});
 both(f=>R([-.58,.56,f*.05],[.58,.56,f*.05],.007,ivory,4))
}
function staff(){
 K(0,0,-.08,.4,.28,.26,leaf);R([-.04,.04,.1],[.06,1.12,-.04],.028,gold,8,.022);
 C(.02,.08,.08,.05,.04,.08,gold,8);O(.05,1.14,-.03,.04,.04,.04,gold,8);
 T(-.36,.01,.18,.26,'round');K(.3,.01,.16,.12,.1,.1,grey)
}
function stairs(){
 steps(0,.55,.36,.7,.9,hero?18:10);
 both(f=>T(f*.4,.02,.2,.26,'pine'));
 gate(iron,.5,.18);H(0,.72,-.42,.46,.26,.28,'red');
 K(-.5,0,-.2,.2,.3,.16,0x6a7a58)
}
function star(){disk(0,0,0,.2,.04,grey,1,10);star5(0,.42,.02,.28,0xd4231a);B(0,.12,0,.06,.2,.06,grey)}
function stele(){
 B(0,.06,0,.4,.12,.28,grey);B(0,.48,0,.22,.72,.1,0xcfc6b6);
 B(0,.86,0,.26,.08,.12,wall);if(hero)rep(4,i=>B(0,.3+i*.1,.055,.12,.02,.01,ink));
 T(-.32,.01,.16,.22,'pine')
}
function stepside(){
 steps(0,.4,.4,.4,.7,12);both(f=>{B(f*.24,.22,.05,.04,.36,.7,ivory);
  rail(f*.24,.28,.05,.04,1)});
 rail(-.24,.42,-.28,.04,1);both(f=>rep(6,i=>B(f*.24,.12+i*.05,.32-i*.1,.05,.08,.05,ivory)))
}
function stonearch(){
 go(0,0,1,()=>bridge(1,1.2,.26,.2,0xcfc6b6));
 B(0,.12,0,.9,.08,.16,0xb8b0a1);waterPad(0,.2,.55,.14);T(-.48,.01,-.16,.24,'willow')
}
function stonebridge(){
 B(0,.08,0,1.2,.08,.22,0xcfc6b6);both(f=>rail(0,.12,f*.1,1.16,10,ivory));
 both(f=>B(f*.5,.06,0,.12,.12,.26,0xb8b0a1));waterPad(0,.2,.55,.12);T(.46,.01,-.16,.22,'willow')
}
function suzhou(){
 // The distant pagoda is framed by the moon gate above the pond.
 waterPad(.04,.18,.641,.34,.021);
 go(-.12,-.04,.74,moon);
 go(-.154,-.47,.82,()=>pagoda(7,ivory,iron,.18,1.11));
 pavilion(.478,-.15,.91,iron);
 go(-.254,.285,.6,()=>bridge(1,.92,.12,.16,ivory));
 both(f=>{
   K(f*.53,0,.155,.139,.291,.137,0x88877d);
   K(f*.606,.008,.036,.093,f<0?.45:.16,.126,grey)
 });
 T(-.56,.015,-.22,.62,'pine');T(.548,.02,.22,.42,'willow');
 rep(9,i=>{
   const x=.159+.17*sin(i*4),z=.343+.077*cos(i*2.4);
   O(x,.041,z,.044,.009,.037,leaf,6);
   if(i===2||i===6)O(x,.065,z,.027,.025,.026,0xf2a5aa,6)
 })
}
function tablets(){
 rep(hero?8:5,(i,t)=>{const x=.9*(t-.5)*2;B(x,.06,0,.12,.12,.1,grey);B(x,.32,0,.1,.42,.05,0xcfc6b6);
  if(hero)B(x,.34,.03,.06,.2,.01,ink)});
 B(0,.02,0,1.2,.03,.28,0xd8cbb4);T(-.55,.01,-.18,.22,'pine')
}
function temple(){
 hall(1.05,.58,.04,tile,true);both(f=>H(f*.58,.02,.08,.32,.3,.26,'red'));
 gate(tile,.72,.22);steps(0,.4,.3,.08,.16,4);
 T(-.62,.01,-.2,.26,'pine');T(.62,.01,-.18,.24,'pine');lantern(-.2,.28,.28);lantern(.2,.28,.28)
}
function thatch(){
 B(0,.16,0,.62,.32,.42,0xc4a070);F(0,.32,0,.78,.54,.22,0xc4a05a,0xa88848);
 if(hero)rep(6,i=>B(-.28+i*.1,.4,.1,.08,.04,.4,0xb89558));
 B(0,.1,.22,.12,.18,.03,wood);T(-.4,.01,.16,.24,'round');
 if(hero)O(.28,.04,.2,.07,.03,.05,leaf,6)
}
function tomb(){
 hall(1.1,.6,.08,tile,true);B(0,.04,0,1.3,.08,.8,0xd8cbb4);
 B(0,.28,-.42,.5,.4,.36,red);F(0,.48,-.42,.6,.44,.14,tile,gold);
 K(0,.02,-.62,.28,.22,.2,0x6a8a48);steps(0,.5,.32,.1,.18,4);
 both(f=>T(f*.6,.01,.2,.26,'pine'))
}
function tower(){
 pagodaHall(hero?3:2,iron,.92,1.05,'wood');rail(0,.1,.28,.6,8,ivory);
 T(-.46,.01,.2,.24,'round');lantern(.28,.3,.2)
}
function towers108(){
 const rows=[1,3,3,5,5,7,9,11,13,15,17,19],earth=[0xc4a070,0xb08958,0xcbb48a,0xa67c4e];
 const side=hero?6:5;
 function miniStupa(sc){
  const r=.025*sc,h=.085*sc;
  B(0,h*.14,0,r*1.7,h*.28,r*1.7,ivory);
  C(0,h*.48,0,r,r*.92,h*.4,white,side);
  C(0,h*.82,0,r*.72,r*.08,h*.36,white,side);
 }
 rows.forEach((n,r)=>{
  const t=r/11,z=-.44+t*(.34+.44),y=.52+t*(.04-.52),span=n===1?.1:(n-1)*.07;
  B(0,y-.018,z,span+.12,.036,.078,earth[r%4]);
  B(0,y+.002,z,span+.1,.012,.07,earth[(r+1)%4]);
  rep(n,(i,u)=>{const x=n===1?0:(u-.5)*span;go(x,z,1,()=>miniStupa(n===1?1.18:1),0,y+.008)});
 });
}
function trail(){
 K(-.28,0,-.06,.22,.7,.2,0x8a8478);K(.3,0,.04,.2,.62,.18,0x7a7468);
 plankPath([[-.1,.4],[-.04,.1],[.02,-.16],[.08,-.4]],.08,.16,wood);
 both(f=>R([-.1,.26,.4],[.08,.26,-.4],.007,ivory,4));waterPad(0,.1,.16,.5)
}
function twin(){
 waterPad(.019,.065,.583,.376,.019);
 go(-.113,.244,1,()=>bridge(1,.82,.208,.157,ivory));
 go(.295,-.038,1,()=>{
   B(0,.093,0,.647,.048,.148,0xe2d7bc);
   both(f=>{rail(0,.115,f*.069,.654,9,ivory);B(f*.27,.055,0,.04,.102,.155,wall)})
 },PI/2);
 both(f=>H(f*.55,0,-.18,.325,.41,.264,'white'));
 T(-.553,.01,.202,.42,'willow')
}
function twinpagodas(){
 go(-.22,0,.7,()=>pagoda(7,0xe8c45c,gold,.28,1.15,8));
 go(.24,0,.66,()=>pagoda(7,0xe8eef0,0xc5ced4,.26,1.08,8));
 T(-.5,.01,.22,.22,'palm');waterPad(0,.28,.4,.12)
}
function warship(){
 B(0,.08,-.22,1.1,.12,.28,grey);both(f=>B(f*.5,.2,-.22,.12,.28,.12,grey));
 go(0,.18,.85,()=>{C(0,.1,0,.22,.4,.16,wood,12,.3);disk(0,.18,0,.3,.02,0xd6a166,.26,12);
  H(0,.18,0,.5,.28,.22,'wood',iron);flagPole(-.16,-.04,.5);flagPole(.16,-.04,.46)});
 waterPad(0,.3,.6,.2)
}
function westlake(){
 // Leifeng Pagoda behind the three stone lanterns.
 const copper=0x985c3a, eave=0x704533, trim=0xe9b064;
 K(-.067,0,-.302,.57,.231,.342,moss);
 rep(13,i=>{
   const a=i*PI/6, x=-.07+.402*sin(a), z=-.32+.202*cos(a);
   O(x,.128,z,.107,.111,.092,i%3?0x42744c:0x669347,hero?8:5);
   if(i%2===0)T(x,.112,z,.19+.09*cos(i),'round')
 });
 go(-.08,-.31,1,()=>{
   disk(0,0,0,.289,.062,ivory,1,8);
   rep(5,i=>{
     const y=.062+i*.173,r=.291-i*.021;
     C(0,y+.073,0,r*.685,r*.673,.148,copper,8);
     disk(0,y,0,r*.793,.014,0xe8c494,1,8);
     C(0,y+.15,0,r,r*.93,.025,eave,8);
     C(0,y+.184,0,r*.943,i===4?.034:r*.495,i===4?.091:.061,0xa76a43,8);
     radial(8,(a,t,v)=>{
       C(t*r*.763,y+.073,v*r*.763,.012,.012,.147,0x9e3421,6);
       if(hero) {
         const b=a+PI/8;
         B(sin(b)*r*.639,y+.079,cos(b)*r*.639,r*.31,.09,.009,0x4a2920,b);
         B(sin(b)*r*.708,y+.046,cos(b)*r*.708,r*.597,.012,.014,trim,b);
         R([t*r*1.04,y+.165,v*r*1.04],[t*r*.474,y+.212,v*r*.474],.006,trim,4)
       }
     })
   });
   finial(0,.978,0,.13)
 },0,.203);
 waterPad(.035,.298,.635,.288,.025);
 const stone=0xf4e9cc,edge=0xbaab8f;
 [[-.196,.409],[.359,.408],[.108,.151]].forEach(([x,z])=>go(x,z,1,()=>{
   disk(0,.034,0,.108,.005,0x93e4d7, .69,16);
   disk(0,.039,0,.09,.004,0x2ab4b7, .69,16);
   disk(0,.043,0,.059,.024,edge,1,12);
   O(0,.112,0,.056,.055,.056,stone,hero?14:8);
   radial(5,(a,t,v)=>O(t*.053,.11,v*.053,.013,.014,.013,0x4e3b32,hero?8:5));
   C(0,.174,0,.069,.04,.028,stone,8);
   C(0,.201,0,.031,.031,.049,0x756454,6);
   radial(6,(a,t,v)=>C(t*.032,.199,v*.032,.005,.005,.047,stone,4));
   C(0,.233,0,.047,.018,.024,stone,6);
   O(0,.256,0,.016,.018,.016,stone,7);O(0,.278,0,.01,.013,.01,stone,6)
 }));
 go(-.49,.238,.431,boat,.28,.029);
 T(-.609,.01,-.106,.422,'willow');T(.543,.01,-.117,.43,'willow');
}
function whitepagoda(){
 B(0,.035,0,.34,.07,.34,ivory);B(0,.085,0,.28,.04,.28,white);B(0,.12,0,.32,.03,.32,ivory);
 C(0,.28,0,.17,.15,.26,white,12);O(0,.34,0,.155,.12,.155,white,10);
 C(0,.46,0,.055,.048,.1,white,8);
 if(hero)rep(5,i=>C(0,.52+i*.028,0,.05-i*.004,.046-i*.004,.016,ivory,8));
 C(0,.78,0,.042,.006,.46,white,8);O(0,1.03,0,.018,.02,.018,gold,6);
 T(-.36,.01,.18,.24,'round');disk(0,0,0,.28,.04,wall,1,10)
}
function willow(){T(0,.002,0,.62,'willow');if(hero)waterPad(.12,.1,.22,.1)}
function windmill(){
 C(0,.32,0,.16,.12,.64,0xe8dcc0,8);roofRound(0,.64,0,.18,.12,0xb4332a,8);
 C(0,.5,.16,.04,.04,.06,wood,6);
 rep(4,i=>{const a=i*PI/2+.3;B(sin(a)*.16,.5+cos(a)*.16,.18,.06,.34,.02,ivory,0,a)});
 T(-.36,.01,.16,.22,'round')
}
function wuzhen(){
 // Water pavilions supported by timber piles. The canal remains open.
 both(f=>{
   go(f*.45,-.04,1,()=>{
     rep(3,(i,t)=>{
       const x=(t-.5)*.603;
       const h=i===1?.441:.318;
       both(g=>C(x+g*.09,.086,.163,.016,.014,.168,bark,6));
       B(x,.172,.067,.302,.041,.34,wood);
       H(x,.172,.039,.302,h,.288,'wood',iron);
       B(x,.254,.221,.26,.014,.015,ochre);
       if(hero) rep(6,(j,v)=>B(x+.26*(v-.5),.215,.221,.009,.083,.009,wood));
       if(i!==1) lantern(x,.371,.213)
     })
   },-f*PI/2)
 });
 go(0,-.4,.69,()=>bridge(1,.814,.205,.148,wall));
 go(-.008,.19,.53,boat,1.83,.015);
 T(-.44,.01,.367,.358,'willow')
}
function xitang(){
 // Long waterside covered walkway with an unbroken run of wooden posts.
 rep(4,(i,t)=>H(.468,0,-.359+t*.70,.31,.325+(i%2)*.10,.202,'white',iron));
 go(-.351,-.034,1,()=>{
   B(0,.069,0,1.021,.122,.261,bark);
   B(0,.219,-.101,1.02,.265,.04,ochre);
   F(0,.361,0,1.121,.372,.134,iron,grey);
   rep(11,(i,t)=>{
     C(t-.5,.228,.109,.016,.014,.278,wood,6);
     if(i%2===0)go(t-.5,.133,.676,()=>lantern(0,.392,0))
   })
 },PI/2);
 go(.057,.311,.64,()=>bridge(1,1,.271,.167,wall));
 go(.042,-.224,.415,boat,-1.28,.014);
 T(.437,.01,.409,.392,'willow')
}
function nanxun(){
 // Baijianlou arcade follows a curved bank, opposite a red-brick villa.
 waterPad(-.03,.12,.654,.295,.02);
 rep(6,(i,t)=>{
   const x=(t-.5)*1.18;
   const z=-.296+.54*x*x;
   go(x,z,1,()=>{
     H(0,.145,0,.234,.252,.247,'white',iron);
     B(0,.093,-.037,.218,.175,.138,wood);
     both(f=>B(f*.094,.088,.108,.032,.177,.038,white));
     rep(9,(j,v)=>{
       const h=.104-.075*sqrt(max(0,1-(2*v-1)**2));
       B((v-.5)*.174,.18-h/2,.108,.022,h,.039,white)
     })
   },-x*.78)
 });
 go(.395,.236,1,()=>{
   B(0,.19,0,.34,.38,.26,0xc06340);
   F(0,.38,0,.39,.295,.111,iron,wall);
   rep(2,i=>rep(3,(j,t)=>{
     B(.233*(t-.5),.094+.19*i,.134,.069,.133,.016,ivory);
     B(.233*(t-.5),.089+.19*i,.143,.045,.108,.012,ink)
   }))
 },-.39);
 go(-.23,.232,.529,boat,.23,.015);T(-.502,.012,.279,.469,'willow')
}
function qiao(){
 const brick=0x85796b, tiles=0x454541;
 B(0,.024,0,1.282,.044,.859,wall);
 both(f=>{
   B(0,.15,f*.427,1.26,.30,.038,brick);
   B(f*.625,.155,0,.039,.31,.86,brick);
   B(0,.305,f*.429,1.29,.021,.065,tiles);
   B(f*.628,.318,0,.064,.026,.855,tiles)
 });
 rep(3,(i,t)=>{
   let x=(t-.5)*.798;
   rep(2,j=>{
     const z=-.297+j*.408;
     B(x,.224,z,.368,.36,.146,brick);
     F(x,.408,z,.409,.18,.082,tiles,grey);
     B(x,.211,z+.077,.095,.3,.015,dark);
     both(f=>{B(x+f*.168,.168,z+.195,.051,.287,.27,brick);
       if(hero)go(x+f*.074,z+.127,.575,()=>lantern(0,.552,0))})
   })
 });
 B(0,.228,.439,.265,.451,.099,brick);F(0,.456,.44,.351,.163,.095,tiles,grey);
 B(0,.146,.498,.148,.281,.015,red);B(0,.337,.505,.166,.059,.012,wood);
 both(f=>{lantern(f*.112,.374,.519);rep(4,(i,t)=>B(f*(.23+.333*t),.222,.448,.055,.078,.016,ink))})
}
function yaodong(){
 K(0,0,-.08,.7,.4,.4,0xc4a070);
 both(f=>{B(f*.28,.16,.18,.32,.28,.12,0xb08958);O(f*.28,.22,.24,.12,.12,.04,ink,8);
  B(f*.28,.1,.24,.1,.16,.03,wood)});
 B(0,.16,.18,.28,.28,.12,0xb08958);O(0,.22,.24,.12,.12,.04,ink,8);
 T(-.5,.01,.2,.2,'round')
}
function zigzag(){
 const pts=[];rep(9,i=>{const t=i/8;pts.push([(t-.5)*1.2,.08,(i%2? .16:-.16)])});
 plankPath(pts,.12,.08,ivory);segments(pts,(a,b)=>both(f=>R([a[0],.16,a[2]+f*.06],[b[0],.16,b[2]+f*.06],.008,ivory,4)));
 waterPad(0,0,.62,.28);T(-.5,.01,-.22,.22,'willow')
}

return Object.assign(
 {},
 typeof window.atlasFigures==='function'?window.atlasFigures(s):{},
 typeof window.atlasIcons==='function'?window.atlasIcons(s):{},
 typeof window.atlasDetails==='function'?window.atlasDetails(s):{},
 {
  altar:()=>altar(),
  qiao, xitang, nanxun,
  arch:()=>arch(3),
  arcstreet:()=>arcstreet(),
  avenue:()=>avenue(),
  battlement:()=>battlement(),
  beacon:()=>beacon(),
  blossom:()=>blossom(),
  boardwalk:()=>boardwalk(),
  boat:()=>boat(),
  brickpalace:()=>brickpalace(),
  bridge:()=>bridge(),
  cables:()=>cables(),
  castle:()=>castle(),
  causeway:()=>causeway(),
  chengde:()=>chengde(),
  cinema:()=>cinema(),
  cliffhall:()=>cliffhall(),
  clock:()=>clock(),
  courtyard:()=>courtyard(),
  covered:()=>covered(),
  curvewall:()=>curvewall(),
  farm:()=>farm(),
  fivebridge:()=>fivebridge(),
  flaghall:()=>flaghall(),
  flatboat:()=>flatboat(),
  foundation:()=>foundation(),
  gate:()=>gate(),
  gatewaywood:()=>gatewaywood(),
  glass:()=>glass(),
  golden:()=>golden(),
  greatwall:()=>greatwall(),
  hall:()=>hall(1.24,.75,.02,tile,true),
  hillside:()=>hillside(),
  homes:()=>homes(),
  icecastle:()=>icecastle(),
  jetty:()=>jetty(),
  jin:()=>jin(),
  kiln:()=>kiln(),
  lane:()=>lane(),
  lanterns:()=>lanterns(),
  library:()=>library(),
  lighthouse:()=>lighthouse(),
  lodge:()=>lodge(),
  loghouse:()=>loghouse(),
  loom:()=>loom(),
  lu:()=>lu(),
  mansion:()=>mansion(),
  marble:()=>marble(),
  marker:()=>marker(),
  market:()=>market(),
  mazu:()=>mazu(),
  memorial:()=>memorial(),
  monastery:()=>monastery(),
  moon:()=>moon(),
  mudgate:()=>mudgate(),
  mudhouse:()=>mudhouse(),
  museumship:()=>museumship(),
  netboat:()=>netboat(),
  octagon:()=>octagon(),
  oldtree:()=>oldtree(),
  pagoda:()=>pagoda(),
  palace:()=>palace(),
  palm:()=>palm(),
  pass:()=>pass(),
  pavilion:()=>pavilion(0,0,1.43),
  pinkbridge:()=>pinkbridge(),
  plank:()=>plank(),
  pullers:()=>pullers(),
  punt:()=>punt(),
  qiang:()=>qiang(),
  qinhuai:()=>qinhuai(),
  raft:()=>raft(),
  rainbow:()=>rainbow(),
  rainbowpost:()=>rainbowpost(),
  rampart:()=>rampart(),
  redboat:()=>redboat(),
  retreat:()=>retreat(),
  ringcity:()=>ringcity(),
  rings:()=>rings(),
  rockery:()=>rockery(),
  sail:()=>sail(),
  seaWall:()=>seaWall(),
  sevenbridge:()=>sevenbridge(),
  ship:()=>ship(),
  skybridge:()=>skybridge(),
  staff:()=>staff(),
  stairs:()=>stairs(),
  star:()=>star(),
  stele:()=>stele(),
  stepside:()=>stepside(),
  stonearch:()=>stonearch(),
  stonebridge:()=>stonebridge(),
  summer:()=>summer(),
  suzhou:()=>suzhou(),
  tablets:()=>tablets(),
  temple:()=>temple(),
  thatch:()=>thatch(),
  tomb:()=>tomb(),
  tower:()=>tower(),
  towers108:()=>towers108(),
  trail:()=>trail(),
  twin:()=>twin(),
  twinpagodas:()=>twinpagodas(),
  warship:()=>warship(),
  watch:()=>watch(),
  westlake:()=>westlake(),
  whitepagoda:()=>whitepagoda(),
  willow:()=>willow(),
  windmill:()=>windmill(),
  wuzhen:()=>wuzhen(),
  yaodong:()=>yaodong(),
  zigzag:()=>zigzag()
 }
);
}
