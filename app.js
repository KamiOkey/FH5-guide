/* ============================================================
   Forza 查攻略助手 - 前端逻辑（支持 FH5 / FH6 切换）
   ============================================================ */

const STATE = {
  game: 'fh5',           // 当前游戏：fh5 / fh6
  vehicles: [],
  recs: [],
  filters: { classes:new Set(), categories:new Set(), makes:new Set(), acqs:new Set(), search:'', onlyPI:false },
  page: 1,
  pageSize: 50,
  sort: 'pi_desc',
};

/* ---------- 游戏配置 ---------- */
const GAMES = {
  fh5: {
    name:'地平线 5', sub:'墨西哥', classes:['D','C','B','A','S1','S2','X'], dataBase:'data/',
    tiers:[
      ['D','100–499','入门级'], ['C','500–599','初级'], ['B','600–699','中级'],
      ['A','700–799','高级'], ['S1','800–899','高性能跑车级'], ['S2','900–998','顶级超跑'],
      ['X','999+','需重度改装才能达到，原厂车不可达'],
    ],
  },
  fh6: {
    name:'地平线 6', sub:'日本', classes:['D','C','B','A','S1','S2','R'], dataBase:'data/fh6/',
    tiers:[
      ['D','100–400','入门级'], ['C','401–500','初级'], ['B','501–600','中级'],
      ['A','601–700','高级'], ['S1','701–800','高性能跑车级'], ['S2','801–900','顶级超跑'],
      ['R','901–998','顶级原厂车，地平线 6 最高等级'],
    ],
  },
};

/* ---------- 中英映射 ---------- */
const CLASS_ZH = {D:'D 级',C:'C 级',B:'B 级',A:'A 级',S1:'S1 级',S2:'S2 级',X:'X 级',R:'R 级'};
let CLASS_ORDER = ['D','C','B','A','S1','S2','X'];  // 随游戏切换

const CAT_ZH = {
  'Backstage, Super Saloons':'后台·超级轿车','Buggies':'沙丘车','Classic Muscle':'经典肌肉车',
  'Classic Racers':'经典赛车','Classic Rally':'经典拉力','Classic Sports Cars':'经典跑车',
  'Cult Cars':'邪典名车','Drift Cars':'漂移车','Extreme Track Toys':'极限赛道玩具',
  'GT Cars':'GT 赛车','Hot Hatch':'小钢炮','Hypercars':'顶级超跑',
  'Modern Muscle':'现代肌肉车','Modern Rally':'现代拉力','Modern Sports Cars':'现代跑车',
  'Modern Supercars':'现代超跑','Offroad':'越野车','Pickups & 4x4s':'皮卡与四驱',
  'Rally Monsters':'拉力赛怪物','Rare Classics':'珍稀经典车','Retro Hot Hatch':'复古小钢炮',
  'Retro Muscle':'复古肌肉车','Retro Rally':'复古拉力','Retro Saloons':'复古轿车',
  'Retro Sports Cars':'复古跑车','Retro Supercars':'复古超跑','Rods and Customs':'改装老爷车',
  'Sports Utility Heroes':'运动型 SUV','Super GT':'超级 GT','Super Hot Hatch':'超级小钢炮',
  'Super Saloons':'超级轿车','Track Toys':'赛道玩具','Trucks':'卡车',
  "UTV's":'全地形车 UTV','Unlimited Buggies':'无限沙丘车','Unlimited Offroad':'无限越野',
  'Vans & Utility':'厢式工具车','Vintage Racers':'古董赛车',
  // 推荐数据特有的类别（中文社区常用分类）
  'Drag Cars':'直线加速车','Formula Drift':'漂移方程式','Muscle Cars':'肌肉车',
  'Street Race':'街道赛','Vintage Stock Cars':'古董房车',
  // 地平线 6 新增/变体类别（Title Case 转换后的写法）
  'Eclectic Domestics':'美式混搭车','Gt Cars':'GT 赛车','Super Gt':'超级 GT',
  'Modern Super Saloons':'现代超级轿车','Retro Super Saloons':'复古超级轿车',
  "Pick-Ups & 4X4's":'皮卡与四驱',"Utv's":'全地形车 UTV',
  'Retro Racers':'复古赛车','Utility Heroes':'运动型 SUV',
};

