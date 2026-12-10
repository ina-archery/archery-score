/* ハスコアプリの下メニュー(トップと同じ5つ)を、別ページにも固定で出す。2026-12-10 */
(function(){
  var giga=location.hostname!=='ina-archery.github.io';
  var from=/[?&]from=hasco/.test(location.search);
  try{ if(from)sessionStorage.setItem('from_hasco','1'); from=from||sessionStorage.getItem('from_hasco')==='1' }catch(e){}
  if(!giga&&!from)return;   // スコアアプリ側は、ハスコアプリから来たときだけ
  var base=(giga?'':'https://gigaplus.makeshop.jp/hascoarchery/hasco-app/')+'index.html';
  var limb='<svg viewBox="0 0 24 24" width="24" height="20" aria-hidden="true" style="display:block;overflow:visible"><g transform="translate(12 12) rotate(35)"><path transform="translate(-4.3 0)" d="M-1.3 -12 L0 -11.1 L1.3 -12 L3.5 6.5 L3.5 12 L1.3 12 L1.3 8.6 C1.3 6.9 -1.3 6.9 -1.3 8.6 L-1.3 12 L-3.5 12 L-3.5 6.5 Z" fill="#222"/><path transform="translate(4.3 0)" d="M-1.3 -12 L0 -11.1 L1.3 -12 L3.5 6.5 L3.5 12 L1.3 12 L1.3 8.6 C1.3 6.9 -1.3 6.9 -1.3 8.6 L-1.3 12 L-3.5 12 L-3.5 6.5 Z" fill="#222"/><path d="M-4.3 -5 L-4.3 3.5 M4.3 -5 L4.3 3.5" stroke="#f58220" stroke-width="2" stroke-linecap="round"/></g></svg>';
  var items=[['🏠','ホーム',base+'#home'],['🏹','マイ弓',base+'#bow'],[limb,'レンタルリム',base+'#rent'],['🎯','スコア','https://ina-archery.github.io/archery-score/?from=hasco'],['📍','店舗',base+'#shop']];
  var st=document.createElement('style');
  st.textContent='#hnav{position:fixed;left:0;right:0;bottom:0;background:#fff;border-top:1px solid #e0e0e0;display:flex;padding-bottom:env(safe-area-inset-bottom);z-index:30;margin:0}'
   +'#hnav a{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:6px 2px 5px;margin:0;font:11px/1.3 system-ui,sans-serif;color:#666;text-decoration:none;white-space:nowrap;background:none;border:0;border-radius:0}'
   +'#hnav a span{font-size:19px;line-height:1;height:20px}'
   +'body.remote #hnav{display:none}'
   +'@media (orientation:landscape) and (max-height:560px){#hnav a{flex-direction:row;gap:6px;padding:5px 2px}}';
  document.head.appendChild(st);
  var n=document.createElement('nav'); n.id='hnav';
  items.forEach(function(it){ var a=document.createElement('a'); a.href=it[2]; a.innerHTML='<span>'+it[0]+'</span>'+it[1]; n.appendChild(a) });
  document.body.appendChild(n);
  function size(){ var h=n.offsetHeight; if(h){ document.documentElement.style.setProperty('--hnav',h+'px') } }
  size(); window.addEventListener('resize',size);
  window.dispatchEvent(new Event('resize'));
})();
