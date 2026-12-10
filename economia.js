/* Greenback – abas Gráficos (câmbio) e Economia (Banco Central e simuladores). */
(function(){
var CODES=['BRL','USD','EUR','GBP','ARS','CAD','JPY','BTC'];
function fN(n,d){return n.toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d})}
function pc(n){return fN(n,2)+'%'}
function sh(n){var a=Math.abs(n);return a>=1e6?fN(n/1e6,1)+'M':a>=1e3?fN(n/1e3,1)+'k':fN(n,a<10?2:a<100?1:0)}
function ld(t){return '<p class="empty">'+t+'</p>'}
function setT(i,t){var e=$(i);if(e)e.textContent=t}
function last(a){return a&&a.length?a[a.length-1]:null}
function lgd(S){return S.length>1?'<div class="lgd">'+S.map(function(x){return '<span><i style="background:'+x.c+'"></i>'+esc(x.n)+'</span>'}).join('')+'</div>':''}
function axes(mn,mx,W,H,L,R,T,B){
  var Y=function(v){return T+(mx-v)*(H-T-B)/(mx-mn)},h='';
  [0,1,2,3].forEach(function(k){var v=mn+(mx-mn)*k/3,y=Y(v).toFixed(1);h+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+y+'" y2="'+y+'" stroke="var(--line)"/><text x="'+(L-4)+'" y="'+(+y+3)+'" text-anchor="end" font-size="9" fill="var(--mute)">'+sh(v)+'</text>'});
  return {Y:Y,h:h};
}
function line(el,labels,S){
  var W=320,H=170,L=46,R=8,T=10,B=22,a=[];S.forEach(function(s){a=a.concat(s.v)});
  if(!a.length){el.innerHTML='';return}
  var mn=Math.min.apply(null,a),mx=Math.max.apply(null,a);if(mn===mx){mn-=1;mx+=1}var p=(mx-mn)*.08;mn-=p;mx+=p;
  var A=axes(mn,mx,W,H,L,R,T,B),n=labels.length,X=function(i){return L+(n>1?i*(W-L-R)/(n-1):(W-L-R)/2)},t='',ix=[0,Math.floor((n-1)/2),n-1].filter(function(v,i,r){return r.indexOf(v)===i});
  ix.forEach(function(i){t+='<text x="'+X(i).toFixed(1)+'" y="'+(H-6)+'" text-anchor="'+(i===0?'start':i===n-1?'end':'middle')+'" font-size="9" fill="var(--mute)">'+esc(labels[i])+'</text>'});
  var pl=S.map(function(s){return '<polyline fill="none" stroke="'+s.c+'" stroke-width="2" stroke-linejoin="round" points="'+s.v.map(function(v,i){return X(i).toFixed(1)+','+A.Y(v).toFixed(1)}).join(' ')+'"/>'}).join('');
  el.innerHTML='<svg viewBox="0 0 '+W+' '+H+'" style="width:100%;height:auto" role="img">'+A.h+t+pl+'</svg>'+lgd(S);
}
function bars(el,labels,S){
  var W=320,H=170,L=46,R=8,T=10,B=22,a=[0];S.forEach(function(s){a=a.concat(s.v)});
  var mn=Math.min.apply(null,a),mx=Math.max.apply(null,a);if(mx===mn)mx=mn+1;
  var A=axes(mn,mx,W,H,L,R,T,B),n=labels.length,gw=(W-L-R)/n,bw=Math.min(20,gw*.8/S.length),y0=A.Y(0),b='',t='';
  labels.forEach(function(lb,i){
    var cx=L+gw*i+gw/2;
    S.forEach(function(s,j){var y=A.Y(s.v[i]),x=cx-bw*S.length/2+bw*j;b+='<rect x="'+x.toFixed(1)+'" y="'+Math.min(y,y0).toFixed(1)+'" width="'+(bw-1).toFixed(1)+'" height="'+Math.max(1,Math.abs(y0-y)).toFixed(1)+'" rx="2" fill="'+s.c+'"/>'});
    t+='<text x="'+cx.toFixed(1)+'" y="'+(H-6)+'" text-anchor="middle" font-size="9" fill="var(--mute)">'+esc(lb)+'</text>';
  });
  el.innerHTML='<svg viewBox="0 0 '+W+' '+H+'" style="width:100%;height:auto" role="img">'+A.h+b+t+'</svg>'+lgd(S);
}
function donut(el,items){
  var tot=items.reduce(function(a,b){return a+b.v},0);
  if(!tot){el.innerHTML=ld('Sem despesas neste mês.');return}
  var C=['#0b7a63','#c0392b','#d99a00','#2b6cb0','#8e44ad','#7f8c8d'],circ=2*Math.PI*48,off=0,arcs='',lg='';
  items.forEach(function(it,i){
    var len=it.v/tot*circ,c=C[i%C.length];
    arcs+='<circle cx="60" cy="60" r="48" fill="none" stroke="'+c+'" stroke-width="20" stroke-dasharray="'+len.toFixed(2)+' '+(circ-len).toFixed(2)+'" stroke-dashoffset="'+(-off).toFixed(2)+'" transform="rotate(-90 60 60)"/>';
    off+=len;
    lg+='<div class="lr"><span><i style="background:'+c+'"></i>'+esc(it.l)+'</span><b>'+fN(it.v/tot*100,0)+'%</b></div>';
  });
  el.innerHTML='<div class="dn"><svg viewBox="0 0 120 120" role="img">'+arcs+'</svg><div>'+lg+'</div></div>';
}
function curName(c){if(c==='BTC')return 'BTC – Bitcoin';try{var n=new Intl.DisplayNames([window.LOC],{type:'currency'}).of(c);return n&&n!==c?c+' – '+n:c}catch(e){return c}}
function fxLabels(){
  ['fxf','fxt'].forEach(function(id,k){
    var el=$(id),v=el.value||(k?'BRL':'USD');el.innerHTML='';
    CODES.forEach(function(c){var o=document.createElement('option');o.value=c;o.textContent=curName(c);el.appendChild(o)});
    el.value=v;
  });
}
function renderCharts(){
  if(!$('ch-bars'))return;
  var lb=[],inc=[],exp=[];
  for(var i=5;i>=0;i--){
    var d=new Date(cur.getFullYear(),cur.getMonth()-i,1),k=ym(d),a=0,b=0;
    tx.forEach(function(x){if(x.dt.slice(0,7)===k){if(x.t==='in')a+=x.v;else b+=x.v}});
    lb.push(d.toLocaleDateString('pt-BR',{month:'short'}));inc.push(a);exp.push(b);
  }
  bars($('ch-bars'),lb,[{n:'Receitas',c:'var(--in)',v:inc},{n:'Despesas',c:'var(--out)',v:exp}]);
  var by={};tx.forEach(function(x){if(x.t==='out'&&x.dt.slice(0,7)===ym(cur))by[x.c]=(by[x.c]||0)+x.v});
  var arr=Object.keys(by).map(function(k){return {l:k,v:by[k]}}).sort(function(a,b){return b.v-a.v});
  if(arr.length>6){var rest=arr.slice(5).reduce(function(a,b){return a+b.v},0);arr=arr.slice(0,5).concat([{l:'Outros',v:rest}])}
  donut($('ch-donut'),arr);
  fxLabels();calcFx();
}
/* ---- câmbio ---- */
var FX={r:{BRL:1},ch:{},ts:0},FXH={};
try{var c0=JSON.parse(localStorage.getItem('gb-fx')||'null');if(c0&&c0.r)FX=c0}catch(e){}
function tsTxt(ts){return ts?new Date(ts).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):''}
function calcFx(){
  if(!$('fxa'))return;
  var a=parseFloat($('fxa').value)||0,f=$('fxf').value,t=$('fxt').value,rf=FX.r[f],rt=FX.r[t];
  if(!rf||!rt){setT('fxr','—');setT('fxrate','Cotação indisponível para esta moeda no momento.');return}
  setT('fxr',fN(a*rf/rt,t==='BTC'?8:2)+' '+t);
  setT('fxrate','1 '+f+' = '+fN(rf/rt,(f==='BTC'||t==='BTC')?8:4)+' '+t);
}
async function drawFxChart(){
  var f=$('fxf').value,t=$('fxt').value,c=f!=='BRL'?f:t,el=$('fx-ch');
  if(c==='BRL'){el.innerHTML='';return}
  try{
    if(!FXH[c]){var r=await fetch('https://economia.awesomeapi.com.br/json/daily/'+c+'-BRL/30');if(!r.ok)throw 0;FXH[c]=(await r.json()).reverse()}
    var d=FXH[c];
    line(el,d.map(function(o){return new Date(o.timestamp*1000).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})}),[{n:c+'/BRL',c:'var(--in)',v:d.map(function(o){return +o.bid})}]);
  }catch(e){el.innerHTML=ld('Gráfico indisponível no momento.')}
}
function showFx(ok){
  if(ok===false)setT('fxst',FX.ts?'Sem conexão. Usando a última cotação salva.':'Não foi possível carregar as cotações. Verifique a conexão.');
  else setT('fxst','Atualizado em');
  setT('fxts',FX.ts?tsTxt(FX.ts):'');
  calcFx();drawFxChart();
}
async function loadFx(force){
  if(!force&&FX.ts&&Date.now()-FX.ts<6e5){showFx();return}
  setT('fxst','Atualizando cotações...');setT('fxts','');
  var ok=false;
  try{
    var cs=CODES.slice(1),r=await fetch('https://economia.awesomeapi.com.br/json/last/'+cs.map(function(c){return c+'-BRL'}).join(','));
    if(!r.ok)throw 0;
    var j=await r.json(),rt={BRL:1},ch={};
    cs.forEach(function(c){var o=j[c+'BRL'];if(o&&+o.bid>0){rt[c]=+o.bid;ch[c]=+o.pctChange}});
    if(Object.keys(rt).length<2)throw 0;
    FX={r:rt,ch:ch,ts:Date.now()};ok=true;
  }catch(e){}
  if(!ok){try{
    var r2=await fetch('https://api.frankfurter.dev/v1/latest?base=BRL&symbols=USD,EUR,GBP,CAD,JPY');
    if(!r2.ok)throw 0;
    var j2=await r2.json(),rt2={BRL:1};
    Object.keys(j2.rates).forEach(function(c){rt2[c]=1/j2.rates[c]});
    FX={r:rt2,ch:{},ts:Date.now()};ok=true;
  }catch(e){}}
  if(ok){try{localStorage.setItem('gb-fx',JSON.stringify(FX))}catch(e){}}
  showFx(ok);
}
['fxa','fxf','fxt'].forEach(function(id){$(id).addEventListener('input',function(){calcFx();if(id!=='fxa')drawFxChart()})});
$('fxsw').onclick=function(){var a=$('fxf').value;$('fxf').value=$('fxt').value;$('fxt').value=a;calcFx();drawFxChart()};
$('fxrf').onclick=function(){FXH={};loadFx(true)};
/* ---- indicadores (Banco Central) ---- */
var IND=null;try{IND=JSON.parse(localStorage.getItem('gb-ind')||'null')}catch(e){}
function dmy(d){return String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')+'/'+d.getFullYear()}
async function sgs(c,n){
  var base='https://api.bcb.gov.br/dados/serie/bcdata.sgs.'+c+'/dados',
      u=Array.isArray(n)?base+'?formato=json&dataInicial='+n[0]+'&dataFinal='+n[1]:base+'/ultimos/'+Math.min(n,20)+'?formato=json';
  var r=await fetch(u);
  if(!r.ok)throw 0;
  return (await r.json()).map(function(o){var p=o.data.split('/');return {d:new Date(+p[2],+p[1]-1,+p[0]).getTime(),v:parseFloat(o.valor)}});
}
function dt(o,m){return o?'Ref.: '+new Date(o.d).toLocaleDateString('pt-BR',m?{month:'short',year:'numeric'}:{day:'2-digit',month:'2-digit',year:'numeric'}):''}
function card(l,v,s){return '<div><small>'+l+'</small><b>'+v+'</b><small>'+s+'</small></div>'}
function showInd(state){
  var I=IND||{},sel=last(I.selic),cdi=last(I.cdi),im=last(I.ipcam),i12=last(I.ipca12),h='';
  h+=card('Selic (meta)',sel?pc(sel.v):'—','ao ano • '+dt(sel));
  h+=card('CDI',cdi?pc(cdi.v):'—','ao ano • '+dt(cdi));
  h+=card('IPCA no mês',im?pc(im.v):'—',dt(im,1));
  h+=card('IPCA em 12 meses',i12?pc(i12.v):'—',dt(i12,1));
  if(sel&&i12)h+=card('Juro real',pc(((1+sel.v/100)/(1+i12.v/100)-1)*100),'Selic descontada a inflação');
  if(i12)h+=card('Poder de compra',brl(100*(1+i12.v/100)),'R$ 100 de 12 meses atrás, corrigidos pelo IPCA');
  $('ind').innerHTML=h;
  setT('indst',state===false?(IND?'Sem conexão. Mostrando os últimos dados salvos.':'Não foi possível carregar os indicadores. Verifique a conexão.'):state==='part'?'Alguns indicadores não puderam ser carregados.':'Fonte: Banco Central do Brasil. Atualiza sozinho'+(IND&&IND.ts?' • última atualização às '+new Date(IND.ts).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}):'')+'.');
  var ip=(I.ipcam||[]).slice(-12);
  if(ip.length)bars($('ec-ipca'),ip.map(function(o){return new Date(o.d).toLocaleDateString('pt-BR',{month:'short'})}),[{n:'IPCA',c:'var(--in)',v:ip.map(function(o){return o.v})}]);
  else $('ec-ipca').innerHTML=ld('Gráfico indisponível no momento.');
  var sa=I.selic||[];
  if(sa.length){
    var st=Math.max(1,Math.floor(sa.length/12)),pts=sa.filter(function(o,i){return i%st===0||i===sa.length-1});
    line($('ec-selic'),pts.map(function(o){return new Date(o.d).toLocaleDateString('pt-BR',{month:'short',year:'2-digit'})}),[{n:'Selic',c:'var(--in)',v:pts.map(function(o){return o.v})}]);
  }else $('ec-selic').innerHTML=ld('Gráfico indisponível no momento.');
  if(sel&&!touched){$('cmps').value=sel.v.toFixed(2);if(cdi)$('cmpc').value=cdi.v.toFixed(2)}
  if(i12&&!touchedI&&!$('sinf').value)$('sinf').value=i12.v.toFixed(2);
  calcSim();calcCmp();
}
async function loadInd(force){
  if(!force&&IND&&IND.ts&&IND.selic&&IND.cdi&&IND.ipcam&&IND.ipca12&&Date.now()-IND.ts<9e5){showInd(true);return}
  setT('indst','Atualizando indicadores...');
  var t0=new Date(),f0=new Date(t0.getFullYear()-1,t0.getMonth(),t0.getDate()),ks=[['selic',432,[dmy(f0),dmy(t0)]],['cdi',4389,1],['ipcam',433,13],['ipca12',13522,1]];
  var res=await Promise.all(ks.map(function(k){return sgs(k[1],k[2]).catch(function(){return null})})),o={ts:Date.now()},ok=0;
  ks.forEach(function(k,i){if(res[i]&&res[i].length){o[k[0]]=res[i];ok++}});
  if(ok){IND=Object.assign({},IND||{},o);try{localStorage.setItem('gb-ind',JSON.stringify(IND))}catch(e){}showInd(ok===ks.length?true:'part')}
  else showInd(false);
}
$('indrf').onclick=function(){loadInd(true)};
/* ---- simuladores ---- */
var touched=false,touchedI=false;
function rr(l,v,x,sub){return '<div class="rr'+(x?' big':'')+'"><span>'+l+(sub?'<small>'+sub+'</small>':'')+'</span><b>'+v+'</b></div>'}
function irOne(c,fv,days){var g=fv-c;return g<=0?0:g*(days<=180?.225:days<=360?.2:days<=720?.175:.15)}
function simRun(o){
  var G=[1],bal=o.P,inv=o.P,cs=[],lb=[],vi=[],vt=[],step=Math.max(1,Math.ceil(o.n/48));
  for(var m=1;m<=o.n;m++){
    var ra=Math.max(0,o.ra-o.drop*Math.min(m/(o.yrs*12),1)),i=Math.pow(1+ra*o.pct/10000,1/12)-1,c=o.A*(o.grow?Math.pow(1+o.inf/100,Math.floor((m-1)/12)):1);
    bal=bal*(1+i)+c;inv+=c;G[m]=G[m-1]*(1+i);cs.push(c);
    if(m%step===0||m===o.n){lb.push(m+'m');vi.push(inv);vt.push(bal)}
  }
  var ir=0;
  if(o.tax==='r'){
    ir+=irOne(o.P,o.P*G[o.n],o.n*30);
    for(var k=1;k<=o.n;k++)ir+=irOne(cs[k-1],cs[k-1]*G[o.n]/G[k],(o.n-k)*30);
  }
  return {bal:bal,inv:inv,ir:ir,net:bal-ir,lb:lb,vi:vi,vt:vt,rEnd:Math.max(0,o.ra-o.drop)*o.pct/100};
}
function nv(id,d){var v=$(id).value;return v===''?d:(+v||0)}
function calcSim(){
  var n=Math.round(nv('sn',0));if($('sp').value==='a')n*=12;n=Math.min(n,1200);
  var sc=$('scn').value;$('sqw').hidden=sc==='c';
  if(n<1){$('sres').innerHTML='';$('s-ch').innerHTML='';$('scmp').innerHTML='';$('snote').hidden=true;return}
  var r=nv('sr',0),inf=nv('sinf',0);
  var base={P:nv('sv',0),A:nv('sa',0),ra:$('su').value==='a'?r:(Math.pow(1+r/100,12)-1)*100,pct:nv('spc',100),n:n,inf:inf,grow:$('sgr').checked&&inf>0,tax:$('sir').value,drop:0,yrs:1};
  function run(d,y){return simRun(Object.assign({},base,{drop:d,yrs:Math.max(.25,y)}))}
  var main=sc==='c'?run(0,1):run(nv('sq',0),nv('sd',1));
  var h=rr('Total investido',brl(main.inv))+rr('Juros ganhos (brutos)',brl(main.bal-main.inv));
  if(base.tax==='r')h+=rr('Imposto de renda estimado','− '+brl(main.ir));
  h+=rr('Valor final bruto',brl(main.bal))+rr('Valor final líquido',brl(main.net),1);
  if(inf>0)h+=rr('Valor líquido em poder de compra de hoje',brl(main.net/Math.pow(1+inf/100,n/12)));
  if(sc!=='c')h+=rr('Taxa ao ano no fim do prazo',pc(main.rEnd));
  $('sres').innerHTML=h;$('snote').hidden=!(inf>0);
  line($('s-ch'),main.lb,[{n:'Total investido',c:'var(--mute)',v:main.vi},{n:'Valor final bruto',c:'var(--in)',v:main.vt}]);
  $('scmp').innerHTML=[['Taxa constante',0,1],['Queda gradual',3,3],['Queda forte',6,3]].map(function(x){
    var o=run(x[1],x[2]),sub=(x[1]?'cai '+fN(x[1],1)+' p.p. em '+x[2]+' anos • ':'')+'taxa final '+pc(o.rEnd);
    return rr(x[0],brl(o.net),0,sub);
  }).join('');
}
function calcCmp(){
  var V=+$('cmpv').value||0,n=Math.max(1,Math.round(+$('cmpn').value||0)),cdi=(+$('cmpc').value||0)/100,sel=(+$('cmps').value||0)/100;
  if(!($('cmpc').value&&$('cmps').value)){$('cres').innerHTML=ld('Preencha o CDI e a Selic para comparar.');return}
  var poup=V*(sel>0.085?Math.pow(1.005,n):Math.pow(1+0.7*sel,n/12)),gross=V*Math.pow(1+cdi,n/12),days=n*30,tax=days<=180?.225:days<=360?.2:days<=720?.175:.15,cdb=V+(gross-V)*(1-tax),lci=V*Math.pow(1+.9*cdi,n/12);
  var L=[['Poupança',poup,'isenta de IR'],['CDB (100% do CDI, após IR)',cdb,'IR '+fN(tax*100,1)+'%'],['LCI/LCA (90% do CDI, isento de IR)',lci,'']].sort(function(a,b){return b[1]-a[1]});
  $('cres').innerHTML=L.map(function(x,k){return rr(x[0],brl(x[1]),k===0,('rende '+brl(x[1]-V))+(x[2]?' • '+x[2]:''))}).join('');
}
['sq','sd'].forEach(function(id){$(id).addEventListener('input',function(){if($('scn').value!=='c')$('scn').value='p'})});
['sv','sa','sr','su','spc','sir','sn','sp','sinf','sgr','sq','sd'].forEach(function(id){$(id).addEventListener('input',calcSim)});
$('sgr').addEventListener('change',calcSim);
$('sinf').addEventListener('input',function(){touchedI=true});
$('scn').addEventListener('input',function(){var v=$('scn').value;if(v==='g'){$('sq').value=3;$('sd').value=3}else if(v==='f'){$('sq').value=6;$('sd').value=3}calcSim()});
['cmpv','cmpn','cmpc','cmps'].forEach(function(id){$(id).addEventListener('input',function(){if(id==='cmpc'||id==='cmps')touched=true;calcCmp()})});
$('ssel').onclick=function(){var s=last((IND||{}).selic);if(s){$('sr').value=s.v.toFixed(2);$('su').value='a';$('spc').value=100;calcSim()}else{loadInd(true)}};
/* ---- integração ---- */
var _r=window.render;window.render=function(){_r();renderCharts()};
var _s=window.showTab;window.showTab=function(n){_s(n);if(n==='charts'){renderCharts();loadFx(false)}if(n==='econ')loadInd(false)};
window.GBloc=function(){calcFx();if(FX.ts){showFx()}if(IND){showInd(true)}else{calcSim();calcCmp()}
/* atualização automática das taxas e gráficos */
setInterval(function(){loadInd(false);loadFx(false)},9e5);
document.addEventListener('visibilitychange',function(){if(!document.hidden){loadInd(false);loadFx(false)}});};
if(IND){showInd(true)}else{calcSim();calcCmp()}
})();