const MAKE_ZH = {
  'AMC':'AMC','AMG Transport Dynamics':'AMG 运输','ATS':'ATS','Abarth':'阿巴斯','Acura':'讴歌',
  'Alfa':'阿尔法·罗密欧','Alpine':'Alpine','Alumicraft':'阿鲁米克拉夫特','Apollo':'阿波罗',
  'Ariel':'阿里尔','Ascari':'阿斯卡里','Aston Martin':'阿斯顿·马丁','Audi':'奥迪',
  'Austin-Healey':'奥斯汀·希利','Auto':'奥特','Automobili':'汽车联盟','Autozam':'Autozam',
  'BAC':'BAC','BMW':'宝马','Bentley':'宾利','Brabham':'布拉汉姆','Bugatti':'布加迪',
  'Buick':'别克','CUPRA':'CUPRA','Cadillac':'凯迪拉克','Can-Am':'Can-Am',
  'Casey Currie Motorsports':'凯西·柯里','Caterham':'卡特汉姆','Chevrolet':'雪佛兰',
  'Citroën':'雪铁龙','Czinger':'Czinger','DS Automobiles':'DS','Datsun':'达特桑',
  'DeBerti':'DeBerti','DeLorean':'德罗宁','Dodge':'道奇','Donkervoort':'Donkervoort',
  'Eagle':'Eagle','Elemental':'Elemental','Exomotive':'Exomotive','Extreme':'Extreme',
  'FIAT':'菲亚特','Fast and Furious':'速度与激情','Ferrari':'法拉利','Ford':'福特',
  'Formula Drift':'Formula Drift','Forsberg Racing':'福斯伯格','Funco Motorsports':'Funco',
  'GMC':'GMC','Ginetta':'Ginetta','Gordon Murray Automotive':'戈登·默里','HDT':'HDT',
  'HSV':'HSV','HUMMER':'悍马','Hennessey':'轩尼诗','Holden':'霍尔顿','Honda':'本田',
  'Hoonigan':'Hoonigan','Hot':'风火轮','Hyundai':'现代','Infiniti':'英菲尼迪',
  'International':'万国','Italdesign':'意大设计','Jaguar':'捷豹','Jeep':'吉普',
  'Jimco':'Jimco','KIA':'起亚','KTM':'KTM','Koenigsegg':'科尼赛克','Lamborghini':'兰博基尼',
  'Lancia':'蓝旗亚','Land Rover':'路虎','Lexus':'雷克萨斯','Lincoln':'林肯',
  'Local Motors':'Local Motors','Lola':'洛拉','Lotus':'莲花','Lucid':'Lucid',
  'Lynk & Co':'领克','MG':'名爵','MINI':'MINI','Maserati':'玛莎拉蒂','Mazda':'马自达',
  'McLaren':'迈凯伦','Mercedes-AMG':'奔驰 AMG','Mercedes-Benz':'奔驰','Mercury':'水星',
  'Meyers':'Meyers','Mitsubishi':'三菱','Morgan':'摩根','Morris':'莫里斯','Mosler':'Mosler',
  'NIO':'蔚来','Napier':'Napier','Nissan':'日产','Noble':'Noble','Oldsmobile':'奥兹莫比尔',
  'Opel':'欧宝','Pagani':'帕加尼','Peel':'Peel','Penhall':'Penhall','Peugeot':'标致',
  'Plymouth':'普利茅斯','Polaris':'北极星','Pontiac':'庞蒂亚克','Porsche':'保时捷',
  'RAESR':'RAESR','RJ Anderson':'RJ Anderson','Radical':'Radical','Ram':'Ram',
  'Reliant':'Reliant','Renault':'雷诺','Rimac':'Rimac','Rivian':'Rivian','Rossion':'Rossion',
  'SIERRA Cars':'SIERRA','SUBARU':'斯巴鲁','Saleen':'Saleen','Schuppan':'Schuppan',
  'Shelby':'谢尔比','Spania GTA':'Spania GTA','TVR':'TVR','Toyota':'丰田',
  'Ultima':'Ultima','Universal Studios':'环球影业','VUHL':'VUHL','Vauxhall':'沃克斯豪尔',
  'Volkswagen':'大众','Volvo':'沃尔沃','W Motors':'W Motors','Willys':'威利斯',
  'Wuling':'五菱','Xpeng':'小鹏','Zenvo':'Zenvo',
};

const ACQ_ZH = {
  'Autoshow':'车展购买','Autoshow DLC':'车展(DLC)','Wheelspin':'抽奖转盘',
  'Seasonal':'赛季奖励','Backstage':'后台商店','Accolade':'成就奖励',
  'Barn Find':'谷仓发现','Car Collection':'收藏奖励','Car Mastery':'精通奖励',
  'Promotional DLC':'促销 DLC','Store':'商店','Other':'其他',
};
const ACQ_HOT = new Set(['Wheelspin','Seasonal','Backstage','Barn Find','Promotional DLC']);

