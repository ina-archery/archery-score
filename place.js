/* Archery Score - "where do you keep your records" + record moving.
   On phones the records are stored per opening place (home-screen icon / HASCO app / browser are separate on iPhone).
   The app can only see its own place, so it asks once where the user wants to keep records, reminds them when they
   open a different place, and lets them move records with copy -> paste (nothing is sent anywhere). */
(function(){
var A=window.__A;if(!A)return;
var t=A.t,PK='archery_place_v1',HK='archery_place_hint',MOVE='ASMOVE1:';
var EN={
 '記録をつける場所':'Where you keep your records',
 'スマホのしくみで、開く場所ごとに記録の保存先が分かれます。いつも使うところを1つ選んでください。':'On phones, records are saved separately for each place you open the app from. Choose the one place you will always use.',
 'ハスコアプリ（下の「スコア」）':'HASCO app ("Score" at the bottom)',
 'ホーム画面のアーチェリースコアのアイコン':'Archery Score icon on the home screen',
 'ブラウザ（Safari・Chrome）':'Browser (Safari / Chrome)',
 'いま開いているところ':'You are here now',
 '前にほかの場所で記録をつけていた方は':'If you kept records somewhere else before',
 '記録を引っ越す':'Move my records',
 '記録は「{0}」でつけてください。':'Please keep your records in: {0}',
 'ここでつけた記録は、{0}には入りません。':'Records made here will not appear in: {0}',
 'いつもは「{0}」で記録をつけています。':'You usually keep your records in: {0}',
 'ここをいつもの場所にする':'Use this place from now on',
 '今回だけここで使う':'Use here just this time',
 '閉じる':'Close',
 'ホーム画面にアイコンがないときは、ブラウザの共有ボタン（□に↑）→「ホーム画面に追加」で置けます。':'If there is no icon yet, use the browser share button → "Add to Home Screen".',
 'ハスコアプリを開いて、下の「スコア」を押してください。':'Open the HASCO app and tap "Score" at the bottom.',
 '開く場所と記録の引っ越し':'Opening place & moving records',
 'いま開いているところ：{0}':'Opened from: {0}',
 'いつもの場所：{0}':'Your usual place: {0}',
 'まだ決めていません':'Not chosen yet',
 'いつもの場所を変える':'Change usual place',
 '引っ越し用にコピー':'Copy for moving',
 'ここに貼り付け':'Paste here',
 '記録を別の場所へ移すとき：①前の場所で［引っ越し用にコピー］②新しい場所で［ここに貼り付け］。記録はスマホの中だけで動き、どこにも送られません。':'To move records: (1) tap "Copy for moving" in the old place, (2) tap "Paste here" in the new place. Records stay on your phone and are not sent anywhere.',
 '記録の引っ越し':'Move records',
 '① 前に記録をつけていたところ（例：ホーム画面のアーチェリースコア）を開く':'(1) Open the place where you kept your records before (e.g. the Archery Score icon)',
 '② 設定 →「開く場所と記録の引っ越し」→［引っ越し用にコピー］':'(2) Settings → "Opening place & moving records" → "Copy for moving"',
 '③ ここに戻って、下の［ここに貼り付け］を押す':'(3) Come back here and tap "Paste here" below',
 'コピーしました（記録{0}件）。次に、引っ越し先で［ここに貼り付け］を押してください。':'Copied ({0} records). Now tap "Paste here" in the new place.',
 'コピーできませんでした。下の文字を長押しして、すべて選択→コピーしてください。':'Could not copy. Long-press the text below, select all and copy.',
 '貼り付けを読めませんでした。下の欄に長押しで貼り付けて、［取り込む］を押してください。':'Could not read the clipboard. Long-press the box below to paste, then tap "Import".',
 '取り込む':'Import',
 '引っ越し用のデータではありません。もう一度、前の場所で［引っ越し用にコピー］からやり直してください。':'This is not moving data. Please try "Copy for moving" again in the old place.',
 '{0}件の記録を取り込みました。':'Imported {0} records.',
 'ここにある記録と合わせます（同じ記録は1つにまとめます）。よろしいですか？':'Records will be merged with the ones here (duplicates are kept once). OK?',
 '新しい記録はありませんでした（すでに同じ記録があります）。':'No new records (they are already here).'
};
var I=window.I18N=window.I18N||{};I.en=I.en||{};for(var k in EN)if(I.en[k]==null)I.en[k]=EN[k];

function lsGet(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}}
function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}

