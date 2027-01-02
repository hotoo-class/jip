// 질문으로 찾기(2026-12-23 주인 "만들어"). AI도 서버도 쓰지 않는다: 낱말 사전으로 지역 · 단지 · 종류 · 크기 · 값을 골라내고, data/의 숫자를 문장 틀에 넣는다.
// 지킬 것: 자료에 있는 숫자만, 못 알아들은 말은 뺐다고 적기, 앞으로의 값 · 의견은 답하지 않기, 질문 글은 어디에도 보내지 않기(종류만 센다).
window.makeAsk=({load,H,esc,won,wonW,pct,day,LS,RULE})=>{
const SZ={0:'모든 크기',1:'원룸 크기(33㎡ 이하)',2:'투룸 크기(34~60㎡)',59:'59㎡(흔히 25평)',84:'84㎡(흔히 34평)',3:'61~85㎡',4:'85㎡ 넘음'},inSize={0:()=>1,1:m=>m<=33,2:m=>m>33&&m<=60,3:m=>m>60&&m<=85,4:m=>m>85,59:m=>m>=58&&m<=60,84:m=>m>=83&&m<=85}
const TY={a:'아파트',o:'오피스텔',v:'빌라',h:'단독·다가구',r:'오피스텔·빌라·단독',s:'상가',l:'땅'},DL={s:'매매',j:'전세',w:'월세'},RT={o:0,v:1,h:2}
const EX=['강남구 원룸 월세 얼마야?','은마 전세가율','부천 3억 아래 빌라 경매','마포구 84㎡ 전세','노원구 5억 아래 아파트','유찰이 뭐야?']
// 용어: [이름들, 뜻, 이어서 볼 곳]
const TERM=[
[['유찰'],'입찰한 사람이 없거나 적어 낸 값이 모자라 안 팔린 것이에요. 보통 다음번에는 시작가를 낮춰 다시 내놔요. 여러 번 유찰됐다면 떠안을 보증금 같은 이유가 있는지부터 보세요.','auction'],
[['낙찰가율'],'낙찰된 값이 감정가의 몇 %인지예요. 80%면 감정가 10억 원짜리가 8억 원에 팔렸다는 뜻이에요.','loan-bid'],
[['낙찰'],'가장 높은 값을 써내 그 물건을 살 사람으로 정해지는 것이에요. 잔금을 내야 내 것이 돼요.','loan-bid'],
[['감정가','감정평가'],'감정평가사가 매긴 값이에요. 몇 달 전에 매긴 값일 수 있어 지금 시세와 다를 수 있어요.','auction'],
[['전세가율'],'전셋값이 매매가의 몇 %인지예요. 매매 10억, 전세 6억이면 60%예요. 높을수록 집값이 내렸을 때 보증금을 못 돌려받을 위험이 커져요.','loan-jeonse'],
[['갭투자','갭'],'갭은 매매가에서 전세 보증금을 뺀 금액이에요. 전세를 끼고 이 차이만 내고 사는 것을 갭투자라고 해요. 집값이나 전셋값이 내리면 보증금을 돌려주기 어려워질 수 있어요.','rank'],
[['깡통전세','깡통'],'집을 팔아도 보증금과 빚을 다 갚기 어려운 전셋집이에요. 전세가율이 높고 보증금보다 먼저 갚을 빚이 많을수록 위험해요.','loan-jeonse'],
[['신탁공매'],'신탁회사가 주인으로 돼 있는 집을 파는 공매예요. 조건이 물건마다 다르니 공고문을 꼭 읽어 보세요.','loan-bid'],
[['압류공매'],'밀린 세금 때문에 압류된 재산을 한국자산관리공사가 온비드에서 파는 것이에요. 법원 경매와 달리 인도명령이 없어요.','loan-bid'],
[['공매','경매'],'경매는 법원이, 공매는 한국자산관리공사 · 신탁회사 · 공공기관이 온비드에서 팔아요. 경매는 살고 있는 사람을 내보내는 인도명령을 신청할 수 있지만 공매에는 없어요.','loan-bid'],
[['인도명령'],'법원 경매에서 잔금을 낸 사람이, 집을 비우지 않는 사람을 내보내 달라고 법원에 신청하는 것이에요. 잔금을 낸 뒤 6개월 안에 해야 해요.','loan-bid'],
[['유치권'],'공사비 같은 돈을 못 받은 사람이 받을 때까지 건물을 내주지 않고 있을 권리예요. 등기부에 나오지 않아 현장에서 확인해야 해요.','loan-bid'],
[['지분매각','지분'],'집이나 땅 전체가 아니라 여러 주인 가운데 한 사람 몫만 파는 것이에요. 사도 집 전체를 혼자 쓰거나 팔 수 없어요. 이 사이트는 처음에 지분 물건을 빼고 보여 줘요.','auction'],
[['대항력'],'집주인이 바뀌어도 세입자가 계약대로 살 수 있는 권리예요. 이사하고 전입신고를 하면 다음 날 0시부터 생겨요.','loan-jeonse'],
[['확정일자'],'계약서에 날짜 도장을 받아 두는 것이에요. 이사 · 전입신고와 함께 갖추면 집이 경매로 넘어갔을 때 순서대로 보증금을 받을 수 있어요.','loan-jeonse'],
[['채권최고액','근저당'],'근저당은 집을 담보로 돈을 빌렸다는 표시예요. 채권최고액은 은행이 그 집에서 받아 갈 수 있는 가장 큰 금액이고, 보통 실제 빌린 돈보다 크게 적어요.','loan-jeonse'],
[['보증보험'],'집주인이 보증금을 안 돌려줄 때 보증기관이 대신 돌려주는 상품이에요. 들 수 없는 집도 있으니 계약 전에 확인하세요.','loan-jeonse'],
[['전용면적','공급면적'],'전용면적은 현관문 안쪽에서 우리 가족만 쓰는 넓이이고, 공급면적은 거기에 계단 · 복도 같은 함께 쓰는 넓이를 더한 것이에요. 흔히 말하는 34평은 전용 84㎡쯤이에요. 이 사이트는 모두 전용면적이에요.','find'],
[['실거래가','실거래'],'실제로 계약하고 국토교통부에 신고한 값이에요. 부르는 값(호가)과 달라요. 계약한 날부터 30일 안에 신고하게 돼 있어 최근 거래는 늦게 올라와요.','rank'],
[['신고가'],'그 집이 지금까지 팔린 값 가운데 가장 비싸게 팔린 것이에요. 이 사이트는 단지와 면적마다 따로 봐요.','rank'],
[['ltv'],'집값의 몇 %까지 빌릴 수 있는지예요. 지역과 가진 집 수에 따라 달라요.','loan-pay'],
[['dsr'],'한 해 버는 돈 가운데 모든 대출의 한 해 원금과 이자로 나가는 돈이 몇 %인지예요. 이 비율이 정해진 선을 넘으면 더 빌리기 어려워요.','loan-pay'],
[['도시개발','개발계획','정비구역','지구단위'],'동네를 새로 짓거나 고치려고 시·도나 구청이 정해 둔 계획이에요. 토지이음에서 주소를 넣으면 내 땅이 구역 안인지 볼 수 있어요.','loan-dev'],
[['숙박업','용도변경','근생','용도지역','일반상업지역','준주거지역'],'상가 건물로 숙박업을 하려면 숙박시설로 용도변경 허가를 받아야 해요. 일반주거지역은 어렵고, 준주거지역과 상업지역도 구청 조례에 따라 안 될 수 있어요.','loan-stay'],
[['매각물건명세서'],'법원이 경매 물건마다 적어 두는 서류예요. 누가 살고 있는지, 낙찰받은 사람이 떠안는 권리가 있는지 나와요. 입찰 전에 꼭 읽어야 해요.','loan-bid'],
[['재건축','재개발'],'재건축은 낡은 공동주택을 헐고 다시 짓는 것, 재개발은 도로 · 상하수도 같은 기반 시설까지 낡은 동네를 통째로 새로 만드는 것이에요.','rank'],
[['갱신계약','계약갱신'],'살던 세입자가 계약을 이어 가는 것이에요. 임대료를 올리는 폭이 정해져 있는 경우가 있어 새 계약보다 쌀 수 있어요. 이 사이트의 전월세 가격은 새 계약만으로 계산했어요.','find']]
const WHERE={auction:'경매·공매 보기','loan-bid':'입찰 전에 볼 것','loan-dev':'개발계획 찾는 순서','loan-stay':'숙박업 확인 순서','loan-jeonse':'전셋집 확인','loan-pay':'매달 갚을 돈 계산',rank:'단지 순위 보기',find:'단지 찾기'}
const norm=s=>s.toLowerCase().replace(/제곱미터|m2|m²/g,'㎡').replace(/[?!.,~"'“”‘’()]/g,m=>m===','?'':' ').replace(/\s+/g,' ').trim(),flat=s=>s.toLowerCase().replace(/\s|아파트/g,'')
const JOSA=/(에서는|에서도|에서|에는|으로는|으로|이랑|하고|이나|에|의|은|는|이|가|을|를|도|와|과|랑|로|쪽|요|이요)$/
const STOP=/^(얼마|알려|보여|찾아|찾는|있어|있나|있는|있을|어때|어떻|어떤|어디|무엇|무슨|되나|요즘|지금|현재|평균|보통|가격|시세|실거래|집값|부동산|매물|물건|동네|지역|그럼|그러면|그리고|거기|여기|그곳|근데|가장|제일|많이|많은|저렴|비싼|비싸|높은|낮은|내린|내렸|떨어진|떨어졌|떨어질|오른|올랐|오르|오를|내릴|거래|순위|목록|리스트|중에|정도|대략|나온|나와|올라온|구해|구하|사려|사면|사는|사도|사야|살까|팔까|살기|들어|필요|해줘|주세요|최근|변화|비교|차이|크기|면적|이하|이상|아래|미만|까지|넘는|초과|이내|짜리|두번|유찰|반값|신축|신고가|최고가|금리|이자|상환|빌리|대출|주담대|세금|취득세|복비|중개|비용|계산|한달|매달|달에|근처|주변|부근|전망|예측|예상|앞으로|내년|괜찮|좋아|좋은|추천|에서|으로|갚)|^(뭐|돼|좀|값|집|곳|그|싼|중|쯤|살|수|줘|방|평|안|번|새|월|도|두|세|여러|한|더|저|나|내|이|가|은|는|을|를|의|에)$/
const VOC=['전세가율','오피스텔','도시형생활주택','다가구','단독주택','다세대','연립','신탁공매','압류공매','아파트','빌라','원룸','투룸','쓰리룸','전세','월세','매매','경매','공매','상가','토지']
const ALIAS={분당:'성남 분당구',동탄:'화성 동탄구',일산:['고양 일산동구','고양 일산서구'],여의도:'여의도동',해운대:'부산 해운대구'}
// 시도 이름과 지역 번호 앞자리. 광주와 전남은 앞 두 자리가 같다
const PV={강원:/^51/,충북:/^43/,충남:/^44/,전북:/^52/,전남:/^12[178]/,경북:/^47/,경남:/^48/,제주:/^50/},PN={충청북도:'충북',충청남도:'충남',전라북도:'전북',전라남도:'전남',경상북도:'경북',경상남도:'경남',강원도:'강원',제주도:'제주',강원특별자치도:'강원',전북특별자치도:'전북',제주특별자치도:'제주'}
let G=null
async function dict(){if(G)return G;const T=await load('ask/top.json'),gu=new Map,add=(k,v)=>{const a=gu.get(k)||[];if(!a.includes(v))a.push(v);gu.set(k,a)}
  for(const x of H().gu){const p=x.name.split(' '),l=p.at(-1),city=p.length>1?p[0]:'';add(x.name.replace(/ /g,''),x.g);add(l,x.g);if(city&&city!=='경기'&&!PV[city]){add(city+'시'+l,x.g);if(l.length>2)add(city+l.slice(0,-1),x.g)}if(l.length>2)add(l.slice(0,-1),x.g)}
  const tops=new Map;for(const t of Object.keys(T.top)){tops.set(t,t);if(t!=='전국'&&t!=='수도권')if(!PV[t])tops.set(t+(t==='경기'?'도':'시'),t)}for(const[n,t]of Object.entries(PN))if(T.top[t])tops.set(n,t)
  for(const t of tops.keys())if(gu.has(t)&&t!=='광주시')gu.delete(t);tops.delete('광주시');tops.set('광주광역시','광주');for(const c of['부산','대구','대전','울산','인천'])if(T.top[c])tops.set(c+'광역시',c);tops.set('서울특별시','서울')
  return G={T,gu,tops,dong:new Map(Object.entries(T.dong)),dk:Object.keys(T.dong)}}
const codes=t=>H().gu.filter(x=>t==='전국'||(t==='서울'?x.z===0:t==='수도권'?x.z<2:t==='경기'?x.g.startsWith('41'):PV[t]?PV[t].test(x.g):x.name.startsWith(t+' '))).map(x=>x.g)
const gname=g=>H().gu.find(x=>x.g===g)?.name||''
const pname=g=>(H().gu.find(x=>x.g===g)?.z===0?'서울 ':'')+gname(g)
const place=(D,t)=>{   // 낱말 하나가 지역인지. {tops|gus|dong}
  const al=ALIAS[t];if(al){const L=[].concat(al).map(n=>H().gu.find(x=>x.name===n)?.g).filter(Boolean);if(L.length)return{gus:L};if(D.dong.has(al))return{dong:al,gus:D.dong.get(al)}}
  if(D.tops.has(t))return{top:D.tops.get(t)};if(D.gu.has(t))return{gus:D.gu.get(t)}
  const d=D.dong.has(t)?t:t.length>1&&D.dong.has(t+'동')?t+'동':null;if(d)return{dong:d,gus:D.dong.get(d)}
  const many=t.length>1?D.dk.filter(k=>k.startsWith(t)&&/^동?\d+가$/.test(k.slice(t.length))):[];if(many.length)return{dongs:many.map(k=>[k,D.dong.get(k)[0]])}}
const jamo=s=>[...s].flatMap(c=>{const n=c.charCodeAt(0)-44032;return n<0||n>11171?[c]:[n/588|0,100+(n%588/28|0),...(n%28?[200+n%28]:[])]})
const dist=(a,b,max)=>{if(Math.abs(a.length-b.length)>max)return 99;let p=b.map((_,i)=>i+1);p.unshift(0);for(let i=1;i<=a.length;i++){const q=[i];let lo=i;for(let j=1;j<=b.length;j++){q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));lo=Math.min(lo,q[j])}if(lo>max)return 99;p=q}return p.at(-1)}
// 단지 이름 찾기: 똑같은 이름 → 들어 있는 이름 → 비슷한 이름(자모 한두 개 차이)
function apts(X,t,inG,dong){const k=flat(t),k2=k.replace(/단지$/,'');if(k2.length<2||/^\d+$/.test(k2))return null
  const P=X.filter(x=>(!inG||inG.has(x[0]))&&(!dong||x[3].split(' ').at(-1)===dong)),by=(a,b)=>b[4]-a[4],same=P.filter(x=>flat(x[2])===k||flat(x[2])===k2).sort(by);if(same.length&&same[0][4]>=5*(same[1]?.[4]||0)&&!P.some(x=>x[4]>2*same[0][4]&&flat(x[2]).includes(k2)))return{L:same,how:'same'}
  const has=[...new Set([...same,...P.filter(x=>flat(x[2]).includes(k2)||(flat(x[3])+flat(x[2])).includes(k2)).sort(by)])];return has.length?{L:has,how:'has'}:null}
function like(X,t){const k=jamo(flat(t));if(flat(t).length<2||k.length<4)return[];const mx=k.length>9?2:1,seen=new Map;for(const x of X){const f=flat(x[2]);if(!seen.has(f))seen.set(f,dist(k,jamo(f),mx))}
  return X.map(x=>[seen.get(flat(x[2])),x]).filter(a=>a[0]<=mx).sort((a,b)=>a[0]-b[0]||b[1][4]-a[1][4]).slice(0,6).map(a=>a[1])}

let last=null
// 질문 → 조건. 답할 것이 아니면 {no:이유}
// 역 이름: '홍대입구역', '홍대역', '서울대'. 같은 이름의 역이 여러 도시에 있으면 자리를 모두 돌려준다
let ST=null
// 줄여 부르는 역 이름(2026-12-24 주인 "dmc역 , 구로역 근처 이런건 안되나")
const SHORT={dmc:'디지털미디어시티',디엠씨:'디지털미디어시티',디엠시:'디지털미디어시티',디미시:'디지털미디어시티',구디:'구로디지털단지',가디:'가산디지털단지',고터:'고속터미널',동역사:'동대문역사문화공원',ddp:'동대문역사문화공원',어대공:'어린이대공원'},full=w=>{const k=w.toLowerCase().replace(/역$/,'');return Object.hasOwn(SHORT,k)?SHORT[k]:''}
const nearOf=(D,n)=>ST[n].map(([c,d])=>({c,n:n.replace(/역$/,''),d:d.filter(([g,o])=>D.dong.get(o)?.includes(g)).slice(0,5)})).filter(x=>x.d.length).map(x=>({...x,g:new Set(x.d.map(d=>d[0]))})),nearKey=x=>x.n+'|'+x.d.map(d=>d.join(':')).join(',')
// 역 이름의 일부 → 역과 그 둘레 동(경매 목록의 '역이나 동 이름' 칸)
async function stations(raw){const D=await dict();ST??=await load('st.json');const k=raw.toLowerCase().replace(/\s|근처|주변|인근|부근/g,'').replace(/(.)역$/,'$1');if(!k)return[];const f=full(k),t=n=>n.replace(/역$/,'').toLowerCase(),r=n=>f===n?0:t(n)===k?1:t(n)===k+'입구'?2:t(n).startsWith(k)?3:4
  return Object.keys(ST).filter(n=>n===f||t(n).includes(k)).sort((a,b)=>r(a)-r(b)||a.length-b.length).slice(0,8).flatMap(n=>nearOf(D,n)).map(x=>({key:nearKey(x),n:x.n,c:x.c,t:pname(x.c),o:[...new Set(x.d.map(d=>d[1]))]}))}
const station=(w,far)=>{const sh=/역$/.test(w)||far?full(w):'';if(sh)return sh;const has=n=>Object.hasOwn(ST,n),m=/^(.{1,12})역$/.exec(w),n=m?m[1]:far?w:'';if(m||far){if(has(n))return n;if(has(n+'역'))return n+'역'}const e=(m?n:w)+'입구';return w.length>1&&has(e)?e:''}
const stn=s=>String(s||'').replace(/\(.*?\)/g,''),near10=(C,x)=>C.near&&C.near.g.has(x.g)&&x.wk<11&&stn(x.st).split(/[ ·,]+/).some(v=>v===C.near.n+'역'||v===C.near.n)
const inDong=(C,g,o)=>C.near?C.near.d.some(d=>d[0]===g&&d[1]===o):!C.dong||o===C.dong
const setNear=(C,n)=>{C.near=n;C.R=[...new Set(n.d.map(d=>d[0]))];C.dong='';C.pick=null}
async function parse(raw){
  const D=await dict(),q=norm(raw);let s=' '+q+' ';const C={q:raw,R:null,dong:'',apt:null,size:null,type:'',deal:'',lo:0,hi:0,want:'',skip:[],pick:null}
  if(!q)return{no:'empty'}
  const zip=q.replace(/ /g,''),has=r=>r.test(zip)
  // 1. 뜻을 묻는 말
  const t0=TERM.map(t=>[t,t[0].find(n=>zip.includes(n))]).filter(t=>t[1]).sort((a,b)=>b[1].length-a[1].length)[0]
  const bare=t0&&zip.replace(t0[1],'').replace(/^(란|이란|이|가|은|는|뜻)?$/,'')===''&&!['경매','공매','실거래가','실거래','신고가','재건축','재개발'].includes(t0[1])
  if(t0&&(bare||has(/뭐야|뭐에요|뭐예요|뭔가요|뭔데|뭐지|뭔지|무엇|뜻|무슨말|이란$|란\?*$|의미|설명|어떻게달라|뭐가달라|(경매|공매)(와|랑|하고|과)?(공매|경매)?차이/)))return{...C,want:'term',term:t0[0],name:t0[0][0]==='공매'?'경매와 공매':t0[1]}
  // 2. 앞으로의 값 · 의견
  if(has(/오를까|오르나|오를거|오를지|오르겠|내릴까|내릴지|내리겠|떨어질|떨어지겠|전망|예측|예상|앞으로|내년|미래|몇년뒤|몇년후/))C.want='future'
  else if(has(/사도(돼|되|될|괜찮)|살까|팔까|사야|팔아야|지금사|투자해도|투자할/))C.want='judge'
  else if(has(/살기|학군|학교|치안|분위기|조용|교통|편의|추천|좋은|좋아|어린이집|층간소음|주차|병원|맛집|공원/))C.want='opinion'
  // 3. 규칙으로 못 푸는 뒤집는 말
  const zz=zip.replace(/실거래(가)?보다|최고가보다|감정가보다/g,'');if(/빼고|말고|제외|아닌|아니고|없는|않은|보다/.test(zz))return{...C,no:'not',word:zz.match(/빼고|말고|제외|아닌|아니고|없는|않은|보다/)[0]}
  // 4. 값: 3억5천, 9000만, 월세 50
  const V=[];s=s.replace(/(\d+(?:\.\d+)?)\s*억\s*(?:(\d+)\s*천(?:\s*만)?|(\d{3,4})\s*(?:만)?)?\s*(?:원)?(대(?!출))?|(\d+)\s*(천|백)\s*만?\s*(?:원)?(대(?!출))?|(\d{1,5})\s*만\s*(?:원)?(대(?!출))?/g,(m,e,c,w,d1,n,u,d2,k,d3)=>{const v=e?+e*1e4+(c?+c*1e3:+w||0):n?+n*(u==='천'?1e3:100):+k;V.push([Math.round(v),d1?1e4:d2?(u==='천'?1e3:100):d3?10:0]);return' ¤ '})
  if(!V.length&&/월세/.test(s))s=s.replace(/월세\s*(\d{2,3})(?!\s*(㎡|평|\d))/,(m,a)=>{V.push([+a,0]);return'월세 ¤ '})
  const up=/¤\s*(짜리\s*)?(이상|넘|초과|부터|위)/.test(s);if(V.length===2){C.lo=Math.min(V[0][0],V[1][0]);C.hi=Math.max(V[0][0],V[1][0])}else if(V.length){const[v,w]=V[0];if(w){C.lo=v;C.hi=v+w-1}else if(up)C.lo=v;else C.hi=v}
  // 5. 크기
  s=s.replace(/(\d+(?:\.\d+)?)\s*(㎡|평(?:형|대)?|타입|제곱)|(?<!\d)(59|84)(?=\s)/g,(m,n,u,b)=>{const v=+(n||b),p=/평/.test(u||'');C.size=p?(v<=10?1:v<24?2:v<=26?59:v<32?3:v<=35?84:4):v<=33?1:v>=58&&v<60?59:v<=60?2:v>=83&&v<86?84:v<=85?3:4;C.said=n?m.trim():'';return' '})
  for(const w of VOC)s=s.replaceAll(w,` ${w} `);s=s.replace(/전세 가율/g,'전세가율')
  let far=0;s=s.replace(/([가-힣\d])\s*(근처|주변|인근|부근|에서 가까운|가까운|역세권|바로 ?앞)(에서|에|의)?(?= )/g,(m,a)=>{far=1;return a+' ◎ '}).replace(/(^| )역세권(?= )/g,' ');ST??=await load('st.json')
  // 6. 종류 · 거래 · 하려는 일
  if(/투룸|쓰리룸/.test(s))C.size??=/쓰리룸/.test(s)?3:2;if(/원룸/.test(s))C.size??=1
  C.type=/상가|점포|사무실/.test(s)?'s':/토지|임야|농지|(^| )땅/.test(s)?'l':/오피스텔/.test(s)?'o':/빌라|다세대|연립/.test(s)?'v':/다가구|단독/.test(s)?'h':/아파트/.test(s)?'a':/룸/.test(s)?'r':''
  C.deal=/월세/.test(s)?'w':/전세(?!가율)/.test(s)?'j':/매매|집값|사려|사는데/.test(s)?'s':''
  const say=[]
  if(!C.want){
    if(/경매|공매|유찰|반값/.test(s)){C.want='auction';C.ao=has(/유찰(횟수)?(가|이)?많/)?'f':has(/비싼|높은/)?'m':has(/(?<!보다)(싼|저렴한|낮은)(순|거|것|물건)/)?'c':'';C.f=has(/유찰(두|2|여러)번?|(두|2|여러)번(이상)?유찰|유찰많/)?'f':has(/반값/)?'h':'';C.low=has(/(실거래|시세)(가)?보다(싼|낮|저렴)/)?'1':''}
    else if(has(/취득세|복비|중개보수|중개수수료|중개비|세금/))C.want='cost'
    else if(has(/이자|상환|대출|빌리|갚|금리|주담대/))C.want='loan'
    else if(/전세가율/.test(s)||has(/갭/))C.want=has(/높은|낮은|순위/)?'list':'ratio'
    if(has(/높은전세가율|전세가율(이|가)?(가장|제일)?높/))C.sort='j'
    if(C.want!=='auction'){const so=has(/신고가|최고가(를)?새로/)?'h':has(/최고가보다|고점대비|많이(내린|떨어진|빠진)/)?'d':has(/많이오른|(가장|제일)오른/)?'u':has(/거래(가|량)?(가장|제일)?많은/)?'n':has(/비싼|(가장|제일)높은/)&&C.want!=='ratio'?C.sort||'e':has(/싼|저렴/)?'w':has(/신축|새아파트/)?'y':C.sort;if(so&&(!C.want||C.want==='list')){C.sort=so;C.want='list'}}
    if(!C.want&&(C.lo||C.hi))C.want='list'
    if(!C.want&&has(/올랐|내렸|떨어졌|변화|오르고|내리고|오르는중|내리는중/))C.want='change'
    if(!C.want&&(C.deal||C.type||C.size!=null||has(/시세|얼마|가격|평균|집값|실거래|비교|최고가/)))C.want='price'}
  // 7. 지역과 단지
  const W=s.replace(/¤/g,' ').split(' ').filter(Boolean),left=[],P=[];let stop='';const bareW=w=>VOC.includes(w)||STOP.test(w)&&!D.gu.has(w)&&!D.tops.has(w)&&!(D.dong.has(w)&&/[동읍면]$/.test(w))
  for(let i=0;i<W.length;i++){let hit=null,used=0;if(W[i]==='◎')continue;const w1=W[i],w2=w1.replace(JOSA,''),nx=W[i+1]==='◎';if(!stop){const n=full(w1)&&W.every((w,j)=>j===i||w==='◎'||bareW(w))?full(w1):/역$/.test(w1)?station(w1):/역$/.test(w2)?station(w2):!place(D,w1)&&!place(D,w2)&&!bareW(w1)?station(w2,nx):'';if(n){stop=n;continue}}
    for(const n of[3,2,1]){if(i+n>W.length)continue;const w=W.slice(i,i+n).join('');if(n===1&&bareW(w)){hit=0;used=1;break}
      const cut=w.replace(JOSA,''),c2=cut.replace(JOSA,'');hit=place(D,w)||(cut.length>1&&!bareW(cut)?place(D,cut):null)||(c2.length>1&&!bareW(c2)?place(D,c2):null);if(hit&&n>1&&(hit.dong||hit.dongs)&&!W[i].match(/\d/))hit=null;if(hit){used=n;break}}
    if(hit===0)continue;if(hit){P.push(hit);i+=used-1}else{const c=W[i].replace(JOSA,'');left.push(c.length>1?c:W[i])}}
  // '서울 강남구', '수원 영통', '부산 우동': 넓은 곳은 좁은 곳을 고르는 데만 쓴다
  const wide=P.filter(p=>p.top),nar=P.filter(p=>!p.top),inW=wide.length&&nar.length?new Set(wide.flatMap(p=>codes(p.top))):null,gs=nar.filter(p=>!p.dong&&!p.dongs),ds=nar.filter(p=>p.dong||p.dongs)
  const keep=L=>{const k=inW?L.filter(g=>inW.has(g)):L;return k.length?k:L}
  if(ds.length){const d=ds[0],gset=gs.length?new Set(gs.flatMap(p=>keep(p.gus))):null,O=(d.dongs?d.dongs:keep(d.gus).map(g=>[d.dong,g])).filter(o=>!gset||gset.has(o[1])),all=O.length?O:d.dongs||d.gus.map(g=>[d.dong,g])
    if(all.length===1){C.R=[all[0][1]];C.dong=all[0][0]}else C.pick={say:'어느 곳인가요?',L:all.map(([n,g])=>({t:pname(g)+' '+n,R:[g],dong:n}))}}
  else if(gs.length>1)C.R=[...new Set(gs.map(p=>keep(p.gus)[0]))].slice(0,3)
  else if(gs.length){const L=keep(gs[0].gus);if(L.length===1)C.R=L;else C.pick={say:'어느 곳인가요?',L:L.map(g=>({t:pname(g),R:[g],dong:''}))}}
  else if(wide.length)C.R=[...new Set(wide.map(p=>p.top))].slice(0,3)
  if(stop){const ok=C.R||C.pick?new Set((C.R||C.pick.L.flatMap(l=>l.R)).flatMap(r=>/^\d/.test(r)?[r]:codes(r))):null
    const all=nearOf(D,stop),L=all.filter(x=>!ok||[...x.g].some(g=>ok.has(g))),U=L.length?L:all
    if(U.length===1)setNear(C,U[0]);else if(U.length){C.R=null;C.pick={say:`${stop.replace(/역$/,'')}역이 ${U.length}곳에 있어요. 어느 지역의 역인가요?`,L:U.map(x=>({t:pname(x.c),near:x}))}}else left.push(stop+'역')}
  // 남은 말은 단지 이름으로 찾아본다
  if(left.length){const X=await load('index.json'),inG=C.R?new Set(C.R.flatMap(r=>/^\d/.test(r)?[r]:codes(r))):C.pick?new Set(C.pick.L.flatMap(l=>l.R||[...l.near.g])):null,t=left.join('')
    let r=apts(X,t,inG,C.dong)||(inG&&apts(X,t,inG))||(P.length?null:apts(X,t)),un=[]
    if(!r&&left.length>1&&(P.length||C.want))for(const w of[...left].sort((a,b)=>b.length-a.length)){r=apts(X,w,inG,C.dong);if(r){un=left.filter(x=>x!==w);break}}
    if(r&&C.want!=='opinion'){C.skip=un.filter(w=>!like1(w));if(r.L.length===1||r.how==='same')setApt(C,r.L[0]);else{C.pick={say:`${r.L.length.toLocaleString()}곳이 있어요. 어느 단지인가요?`,L:r.L.slice(0,8).map(aptPick)};C.R??=[r.L[0][0]]}}
    else if(!r){const sim=(C.want&&C.want!=='opinion'||!P.length)?like(X,t).filter(x=>!inG||inG.has(x[0])):[];if(sim.length&&(C.want||t.length>2))C.pick={say:'혹시 이 단지를 찾으셨나요?',L:sim.map(aptPick)};else C.skip=left.filter(w=>!like1(w))}}
  // 8. 이어 묻기: 지역이 없으면 앞 질문의 곳을 쓴다
  const more=/^(그럼|그러면|거기|그럼요|그곳|여기|그)( |$)/.test(q)
  if(!C.R&&!C.pick&&last&&(more||C.want&&!C.skip.length&&!['loan','cost','term'].includes(C.want))){C.R=last.R;C.dong=last.dong;C.apt=last.apt;C.near=last.near;C.kept=1;if(more){C.type||=last.type;C.size??=last.size;if(!C.want||C.want==='price'){if(last.want==='auction'&&!C.deal)C.want='auction';else C.want='price'}}}
  if(!C.want&&(C.apt||C.pick||C.R)){if(!more&&!has(/얼마/))C.name=1;C.want='price'}
  if(!C.want)return{...C,no:'odd'}
  if(C.type==='r'&&C.want==='price'&&!C.deal)C.deal='w'      // 원룸은 대부분 월세를 묻는다
  if(C.want==='opinion'&&!C.R&&!C.pick)return{...C,no:'odd'}
  return C}
const like1=w=>w.length<2||VOC.some(v=>v.length>2&&dist(jamo(w),jamo(v),1)<=1)
const setApt=(C,x)=>{C.apt={g:x[0],i:x[1],a:x[2],o:x[3]};C.R=[x[0]];C.dong='';C.near=null;C.pick=null}
const aptPick=x=>({t:x[2],s:`${gname(x[0])} ${x[3]} · 1년 ${x[4]}건`,apt:x})

// 조건 → 답 {head,sub,body,links,kind}
const few=n=>n&&n<5?' · 거래가 적어 참고만':'',a_=(h,t,o)=>`<a class="btn" href="${esc(h)}"${o?` data-st="${esc(JSON.stringify(o))}"`:''}>${esc(t)}</a>`
const tbl=(H_,R)=>`<div class="scroll"><table><thead><tr>${H_.map((h,i)=>`<th${i?' class="r"':''}>${h}</th>`).join('')}</tr></thead><tbody>${R.map(r=>`<tr>${r.map((c,i)=>`<td${i?' class="r"':''}>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
const wname=C=>C.near?C.near.n+'역 근처':C.R.map(r=>rname(r,C.dong)).join(' · ')
const rname=(r,d)=>/^\d/.test(r)?gname(r)+(d?' '+d:''):r
const stat=async(r,d)=>/^\d/.test(r)?(await load(`ask/${r}.json`))[d||'']||{}:(await dict()).T.top[r]||{}
const cell=(v,d)=>{if(!v)return'-';const[n,m]=d==='s'?v:d==='j'?[v[2],v[3]]:[v[4]];return n?`${d==='w'?`${won(v[5])} / 월 ${v[6].toLocaleString()}만`:won(m)}<br><small>${n.toLocaleString()}건</small>`:'-'}
const nOf=(v,d)=>v?v[d==='s'?0:d==='j'?2:4]:0,valT=(v,d)=>d==='w'?`보증금 ${wonW(v[5])}에 월 ${v[6].toLocaleString()}만 원`:wonW(v[d==='s'?1:3])
const listLink=(r,C)=>/^\d/.test(r)?(C.type&&C.type!=='a'?['room-'+r,`${gname(r)} 건물별로 보기`,{'f:room':{g:r,z:C.size===2||C.size===59?'2':C.size>2?'3':'1',d:C.deal||'s',o:'n',t:C.dong,y:C.type in RT?String(RT[C.type]):''}}]:['gu-'+r,`${gname(r)} 단지별로 보기`]):null
const low=x=>x.r&&x.r[1]>1&&x.p&&x.p<x.r[0]
const KIND=t=>/아파트|도시형/.test(t)?'아파트':/다세대|연립|오피스텔|다가구|주택|주거/.test(t)?'빌라·오피스텔':/^(대지|임야|전|답|과수원|목장용지|잡종지|도로|공장용지|창고용지|주차장|구거|유지|제방|하천|묘지|체육용지|학교용지|종교용지|양어장|염전|주유소용지|철도용지|수도용지|유원지|공원|사적지|광천지|토지)$|토지|용지/.test(t)?'땅':'상가·건물'
const month=(B,y=30)=>{const i=H().market.loan[1]/1200,n=y*12;return B*i/(1-(1+i)**-n)}
const A={
async term(C){const[n,t,u]=C.term;return{head:C.name,sub:esc(t),links:[a_('#'+u,WHERE[u])]}},
async price(C){if(C.apt)return A.apt(C);if(C.type==='s'||C.type==='l')return{head:`${TY[C.type]} 시세는 아직 답하지 못해요`,sub:'면적과 위치에 따라 가격 차이가 커서 중간값을 내지 않았어요. 경매·공매 물건에는 같은 동 실거래가와 비교한 값이 적혀 있어요.',links:[a_('#auction','경매·공매에서 보기')]}
  if(C.near)return A.near(C)
  const d=C.deal||'s',multi=C.type==='r',t=C.type||'a';if(t==='h'&&d==='s')return{head:'단독·다가구는 전세와 월세만 답해요',sub:'건물째 거래돼 방 하나 값과 비교할 수 없어서 매매는 뺐어요.',links:[]}
  const S=await Promise.all(C.R.map(r=>stat(r,C.dong)));let z=C.size,note='';if(z==null){z=t==='a'&&S.some(s=>nOf(s.a?.[84],d)>4)?84:0;if(z)note='크기를 안 적어서 전용 84㎡로 찾았어요.'}C.size=z
  if(C.R.length>1){const T=multi?'o':t,R=C.R.map((r,i)=>[esc(rname(r)),...['s','j','w'].map(k=>cell(S[i][T]?.[z],k))]),G2=C.R.map((r,i)=>[r,S[i][T]?.[z]]).filter(x=>nOf(x[1],d)).sort((a,b)=>b[1][d==='s'?1:d==='j'?3:6]-a[1][d==='s'?1:d==='j'?3:6])
    return{head:G2.length>1?`${esc(rname(G2[0][0]))} ${valT(G2[0][1],d)}, ${esc(rname(G2.at(-1)[0]))} ${valT(G2.at(-1)[1],d)}`:'비교할 거래가 부족해요',sub:`${TY[T]} · ${SZ[z]} · ${DL[d]}, 최근 1년 거래 가격의 중간값이에요. ${note}`,body:tbl(['지역','매매','전세','월세'],R),links:C.R.map(r=>listLink(r,C)).filter(Boolean).map(l=>a_('#'+l[0],l[1],l[2]))}}
  const r=C.R[0],s=S[0],w=esc(rname(r,C.dong)),link=listLink(r,C),links=[...(link?[a_('#'+link[0],link[1],link[2])]:[])],Ts=multi?['o','v','h']:[t],best=Ts.map(k=>[k,s[k]?.[z]]).filter(x=>nOf(x[1],d)).sort((a,b)=>nOf(b[1],d)-nOf(a[1],d))[0]
  if(!best)return{head:`${w}에는 이 조건의 ${DL[d]} 계약이 최근 1년 동안 없어요`,sub:'크기나 종류를 바꿔 보세요. '+note,links}
  const n=nOf(best[1],d),body=multi?tbl([SZ[z].replace(/\(.*/,''),'월세','전세','매매'],Ts.map(k=>[TY[k],...['w','j','s'].map(e=>k==='h'&&e==='s'?'-':cell(s[k]?.[z],e))])):tbl(['크기','매매','전세','월세'],(t==='a'?[1,2,59,84,3,4]:[0,1,2,3,4]).filter(k=>s[t]?.[k]).map(k=>[(k===z?'<b>':'')+SZ[k].replace(/\(흔.*/,'')+(k===z?'</b>':''),...['s','j','w'].map(e=>t==='h'&&e==='s'?'-':cell(s[t][k],e))]))
  return{head:`${d==='w'?'':DL[d]+' '}${valT(best[1],d)}`,sub:`${w} ${multi?TY[best[0]]+' ':TY[t]+' '}${z?SZ[z]+' ':''}${DL[d]}, 최근 1년 ${d==='s'?'':'새 '}계약 ${n.toLocaleString()}건의 중간값이에요${few(n)}. ${note}`,body,links}},
// 역 근처: 아파트는 그 역까지 걸어서 10분 안(관리사무소가 적은 값), 나머지는 건물 자리 자료가 없어 역 둘레 동으로
async near(C){const d=C.deal||='s',t=C.type||'a',nm=esc(C.near.n)+'역',mid=v=>v.sort((a,b)=>a-b)[v.length>>1]
  if(t==='h'&&d==='s')return{head:'단독·다가구는 전세와 월세만 답해요',sub:'건물째 거래돼 방 하나 값과 비교할 수 없어서 매매는 뺐어요.',links:[]}
  if(t==='a'){const r=await A.list({...C,type:'a',size:C.size??84,want:'list'}),z=C.size??(r.rows?.length?84:0),q=z===C.size||r.rows?.length?r:await A.list({...C,type:'a',size:0,want:'list'});C.size=z;C.type='a';if(!q.rows?.length)return q
    const V=q.V,v=mid(V.map(x=>d==='s'?x[0]:d==='j'?x[0]:x[1]));return{...q,head:d==='w'?`월세 중간값 ${v.toLocaleString()}만 원`:`${DL[d]} ${wonW(v)}`,sub:`${nm}에서 걸어서 ${q.byDong?'갈 만한 거리의 동에 있는':'10분 안인'} 아파트 ${q.rows.length.toLocaleString()}가지의 중간값이에요. ${z?SZ[z]+'로 봤고, ':''}단지와 면적마다 하나로 셌어요.${q.byDong?` 역까지 걸리는 시간이 나온 단지가 적어 역에서 가까운 동(${esc(C.near.d.map(x=>x[1]).join(' · '))})으로 봤어요.`:''}`}}
  const z=C.size??=0,Ts=t==='r'?['o','v','h']:[t],S=(await Promise.all(C.near.d.map(async([g,o])=>{const s=await stat(g,o);return Ts.map(k=>({g,o,k,v:s[k]?.[z]}))}))).flat().filter(x=>['s','j','w'].some(e=>nOf(x.v,e))),B=S.filter(x=>nOf(x.v,d)&&!(x.k==='h'&&d==='s')).sort((a,b)=>nOf(b.v,d)-nOf(a.v,d)),b=B[0]
  if(!b)return{head:`${nm} 근처에는 이 조건의 ${DL[d]} 계약이 최근 1년 동안 없어요`,sub:'크기나 종류를 바꿔 보세요.',links:[]}
  return{head:`${d==='w'?'':DL[d]+' '}${valT(b.v,d)}`,sub:`${nm} 근처에서 이 조건의 계약이 가장 많은 ${esc(b.o)} ${TY[b.k]} ${z?SZ[z]+' ':''}값이에요. 최근 1년 ${d==='s'?'':'새 '}계약 ${nOf(b.v,d).toLocaleString()}건의 중간값${few(nOf(b.v,d))}. 신고 자료에 건물 위치가 없어 역에서 약 1km 안에 있는 동으로 답했어요.`,
    body:tbl(['동','월세','전세','매매'],S.sort((a,b)=>nOf(b.v,d)-nOf(a.v,d)).map(x=>[esc(x.o)+(Ts.length>1?`<br><small>${TY[x.k]}</small>`:''),...['w','j','s'].map(e=>x.k==='h'&&e==='s'?'-':cell(x.v,e))])),
    links:[...new Map(B.map(x=>[x.g+x.o,x])).values()].slice(0,4).map(x=>{const l=listLink(x.g,{...C,type:t,dong:x.o});return a_('#'+l[0],`${x.o} 건물별로 보기`,l[2])})}},
async apt(C){const L=await load(`gu/${C.apt.g}.json`),a=L.find(x=>x.i===C.apt.i);if(!a)return{head:'그 단지 자료를 찾지 못했어요. 이름을 확인해 주세요',sub:'',links:[]}
  const S=[...a.s].sort((x,y)=>y.n-x.n),x=(C.size?S.find(s=>inSize[C.size](s.m)):null)||S[0],now=x.r??x.l[0],w=`${esc(a.a)} ${x.m}㎡`,miss=C.size&&!inSize[C.size](x.m)?` ${SZ[C.size]} 거래가 없어 ${x.m}㎡로 보여 드려요.`:C.size?'':' 거래가 가장 많은 면적이에요.',d=C.deal,W=C.want
  const links=[a_(`#apt-${C.apt.g}-${a.i}-${x.m}`,a.a+' 자세히 보기')],body=tbl(['면적','매매','전세','월세','전세가율'],a.s.map(s=>[(s===x?'<b>':'')+s.m+'㎡'+(s===x?'</b>':''),won(s.r??s.l[0])+`<br><small>1년 ${s.n}건</small>`,s.js?won(s.js[0])+`<br><small>${s.js[1]}건</small>`:'-',s.ws?`${won(s.ws[0])} / 월 ${s.ws[1]}만`:'-',s.jr?s.jr+'%':'-']))
  const saleT=x.r!=null?'최근 90일 매매가 중간값':`${day(x.l[1])}에 마지막으로 팔린 값`
  if(W==='ratio')return x.jr?{head:`전세가율 ${x.jr}%`,sub:`${w} 전세 ${won(x.js[0])}(최근 6개월 새 계약 ${x.js[1]}건), 매매 ${won(now)}(${saleT}). 차이는 ${wonW(x.jg)}이에요.${miss}`,body,links}:{head:`${esc(a.a)}는 최근 전세 계약이 적어 전세가율을 계산하지 못했어요`,sub:`매매는 ${won(now)}(${saleT})예요.${miss}`,body,links}
  if(d==='j')return{head:x.js?`전세 ${wonW(x.js[0])}`:'최근 6개월 안에 새로 맺은 전세 계약이 없어요',sub:`${w}${x.js?`, 최근 6개월 새 계약 ${x.js[1]}건의 중간값이에요${few(x.js[1])}`:''}.${miss}`,body,links}
  if(d==='w')return{head:x.ws?`보증금 ${wonW(x.ws[0])}에 월 ${x.ws[1].toLocaleString()}만 원`:'최근 월세 계약이 없어요',sub:`${w}${x.ws?`, 최근 새 계약 ${x.ws[2]}건이에요${few(x.ws[2])}`:''}.${miss}`,body,links}
  return{head:wonW(now),sub:`${w}, ${saleT}이에요. 최고가는 ${won(x.pk[0])}(${day(x.pk[1])})${x.c!=null?`, 최근 90일 변화는 ${pct(x.c)}`:''}예요.${miss}`,body,links}},
async ratio(C){if(C.apt)return A.apt(C);const r=C.R[0];if(!/^\d/.test(r))return ask1(C,`${r} 에서 어느 지역인가요?`)
  const J=(await Promise.all(C.R.map(async r=>(await load(`gu/${r}.json`)).filter(a=>inDong(C,r,a.o.split(' ').at(-1))).flatMap(a=>a.s.filter(s=>s.jr&&s.js[1]>1&&inSize[C.size||0](s.m)).map(s=>({r,a,s})))))).flat().sort((x,y)=>x.s.jr-y.s.jr),w=esc(wname(C))+(C.near?` 동(${esc(C.near.d.map(x=>x[1]).join(' · '))})의`:'');C.type='a';C.size??=0;if(!J.length)return{head:`${w}에는 전세가율을 계산할 만큼 전세 계약이 많지 않아요`,sub:'',links:[]}
  const hi=J.filter(x=>x.s.jr>=80).length;return{head:`전세가율 중간값 ${J[J.length>>1].s.jr}%`,sub:`${w} 아파트 ${J.length.toLocaleString()}가지 면적의 전세가율 중간값이에요. 80%를 넘어 조심할 곳은 ${hi.toLocaleString()}가지예요.`,rows:J.slice().reverse().map(({r,a,s})=>({u:`#apt-${r}-${a.i}-${s.m}`,n:a.a,s:`${a.o} · ${s.m}㎡ · 전세 ${won(s.js[0])}`,v:s.jr+'%',t:'매매 '+won(s.r??s.l[0])})),links:[]}},
async list(C){const T=C.type||'a';if(T==='s'||T==='l'){return A.price(C)}
  const ok=v=>v!=null&&v>0&&v>=C.lo&&(!C.hi||v<=C.hi),rg=(C.lo?wonW(C.lo)+' 이상 ':'')+(C.hi?wonW(C.hi)+' 이하 ':''),w=esc(wname(C));C.size??=0;if(C.size===0&&T==='r')C.size=1
  if(T!=='a'){if(!C.R.every(r=>/^\d/.test(r)))return ask1(C,`${C.R[0]} 에서 어느 지역인가요?`);C.deal||='s';const D=C.deal,val=x=>D==='s'?x[7]:D==='j'?x[10]:x[13],cnt=x=>D==='s'?x[6]:D==='j'?x[9]:x[11]
    const L=(await Promise.all(C.R.map(async r=>(await load(`room/${r}.json`)).map(x=>({r,x}))))).flat().filter(({r,x})=>(T==='r'||x[0]===RT[T])&&inSize[C.size](x[5])&&inDong(C,r,x[2].split(' ').at(-1))&&cnt(x)&&ok(val(x))).sort((a,b)=>C.sort==='w'?val(a.x)-val(b.x):C.sort==='e'?val(b.x)-val(a.x):(a.x[0]===2)-(b.x[0]===2)||cnt(b.x)-cnt(a.x)),l=listLink(C.R[0],C)
    return{head:L.length?`${L.length.toLocaleString()}곳이 있어요`:'조건에 맞는 곳이 없어요. 조건을 바꿔 보세요',sub:`${w} ${TY[T]} ${SZ[C.size]}, ${D==='w'?'월세 ':DL[D]+' '}${rg}가운데 최근 1년에 계약된 건물이에요. ${C.near?`역에서 약 1km 안에 있는 동(${esc(C.near.d.map(x=>x[1]).join(' · '))})을 봤어요. `:''}지금 나와 있는 매물이 아니라 실제 계약된 값이에요.`,rows:L.map(({r,x})=>({u:'https://map.naver.com/p/search/'+encodeURIComponent(gname(r)+' '+x[2]+' '+x[3]),n:x[1]||'건물 이름 자료 없음',s:`${x[2]} ${x[3]} · ${x[5]}㎡`,v:D==='w'?`${won(x[12])} / 월 ${x[13]}만`:won(val(x)),t:`1년 ${cnt(x)}건`})),links:l?[a_('#'+l[0],l[1],l[2])]:[]}}
  C.type='a';const cs=new Set(C.R.flatMap(r=>/^\d/.test(r)?[r]:codes(r))),zs=[...new Set(H().gu.filter(x=>cs.has(x.g)).map(x=>x.z))],D=C.deal||='s',now=x=>x.r??x.l[0],val=x=>D==='s'?now(x):D==='j'?x.js?.[0]:x.ws?.[1]
  const SO={d:['최고가보다 많이 내린',x=>x.d,1],u:['90일 동안 많이 오른',x=>x.c==null?null:-x.c,1],e:['비싼',x=>-val(x)],w:['싼',x=>val(x)],n:['거래가 많은',x=>-x.n],j:['전세가율 높은',x=>x.jr?-x.jr:null,1],y:['새 아파트',x=>+x.y?-x.y:null,1],h:['신고가를 기록한',x=>x.n>2&&Date.now()-new Date(x.pk[1])<90*864e5?-new Date(x.pk[1]):null,1]},so=SO[C.sort||'n']
  const X0=(await Promise.all(zs.map(z=>load(`sizes${z}.json`)))).flat().filter(x=>cs.has(x.g)),fit=x=>inSize[C.size](x.m)&&val(x)!=null,N0=C.near?X0.filter(x=>near10(C,x)&&fit(x)):[],byDong=!!C.near&&new Set(N0.map(x=>x.g+x.i)).size<3
  const L=(C.near&&!byDong?N0:X0.filter(x=>inDong(C,x.g,x.o.split(' ').at(-1)))).filter(x=>inSize[C.size](x.m)&&ok(val(x))&&(!so[2]||so[1](x)!=null)).sort((a,b)=>so[1](a)-so[1](b))
  const one=C.R.length===1&&/^\d/.test(C.R[0]);return{byDong,V:L.map(x=>D==='w'?[x.ws[0],x.ws[1]]:[val(x)]),head:L.length?`${L.length.toLocaleString()}가지가 있어요`:'조건에 맞는 아파트가 없어요. 조건을 바꿔 보세요',sub:`${w} 아파트 ${C.size?SZ[C.size]+' ':''}${rg?DL[D]+' '+rg:''}· ${so[0]} 순. ${C.near?byDong?`역에서 가까운 동(${esc(C.near.d.map(x=>x[1]).join(' · '))})을 봤어요. `:'그 역까지 걸어서 10분 안이라고 적힌 단지예요. ':''}단지와 면적마다 하나로 셌고, 매물이 아니라 실제 거래된 값이에요.`,rows:L.map(x=>({u:`#apt-${x.g}-${x.i}-${x.m}`,n:x.a,s:`${gname(x.g)} ${x.o} · ${x.m}㎡${+x.y?` · ${x.y}년`:''}`,v:D==='w'?`${won(x.ws[0])} / 월 ${x.ws[1]}만`:won(val(x)),t:C.sort==='d'?'최고가보다 '+pct(x.d):C.sort==='u'?'90일 '+pct(x.c):C.sort==='j'?'전세가율 '+x.jr+'%':D==='s'?`1년 ${x.n}건`:`${D==='j'?x.js[1]:x.ws[2]}건`})),links:[a_('#rank','단지 순위에서 더 고르기',{z:zs[0],'f3:rank':{s:C.sort&&C.sort!=='h'?C.sort:'n',d:C.sort==='h'?'0':'',g:one?C.R[0]:'',m:C.size===84?'2':C.size===59?'1':''}})]}},
async auction(C){const L=await load('auction.json'),AC=H().aucode,k={a:'아파트',o:'빌라·오피스텔',v:'빌라·오피스텔',h:'빌라·오피스텔',r:'빌라·오피스텔',s:'상가·건물',l:'땅'}[C.type]||'모두',P=x=>(x.s+' '+(x.g||'')).trim(),R=C.R||['전국']
  const top={서울:['서울'],경기:['경기'],수도권:['서울','경기','인천'],전국:null},where=R.map(r=>/^\d/.test(r)?{pl:[AC[r]?.[2]].filter(Boolean)}:r in top?{s:top[r]}:{pl:codes(r).map(g=>AC[g]?.[2]).filter(Boolean)}),inn=x=>where.some(w=>w.pl?w.pl.includes(P(x)):!w.s||w.s.includes(x.s))
  const ord=C.ao||(C.low?'r':'e'),M=L.filter(x=>!x.h&&inn(x)&&(k==='모두'||KIND(x.t)===k)&&(C.near?inDong(C,x.c,(x.o||'').split(' ')[0]):!C.dong||(x.o||'').split(' ')[0]===C.dong)&&(!C.hi||x.p&&x.p<=C.hi)&&(!C.lo||x.p>=C.lo)&&(!C.low||low(x))&&(C.f!=='f'||x.f>=2)&&(C.f!=='h'||x.v&&x.p&&x.p/x.v<=.5)).sort((a,b)=>ord==='f'?b.f-a.f||a.en-b.en:ord==='m'?(b.p||0)-(a.p||0):ord==='c'?(a.p||1e12)-(b.p||1e12):C.low?a.p/a.r[0]-b.p/b.r[0]:a.en-b.en)
  const base={s:'',g:'',d:C.dong,k,p:C.hi?String(C.hi):'',w:'',c:C.low||'',q:C.f||'',x:true,o:ord,n:C.near?nearKey(C.near):''},W=where.flatMap(w=>w.pl?w.pl.map(g=>({s:g.split(' ')[0],g})):(w.s||['']).map(s=>({s,g:''}))),cntIn=w=>M.filter(x=>(!w.s||x.s===w.s)&&(!w.g||P(x)===w.g)).length
  const name=esc(C.R?wname(C):'전국')+(C.near?`(${esc(C.near.d.map(x=>x[1]).join(' · '))})`:''),desc=[k==='모두'?'':k,C.hi||C.lo?`시작가 ${C.lo?wonW(C.lo)+' 이상 ':''}${C.hi?wonW(C.hi)+' 이하':''}`.trim():'',C.low?'실거래가보다 낮게 시작':'',C.f==='f'?'두 번 이상 유찰':C.f==='h'?'감정가의 반값 이하':'',{f:'유찰 횟수 많은 순',m:'시작가 높은 순',c:'시작가 낮은 순'}[ord]].filter(Boolean).join(' · ')
  return{head:M.length?`경매·공매 ${M.length.toLocaleString()}건이 있어요`:'지금은 조건에 맞는 물건이 없어요',sub:`${name}${desc?' · '+desc:''}. 지분만 파는 물건은 뺐어요. 시작하는 값이라 실제 낙찰가는 더 높을 수 있고, 떠안을 보증금은 들어 있지 않아요.${k==='빌라·오피스텔'&&C.type!=='r'?' 빌라 · 오피스텔 · 단독을 함께 셌어요.':''}`,
    rows:M.slice(0,60).map(x=>({u:'#auction',st:{'f:au2':C.near?base:{...base,s:x.s,g:P(x)}},n:x.a.replace(/^\S+(특별시|광역시|특별자치시|도) ?/,'').slice(0,44),s:`${x.t}${x.f?` · ${x.f}번 유찰`:''} · ${+x.en.slice(4,6)}월 ${+x.en.slice(6,8)}일`,v:x.p?won(x.p):'비공개',t:x.r?'실거래 '+won(x.r[0]):x.v?'감정가 '+won(x.v):''})),
    links:C.lo?[]:C.near?M.length?[a_('#auction',`${esc(C.near.n)}역 근처 ${M.length.toLocaleString()}건 목록 보기`,{'f:au2':base})]:[]:W.map(w=>[w,cntIn(w)]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([w,n])=>a_('#auction',`${W.length>1?(w.g||w.s||'전국')+' ':''}${n.toLocaleString()}건 목록 보기`,{'f:au2':{...base,...w}}))}},
async change(C){if(C.apt)return A.apt(C);const M=H().market.week,out=[],r=C.R[0],g=/^\d/.test(r)?H().gu.find(x=>x.g===r):null,wk=g?AREA2[g.z]:['서울','수도권'].includes(r)?r:'전국',W=M['매매 '+wk].at(-1);C.dong='';const far=C.near?`${esc(C.near.n)}역 주변만 따로 계산한 자료가 없어 ${esc(rname(r))} 전체로 답했어요. `:''
  if(g){if(g.c==null)return{head:`${esc(g.name)}는 비교할 거래가 부족해요`,sub:'',links:[a_('#gu-'+r,g.name+' 보기')]};return{head:`최근 90일 ${pct(g.c)}`,sub:`${far}${esc(g.name)} 아파트를 같은 단지, 같은 면적끼리 그 앞 90일과 비교했어요(${g.pairs}가지, 내린 곳 ${g.down} · 오른 곳 ${g.up}).${g.pairs<20?' 비교한 집이 적어 참고만 하세요.':''}`,links:[a_('#gu-'+r,g.name+' 단지별로 보기')]}}
  const L=codes(r).map(c=>H().gu.find(x=>x.g===c)).filter(x=>x.c!=null).sort((a,b)=>b.c-a.c),up=L.filter(x=>x.c>0).length;return{head:`${L.length}곳 가운데 ${up}곳이 올랐어요`,sub:`${esc(r)}의 최근 90일 아파트값을 같은 단지, 같은 면적끼리 비교했어요. 한국부동산원이 조사한 ${wk} 한 주 변화는 ${W[1]>0?'+':''}${W[1].toFixed(2)}%(${day(W[0])})이에요.`,rows:L.map(x=>({u:'#gu-'+x.g,n:x.name,s:`${x.pairs}가지 비교`,v:pct(x.c),t:''})),links:[]}},
async future(C){const r=await A.change(C);return{...r,head:'앞으로 집값이 어떨지는 답하지 않아요',sub:`대신 지금까지 벌어진 일은 이래요. <b>${r.head}</b>. ${r.sub}`}},
async judge(C){const r=await A.price({...C,want:'price'});return{...r,head:'집을 사야 할지는 답하지 않아요',sub:`판단에 도움이 될 숫자만 보여 드려요. <b>${r.head}</b>. ${r.sub}`,links:[...r.links,a_('#loan-pay','매달 갚을 돈')]}},
async opinion(C){const r=await A.price({...C,want:'price'});return{...r,head:'그건 이 사이트 자료에 없어요',sub:`학교 · 교통 · 동네 분위기는 모으지 않아요. 시세는 답할 수 있어요. <b>${r.head}</b>. ${r.sub}`}},
async loan(C){const B=C.hi||C.lo,m=H().market,mo=`${+m.loan[0].slice(4)}월 은행 새 주택담보대출 평균 금리 ${m.loan[1].toFixed(2)}%`;if(!B)return{head:`주택담보대출 평균 ${m.loan[1].toFixed(2)}%`,sub:`${mo}(한국은행)이고, 기준금리는 ${m.base[1].toFixed(2)}%예요. 금액을 함께 적으면 매달 갚을 돈을 계산해 드려요. 예: 3억 대출 이자`,links:[a_('#loan-pay','매달 갚을 돈 계산')]}
  const p=month(B);return{head:`매달 ${wonW(Math.round(p))}`,sub:`${wonW(B)}을 30년 동안 원금과 이자를 합쳐 매달 같은 돈을 갚을 때예요. 금리는 ${mo}. 첫 달 이자는 ${wonW(Math.round(B*m.loan[1]/1200))}, 30년 이자는 모두 ${wonW(Math.round(p*360-B))}이에요.`,body:tbl(['갚는 기간','매달','이자 모두'],[20,30,40].map(y=>[y+'년',won(Math.round(month(B,y))),won(Math.round(month(B,y)*y*12-B))])),links:[a_('#loan-pay','금리와 기간 바꿔 보기',{loan:{...LS.get('loan',{}),p:Math.min(500000,B*2),c:Math.min(500000,B*2)-B}})]}},
async cost(C){const p=C.hi||C.lo;if(!p)return{head:'집값을 함께 적어 주세요',sub:'예: 9억 집 취득세. 취득세율은 집값에 따라 1~3%로 달라요(무주택자가 한 채를 살 때).',links:[a_('#loan-cost','집값 말고 더 드는 돈')]}
  const e=p/1e4,t=e<=6?1:e<=9?e*2/3-3:3,f=RULE.fee.find(x=>p<x[0]),fee=Math.min(p*f[1]/100,f[2]||Infinity),T=[p*t/100,p*t/1000,fee,fee/10],m=v=>wonW(Math.round(v));return{head:`집값 말고 ${m(T.reduce((a,b)=>a+b))}쯤 더 들어요`,sub:`${wonW(p)}짜리 85㎡ 이하 집을 무주택자가 살 때예요. 이미 집이 있으면 취득세가 크게 뛸 수 있어요.`,body:tbl(['드는 돈','금액'],[[`취득세 ${+t.toFixed(2)}%`,m(T[0])],['지방교육세',m(T[1])],[`중개보수 상한 ${f[1]}%`,m(T[2])],['중개보수 부가세',m(T[3])]]),links:[a_('#loan-cost','집값 바꿔 보기',{loan:{...LS.get('loan',{}),p}})]}}
}
const AREA2=['서울','수도권','전국'],ask1=(C,say)=>({pick:{say,L:(C.R&&!/^\d/.test(C.R[0])?codes(C.R[0]):codes('서울')).map(g=>({t:gname(g),R:[g],dong:''}))}})
const NO={empty:['부동산 시세나 경매를 물어보세요','지역이나 단지 이름에 시세, 전세, 월세, 경매 중 궁금한 것을 함께 적어 주세요.'],odd:['부동산 시세와 경매만 답할 수 있어요','지역이나 단지 이름을 넣어 이렇게 물어보세요.']}
// 단지 하나의 경매: 그 단지 물건만
const auApt=async C=>{const k=C.apt.g+'-'+C.apt.i,M=(await load('auction.json')).filter(x=>(x.i+'-').startsWith(k+'-')&&!x.h);last={...C};return{kind:'경매',head:M.length?`경매·공매 ${M.length}건이 있어요`:'지금 나온 경매·공매가 없어요',sub:`${esc(gname(C.apt.g))} ${esc(C.apt.a)}. 이 사이트가 모은 법원 경매(앞으로 30일)와 온비드 공매에서 찾았어요.`,links:[...(M.length?[a_('#auction-'+k,'물건 보기')]:[]),a_(`#apt-${k}`,C.apt.a+' 실거래 보기')]}}
async function answer(C){
  if(C.no==='not')return{kind:'빼는 말',head:`'${esc(C.word)}'가 들어간 질문은 아직 답하지 못해요`,sub:'빼 달라는 말을 넣어 달라는 말로 잘못 알아들을 수 있어요. 원하는 조건만 적거나 아래에서 골라 주세요.',links:[a_('#rank','단지 순위에서 고르기'),a_('#auction','경매 조건 고르기')],ex:1}
  if(C.no)return{kind:C.no==='odd'?'못 알아들음':'빈 칸',head:NO[C.no][0],sub:NO[C.no][1],links:[],ex:1}
  const need=!['term','loan','cost','auction'].includes(C.want);if(C.pick&&C.want!=='loan'&&C.want!=='cost')return{kind:'고르기',pick:C.pick}
  if(need&&!C.R&&!C.apt)return{kind:'지역 물음',...ask1(C,'어느 지역인가요? 서울 밖은 질문에 지역 이름을 넣어 주세요.')}
  if(C.apt&&['list','auction'].includes(C.want)){if(C.want==='list')C.want='price';else return auApt(C)}
  const r=await A[C.want](C);if(r.pick)return{kind:'고르기',...r};if(!['term','loan','cost'].includes(C.want))last={...C};return{kind:{price:'시세',ratio:'전세가율',list:'조건 목록',auction:'경매',change:'변화',future:'앞날',judge:'판단',opinion:'의견',loan:'대출',cost:'비용',term:'용어'}[C.want],...r}}
return{parse,answer,stations,setApt,setNear,wname,EX,SZ,TY,DL,codes,gname}}