/* ---------- 工具函数 ---------- */
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const catZh = c => CAT_ZH[c] || c;
const makeZh = m => MAKE_ZH[m] || m;
const acqZh = a => ACQ_ZH[a] || a;
const esc = s => String(s??'').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function toast(msg){
  const t=$('#toast'); t.textContent=msg; t.classList.add('show');
  clearTimeout(t._timer); t._timer=setTimeout(()=>t.classList.remove('show'),1800);
}
/* 按 PI 推导等级（兜底用，防止数据缺 pi_class 时显示 ?） */
function deriveClass(pi){
  if(pi==null) return null;
  if(STATE.game==='fh6'){
    if(pi>=901)return 'R'; if(pi>=801)return 'S2'; if(pi>=701)return 'S1';
    if(pi>=601)return 'A'; if(pi>=501)return 'B'; if(pi>=401)return 'C'; return 'D';
  }
  if(pi>=999)return 'X'; if(pi>=900)return 'S2'; if(pi>=800)return 'S1';
  if(pi>=700)return 'A'; if(pi>=600)return 'B'; if(pi>=500)return 'C'; return 'D';
}
/* 取车辆的有效等级：优先 pi_class，缺失则按 PI 推导 */
function effClass(v){
  if(v.pi_class && CLASS_ORDER.includes((v.pi_class||'').toUpperCase())) return v.pi_class.toUpperCase();
  return deriveClass(v.pi) || '';
}
function lvlBadge(c){
  const k=(c||'').toUpperCase();
  const cls = CLASS_ORDER.includes(k)?k.toLowerCase():'d';
  return `<span class="lvl ${cls}">${esc(c||'?')}</span>`;
}
function statBar(v){
  if(v==null) return '<span class="na">—</span>';
  return `${v}<span class="stat-bar"><i style="width:${Math.min(100,v*10)}%"></i></span>`;
}

/* ---------- 数据加载 ---------- */
function dataUrl(type){
  const base=GAMES[STATE.game].dataBase;
  const file=type==='vehicles'?'vehicles.json':'recommendations.json';
  return base+file;
}

async function loadData(){
  const badge=$('#dataBadge');
  badge.textContent='数据加载中…'; badge.className='badge loading';
  try{
    const [vr,rr]=await Promise.all([
      fetch(dataUrl('vehicles')).then(r=>{if(!r.ok)throw 0;return r.json()}),
      fetch(dataUrl('recommendations')).then(r=>{if(!r.ok)throw 0;return r.json()}),
    ]);
    STATE.vehicles=vr; STATE.recs=rr;
    CLASS_ORDER=[...GAMES[STATE.game].classes];
    badge.textContent=`✓ ${GAMES[STATE.game].name} · ${vr.length} 辆车 · ${rr.length} 条推荐`;
    badge.className='badge';
    // 切换游戏时重置筛选
    STATE.filters={classes:new Set(),categories:new Set(),makes:new Set(),acqs:new Set(),search:'',onlyPI:false};
    STATE.page=1;
    $$('.chip').forEach(c=>c.classList.remove('active'));
    $$('.check-item input').forEach(c=>c.checked=false);
    $('#searchInput').value=''; $('#onlyWithPI').checked=false;
    initFilters();
    applyFilters();
    initRecPage();
    // 更新关于页文案里的游戏名 + 动态生成等级表
    renderClassTable();
  }catch(e){
    badge.textContent='数据加载失败'; badge.className='badge error';
    console.error('数据加载失败:',e);
  }
}

async function switchGame(game){
  if(game===STATE.game)return;
  STATE.game=game;
  $$('.game-switch button').forEach(b=>b.classList.toggle('active',b.dataset.game===game));
  await loadData();
}