/* where are we opened from */
var fromHasco=/[?&]from=hasco\b/.test(location.search);
try{if(fromHasco)sessionStorage.setItem('as_from','hasco');else if(sessionStorage.getItem('as_from')==='hasco')fromHasco=true}catch(e){}
var standalone=false;try{standalone=window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true}catch(e){}
var PLACE=fromHasco?'hasco':(standalone?'icon':'web');
var LBL={hasco:'ハスコアプリ（下の「スコア」）',icon:'ホーム画面のアーチェリースコアのアイコン',web:'ブラウザ（Safari・Chrome）'};
function lbl(p){return t(LBL[p]||LBL.web)}
function howTo(p){return p==='icon'?t('ホーム画面にアイコンがないときは、ブラウザの共有ボタン（□に↑）→「ホーム画面に追加」で置けます。'):p==='hasco'?t('ハスコアプリを開いて、下の「スコア」を押してください。'):''}

/* a small dialog of our own */
function dlg(html){var d=document.getElementById('dlgPlace');if(!d){d=document.createElement('dialog');d.id='dlgPlace';d.className='placedlg';document.body.appendChild(d)}
  d.innerHTML=html;if(!d.open){try{d.showModal()}catch(e){d.setAttribute('open','')}}return d}
function close(){var d=document.getElementById('dlgPlace');if(d){try{d.close()}catch(e){d.removeAttribute('open')}}}

function setMain(m){lsSet(PK,{main:m,by:PLACE,at:Date.now()})}

function chooseDlg(){
  var order=PLACE==='hasco'?['hasco','icon']:PLACE==='icon'?['icon','hasco']:['icon','hasco','web'];
  var h='<h2>'+t('記録をつける場所')+'</h2><p class="pmsg">'+t('スマホのしくみで、開く場所ごとに記録の保存先が分かれます。いつも使うところを1つ選んでください。')+'</p><div class="plist">';
  order.forEach(function(p){h+='<button type="button" class="pchoice'+(p===PLACE?' here':'')+'" data-p="'+p+'"><b>'+esc(lbl(p))+'</b>'+(p===PLACE?'<small>'+t('いま開いているところ')+'</small>':'')+'</button>'});
  h+='</div><p class="pmsg small">'+t('前にほかの場所で記録をつけていた方は')+'</p><button type="button" class="pmove" data-x="move">'+t('記録を引っ越す')+'</button>';
  var d=dlg(h);
  d.onclick=function(e){var b=e.target.closest('button');if(!b)return;
    if(b.dataset.x==='move'){moveDlg();return}
    var p=b.dataset.p;if(!p)return;setMain(p);if(p===PLACE){close();return}
    goThereDlg(p)}}

function goThereDlg(p){
  var d=dlg('<h2>'+t('記録をつける場所')+'</h2><p class="pmsg"><b>'+t('記録は「{0}」でつけてください。',esc(lbl(p)))+'</b></p><p class="pmsg">'+t('ここでつけた記録は、{0}には入りません。',esc(lbl(p)))+'</p>'
    +(howTo(p)?'<p class="pmsg small">'+howTo(p)+'</p>':'')+'<div class="prow"><button type="button" class="pri" data-x="ok">'+t('閉じる')+'</button></div>');
  d.onclick=function(e){var b=e.target.closest('button');if(b)close()}}

