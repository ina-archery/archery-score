/* 無制限点取り (2026-12-16)
   1日分を1つの記録にする。何本でも入力でき、日付が変わると次の入力は新しい日の記録になる。
   通常の記録(DB.sessions)には触れず、DB.prac に保存する。 */
(function(){
'use strict';
var A=window.__A;if(!A)return;
var t=A.t,FACES=A.FACES;
var LIST=['122','80','80-6','60','60c','40','40c'];
var st={on:false,date:null,sel:-1,end:-1,tab:'pad',view:'card'};
try{st.on=localStorage.getItem('archery_prac_on')==='1';st.side=localStorage.getItem('archery_prac_side')==='1';st.tab=localStorage.getItem('archery_prac_tab')||'pad'}catch(e){}
function keep(){try{localStorage.setItem('archery_prac_on',st.on?'1':'0');localStorage.setItem('archery_prac_tab',st.tab);localStorage.setItem('archery_prac_side',st.side?'1':'0')}catch(e){}}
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

function comment(i){var day=find(viewDate()),p=day&&day.arrows[i];if(!p)return;
  A.uiDlg({msg:t('{0}本目',i+1)+'　'+lab(p)+'　'+t('この矢のコメント'),input:{value:p.c||''},onOk:function(v){v=String(v||'').trim();if(v)p.c=v;else delete p.c;A.save();A.render()}})}
function nearest(ev,g,from,to,f){var day=find(viewDate());if(!day)return -1;var q=g.createSVGPoint();q.x=ev.clientX;q.y=ev.clientY;var m=q.matrixTransform(g.getScreenCTM().inverse()),lim=26*g.viewBox.baseVal.width/g.getBoundingClientRect().width,best=-1;
  for(var i=from;i<Math.min(to,day.arrows.length);i++){var p=day.arrows[i];if(p.px==null||p.f!==f)continue;var d=Math.hypot(p.px-m.x,p.py-m.y);if(d<=lim){lim=d;best=i}}return best}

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
function dots(F,P,r){return P.map(function(p){return '<circle cx="'+p.px+'" cy="'+p.py+'" r="'+r+'" fill="'+(p.c?'#ff8c00':'#9b59b6')+'" stroke="#fff" stroke-width="'+(r*0.3)+'"/>'}).join('')}
function groupCard(title,list,from){
  var g=group(list);if(!g)return '<div class="card"><h2>'+title+'</h2><p class="note" style="margin:0">'+t('的をタップして入力した矢が2本以上あると、まとまりを表示します。')+'</p></div>';
  var F=FACES[g.f],r=arrowR(F)*0.9,w=F.rw*0.12;
  var m=dots(F,g.P,r)+'<circle cx="'+g.cx+'" cy="'+g.cy+'" r="'+Math.max(g.mean,r)+'" fill="none" stroke="#00c853" stroke-width="'+(w*1.6)+'" stroke-dasharray="'+(w*4)+' '+(w*2)+'"/>'
    +'<path d="M'+(g.cx-r*1.6)+' '+g.cy+'H'+(g.cx+r*1.6)+'M'+g.cx+' '+(g.cy-r*1.6)+'V'+(g.cy+r*1.6)+'" stroke="#00c853" stroke-width="'+(w*2)+'"/>';
  return '<div class="card"><h2>'+title+'</h2><div class="pracG" data-from="'+from+'" data-to="'+(from+list.length)+'" data-f="'+g.f+'">'+svg(g.f,m)+'</div><p class="note" style="text-align:center;margin:4px 0">'+t('矢の印を押すとコメントできます。')+'</p>'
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
function guide(){
  var items=[
    [t('入力'),t('「点数ボタン」を押すか、「的をタップ」で矢の位置を入れます。何本でも続けて記録できます。')],
    [t('的の操作'),t('2本指で拡大。押さえたまま動かして位置を合わせ、指を離すと記録します。')],
    [t('表'),t('6射ごとの合計と、累計の本数・点数が出ます。「表と的を左右に並べる」もできます。')],
    [t('直す'),t('表のマスを押すと、書き換え・削除ができます。「1本戻す」は最後の矢を消します。')],
    [t('コメント'),t('直前の矢は「コメント」。前の矢は表のマスを押します。的の矢は「的の矢にコメント」を押してから矢の印を押します。')],
    [t('まとめ'),t('本数・ヒット・36射換算、グルーピング、1日の最高本数と平均本数が見られます。')],
    [t('本数'),t('「予定」のカレンダーに1日の本数が出ます。近射の本数もそこで入れると、1日の合計になります。')],
    [t('日付'),t('日付が変わると、次の矢は新しい日の記録になります。')],
    [t('戻る'),t('上の「通常の点取りに戻る」を押します。')]];
  return '<div class="card"><p style="margin:0;font-weight:700;line-height:1.6">'+t('点取りの前・合間・後の射を、すべて記録するためのスコアノートです。本数カウントもできます。')+'</p>'
    +'<details class="pracHelp"'+(st.help?' open':'')+'><summary>📖 '+t('使い方')+'</summary>'+items.map(function(x){return '<p><b>'+x[0]+'</b><br>'+x[1]+'</p>'}).join('')+'</details></div>'}
function tabs(){return '<div class="tabs"><button class="'+(!st.on?'on':'')+'" data-p="mode" data-v="0">'+t('通常の点取り')+'</button><button class="'+(st.on?'on':'')+'" data-p="mode" data-v="1">'+t('無制限点取り')+'</button></div>'}
function render(el){
  if(!st.on)return false;
  var S=setting(),date=viewDate(),day=find(date),a=day?day.arrows:[],q=sum(a),isToday=date===today();
  var sel=st.sel>=0?a[st.sel]:null;if(!sel)st.sel=-1;
  var old=document.getElementById('pracScroll'),top=old?old.scrollTop:null;
  var h=tabs()+guide();
  h+='<div class="card sum"><div class="grand"><small>'+(isToday?t('今日の本数'):date)+'</small><b>'+q.n+'</b><small>'+t('本')+'</small></div>'
    +'<div><small>'+t('ヒット')+'</small><b>'+q.hit+'</b></div><div><small>'+t('合計点')+'</small><b>'+q.pts+'</b></div><div><small>'+t('平均/矢')+'</small><b>'+f2(q.avg)+'</b></div><div><small>'+t('36射換算')+'</small><b>'+(q.n?Math.round(q.avg*36):'―')+'</b></div></div>';
  if(!isToday)h+='<div class="card"><p class="note" style="margin:0 0 8px">'+t('この日の点取りは終了しています（直しはできます）。')+'</p><button class="pri" data-p="today" style="width:100%">'+t('今日の点取りへ')+'</button></div>';
  var input=isToday||!!sel,land=isLand(),side=input&&st.tab==='tg'&&(st.side||land),tbl=table(day);
  h+='<div class="card">'+(side?'':tbl);
  if(sel){h+='<div class="now">'+t('{0}本目',st.sel+1)+' <span>'+t('（{0}を書き換え）',lab(sel))+'</span></div><input id="pracCm" maxlength="100" placeholder="'+t('この矢のコメント')+'" value="'+esc(sel.c||'')+'">'
      +'<div class="row"><button data-p="del">'+t('この矢を消す')+'</button><button class="pri" data-p="unsel">'+t('閉じる')+'</button></div>'}
  if(input){
    h+='<div class="grid2"><div><label>'+t('標的面')+'</label><select data-pb="f">'+LIST.map(function(k){return '<option value="'+k+'"'+(S.f===k?' selected':'')+'>'+t(FACES[k].l)+'</option>'}).join('')+'</select></div><div><label>'+t('距離')+'</label><input data-pb="d" value="'+esc(S.d)+'"></div></div>'
      +'<div class="tabs" style="margin-top:8px"><button class="'+(st.tab==='pad'?'on':'')+'" data-p="tab" data-v="pad">'+t('点数ボタン')+'</button><button class="'+(st.tab==='tg'?'on':'')+'" data-p="tab" data-v="tg">'+t('的をタップ')+'</button></div>';
    if(st.tab==='pad')h+=pad(S.f);
    else{var F=FACES[S.f],at=st.sel>=0?st.sel:a.length-1,s6=at<0?[]:a.slice(Math.floor(at/6)*6,Math.floor(at/6)*6+6).filter(function(p){return p.px!=null&&p.f===S.f});
      var marks=dots(F,s6,arrowR(F));
      if(s6.length&&st.sel<0){var last=s6[s6.length-1];marks+='<circle cx="'+last.px+'" cy="'+last.py+'" r="'+(arrowR(F)*1.5)+'" fill="none" stroke="#e67e00" stroke-width="'+(arrowR(F)*0.35)+'"/>'}
      var tg='<div class="pracIn">'+svg(S.f,marks,'pracTarget').replace(/viewBox="[^"]*"/,'viewBox="'+view(S.f).join(' ')+'"')+'</div>';
      h+=side?'<div class="pracSbs"><div class="pracL">'+tbl+'</div><div class="pracR">'+tg+'</div></div>':tg;
      h+='<div class="chips" style="margin-top:8px">'+(land?'':'<button class="'+(st.side?'on':'')+'" data-p="side">'+t('表と的を左右に並べる')+'</button>')+(s6.length?'<button class="'+(st.cm?'on':'')+'" data-p="cmode">💬 '+t('的の矢にコメント')+'</button>':'')+'<button data-p="zreset"'+(zoomed(S.f)?'':' disabled')+'>'+t('全体に戻す')+'</button></div>'
        +'<p class="note"'+(st.cm?' style="color:#ff8c00;font-weight:700"':'')+'>'+(st.cm?t('コメントしたい矢の印を押してください。'):t('2本指で拡大・移動。押さえたまま指を動かすと丸を動かせて、離すと記録します。'))+'</p>'
        +'<button data-p="key" data-v="M" style="width:100%">'+t('的外れ（M）')+'</button>'}
    h+='<div class="row">'+(a.length&&!sel?'<button data-p="cm">💬 '+t('コメント')+'</button>':'')+'<button data-p="undo"'+(isToday&&a.length?'':' disabled')+'>'+t('1本戻す')+'</button></div>'}
  if(a.length&&!sel)h+='<p class="note" style="margin-bottom:0">'+t('前の矢は、表のマスを押すとコメント・直しができます。')+'</p>';
  h+='</div>';
  if(a.length){var e=st.end>=0?st.end:Math.floor((a.length-1)/6);
    h+=groupCard(t('{0}回目の6射のグルーピング',e+1),a.slice(e*6,e*6+6),e*6);
    h+=groupCard(isToday?t('今日のグルーピング（全部）'):t('この日のグルーピング（全部）'),a,0);
    var cm=a.map(function(p,i){return p.c?'<div class="li"><div class="m" data-p="cell" data-i="'+i+'"><b>'+t('{0}本目',i+1)+'　'+lab(p)+'</b><div style="white-space:normal">'+esc(p.c)+'</div></div></div>':''}).join('');
    if(cm)h+='<div class="card"><h2>'+t('矢のコメント')+'</h2>'+cm+'</div>';
    h+='<div class="card"><label>'+t('この日のメモ')+'</label><textarea data-pb="memo" rows="2">'+esc(day.memo||'')+'</textarea></div>'}
  h+=history();
  el.innerHTML=h;
  var sub=document.getElementById('sub');if(sub)sub.innerHTML='<button type="button" id="pracBack">← '+t('通常の点取りに戻る')+'</button>';
  var sc=document.getElementById('pracScroll');if(sc){if(st.follow||top===null)sc.scrollTop=isToday?sc.scrollHeight:0;else sc.scrollTop=top;st.follow=false}
  bindTarget();return true}

/* ---------- 的のタッチ入力（通常の点取りと同じ操作：押さえて微調整・2本指で拡大） ---------- */
var zm=null;   // {f, v:[x,y,w,h]} 拡大中の表示範囲。矢を入れても保つ
var tp={p:{},v0:null,q0:null,d0:1,moved:false,pinch:false,drag:false,timer:null};
var NS='http://www.w3.org/2000/svg';
function view(f){return zm&&zm.f===f?zm.v:faceBox(FACES[f])}
function zoomed(f){return view(f)[2]<faceBox(FACES[f])[2]-0.01}
function setView(g,v){var f=setting().f,B=faceBox(FACES[f]),w=Math.max(B[2]/6,Math.min(B[2],v[2])),h=w*B[3]/B[2],x=Math.max(B[0],Math.min(B[0]+B[2]-w,v[0])),y=Math.max(B[1],Math.min(B[1]+B[3]-h,v[1]));
  zm={f:f,v:[x,y,w,h]};g.setAttribute('viewBox',zm.v.join(' '));var b=document.querySelector('[data-p=zreset]');if(b)b.disabled=!zoomed(f)}
function getView(g){return g.getAttribute('viewBox').split(' ').map(Number)}
function svgPt(ev,g){var p=g.createSVGPoint();p.x=ev.clientX;p.y=ev.clientY;return p.matrixTransform(g.getScreenCTM().inverse())}
function preview(ev,g){var F=FACES[setting().f],p=svgPt(ev,g),r=arrowR(F),n=A.scoreAt(F,p.x,p.y,r),c=g.querySelector('#pvc2'),tx=g.querySelector('#pvt2');
  if(!c){c=document.createElementNS(NS,'circle');c.id='pvc2';c.setAttribute('pointer-events','none');g.appendChild(c);tx=document.createElementNS(NS,'text');tx.id='pvt2';tx.setAttribute('pointer-events','none');g.appendChild(tx)}
  c.setAttribute('cx',p.x);c.setAttribute('cy',p.y);c.setAttribute('r',r);c.setAttribute('fill','#fff');c.setAttribute('fill-opacity','0.4');c.setAttribute('stroke','#e67e00');c.setAttribute('stroke-width',r*0.38);
  var v=getView(g),k=v[2]/g.getBoundingClientRect().width,off=48*k,fs=30*k,ty=p.y-off;if(ty-fs<v[1])ty=p.y+off+fs;
  var at={x:p.x,y:ty,'text-anchor':'middle','font-size':fs,'font-weight':'bold',fill:'#000',stroke:'#fff','stroke-width':fs*0.18,'paint-order':'stroke'};for(var q in at)tx.setAttribute(q,at[q]);
  tx.textContent=n.s===0?'M':(n.x?'X':n.s)}
function previewHide(g){var c=g.querySelector('#pvc2'),x=g.querySelector('#pvt2');if(c)c.remove();if(x)x.remove()}
function place(ev,g){
  if(st.cm){var day=find(viewDate()),n2=day?day.arrows.length:0,at=st.sel>=0?st.sel:n2-1,from=Math.floor(at/6)*6,i=nearest(ev,g,from,from+6,setting().f);if(i<0){A.flash(t('矢の印の上を押してください'));return}st.cm=false;A.render();comment(i);return}var rc=g.getBoundingClientRect();if(!(ev.clientX>=rc.left&&ev.clientX<=rc.right&&ev.clientY>=rc.top&&ev.clientY<=rc.bottom))return;
  var f=setting().f,p=svgPt(ev,g),n=A.scoreAt(FACES[f],p.x,p.y,arrowR(FACES[f]));
  add({s:n.s,x:n.x,px:Math.round(p.x*10)/10,py:Math.round(p.y*10)/10,f:f})}
function bindTarget(){var g=document.getElementById('pracTarget');if(!g)return;tp.p={};clearTimeout(tp.timer);
  g.addEventListener('pointerdown',function(ev){tp.p[ev.pointerId]={x:ev.clientX,y:ev.clientY,sx:ev.clientX,sy:ev.clientY};try{g.setPointerCapture(ev.pointerId)}catch(e){}
    var n=Object.keys(tp.p).length;clearTimeout(tp.timer);
    if(n===1){tp.moved=false;tp.pinch=false;tp.drag=false;tp.v0=getView(g);if(!st.cm)preview(ev,g);
      if(ev.pointerType==='touch')tp.timer=setTimeout(function(){if(Object.keys(tp.p).length===1&&!tp.moved)tp.drag=true},170);
      else{tp.drag=true;ev.preventDefault()}}
    else{tp.pinch=true;tp.moved=true;tp.drag=false;previewHide(g);
      var k=Object.keys(tp.p),a=tp.p[k[0]],b=tp.p[k[1]];tp.d0=Math.hypot(a.x-b.x,a.y-b.y)||1;tp.v0=getView(g);tp.q0=svgPt({clientX:(a.x+b.x)/2,clientY:(a.y+b.y)/2},g)}});
  g.addEventListener('pointermove',function(ev){var P=tp.p[ev.pointerId];if(!P)return;P.x=ev.clientX;P.y=ev.clientY;
    var k=Object.keys(tp.p),rc=g.getBoundingClientRect();
    if(k.length>=2&&tp.pinch){ev.preventDefault();var a=tp.p[k[0]],b=tp.p[k[1]],d=Math.hypot(a.x-b.x,a.y-b.y),mx=(a.x+b.x)/2,my=(a.y+b.y)/2,w=tp.v0[2]/(d/tp.d0),h=w*tp.v0[3]/tp.v0[2];
      setView(g,[tp.q0.x-(mx-rc.left)/rc.width*w,tp.q0.y-(my-rc.top)/rc.height*h,w,h]);return}
    if(tp.drag&&!st.cm){ev.preventDefault();tp.moved=true;preview(ev,g);return}
    if(!tp.moved&&(Math.abs(ev.clientX-P.sx)>8||Math.abs(ev.clientY-P.sy)>8)){tp.moved=true;clearTimeout(tp.timer);previewHide(g)}
    if(tp.moved&&zoomed(setting().f)&&k.length===1&&Math.abs(ev.clientX-P.sx)>Math.abs(ev.clientY-P.sy)){ev.preventDefault();var v=tp.v0;setView(g,[v[0]-(ev.clientX-P.sx)/rc.width*v[2],v[1],v[2],v[3]])}});
  g.addEventListener('touchmove',function(ev){if((tp.drag||tp.pinch)&&ev.cancelable)ev.preventDefault()},{passive:false});
  g.addEventListener('pointerup',function(ev){if(!tp.p[ev.pointerId])return;clearTimeout(tp.timer);
    var last=Object.keys(tp.p).length===1,drag=tp.drag;delete tp.p[ev.pointerId];
    if(last){previewHide(g);tp.drag=false;var ok=drag||(!tp.moved&&!tp.pinch);tp.pinch=false;if(ok)place(ev,g)}
    else{tp.moved=true;tp.v0=getView(g);var k=Object.keys(tp.p)[0];tp.p[k].sx=tp.p[k].x;tp.p[k].sy=tp.p[k].y}});
  g.addEventListener('pointercancel',function(ev){clearTimeout(tp.timer);delete tp.p[ev.pointerId];tp.moved=true;tp.drag=false;previewHide(g);if(!Object.keys(tp.p).length)tp.pinch=false});
  g.addEventListener('wheel',function(ev){ev.preventDefault();var v=getView(g),q=svgPt(ev,g),rc=g.getBoundingClientRect(),k=ev.deltaY<0?0.8:1.25,w=v[2]*k,h=v[3]*k;
    setView(g,[q.x-(ev.clientX-rc.left)/rc.width*w,q.y-(ev.clientY-rc.top)/rc.height*h,w,h])},{passive:false})}
function isLand(){try{return window.matchMedia('(orientation:landscape) and (max-height:600px)').matches}catch(e){return false}}

/* ---------- 操作 ---------- */
var el=document.getElementById('v-rec');
el.addEventListener('click',function(ev){var gw=ev.target.closest('.pracG[data-from]');if(gw){var i2=nearest(ev,gw.querySelector('svg'),+gw.dataset.from,+gw.dataset.to,gw.dataset.f);if(i2>=0)comment(i2);return}var b=ev.target.closest('[data-p]');if(!b)return;var k=b.dataset.p,i=+b.dataset.i,day=find(viewDate()),a=day?day.arrows:[];
  if(k==='mode'){st.on=b.dataset.v==='1';st.cm=false;st.sel=-1;st.end=-1;st.date=null;keep()}
  else if(k==='tab'){st.tab=b.dataset.v;keep()}
  else if(k==='side'){st.side=!st.side;st.follow=true;keep()}
  else if(k==='zreset'){zm=null}
  else if(k==='cmode'){st.cm=!st.cm}
  else if(k==='key'){var v=b.dataset.v;add(v==='M'?{s:0,x:false}:(v==='X'?{s:10,x:true}:{s:+v,x:false}));return}
  else if(k==='cell'){if(!a[i])return;st.sel=st.sel===i?-1:i;st.end=Math.floor(i/6)}
  else if(k==='end'){if(a.length<=i*6)return;st.end=i}
  else if(k==='unsel'){st.sel=-1}
  else if(k==='cm'){var last=a[a.length-1];if(!last)return;A.uiDlg({msg:t('{0}本目',a.length)+'　'+lab(last)+'　'+t('この矢のコメント'),input:{value:last.c||''},onOk:function(v){v=String(v||'').trim();if(v)last.c=v;else delete last.c;A.save();A.render()}});return}
  else if(k==='undo'){a.pop();st.sel=-1;st.end=-1;st.follow=true;A.save()}
  else if(k==='del'){var n=st.sel;A.uiDlg({msg:t('{0}本目を消しますか？（後の矢は1つずつ前に詰まります）',n+1),onOk:function(){a.splice(n,1);st.sel=-1;A.save();A.render()}});return}
  else if(k==='day'){st.date=b.dataset.v===today()?null:b.dataset.v;st.sel=-1;st.end=-1;A.render();window.scrollTo(0,0);return}
  else if(k==='today'){st.date=null;st.sel=-1;st.end=-1;st.follow=true}
  else if(k==='all'){st.allDays=true}
  A.render()});
el.addEventListener('toggle',function(ev){if(ev.target.classList&&ev.target.classList.contains('pracHelp'))st.help=ev.target.open},true);
el.addEventListener('change',function(ev){var e=ev.target;
  if(e.id==='pracCm'){var day=find(viewDate()),a=day&&day.arrows[st.sel];if(a){a.c=e.value.trim();if(!a.c)delete a.c;A.save()}return}
  if(!e.dataset.pb)return;
  if(e.dataset.pb==='memo'){var d=find(viewDate());if(d){d.memo=e.value;A.save()}return}
  setting()[e.dataset.pb]=e.value;A.save();if(e.dataset.pb==='f')A.render()});
window.addEventListener('resize',function(){var l=isLand();if(l!==st.land){st.land=l;if(st.on)A.render()}});
document.addEventListener('click',function(ev){if(!ev.target.closest('#pracBack'))return;st.on=false;st.sel=-1;st.end=-1;st.date=null;keep();A.render();window.scrollTo(0,0)});
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible'&&st.on){A.render()}});

/* ---------- カレンダー：1日の本数（点取り＋対戦＋無制限＋近射） ---------- */
function counts(){var d=db(),m={};
  function get(k){return m[k]||(m[k]={sc:0,mt:0,un:0,mk:0,all:0})}
  function cnt(x){return (x||[]).filter(Boolean).length}
  d.sessions.forEach(function(S){var n=0;
    if(S.type==='score'){S.halves.forEach(function(h){h.ends.forEach(function(en){n+=cnt(en)})});if(n)get(S.date).sc+=n}
    else if(S.type==='match'){(S.sets||[]).forEach(function(s){n+=cnt(s.me)});if(S.so)n+=cnt(S.so.me);if(n)get(S.date).mt+=n}});
  d.prac.forEach(function(p){if(p.arrows.length)get(p.date).un+=p.arrows.length});
  var mk=d.maki||{};Object.keys(mk).forEach(function(k){if(mk[k]>0)get(k).mk=mk[k]});
  Object.keys(m).forEach(function(k){var c=m[k];c.all=c.sc+c.mt+c.un+c.mk});
  return m}
function calNumbers(el,sel){var m=counts(),c=m[sel]||{sc:0,mt:0,un:0,mk:0,all:0},month=sel&&null;
  [].forEach.call(el.querySelectorAll('td[data-act="calDay"]'),function(td){var s=td.querySelector('.cnt'),x=m[td.dataset.v];if(!x){if(s)s.remove();return}
    if(!s){s=document.createElement('small');s.className='cnt';td.appendChild(s)}s.textContent=x.all});
  var first=el.querySelector('td[data-act="calDay"]');if(first){var ym=first.dataset.v.slice(0,7),sum=0,days=0;Object.keys(m).forEach(function(k){if(k.slice(0,7)===ym){sum+=m[k].all;days++}});
    var mo=el.querySelector('#pracMonth');if(mo)mo.textContent=t('この月の合計')+' '+sum+t('本')+(days?'（'+t('{0}日',days)+'）':'')}
  var set=function(id,v){var x=el.querySelector('#'+id);if(x)x.textContent=v};
  set('cnSc',c.sc+c.mt);set('cnUn',c.un);set('cnAll',c.all)}
function cal(el){
  var card=[].filter.call(el.querySelectorAll('.card'),function(x){var h=x.querySelector('h2');return h&&/^\d{4}-\d{2}-\d{2}$/.test(h.textContent)})[0];if(!card)return;
  var sel=card.querySelector('h2').textContent,mk=(db().maki||{})[sel]||'';
  var tb=el.querySelector('table.cal');if(tb)tb.insertAdjacentHTML('afterend','<p class="note" id="pracMonth" style="font-weight:700"></p>');
  card.insertAdjacentHTML('beforebegin','<div class="card pracCount"><h2>'+sel+' '+t('の本数')+'</h2>'
    +'<div class="stat"><div><small>'+t('点取り')+'</small><b><span id="cnSc"></span>'+t('本')+'</b></div><div><small>'+t('無制限点取り')+'</small><b><span id="cnUn"></span>'+t('本')+'</b></div></div>'
    +'<label>'+t('近射の本数')+'</label><input id="pracMaki" data-d="'+sel+'" type="number" inputmode="numeric" min="0" max="5000" placeholder="0" value="'+mk+'">'
    +'<div class="pracTotal">'+t('1日の合計')+' <b id="cnAll"></b> '+t('本')+'</div></div>');
  calNumbers(el,sel)}
var cv=document.getElementById('v-cal');
cv.addEventListener('input',function(ev){var x=ev.target;if(x.id!=='pracMaki')return;var d=db(),n=Math.max(0,Math.min(5000,Math.floor(+x.value||0)));d.maki=d.maki||{};if(n)d.maki[x.dataset.d]=n;else delete d.maki[x.dataset.d];A.save();calNumbers(cv,x.dataset.d)});

var css=document.createElement('style');
css.textContent='table.cal td small.cnt{display:block;font-size:.62rem;font-weight:800;color:var(--accent);line-height:1.1}.pracCount .stat{margin-bottom:8px}.pracTotal{margin-top:10px;text-align:center;font-weight:700;background:var(--tint2);border-radius:12px;padding:10px}.pracTotal b{font-size:1.8rem;margin:0 4px}'
 +'.pracHelp summary{cursor:pointer;font-weight:700;color:var(--accent);padding:10px 0 2px}.pracHelp p{margin:8px 0;font-size:.85rem;line-height:1.6}'
 +'#pracBack{font:inherit;font-weight:700;color:var(--on);background:var(--accent);border:0;border-radius:999px;padding:8px 16px;min-height:0;margin:4px 0 0;width:auto;cursor:pointer}'
 +'.pracScroll{max-height:42vh;overflow-y:auto;margin-bottom:8px;border-radius:12px;-webkit-overflow-scrolling:touch}'
 +'table.pracT{overflow:visible;border-collapse:separate;border-spacing:0;box-shadow:none}table.pracT th,table.pracT td{border:0;border-right:1px solid var(--line);border-bottom:1px solid var(--line)}'
 +'table.pracT thead th{position:sticky;top:0;z-index:1}table.pracT tr.es>th,table.pracT tr.es>td{border-top:3px solid var(--sub)}table.pracT td.tot small{display:block;font-weight:600;color:var(--sub);font-size:.65rem;line-height:1.1}'
 +'table.pracT tr.p36 td{background:var(--tint2);font-size:.85rem}td.pracOn{outline:3px solid var(--sel);outline-offset:-3px}td.c{position:relative}.pracC{position:absolute;right:3px;top:1px;font-size:.5rem;font-style:normal;color:#e67e00;text-shadow:0 0 2px #fff}'
 +'.pracSbs{display:flex;gap:6px;align-items:flex-start}.pracL{flex:0 0 40%;min-width:0}.pracR{flex:1;min-width:0}.pracL .pracScroll{max-height:62vh;margin:0}.pracL table.pracT td.c{font-size:.8rem}.pracL table.pracT th{font-size:.54rem}.pracL table.pracT td.tot{font-size:.72rem}.pracL td.tot small{font-size:.5rem}.pracL tr.p36 td{font-size:.62rem}'
 +'@media (orientation:landscape) and (max-height:600px){.pracSbs svg#pracTarget{max-height:calc(100vh - 130px)}}'
 +'svg.pracTg{width:100%;max-width:520px;max-height:76vh;height:auto;display:block;margin:0 auto}.pracG svg.pracTg{max-width:300px}svg#pracTarget{touch-action:pan-y;-webkit-touch-callout:none;user-select:none;-webkit-user-select:none;cursor:crosshair}';
document.head.appendChild(css);
window.PRAC={cal:cal,render:render,tabs:function(el){el.insertAdjacentHTML('afterbegin',tabs())}};
A.render();
})();