/* ---------- 筛选器初始化 ---------- */
function initFilters(){
  const vs=STATE.vehicles;
  // 性能等级
  const classes={};
  vs.forEach(v=>{const c=effClass(v);if(c)classes[c]=(classes[c]||0)+1});
  $('#classFilters').innerHTML=CLASS_ORDER.filter(c=>classes[c]).map(c=>
    `<button class="chip" data-class="${c}">${c} <span style="opacity:.65">${classes[c]}</span></button>`
  ).join('');
  // 类别
  const cats={}; vs.forEach(v=>cats[v.category]=(cats[v.category]||0)+1);
  $('#categoryFilters').innerHTML=Object.entries(cats).sort((a,b)=>b[1]-a[1]).map(([c,n])=>
    `<label class="check-item"><input type="checkbox" data-cat="${esc(c)}"><span>${esc(catZh(c))}</span><span class="count">${n}</span></label>`
  ).join('');
  // 车厂
  const makes={}; vs.forEach(v=>makes[v.make]=(makes[v.make]||0)+1);
  $('#makeFilters').innerHTML=Object.entries(makes).sort((a,b)=>b[1]-a[1]).map(([m,n])=>
    `<label class="check-item"><input type="checkbox" data-make="${esc(m)}"><span>${esc(makeZh(m))}</span><span class="count">${n}</span></label>`
  ).join('');
  // 获取方式
  const acqs={};
  vs.forEach(v=>v.acquisition.forEach(a=>acqs[a]=(acqs[a]||0)+1));
  $('#acqFilters').innerHTML=Object.entries(acqs).sort((a,b)=>b[1]-a[1]).map(([a,n])=>
    `<label class="check-item"><input type="checkbox" data-acq="${esc(a)}"><span>${esc(acqZh(a))}</span><span class="count">${n}</span></label>`
  ).join('');

  // 事件绑定
  $('#classFilters').addEventListener('click',e=>{
    const b=e.target.closest('[data-class]'); if(!b)return;
    const c=b.dataset.class;
    STATE.filters.classes.has(c)?STATE.filters.classes.delete(c):STATE.filters.classes.add(c);
    b.classList.toggle('active'); applyFilters();
  });
  ['cat','make','acq'].forEach(key=>{
    const sel={cat:'categories',make:'makes',acq:'acqs'}[key];
    $(`#${key==='cat'?'category':key==='make'?'make':'acq'}Filters`).addEventListener('change',e=>{
      const cb=e.target.closest(`[data-${key}]`); if(!cb)return;
      cb.checked?STATE.filters[sel].add(cb.dataset[key]):STATE.filters[sel].delete(cb.dataset[key]);
      applyFilters();
    });
  });
  let deb;
  $('#searchInput').addEventListener('input',e=>{
    clearTimeout(deb); deb=setTimeout(()=>{STATE.filters.search=e.target.value.trim().toLowerCase();STATE.page=1;applyFilters()},180);
  });
  $('#onlyWithPI').addEventListener('change',e=>{STATE.filters.onlyPI=e.target.checked;applyFilters()});
  $('#sortSelect').addEventListener('change',e=>{STATE.sort=e.target.value;applyFilters()});
  $('#resetBtn').addEventListener('click',resetFilters);
}

function resetFilters(){
  STATE.filters={classes:new Set(),categories:new Set(),makes:new Set(),acqs:new Set(),search:'',onlyPI:false};
  STATE.page=1;
  $$('.chip').forEach(c=>c.classList.remove('active'));
  $$('.check-item input').forEach(c=>c.checked=false);
  $('#searchInput').value=''; $('#onlyWithPI').checked=false;
  applyFilters();
}

/* ---------- 筛选与排序 ---------- */
function applyFilters(){
  const f=STATE.filters;
  let list=STATE.vehicles.filter(v=>{
    if(f.classes.size && !f.classes.has(effClass(v)))return false;
    if(f.categories.size && !f.categories.has(v.category))return false;
    if(f.makes.size && !f.makes.has(v.make))return false;
    if(f.acqs.size && !v.acquisition.some(a=>f.acqs.has(a)))return false;
    if(f.onlyPI && !v.pi)return false;
    if(f.search){
      const hay=(v.name_en+' '+v.make+' '+v.model+' '+makeZh(v.make)+' '+catZh(v.category)).toLowerCase();
      if(!hay.includes(f.search))return false;
    }
    return true;
  });
  const nullLast=(a,b)=>(a==null?1e9:a)-(b==null?1e9:b);
  list.sort((a,b)=>{
    switch(STATE.sort){
      case 'pi_desc': return nullLast(b.pi,a.pi);
      case 'pi_asc':  return nullLast(a.pi,b.pi);
      case 'name_asc':return a.name_en.localeCompare(b.name_en);
      case 'year_desc':return b.year-a.year;
      case 'speed_desc':return nullLast(b.stats?.speed,a.stats?.speed);
      default:return 0;
    }
  });
  STATE.filtered=list;
  renderActiveChips();
  renderTable();
}