function remindDlg(main){
  var d=dlg('<h2>'+t('記録をつける場所')+'</h2><p class="pmsg"><b>'+t('いつもは「{0}」で記録をつけています。',esc(lbl(main)))+'</b></p><p class="pmsg">'+t('ここでつけた記録は、{0}には入りません。',esc(lbl(main)))+'</p>'
    +(howTo(main)?'<p class="pmsg small">'+howTo(main)+'</p>':'')
    +'<div class="plist"><button type="button" class="pri" data-x="once">'+t('今回だけここで使う')+'</button><button type="button" data-x="here">'+t('ここをいつもの場所にする')+'</button><button type="button" class="pmove" data-x="move">'+t('記録を引っ越す')+'</button></div>');
  d.onclick=function(e){var b=e.target.closest('button');if(!b)return;var x=b.dataset.x;
    if(x==='once'){try{sessionStorage.setItem('as_once','1')}catch(_){}close()}
    else if(x==='here'){setMain(PLACE);close();A.render()}
    else if(x==='move')moveDlg()}}

/* moving records: copy -> paste (clipboard; manual fallback) */
function pack(){var o={v:1,db:A.DB(),teams:localStorage.getItem('archery_teams_v2'),team1:localStorage.getItem('archery_team_v1')};
  return MOVE+btoa(unescape(encodeURIComponent(JSON.stringify(o))))}
function unpack(s){s=String(s||'').replace(/\s+/g,'');var i=s.indexOf(MOVE);if(i<0)return null;
  try{var o=JSON.parse(decodeURIComponent(escape(atob(s.slice(i+MOVE.length)))));return (o&&o.db&&o.db.sessions)?o:null}catch(e){return null}}
function copyOut(){var s=pack(),n=A.DB().sessions.length;
  function manual(){var d=dlg('<h2>'+t('引っ越し用にコピー')+'</h2><p class="pmsg">'+t('コピーできませんでした。下の文字を長押しして、すべて選択→コピーしてください。')+'</p><textarea class="ptext" readonly>'+esc(s)+'</textarea><div class="prow"><button type="button" class="pri">'+t('閉じる')+'</button></div>');
    d.onclick=function(e){if(e.target.closest('button'))close()};var ta=d.querySelector('textarea');ta.focus();ta.select()}
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(s).then(function(){A.flash(t('コピーしました（記録{0}件）。次に、引っ越し先で［ここに貼り付け］を押してください。',n))},manual)}else manual()}
function takeIn(o){var DB=A.DB(),go=function(){
    var ids={};DB.sessions.forEach(function(x){ids[x.id]=1});var n=0;o.db.sessions.forEach(function(x){if(!ids[x.id]){DB.sessions.push(x);n++}});
    DB.events=DB.events||[];var eids={};DB.events.forEach(function(x){eids[x.id]=1});(o.db.events||[]).forEach(function(x){if(!eids[x.id])DB.events.push(x)});
    if(!DB.cur&&DB.sessions.length)DB.cur=o.db.cur||DB.sessions[DB.sessions.length-1].id;
    if(!DB.set.name&&o.db.set&&o.db.set.name)DB.set.name=o.db.set.name;
    try{if(o.teams&&!localStorage.getItem('archery_teams_v2'))localStorage.setItem('archery_teams_v2',o.teams);if(o.team1&&!localStorage.getItem('archery_team_v1'))localStorage.setItem('archery_team_v1',o.team1)}catch(e){}
    A.save();setMain(PLACE);close();A.flash(n?t('{0}件の記録を取り込みました。',n):t('新しい記録はありませんでした（すでに同じ記録があります）。'));A.render()};
  if(DB.sessions.length){var d=dlg('<h2>'+t('記録の引っ越し')+'</h2><p class="pmsg">'+t('ここにある記録と合わせます（同じ記録は1つにまとめます）。よろしいですか？')+'</p><div class="prow"><button type="button" data-x="no">'+t('キャンセル')+'</button><button type="button" class="pri" data-x="ok">OK</button></div>');
    d.onclick=function(e){var b=e.target.closest('button');if(!b)return;if(b.dataset.x==='ok')go();else close()}}else go()}
