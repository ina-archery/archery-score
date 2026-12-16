/* 無制限点取り (2026-12-16)
   1日分を1つの記録にする。何本でも入力でき、日付が変わると次の入力は新しい日の記録になる。
   通常の記録(DB.sessions)には触れず、DB.prac に保存する。 */
(function(){
'use strict';
var A=window.__A;if(!A)return;
var t=A.t,FACES=A.FACES;
var LIST=['122','80','80-6','60','60c','40','40c'];
var st={on:false,date:null,sel:-1,end:-1,tab:'pad',view:'card'};
try{st.on=localStorage.getItem('archery_prac_on')==='1';st.tab=localStorage.getItem('archery_prac_tab')||'pad'}catch(e){}
function keep(){try{localStorage.setItem('archery_prac_on',st.on?'1':'0');localStorage.setItem('archery_prac_tab',st.tab)}catch(e){}}
function db(){var d=A.DB();if(!d.prac)d.prac=[];return d}
function today(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function lab(a){return !a?'':(a.s===0?'M':(a.x?'X':String(a.s)))}
function f1(n){return (Math.round(n*10)/10).toFixed(1)}
function f2(n){return (Math.round(n*100)/100).toFixed(2)}
function days(){return db().prac.filter(function(d){return d.arrows.length}).sort(function(a,b){return a.date<b.date?1:-1})}
function find(date){return db().prac.filter(function(d){return d.date===date})[0]||null}
function viewDate(){return st.date||today()}
function setting(){var d=db();return d.pracSet||(d.pracSet={f:'122',d:'70m'})}
function ensure(){var d=find(today());if(!d){d={date:today(),arrows:[],memo:''};db().prac.push(d)}return d}
function sum(a){var r={n:a.length,hit:0,pts:0,ten:0,x:0};a.forEach(function(q){r.pts+=q.s;if(q.s>0)r.hit++;if(q.s===10)r.ten++;if(q.x)r.x++});r.avg=r.n?r.pts/r.n:0;return r}
function arrowR(F){var R=(11-F.min)*F.rw;return R*0.034*0.8}

/* ---------- 入力 ---------- */
function add(o){
  var day=find(viewDate());
  if(st.sel>=0&&day&&day.arrows[st.sel]){var a=day.arrows[st.sel];a.s=o.s;a.x=o.x;if(o.px!=null){a.px=o.px;a.py=o.py;a.f=o.f}else{delete a.px;delete a.py}st.sel=-1}
  else{
    if(viewDate()!==today()){st.date=null;A.flash(t('日付が変わりました。今日の記録に入力します'))}
    var S=setting(),d=ensure();if(!o.f)o.f=S.f;o.d=S.d;o.t=Date.now();d.arrows.push(o);st.end=-1;st.follow=true}
  try{if(db().set.vib&&navigator.vibrate)navigator.vibrate(15)}catch(e){}
  A.save();A.render()}

/* ---------- グルーピング ---------- */
function group(list){
  var P=list.filter(function(a){return a&&a.px!=null});if(P.length<2)return null;
  var f=P[P.length-1].f;P=P.filter(function(a){return a.f===f});if(P.length<2)return null;
  var cx=0,cy=0;P.forEach(function(p){cx+=p.px;cy+=p.py});cx/=P.length;cy/=P.length;
  var mean=0,max=0;P.forEach(function(p,i){mean+=Math.hypot(p.px-cx,p.py-cy);for(var j=i+1;j<P.length;j++)max=Math.max(max,Math.hypot(p.px-P[j].px,p.py-P[j].py))});
  return {f:f,P:P,n:P.length,cx:cx,cy:cy,mean:mean/P.length,max:max}}
function offTxt(g){var h=Math.abs(g.cx)<0.5?'':t(g.cx>0?'右':'左')+' '+f1(Math.abs(g.cx))+'cm',v=Math.abs(g.cy)<0.5?'':t(g.cy>0?'下':'上')+' '+f1(Math.abs(g.cy))+'cm';
  return (h||v)?[h,v].filter(Boolean).join('　'):t('ほぼ中心')}
function faceBox(F){var R=(11-F.min)*F.rw,m=R*0.08;return [-R-m,-R-m,2*(R+m),2*(R+m)]}
function svg(f,marks,id){var F=FACES[f]||FACES['122'];
  return '<svg'+(id?' id="'+id+'"':'')+' class="pracTg" viewBox="'+faceBox(F).join(' ')+'">'+A.faceSVG(F,0,0)+marks+'</svg>'}
function dots(F,P,r){return P.map(function(p){return '<circle cx="'+p.px+'" cy="'+p.py+'" r="'+r+'" fill="#9b59b6" stroke="#fff" stroke-width="'+(r*0.3)+'"/>'}).join('')}
function groupCard(title,list){
  var g=group(list);if(!g)return '<div class="card"><h2>'+title+'</h2><p class="note" style="margin:0">'+t('的をタップして入力した矢が2本以上あると、まとまりを表示します。')+'</p></div>';
  var F=FACES[g.f],r=arrowR(F)*0.9,w=F.rw*0.12;
  var m=dots(F,g.P,r)+'<circle cx="'+g.cx+'" cy="'+g.cy+'" r="'+Math.max(g.mean,r)+'" fill="none" stroke="#00c853" stroke-width="'+(w*1.6)+'" stroke-dasharray="'+(w*4)+' '+(w*2)+'"/>'
    +'<path d="M'+(g.cx-r*1.6)+' '+g.cy+'H'+(g.cx+r*1.6)+'M'+g.cx+' '+(g.cy-r*1.6)+'V'+(g.cy+r*1.6)+'" stroke="#00c853" stroke-width="'+(w*2)+'"/>';
  return '<div class="card"><h2>'+title+'</h2><div class="pracG">'+svg(g.f,m)+'</div>'
    +'<div class="stat"><div><small>'+t('中心のずれ')+'</small><b style="font-size:.9rem">'+offTxt(g)+'</b></div><div><small>'+t('ばらつき（平均）')+'</small><b>'+f1(g.mean)+'cm</b></div><div><small>'+t('最大の開き')+'</small><b>'+f1(g.max)+'cm</b></div></div>'
    +'<p class="note">'+t('位置のある{0}本で計算',g.n)+'</p></div>'}

/* ---------- スコアカード(3マス×2段で6射計) ---------- */
function table(day){
  var a=day?day.arrows:[],rows=Math.floor(a.length/6)+((!day||day.date===today())?1:Math.ceil((a.length%6)/6)),run=0,h='';
  h+='<div class="pracScroll" id="pracScroll"><table class="pracT"><colgroup><col style="width:11%"><col><col><col><col style="width:14%"><col style="width:16%"></colgroup><thead><tr><th>'+t('回')+'</th><th>1</th><th>2</th><th>3</th><th>'+t('6射計')+'</th><th>'+t('累計')+'</th></tr></thead><tbody>';
  for(var e=0;e<rows;e++){var six=a.slice(e*6,e*6+6),q=sum(six);run+=q.pts;
    for(var r=0;r<2;r++){h+='<tr'+(r===0?' class="es"':'')+'>'+(r===0?'<th rowspan="2" data-p="end" data-i="'+e+'">'+(e+1)+'</th>':'');
      for(var c=0;c<3;c++){var i=e*6+r*3+c,q1=a[i];
        h+='<td class="c '+(q1?'s'+q1.s:'')+(st.sel===i?' sel':'')+'" data-p="cell" data-i="'+i+'">'+lab(q1)+(q1&&q1.c?'<i class="pracC">●</i>':'')+'</td>'}
      if(r===0)h+='<td class="tot'+(st.end===e?' pracOn':'')+'" rowspan="2" data-p="end" data-i="'+e+'">'+(six.length?q.pts:'')+'</td><td class="tot" rowspan="2">'+(six.length?run+'<small>'+(e*6+six.length)+t('本')+'</small>':'')+'</td>';
      h+='</tr>'}
    if((e+1)%6===0&&a.length>=(e+1)*6){var b=sum(a.slice((e-5)*6,(e+1)*6));h+='<tr class="p36"><td colspan="6">'+t('{0}回目の36射',(e+1)/6)+'　<b>'+b.pts+'</b>'+t('点')+'　'+t('ヒット')+' '+b.hit+'</td></tr>'}}
  return h+'</tbody></table></div>'}

/* ---------- 画面 ---------- */
function pad(f){var min=FACES[f].min,v=['X','10','9','8','7','6','5','4','3','2','1','M'];
  return '<div class="pad">'+v.map(function(k){var n=k==='M'?0:(k==='X'?10:+k),dis=n>0&&n<min;return '<button class="k'+n+'"'+(dis?' disabled':'')+' data-p="key" data-v="'+k+'">'+k+'</button>'}).join('')+'</div>'}
function history(){
  var L=days();if(!L.length)return '';
  var total=0,max=L[0];L.forEach(function(d){total+=d.arrows.length;if(d.arrows.length>max.arrows.length)max=d});
  var h='<div class="card"><h2>'+t('これまでの本数')+'</h2><div class="stat"><div><small>'+t('1日の最高')+'</small><b>'+max.arrows.length+t('本')+'</b><small>'+max.date+'</small></div><div><small>'+t('1日の平均')+'</small><b>'+Math.round(total/L.length)+t('本')+'</b></div><div><small>'+t('通算')+'</small><b>'+total+t('本')+'</b><small>'+t('{0}日',L.length)+'</small></div></div>';
  h+='<div style="margin-top:8px">'+L.slice(0,st.allDays?999:7).map(function(d){var s=sum(d.arrows);
    return '<div class="li"><div class="m" data-p="day" data-v="'+d.date+'"><b>'+d.date+(d.date===today()?'（'+t('今日')+'）':'')+'　'+s.n+t('本')+'</b><div>'+t('ヒット')+' '+s.hit+' ・ '+s.pts+t('点')+' ・ '+t('平均')+' '+f2(s.avg)+'</div></div></div>'}).join('');
  if(L.length>7&&!st.allDays)h+='<button data-p="all">'+t('すべての日を見る')+'</button>';
  return h+'</div></div>'}
function tabs(){return '<div class="tabs"><button class="'+(!st.on?'on':'')+'" data-p="mode" data-v="0">'+t('通常の点取り')+'</button><button class="'+(st.on?'on':'')+'" data-p="mode" data-v="1">'+t('無制限点取り')+'</button></div>'}
function render(el){
  if(!st.on)return false;
  var S=setting(),date=viewDate(),day=find(date),a=day?day.arrows:[],q=sum(a),isToday=date===today();
  var sel=st.sel>=0?a[st.sel]:null;if(!sel)st.sel=-1;
  var old=document.getElementById('pracScroll'),top=old?old.scrollTop:null;
  var h=tabs();
  h+='<div class="card sum"><div class="grand"><small>'+(isToday?t('今日の本数'):date)+'</small><b>'+q.n+'</b><small>'+t('本')+'</small></div>'
    +'<div><small>'+t('ヒット')+'</small><b>'+q.hit+'</b></div><div><small>'+t('合計点')+'</small><b>'+q.pts+'</b></div><div><small>'+t('平均/矢')+'</small><b>'+f2(q.avg)+'</b></div><div><small>'+t('36射換算')+'</small><b>'+(q.n?Math.round(q.avg*36):'―')+'</b></div></div>';
  if(!isToday)h+='<div class="card"><p class="note" style="margin:0 0 8px">'+t('この日の点取りは終了しています（直しはできます）。')+'</p><button class="pri" data-p="today" style="width:100%">'+t('今日の点取りへ')+'</button></div>';
  h+='<div class="card">'+table(day);
  if(sel){h+='<div class="now">'+t('{0}本目',st.sel+1)+' <span>'+t('（{0}を書き換え）',lab(sel))+'</span></div><input id="pracCm" maxlength="100" placeholder="'+t('この矢のコメント')+'" value="'+esc(sel.c||'')+'">'
      +'<div class="row"><button data-p="del">'+t('この矢を消す')+'</button><button class="pri" data-p="unsel">'+t('閉じる')+'</button></div>'}
  if(isToday||sel){
    h+='<div class="grid2"><div><label>'+t('標的面')+'</label><select data-pb="f">'+LIST.map(function(k){return '<option value="'+k+'"'+(S.f===k?' selected':'')+'>'+t(FACES[k].l)+'</option>'}).join('')+'</select></div><div><label>'+t('距離')+'</label><input data-pb="d" value="'+esc(S.d)+'"></div></div>'
      +'<div class="tabs" style="margin-top:8px"><button class="'+(st.tab==='pad'?'on':'')+'" data-p="tab" data-v="pad">'+t('点数ボタン')+'</button><button class="'+(st.tab==='tg'?'on':'')+'" data-p="tab" data-v="tg">'+t('的をタップ')+'</button></div>';
    if(st.tab==='pad')h+=pad(S.f);
    else{var F=FACES[S.f],s6=a.slice(Math.floor(Math.max(0,a.length-1)/6)*6).filter(function(p){return p.px!=null&&p.f===S.f});if(a.length%6===0)s6=[];
      h+='<div class="pracIn">'+svg(S.f,dots(F,s6,arrowR(F)),'pracTarget')+'</div><p class="note">'+t('押さえたまま動かすと位置を合わせられます。指を離すと記録します。')+'</p>'
        +'<button data-p="key" data-v="M" style="width:100%">'+t('的外れ（M）')+'</button>'}
    h+='<div class="row"><button data-p="undo"'+(isToday&&a.length?'':' disabled')+'>'+t('1本戻す')+'</button></div>'}
  h+='</div>';
  if(a.length){var e=st.end>=0?st.end:Math.floor((a.length-1)/6);
    h+=groupCard(t('{0}回目の6射のグルーピング',e+1),a.slice(e*6,e*6+6));
    h+=groupCard(isToday?t('今日のグルーピング（全部）'):t('この日のグルーピング（全部）'),a);
    var cm=a.map(function(p,i){return p.c?'<div class="li"><div class="m" data-p="cell" data-i="'+i+'"><b>'+t('{0}本目',i+1)+'　'+lab(p)+'</b><div style="white-space:normal">'+esc(p.c)+'</div></div></div>':''}).join('');
    if(cm)h+='<div class="card"><h2>'+t('矢のコメント')+'</h2>'+cm+'</div>';
    h+='<div class="card"><label>'+t('この日のメモ')+'</label><textarea data-pb="memo" rows="2">'+esc(day.memo||'')+'</textarea></div>'}
  h+=history();
  el.innerHTML=h;
  var sc=document.getElementById('pracScroll');if(sc){if(st.follow||top===null)sc.scrollTop=isToday?sc.scrollHeight:0;else sc.scrollTop=top;st.follow=false}
  bindTarget();return true}

/* ---------- 的のタップ ---------- */
function bindTarget(){var g=document.getElementById('pracTarget');if(!g)return;
  var mark=null;
  function pos(ev){var p=g.createSVGPoint();p.x=ev.clientX;p.y=ev.clientY-(ev.pointerType==='touch'?30:0);return p.matrixTransform(g.getScreenCTM().inverse())}
  function draw(p){var F=FACES[setting().f],r=arrowR(F);if(!mark){mark=document.createElementNS('http://www.w3.org/2000/svg','circle');mark.setAttribute('r',r);mark.setAttribute('fill','#fff');mark.setAttribute('fill-opacity','.5');mark.setAttribute('stroke','#e67e00');mark.setAttribute('stroke-width',r*0.35);g.appendChild(mark)}mark.setAttribute('cx',p.x);mark.setAttribute('cy',p.y)}
  var down=false;
  g.addEventListener('pointerdown',function(ev){down=true;try{g.setPointerCapture(ev.pointerId)}catch(e){}draw(pos(ev));ev.preventDefault()});
  g.addEventListener('pointermove',function(ev){if(down)draw(pos(ev))});
  g.addEventListener('pointercancel',function(){down=false;if(mark){mark.remove();mark=null}});
  g.addEventListener('pointerup',function(ev){if(!down)return;down=false;var p=pos(ev),f=setting().f,F=FACES[f],n=A.scoreAt(F,p.x,p.y,arrowR(F));
    add({s:n.s,x:n.x,px:Math.round(p.x*100)/100,py:Math.round(p.y*100)/100,f:f})})}

/* ---------- 操作 ---------- */
var el=document.getElementById('v-rec');
el.addEventListener('click',function(ev){var b=ev.target.closest('[data-p]');if(!b)return;var k=b.dataset.p,i=+b.dataset.i,day=find(viewDate()),a=day?day.arrows:[];
  if(k==='mode'){st.on=b.dataset.v==='1';st.sel=-1;st.end=-1;st.date=null;keep()}
  else if(k==='tab'){st.tab=b.dataset.v;keep()}
  else if(k==='key'){var v=b.dataset.v;add(v==='M'?{s:0,x:false}:(v==='X'?{s:10,x:true}:{s:+v,x:false}));return}
  else if(k==='cell'){if(!a[i])return;st.sel=st.sel===i?-1:i;st.end=Math.floor(i/6)}
  else if(k==='end'){if(a.length<=i*6)return;st.end=i}
  else if(k==='unsel'){st.sel=-1}
  else if(k==='undo'){a.pop();st.sel=-1;st.end=-1;st.follow=true;A.save()}
  else if(k==='del'){var n=st.sel;A.uiDlg({msg:t('{0}本目を消しますか？（後の矢は1つずつ前に詰まります）',n+1),onOk:function(){a.splice(n,1);st.sel=-1;A.save();A.render()}});return}
  else if(k==='day'){st.date=b.dataset.v===today()?null:b.dataset.v;st.sel=-1;st.end=-1;A.render();window.scrollTo(0,0);return}
  else if(k==='today'){st.date=null;st.sel=-1;st.end=-1;st.follow=true}
  else if(k==='all'){st.allDays=true}
  A.render()});
el.addEventListener('change',function(ev){var e=ev.target;
  if(e.id==='pracCm'){var day=find(viewDate()),a=day&&day.arrows[st.sel];if(a){a.c=e.value.trim();if(!a.c)delete a.c;A.save()}return}
  if(!e.dataset.pb)return;
  if(e.dataset.pb==='memo'){var d=find(viewDate());if(d){d.memo=e.value;A.save()}return}
  setting()[e.dataset.pb]=e.value;A.save();if(e.dataset.pb==='f')A.render()});
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible'&&st.on){A.render()}});

var css=document.createElement('style');
css.textContent='.pracScroll{max-height:42vh;overflow-y:auto;margin-bottom:8px;border-radius:12px;-webkit-overflow-scrolling:touch}'
 +'table.pracT{overflow:visible;border-collapse:separate;border-spacing:0;box-shadow:none}table.pracT th,table.pracT td{border:0;border-right:1px solid var(--line);border-bottom:1px solid var(--line)}'
 +'table.pracT thead th{position:sticky;top:0;z-index:1}table.pracT tr.es>th,table.pracT tr.es>td{border-top:3px solid var(--sub)}table.pracT td.tot small{display:block;font-weight:600;color:var(--sub);font-size:.65rem;line-height:1.1}'
 +'table.pracT tr.p36 td{background:var(--tint2);font-size:.85rem}td.pracOn{outline:3px solid var(--sel);outline-offset:-3px}td.c{position:relative}.pracC{position:absolute;right:3px;top:1px;font-size:.5rem;font-style:normal;color:#e67e00;text-shadow:0 0 2px #fff}'
 +'svg.pracTg{width:100%;max-width:420px;height:auto;display:block;margin:0 auto}.pracG svg.pracTg{max-width:300px}svg#pracTarget{touch-action:none;user-select:none;-webkit-user-select:none;cursor:crosshair}';
document.head.appendChild(css);
window.PRAC={render:render,tabs:function(el){el.insertAdjacentHTML('afterbegin',tabs())}};
A.render();
})();