function renderActiveChips(){
  const f=STATE.filters, chips=[];
  f.classes.forEach(c=>chips.push(['class',c,CLASS_ZH[c]]));
  f.categories.forEach(c=>chips.push(['cat',c,catZh(c)]));
  f.makes.forEach(m=>chips.push(['make',m,makeZh(m)]));
  f.acqs.forEach(a=>chips.push(['acq',a,acqZh(a)]));
  if(f.search)chips.push(['search','',`搜索: ${f.search}`]);
  if(f.onlyPI)chips.push(['pi','','仅有原厂数据']);
  const box=$('#activeChips');
  box.innerHTML=chips.map(([k,v,label])=>`<span class="active-chip">${esc(label)} <span data-k="${k}" data-v="${esc(v)}">×</span></span>`).join('');
  box.onclick=e=>{
    const s=e.target.closest('[data-k]'); if(!s)return;
    const {k,v}=s.dataset;
    if(k==='search'){STATE.filters.search='';$('#searchInput').value=''}
    else if(k==='pi'){STATE.filters.onlyPI=false;$('#onlyWithPI').checked=false}
    else{
      const set={cat:'categories',make:'makes',acq:'acqs',class:'classes'}[k];
      STATE.filters[set].delete(v);
      const sel=document.querySelector(`[data-${k==='class'?'class':k}]`);
      if(sel){if(k==='class')sel.classList.remove('active');else sel.checked=false}
    }
    applyFilters();
  };
}

/* ---------- 表格渲染 ---------- */
function renderTable(){
  const list=STATE.filtered||STATE.vehicles;
  const total=list.length, ps=STATE.pageSize;
  const pages=Math.max(1,Math.ceil(total/ps));
  if(STATE.page>pages)STATE.page=pages;
  const slice=list.slice((STATE.page-1)*ps,STATE.page*ps);

  $('#resultCount').innerHTML=`共 <b>${total}</b> 辆车`+(total!==STATE.vehicles.length?` / 全部 ${STATE.vehicles.length}`:'');
  $('#vehicleBody').innerHTML=slice.map(v=>{
    const acq=v.acquisition.map(a=>`<span class="acq-tag ${ACQ_HOT.has(a)?'hot':''}">${esc(acqZh(a))}</span>`).join('');
    const dlc=v.added && v.added!=='Launch'?`<span class="acq-tag" style="background:#f0ecff;color:#6b46a8">${esc(v.added)}</span>`:'';
    return `<tr>
      <td><div class="car-name clickable" data-car="${esc(v.name_en)}" title="点击查看车辆详情">${esc(v.name_en)}</div><div class="car-zh">${esc(makeZh(v.make))} · ${v.year}</div></td>
      <td><span class="cat-tag">${esc(catZh(v.category))}</span></td>
      <td class="center">${lvlBadge(effClass(v))}<span class="pi-val">${v.pi??'—'}</span></td>
      <td class="center">${statBar(v.stats?.speed)}</td>
      <td class="center">${statBar(v.stats?.handling)}</td>
      <td class="center">${statBar(v.stats?.acceleration)}</td>
      <td class="center">${statBar(v.stats?.braking)}</td>
      <td class="center"><span class="drive-tag">${esc((v.drivetrain||'—').toUpperCase())}</span></td>
      <td>${acq}${dlc}</td>
    </tr>`;
  }).join('')||'<tr><td colspan="9" style="text-align:center;padding:40px;color:var(--text-3)">没有符合条件的车辆，试试放宽筛选</td></tr>';

  // 分页
  const pag=$('#pagination');
  if(pages>1){
    let html=`<button ${STATE.page===1?'disabled':''} data-p="${STATE.page-1}">上一页</button>`;
    const around=[];
    for(let p=1;p<=pages;p++){
      if(p===1||p===pages||Math.abs(p-STATE.page)<=2)around.push(p);
    }
    let prev=0;
    around.forEach(p=>{
      if(prev&&p-prev>1)html+='<span class="page-info">…</span>';
      html+=`<button class="${p===STATE.page?'cur':''}" data-p="${p}" ${p===STATE.page?'disabled':''}>${p}</button>`;
      prev=p;
    });
    html+=`<button ${STATE.page===pages?'disabled':''} data-p="${STATE.page+1}">下一页</button>`;
    html+=`<span class="page-info">第 ${STATE.page} / ${pages} 页</span>`;
    pag.innerHTML=html;
    pag.onclick=e=>{
      const b=e.target.closest('[data-p]'); if(!b)return;
      STATE.page=+b.dataset.p; renderTable(); $('.table-wrap').scrollTop=0;
    };
  }else pag.innerHTML='';
}