function pasteIn(){
  function manual(msg){var d=dlg('<h2>'+t('記録の引っ越し')+'</h2><p class="pmsg">'+(msg||t('貼り付けを読めませんでした。下の欄に長押しで貼り付けて、［取り込む］を押してください。'))+'</p><textarea class="ptext"></textarea><div class="prow"><button type="button" data-x="no">'+t('キャンセル')+'</button><button type="button" class="pri" data-x="ok">'+t('取り込む')+'</button></div>');
    d.onclick=function(e){var b=e.target.closest('button');if(!b)return;if(b.dataset.x!=='ok'){close();return}
      var o=unpack(d.querySelector('textarea').value);if(!o){A.flash(t('引っ越し用のデータではありません。もう一度、前の場所で［引っ越し用にコピー］からやり直してください。'));return}takeIn(o)}}
  if(navigator.clipboard&&navigator.clipboard.readText){navigator.clipboard.readText().then(function(s){var o=unpack(s);if(o)takeIn(o);else manual(t('引っ越し用のデータではありません。もう一度、前の場所で［引っ越し用にコピー］からやり直してください。'))},function(){manual()})}else manual()}
function moveDlg(){
  var d=dlg('<h2>'+t('記録の引っ越し')+'</h2><ol class="psteps"><li>'+t('① 前に記録をつけていたところ（例：ホーム画面のアーチェリースコア）を開く').replace(/^①\s*/,'')+'</li><li>'+t('② 設定 →「開く場所と記録の引っ越し」→［引っ越し用にコピー］').replace(/^②\s*/,'')+'</li><li>'+t('③ ここに戻って、下の［ここに貼り付け］を押す').replace(/^③\s*/,'')+'</li></ol>'
    +'<div class="prow"><button type="button" data-x="no">'+t('閉じる')+'</button><button type="button" class="pri" data-x="paste">'+t('ここに貼り付け')+'</button></div>');
  d.onclick=function(e){var b=e.target.closest('button');if(!b)return;if(b.dataset.x==='paste')pasteIn();else close()}}

/* settings card */
function card(){var r=lsGet(PK,null);
  return '<div class="card"><h2>'+t('開く場所と記録の引っ越し')+'</h2>'
   +'<p class="note" style="margin:0">'+t('いま開いているところ：{0}',esc(lbl(PLACE)))+'<br>'+t('いつもの場所：{0}',r?esc(lbl(r.main)):t('まだ決めていません'))+'</p>'
   +'<p class="note">'+t('記録を別の場所へ移すとき：①前の場所で［引っ越し用にコピー］②新しい場所で［ここに貼り付け］。記録はスマホの中だけで動き、どこにも送られません。')+'</p>'
   +'<div class="row"><button data-place-act="copy">'+t('引っ越し用にコピー')+'</button><button data-place-act="paste">'+t('ここに貼り付け')+'</button></div>'
   +'<div class="row"><button data-place-act="choose">'+t('いつもの場所を変える')+'</button></div></div>'}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-place-act]');if(!b)return;var a=b.getAttribute('data-place-act');
  if(a==='copy')copyOut();else if(a==='paste')pasteIn();else if(a==='choose')chooseDlg()});

/* first check after start */
function check(){var r=lsGet(PK,null),has=A.DB().sessions.length>0;
  if(r){ // the record was written here or in a place that shares this storage (Android): nothing to warn unless the user chose another place while here
    if(r.by===PLACE&&r.main!==PLACE){var once=false;try{once=sessionStorage.getItem('as_once')==='1'}catch(e){}if(!once)remindDlg(r.main)}
    return}
  if(has){setMain(PLACE);return} // people already using this place
  chooseDlg()}
window.PLACE={card:card,check:check,place:PLACE};
setTimeout(check,400);
})();