/* ---------- 推荐用车 ---------- */
function initRecPage(){
  const cats=[...new Set(STATE.recs.map(r=>r.category))].sort();
  const classes=[...new Set(STATE.recs.map(r=>r.pi_class))].sort((a,b)=>CLASS_ORDER.indexOf(a)-CLASS_ORDER.indexOf(b));
  $('#recCategorySelect').innerHTML='<option value="">全部类别</option>'+cats.map(c=>`<option value="${esc(c)}">${esc(catZh(c))}</option>`).join('');
  $('#recClassSelect').innerHTML='<option value="">全部等级</option>'+classes.map(c=>`<option value="${esc(c)}">${CLASS_ZH[c]||c}</option>`).join('');
  ['recCategorySelect','recClassSelect'].forEach(id=>$('#'+id).addEventListener('change',renderRecs));
  let deb; $('#recSearch').addEventListener('input',e=>{clearTimeout(deb);deb=setTimeout(renderRecs,180)});
  renderRecs();
}

function renderRecs(){
  const cat=$('#recCategorySelect').value, cls=$('#recClassSelect').value;
  const q=$('#recSearch').value.trim().toLowerCase();
  let recs=STATE.recs.filter(r=>
    (!cat||r.category===cat)&&(!cls||r.pi_class===cls)&&
    (!q||(r.vehicle+' '+(r.vehicle_zh||'')+' '+r.tuning_code+' '+r.code_source).toLowerCase().includes(q))
  );
  // 按类别分组，组内按等级排序
  const groups={};
  recs.forEach(r=>{(groups[r.category]=groups[r.category]||[]).push(r)});
  const allClasses=CLASS_ORDER.filter(c=>recs.some(r=>r.pi_class===c));

  const html=Object.entries(groups).sort((a,b)=>a[0].localeCompare(b[0])).map(([c,items])=>{
    const zh=catZh(c);
    const covered=new Set(items.map(r=>r.pi_class)).size;
    const cells=allClasses.map(lv=>{
      const list=items.filter(r=>r.pi_class===lv);
      if(!list.length)return `<div class="rec-cell empty">${lv} 级 · 暂无推荐</div>`;
      return list.map(r=>{
        const hasCode=!!r.tuning_code;
        const vCls=r.verification==='已验证'?'ok':r.verification==='待验证'?'warn':'none';
        const codeHtml=hasCode
          ? `<div class="rec-code-row"><span class="code-box" data-code="${esc(r.tuning_code)}" title="点击复制">${esc(r.tuning_code)}</span><button class="copy-btn" data-code="${esc(r.tuning_code)}">复制</button></div>`
          : `<div class="rec-code-row"><span class="code-box empty-code">暂无调校码</span></div>`;
        const matched=matchVehicle(r.vehicle);
        const acqText=matched?matched.acquisition.map(acqZh).join(' / '):(r.acquisition||'—');
        return `<div class="rec-cell">
          <span class="rec-class" style="background:${lvColor(lv)}">${lv}</span>
          <div class="rec-car${matched?' clickable':''}" ${matched?`data-car="${esc(matched.name_en)}"`:''} title="${matched?'点击查看车辆详情':''}">${esc(r.vehicle)}</div>
          <div class="rec-car-zh">${esc(r.vehicle_zh||'')}</div>
          ${codeHtml}
          <div class="rec-meta">
            <span class="verif ${vCls}">${esc(r.verification)}</span>
            <span>🎯 ${esc(acqText)}</span>
            ${r.code_url?`<a href="${esc(r.code_url)}" target="_blank" rel="noopener">来源</a>`:''}
          </div>
          ${r.code_source?`<div class="rec-rationale">来源：${esc(r.code_source)}</div>`:''}
          ${r.rationale?`<div class="rec-rationale">${esc(r.rationale)}</div>`:''}
        </div>`;
      }).join('');
    }).join('');
    return `<div class="cat-block">
      <div class="cat-header"><h3>${esc(zh)}<span class="cat-en">${esc(c)}</span></h3><span class="coverage">覆盖 ${covered} 个等级</span></div>
      <div class="rec-grid">${cells}</div>
    </div>`;
  }).join('')||'<div style="text-align:center;padding:60px;color:var(--text-3)">没有匹配的推荐</div>';

  $('#recMatrix').innerHTML=html;
  $('#recMatrix').onclick=e=>{
    // 先判断是不是点了车辆名（打开详情弹窗）
    const carEl=e.target.closest('[data-car]');
    if(carEl){ openCarModal(carEl.dataset.car); return; }
    const el=e.target.closest('[data-code]'); if(!el)return;
    const code=el.dataset.code;
    navigator.clipboard.writeText(code).then(()=>toast('✓ 调校码已复制: '+code))
      .catch(()=>{
        const ta=document.createElement('textarea');ta.value=code;document.body.appendChild(ta);
        ta.select();document.execCommand('copy');ta.remove();toast('✓ 调校码已复制: '+code);
      });
  };
}
/* ---------- 推荐车名 → 车辆库记录匹配 ---------- */
function normName(s){
  return (s||'').toLowerCase()
    .replace(/[éèê]/g,'e').replace(/[áà]/g,'a').replace(/[íì]/g,'i')
    .replace(/[óò]/g,'o').replace(/[úù]/g,'u').replace(/ü/g,'u')
    .replace(/[^a-z0-9\s]/g,'').replace(/\s+/g,' ').trim();
}
function matchVehicle(name){
  if(!name)return null;
  const vs=STATE.vehicles;
  const exact=vs.find(v=>v.name_en===name);
  if(exact)return exact;
  const n=normName(name);
  // 1) 标准化全名匹配
  let hit=vs.find(v=>normName(v.name_en)===n);
  if(hit)return hit;
  // 2) 年份 + 车型 都包含
  const ym=name.match(/(\d{4})/);
  if(ym){
    const year=ym[1];
    hit=vs.find(v=>String(v.year)===year && n.includes(normName(v.model)));
    if(hit)return hit;
  }
  // 3) 车型名互相包含（较长的一方）
  hit=vs.find(v=>{
    const m=normName(v.model);
    return m.length>4 && (n.includes(m)||m.includes(n));
  });
  return hit||null;
}

function lvColor(lv){
  return {D:'#8a94a3',C:'#5a9e5f',B:'#3b82c4',A:'#8e5fc7',S1:'#e0a02a',S2:'#e8452c',X:'#7a3fd0',R:'#c0392b'}[lv]||'#5b6472';
}

/* ---------- 动态生成性能等级说明表（随游戏切换） ---------- */
function renderClassTable(){
  const g=GAMES[STATE.game];
  const head='<tr><th>等级</th><th>PI 区间</th><th>说明</th></tr>';
  const rows=g.tiers.map(([c,range,desc])=>
    `<tr><td><span class="lvl ${c.toLowerCase()}">${c}</span></td><td>${range}</td><td>${desc}</td></tr>`
  ).join('');
  const table=$('#classTable');
  if(table)table.innerHTML=head+rows;
  $$('.game-name').forEach(el=>el.textContent=g.name);
  $$('.game-name-inline').forEach(el=>el.textContent=`（${g.name} · ${g.sub}）`);
  const recDesc=$('.rec-intro-desc');
  if(recDesc)recDesc.innerHTML=`比赛常限制车辆类别与性能等级。下面按类别和等级整理推荐用车，点击调校码即可复制。${g.sub==='日本'?'<b>R 级（901–998）是最高等级</b>，均为顶级原厂车。':'<b>X 级（999+）需重度改装</b>才能达到，原厂车最高到 S2。'}`;
  document.title=`${g.name} 查攻略助手 · 车辆库与推荐用车`;
}

/* ---------- 标签切换 ---------- */
$$('.tab').forEach(t=>t.addEventListener('click',()=>{
  $$('.tab').forEach(x=>x.classList.remove('active'));
  $$('.tab-content').forEach(x=>x.classList.remove('active'));
  t.classList.add('active');
  $('#tab-'+t.dataset.tab).classList.add('active');
}));

/* ---------- CSV 导出 ---------- */
$('#exportBtn').addEventListener('click',()=>{
  const list=STATE.filtered||STATE.vehicles;
  const head=['年份','车厂','车型','类别','等级','PI','速度','操控','加速','起步','制动','越野','驱动','马力','重量lbs','获取方式','DLC来源'];
  const rows=list.map(v=>[
    v.year,v.make,v.model,catZh(v.category),effClass(v)||'',v.pi||'',
    v.stats?.speed??'',v.stats?.handling??'',v.stats?.acceleration??'',v.stats?.launch??'',
    v.stats?.braking??'',v.stats?.offroad??'',v.drivetrain||'',v.power_hp||'',v.weight_lbs||'',
    v.acquisition.map(acqZh).join('/'),v.added||''
  ]);
  const csv='\uFEFF'+[head,...rows].map(r=>r.map(x=>`"${String(x).replace(/"/g,'""')}"`).join(',')).join('\r\n');
  const blob=new Blob([csv],{type:'text/csv;charset=utf-8'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);
  a.download=`${STATE.game.toUpperCase()}车辆筛选结果.csv`;a.click();URL.revokeObjectURL(a.href);
  toast(`✓ 已导出 ${list.length} 辆车`);
});

/* ---------- 车辆详情弹窗 ---------- */
function driveSVG(drivetrain){
  const d=(drivetrain||'').toUpperCase();
  // 简化车辆俯视图：车身 + 四个轮子，驱动轮高亮
  const fwd=d==='FWD', rwd=d==='RWD';
  const fw=fwd?'var(--accent)':'#8a94a3', rw=rwd?'var(--accent)':'#8a94a3';
  return `<svg viewBox="0 0 120 76" xmlns="http://www.w3.org/2000/svg">
    <rect x="46" y="10" width="28" height="56" rx="9" fill="#e8eaee" stroke="#8a94a3" stroke-width="2"/>
    <rect x="52" y="16" width="16" height="18" rx="4" fill="#c8ccd3"/>
    <rect x="8" y="14" width="16" height="12" rx="3" fill="${fw}"/>
    <rect x="96" y="14" width="16" height="12" rx="3" fill="${fw}"/>
    <rect x="8" y="50" width="16" height="12" rx="3" fill="${rw}"/>
    <rect x="96" y="50" width="16" height="12" rx="3" fill="${rw}"/>
  </svg>`;
}

function rarityOf(v){
  const pi=v.pi||0;
  if(pi>=900)return ['legendary','传奇'];
  if(pi>=800)return ['epic','史诗'];
  if(pi>=600)return ['rare','稀有'];
  return ['common','普通'];
}

function openCarModal(name){
  const v=STATE.vehicles.find(x=>x.name_en===name);
  if(!v)return;
  const [rcls,rzh]=rarityOf(v);
  const img=v.image
    ? `<img class="mc-img" src="${esc(v.image)}" alt="${esc(v.name_en)}" onerror="this.outerHTML='<div class=&quot;mc-img-placeholder&quot;>暂无图片</div>'">`
    : `<div class="mc-img-placeholder">暂无图片</div>`;
  const s=v.stats||{};
  const statCell=(k,label)=>`<div class="mc-stat"><div class="v">${s[k]!=null?s[k]:'—'}</div><div class="k">${label}</div></div>`;
  $('#modalContent').innerHTML=`
    <div class="mc-head">
      <div class="mc-title">${esc((v.model||'').toUpperCase())}</div>
      <div class="mc-make">${esc((v.make||'').toUpperCase())}</div>
      <div class="mc-year">${v.year}</div>
    </div>
    ${img}
    <div class="mc-info">
      <div class="mc-bar">
        <div class="mc-drive">${driveSVG(v.drivetrain)}</div>
        <div class="mc-class">${lvlBadge(effClass(v))}<span class="mc-pi">${v.pi||'—'}</span></div>
      </div>
      <div class="mc-rarity ${rcls}"><span>${rzh}</span><span class="mc-download">⇩</span></div>
      <div class="mc-stats">
        ${statCell('speed','速度')}${statCell('handling','操控')}${statCell('acceleration','加速')}
        ${statCell('launch','起步')}${statCell('braking','制动')}${statCell('offroad','越野')}
      </div>
      <div class="mc-meta">
        <div><b>类别：</b>${esc(catZh(v.category))}</div>
        <div><b>获取：</b>${v.acquisition.map(acqZh).join(' / ')}</div>
        <div><b>动力：</b>${v.power_hp||'—'} HP &nbsp; <b>重量：</b>${v.weight_lbs||'—'} lbs</div>
        ${v.top_speed_mph?`<div><b>极速：</b>${v.top_speed_mph} mph</div>`:''}
        ${v.price_cr?`<div><b>价格：</b>${Number(v.price_cr).toLocaleString()} CR</div>`:''}
      </div>
    </div>`;
  $('#carModal').classList.add('open');
  document.body.style.overflow='hidden';
}
function closeCarModal(){
  $('#carModal').classList.remove('open');
  document.body.style.overflow='';
}
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeCarModal()});
$('#vehicleBody').addEventListener('click',e=>{
  const el=e.target.closest('[data-car]');
  if(el)openCarModal(el.dataset.car);
});

/* ---------- 游戏切换绑定 ---------- */
$$('.game-switch button').forEach(b=>b.addEventListener('click',()=>switchGame(b.dataset.game)));

/* ---------- 移动端筛选面板折叠 ---------- */
const filterToggle=$('#mobileFilterToggle'), filterPanel=$('#filterPanel');
if(filterToggle&&filterPanel){
  filterToggle.addEventListener('click',()=>{
    const open=filterPanel.classList.toggle('open');
    filterToggle.classList.toggle('active',open);
    filterToggle.textContent=open?'✕ 收起筛选':'☰ 筛选与搜索';
  });
}

/* ---------- 启动 ---------- */
loadData();
