/* Greenback – aplicativo principal: lançamentos, cartão, calendário, configurações e backup. */

var CATS_OUT=["Moradia","Mercado","Delivery","Restaurantes","Transporte","Combustível","Academia","Futebol","Esportes","Saúde","Farmácia","Lazer","Viagens","Assinaturas","Educação","Roupas","Beleza","Pets","Presentes","Contas (luz, água, internet)","Cartão de crédito","Impostos","Outros"];
var CATS_IN=["Salário","Freelance","Vendas","Aluguel recebido","Investimentos","Dividendos","Reembolso","Presente","Bônus","13º salário","Restituição de imposto","Outros"];
var KEY=window.GB_UID?"gb-"+window.GB_UID:"bolso-v1", tipo="out", tx=[], cur=new Date();
cur.setDate(1);
try{var s=localStorage.getItem(KEY);if(s)tx=JSON.parse(s)||[]}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(tx))}catch(e){}}
var $=function(i){return document.getElementById(i)};
var brl=function(n){return n.toLocaleString("pt-BR",{style:"currency",currency:"BRL"})};
function ym(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")}
var CUS={out:[],in:[]};
try{var cs=localStorage.getItem(KEY+"-cats");if(cs){var co=JSON.parse(cs);if(co&&co.out&&co.in)CUS=co}}catch(e){}
var LIMITS={};
try{var ls0=localStorage.getItem(KEY+"-limits");if(ls0)LIMITS=JSON.parse(ls0)||{}}catch(e){}
function saveLimits(){try{localStorage.setItem(KEY+"-limits",JSON.stringify(LIMITS))}catch(e){}}
var BOXES=[];
try{var bx0=localStorage.getItem(KEY+"-boxes");if(bx0)BOXES=JSON.parse(bx0)||[]}catch(e){}
function saveBoxes(){try{localStorage.setItem(KEY+"-boxes",JSON.stringify(BOXES))}catch(e){}}
function renderBoxes(){
  var el=$("box-list");if(!el)return;
  var en=window.LANG==="en";
  var tot=$("box-total");
  if(tot){
    var ts=BOXES.reduce(function(a,b){return a+b.saved},0),tt2=BOXES.reduce(function(a,b){return a+b.target},0);
    tot.innerHTML=BOXES.length?"<div class='goal-result good' style='margin:0 0 14px'><strong>"+(en?"Total saved: ":"Total guardado: ")+brl(ts)+"</strong><p>"+(en?"of ":"de ")+brl(tt2)+(en?" across ":" em ")+BOXES.length+(en?" box(es).":" caixinha(s).")+"</p></div>":"";
  }
  if(!BOXES.length){el.innerHTML="<p class='empty'>"+(en?"No savings boxes yet. Create one below.":"Nenhuma caixinha ainda. Crie a primeira abaixo.")+"</p>";return}
  el.innerHTML=BOXES.map(function(b){
    var pct=b.target>0?Math.min(100,Math.round(b.saved/b.target*100)):0;
    var left=Math.max(0,b.target-b.saved);
    var msg=left<=0?(en?"Goal reached!":"Meta alcançada!"):(en?"left ":"faltam ")+brl(left);
    if(left>0&&b.deadline&&/^\d{4}-\d{2}$/.test(b.deadline)){
      var dp=b.deadline.split("-"),nowD=new Date();
      var months=(+dp[0]-nowD.getFullYear())*12+(+dp[1]-1-nowD.getMonth())+1;
      var dl=new Date(+dp[0],+dp[1]-1,1).toLocaleDateString(en?"en-US":"pt-BR",{month:"long",year:"numeric"});
      msg+=months>0?" • "+(en?"save ":"guardar ")+brl(left/months)+(en?"/month until ":"/mês até ")+dl:" • "+(en?"deadline passed (":"prazo passou (")+dl+")";
    }
    return "<div class='cat lim'><div><span>"+esc(b.name)+"</span><span>"+brl(b.saved)+" / "+brl(b.target)+" ("+pct+"%)</span></div>"+
      "<div class='bar'><i style='width:"+pct+"%'></i></div>"+
      "<div class='lim-row'><small>"+msg+"</small><span><button type='button' data-box-edit='"+b.id+"' aria-label='Editar caixinha "+esc(b.name)+"'>✎</button><button type='button' data-box-del='"+b.id+"' aria-label='Excluir caixinha "+esc(b.name)+"'>×</button></span></div>"+
      "<div class='box-actions'><input type='number' min='0' step='0.01' inputmode='decimal' placeholder='R$' data-box-amt='"+b.id+"' aria-label='Valor'>"+
      "<button type='button' class='add alt' data-box-add='"+b.id+"'>"+(en?"Save":"Guardar")+"</button>"+
      "<button type='button' class='add alt' data-box-out='"+b.id+"'>"+(en?"Withdraw":"Retirar")+"</button></div></div>";
  }).join("");
}
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}
function fillCats(sel){
  var sl=$("cat");sl.innerHTML="";
  var base=tipo==="out"?CATS_OUT:CATS_IN;
  base.slice(0,-1).concat(CUS[tipo],[base[base.length-1]]).forEach(function(c){var o=document.createElement("option");o.value=c;o.textContent=c;sl.appendChild(o)});
  if(sel)sl.value=sel;updDel();
}
$("addcat").onclick=function(){
  var n=$("ncat").value.trim();if(!n)return;
  var base=tipo==="out"?CATS_OUT:CATS_IN;
  var exists=base.concat(CUS[tipo]).some(function(c){return c.toLowerCase()===n.toLowerCase()});
  if(!exists){CUS[tipo].push(n);try{localStorage.setItem(KEY+"-cats",JSON.stringify(CUS))}catch(e){}}
  fillCats(n);$("ncat").value="";
};
$("ncat").onkeydown=function(e){if(e.key==="Enter"){e.preventDefault();$("addcat").click()}};
function setTipo(t){tipo=t;$("tOut").className=t==="out"?"on out":"";$("tIn").className=t==="in"?"on in":"";fillCats()}
Array.prototype.forEach.call(document.querySelectorAll("[data-quick]"),function(b){b.onclick=function(){var q=b.getAttribute("data-quick").split("|");setTipo("out");$("desc").value=q[0];fillCats(q[1]);$("val").focus()}});
$("cat").addEventListener("change",function(){
  if(!editingId)$("f-rec").value=(($("cat").value==="Assinaturas"&&tipo==="out")||($("cat").value==="Salário"&&tipo==="in"))?"mensal":"unica";
});
$("tOut").onclick=function(){setTipo("out")};
$("tIn").onclick=function(){setTipo("in")};
$("prev").onclick=function(){cur.setMonth(cur.getMonth()-1);render()};
$("next").onclick=function(){cur.setMonth(cur.getMonth()+1);render()};
var mpickYear=cur.getFullYear();
function drawMpick(){
  $("mpick-year").textContent=mpickYear;
  var names=["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"];
  if(document.documentElement.lang&&document.documentElement.lang.indexOf("en")===0)names=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  $("mpick-grid").innerHTML=names.map(function(n,i){
    var on=(mpickYear===cur.getFullYear()&&i===cur.getMonth())?' class="on"':"";
    return '<button type="button" data-m="'+i+'"'+on+'>'+n+'</button>';
  }).join("");
  Array.prototype.forEach.call($("mpick-grid").querySelectorAll("button"),function(b){
    b.onclick=function(){cur=new Date(mpickYear,+b.getAttribute("data-m"),1);$("mpick").hidden=true;render()};
  });
}
$("mlabel").onclick=function(){
  var mp=$("mpick");
  if(mp.hidden){mpickYear=cur.getFullYear();drawMpick();mp.hidden=false}else mp.hidden=true;
};
$("mpick-prev").onclick=function(){mpickYear--;drawMpick()};
$("mpick-next").onclick=function(){mpickYear++;drawMpick()};
document.addEventListener("click",function(e){
  if(!$("mpick").hidden&&!e.target.closest(".month"))$("mpick").hidden=true;
});

function addMonthsISO(iso,n){
  var a=iso.split("-"),y=+a[0],m=+a[1]-1+n,d=+a[2];
  y+=Math.floor(m/12);m=((m%12)+12)%12;
  var last=new Date(y,m+1,0).getDate();
  return y+"-"+String(m+1).padStart(2,"0")+"-"+String(Math.min(d,last)).padStart(2,"0");
}
function recType(x){
  if(!x)return "unica";
  if(x.recur==="mensal"||x.recur==="anual"||x.recur==="unica")return x.recur;
  return ((x.t==="out"&&x.c==="Assinaturas")||(x.t==="in"&&x.c==="Salário"))?"mensal":"unica";
}
function isRec(x){return recType(x)!=="unica"}
function isSub(x){return isRec(x)}
function ensureSubCopies(src){
  if(!isRec(src))return 0;
  src.sub=1;src.subId=src.subId||src.id;src.subDone=1;
  var key=(src.d||"").trim().toLowerCase()+"|"+src.c,added=0;
  var step=recType(src)==="anual"?12:1,count=recType(src)==="anual"?5:12;
  for(var i=1;i<=count;i++){
    var dt=addMonthsISO(src.dt,i*step),mk=dt.slice(0,7);
    var exists=tx.some(function(x){return isRec(x)&&x.t===src.t&&x.dt.slice(0,7)===mk&&((x.subId&&x.subId===src.subId)||((x.d||"").trim().toLowerCase()+"|"+x.c)===key)});
    if(exists)continue;
    var id=src.id*100+i;
    while(tx.some(function(x){return x.id===id}))id++;
    tx.push({id:id,t:src.t,d:src.d,v:src.v,c:src.c,dt:dt,recur:recType(src),sub:1,subCopy:1,subId:src.subId});
    added++;
  }
  return added;
}
function backfillSubs(){
  var sources=tx.filter(function(x){return isRec(x)&&!x.subCopy&&!x.subDone})
    .sort(function(a,b){return b.dt.localeCompare(a.dt)||b.id-a.id});
  if(!sources.length)return;
  var seen={},changed=false;
  sources.forEach(function(src){
    var key=src.t+"|"+recType(src)+"|"+(src.d||"").trim().toLowerCase()+"|"+src.c;
    if(seen[key]){src.sub=1;src.subId=src.subId||src.id;src.subDone=1;changed=true;return}
    seen[key]=1;
    ensureSubCopies(src);
    changed=true;
  });
  if(changed)save();
}
var editingId=null;
function endEdit(){
  editingId=null;
  $("lanc").textContent="Nova movimentação";
  $("f-submit").textContent="Adicionar";
  $("cancel-edit").hidden=true;
  $("edit-note").hidden=true;
  $("f-inst").disabled=false;
}
function startEdit(id){
  var x=tx.filter(function(z){return z.id===id})[0];if(!x)return;
  editingId=id;
  setTipo(x.t);
  $("desc").value=x.d;$("val").value=x.v;$("dt").value=x.dt;
  fillCats(x.c);
  $("f-inst").value="1";$("f-inst").disabled=true;
  $("f-rec").value=recType(x);
  $("lanc").textContent="Editar movimentação";
  $("f-submit").textContent="Salvar alterações";
  $("cancel-edit").hidden=false;
  $("edit-note").hidden=!isRec(x);
  showTab("add");
  $("val").focus();
}
$("cancel-edit").onclick=function(){endEdit();$("desc").value="";$("val").value="";render()};
$("f").onsubmit=function(e){
  e.preventDefault();
  var v=parseFloat($("val").value);
  if(!(v>0))return;
  var desc=$("desc").value.trim(),cat=$("cat").value,dt=$("dt").value;
  if(editingId){
    var item=tx.filter(function(z){return z.id===editingId})[0];
    if(item){
      var wasRec=isRec(item),sid=item.subId,fromMonth=item.dt.slice(0,7);
      item.t=tipo;item.d=desc;item.v=v;item.c=cat;item.dt=dt;item.recur=$("f-rec").value;
      if(wasRec&&sid&&isRec(item)){
        tx.forEach(function(z){
          if(z.subId===sid&&z.id!==item.id&&z.dt.slice(0,7)>=fromMonth){z.d=desc;z.v=v;z.c=cat}
        });
      }else if(isRec(item)){
        if(!item.subId)item.subDone=0;
        ensureSubCopies(item);
      }
    }
    endEdit();
  }else{
    var inst=tipo==="out"?(parseInt($("f-inst").value)||1):1,base=Date.now();
    if(inst>1){
      var per=Math.round(v/inst*100)/100;
      for(var i=0;i<inst;i++){
        var val=i===inst-1?Math.round((v-per*(inst-1))*100)/100:per;
        tx.push({id:base+i,t:"out",d:desc+" ("+(i+1)+"/"+inst+")",v:val,c:cat,dt:addMonthsISO(dt,i),instId:base,instN:i+1,instTotal:inst});
      }
    }else{
      var item2={id:base,t:tipo,d:desc,v:v,c:cat,dt:dt,recur:$("f-rec").value};
      tx.push(item2);
      if(isRec(item2))ensureSubCopies(item2);
    }
  }
  save();
  var m=dt.slice(0,7);
  cur=new Date(m+"-01T12:00:00");
  $("desc").value="";$("val").value="";$("f-inst").value="1";$("f-rec").value="unica";
  render();$("desc").focus();
};

function renderPro(rec,des,m){
  var en=window.LANG==="en",pend=(typeof BILLS!=="undefined"?BILLS:[]).filter(function(b){return !b.paid&&b.dt.slice(0,7)===m}).reduce(function(a,b){return a+(+b.v||0)},0);
  var free=rec-des-pend,goal=parseFloat($("save-goal").value)||0,avail=free-goal;
  var price=parseFloat($("buy-price").value)||0,inst=parseInt($("buy-inst").value)||1,monthly=price/inst,after=avail-monthly;
  var name=$("buy-name").value.trim()||(en?"this purchase":"essa compra"),box=$("buy-result");
  if(!price){
    box.className="buy-result";
    box.innerHTML="<strong>"+(en?"Test a purchase before swiping the card":"Teste uma compra antes de passar o cartão")+"</strong><p>"+(en?"I will check your scheduled bills, your savings goal and what remains for the rest of the month.":"Eu confiro suas contas agendadas, sua meta de guardar dinheiro e quanto sobra para o resto do mês.")+"</p>";
  }else{
    var pct=rec?monthly/rec*100:100,opp=price*(Math.pow(1.10,5)-1),cls=after>=0&&pct<=20?"good":after>=0?"warn":"bad";
    var title=cls==="good"?(en?"Yes — it fits without breaking your plan":"Sim — cabe sem quebrar seu plano"):cls==="warn"?(en?"It fits, but it will squeeze the month":"Cabe, mas vai apertar o mês"):(en?"Not now — it breaks your plan":"Agora não — quebra seu plano");
    box.className="buy-result "+cls;
    box.innerHTML="<strong>"+title+"</strong>"+
      "<p>"+(en?"Buying ":"Comprar ")+esc(name)+(inst>1?(en?" costs ":" custa ")+brl(monthly)+(en?" per month for ":" por mês durante ")+inst+(en?" months.":" meses."):(en?" costs ":" custa ")+brl(price)+".")+"</p>"+
      "<p>"+(en?"After scheduled bills and your savings goal, ":"Depois das contas agendadas e da sua meta, ")+(after>=0?(en?"you would still have ":"ainda sobrariam ")+brl(after):(en?"you would be short ":"faltariam ")+brl(Math.abs(after)))+".</p>"+
      "<p>"+(en?"It uses ":"Isso consome ")+Math.round(pct)+(en?"% of this month’s income. Invested at an illustrative 10% a year, the full price could earn about ":"% da receita do mês. Investido a 10% ao ano, só como ilustração, o preço total poderia render cerca de ")+brl(opp)+(en?" in 5 years.":" em 5 anos.")+"</p>";
  }
  var fc=$("forecast"),closing=rec-des-pend;
  fc.innerHTML="<div class='metric'><span>"+(en?"Income entered":"Receitas lançadas")+"</span><b>"+brl(rec)+"</b></div>"+
    "<div class='metric'><span>"+(en?"Expenses entered":"Despesas lançadas")+"</span><b>"+brl(des)+"</b></div>"+
    "<div class='metric'><span>"+(en?"Scheduled bills still due":"Contas agendadas a pagar")+"</span><b>"+brl(pend)+"</b></div>"+
    "<div class='metric'><span>"+(en?"Expected balance":"Saldo previsto")+"</span><b>"+brl(closing)+"</b></div>"+
    "<p class='empty'>"+(en?"Based only on what has already been entered for this month. Expenses and income not entered yet are not included.":"Baseado só no que já foi lançado neste mês. Despesas e receitas ainda não lançadas não entram na conta.")+"</p>";
  var target=parseFloat($("end-goal").value),gr=$("goal-result");
  window.GBsurplus=0;
  if(isNaN(target)){
    gr.className="buy-result";
    gr.innerHTML="<strong>"+(en?"Set a month-end goal":"Defina uma meta de fechamento")+"</strong><p>"+(en?"Tell me how much you want left at month-end and I will show what needs to change.":"Me diga com quanto você quer terminar o mês e eu mostro o que precisa mudar.")+"</p>";
  }else{
    var diff=closing-target;
    if(diff>0){
      window.GBsurplus=diff;
      gr.className="buy-result good";
      gr.innerHTML="<strong>"+(en?"Goal already covered":"Meta já coberta")+"</strong><p>"+(en?"You are ":"Você está ")+brl(diff)+(en?" above the goal. You can spend or invest up to that amount and still finish with ":" acima da meta. Pode gastar ou investir até esse valor e ainda terminar com ")+brl(target)+".</p>";
    }else if(diff===0){
      gr.className="buy-result good";
      gr.innerHTML="<strong>"+(en?"Exactly on goal":"Exatamente na meta")+"</strong><p>"+(en?"With what is entered, you finish with ":"Com o que está lançado, você termina com ")+brl(target)+".</p>";
    }else{
      var need=-diff,ceiling=rec-pend-target;
      gr.className="buy-result bad";
      gr.innerHTML="<strong>"+(en?"You need ":"Faltam ")+brl(need)+(en?" more":"")+"</strong><p>"+(en?"To finish with ":"Para terminar com ")+brl(target)+(en?", cut ":" , corte ").replace(" ,",",")+brl(need)+(en?" from expenses, earn that much more, or combine both.":" das despesas, ganhe esse valor a mais, ou combine os dois.")+"</p>"+
        "<p>"+(ceiling>=0?(en?"Your expense ceiling this month is ":"Seu teto de despesas neste mês é ")+brl(ceiling)+".":(en?"Even with zero expenses, entered income would not reach the goal yet.":"Mesmo zerando as despesas, a receita lançada ainda não alcança a meta."))+"</p>";
    }
  }
  $("goal-invest").disabled=!(window.GBsurplus>0);
  var gh=$("goal-history");
  if(isNaN(target)){
    gh.innerHTML="";
  }else{
    var nowD=new Date(),months=[];
    for(var i=1;i<=12;i++){
      var d0=new Date(nowD.getFullYear(),nowD.getMonth()-i,1),mk=ym(d0),r0=0,e0=0,has=false;
      tx.forEach(function(x){if(x.dt.slice(0,7)===mk){has=true;if(x.t==="in")r0+=+x.v||0;else e0+=+x.v||0}});
      if(!has)continue;
      var p0=(typeof BILLS!=="undefined"?BILLS:[]).filter(function(b){return !b.paid&&b.dt.slice(0,7)===mk}).reduce(function(a,b){return a+(+b.v||0)},0);
      months.push({label:d0.toLocaleDateString(en?"en-US":"pt-BR",{month:"short"}),hit:(r0-e0-p0)>=target});
    }
    if(!months.length){
      gh.innerHTML="<p class='empty'>"+(en?"Goal history appears after your first closed month.":"O histórico de metas aparece depois do primeiro mês fechado.")+"</p>";
    }else{
      var hits=months.filter(function(x){return x.hit}).length,streak=0;
      for(var j=0;j<months.length;j++){if(months[j].hit)streak++;else break}
      gh.innerHTML="<div class='metric'><span>"+(en?"Goals hit":"Metas batidas")+"</span><b>"+hits+"/"+months.length+"</b></div>"+
        "<div class='metric'><span>"+(en?"Current streak":"Sequência atual")+"</span><b>"+streak+(en?" month(s)":" mês(es)")+"</b></div>"+
        "<div class='goal-chips'>"+months.slice(0,6).reverse().map(function(x){return "<span class='goal-chip "+(x.hit?"hit":"miss")+"'>"+esc(x.label)+" "+(x.hit?"✓":"✗")+"</span>"}).join("")+"</div>";
    }
  }
  var groups={};
  tx.filter(function(x){return x.t==="out"}).forEach(function(x){
    var k=(x.d||"").trim().toLowerCase();if(!k)return;
    if(!groups[k])groups[k]={name:x.d,total:0,months:{},cat:x.c};
    groups[k].total+=+x.v||0;groups[k].months[x.dt.slice(0,7)]=1;
  });
  var recurring=Object.keys(groups).map(function(k){var g=groups[k],n=Object.keys(g.months).length;return{name:g.name,months:n,avg:g.total/Math.max(1,n),cat:g.cat}})
    .filter(function(g){return g.months>=2||g.cat==="Assinaturas"}).sort(function(a,b){return b.avg-a.avg}).slice(0,4);
  var annual=recurring.reduce(function(a,g){return a+g.avg*12},0);
  $("radar").innerHTML=recurring.length?recurring.map(function(g){
    return "<div class='radar-item'><div><b>"+esc(g.name)+"</b><small>"+g.months+(en?" month(s) detected":" mês(es) detectado(s)")+"</small></div><b>"+brl(g.avg)+(en?"/mo":"/mês")+"</b></div>";
  }).join("")+"<p class='empty'>"+(en?"Together, they may cost about ":"Juntas, podem custar cerca de ")+brl(annual)+(en?" per year.":" por ano.")+"</p>"
  :"<p class='empty'>"+(en?"No recurring charges detected yet. Add a few months of transactions and I will spot subscriptions and repeated charges.":"Nenhuma cobrança recorrente detectada ainda. Lance alguns meses e eu identifico assinaturas e cobranças repetidas.")+"</p>";
}
try{$("save-goal").value=localStorage.getItem(KEY+"-save-goal")||"";$("end-goal").value=localStorage.getItem(KEY+"-end-goal")||""}catch(e){}
["buy-name","buy-price","buy-inst","save-goal","end-goal"].forEach(function(id){$(id).addEventListener("input",function(){
  if(id==="save-goal"){try{localStorage.setItem(KEY+"-save-goal",$("save-goal").value)}catch(e){}}
  if(id==="end-goal"){try{localStorage.setItem(KEY+"-end-goal",$("end-goal").value)}catch(e){}}
  render();
})});
$("goal-invest").onclick=function(){
  if(!(window.GBsurplus>0))return;
  var sv=$("sv");sv.value=window.GBsurplus.toFixed(2);
  sv.dispatchEvent(new Event("input",{bubbles:true}));
  showTab("econ");
  setTimeout(function(){sv.scrollIntoView({behavior:"smooth",block:"center"})},80);
};
function fillLimCats(){
  var sl=$("lim-cat");if(!sl)return;
  var cur2=sl.value;sl.innerHTML="";
  CATS_OUT.slice(0,-1).concat(CUS.out,[CATS_OUT[CATS_OUT.length-1]]).forEach(function(c){
    var o=document.createElement("option");o.value=c;o.textContent=c;sl.appendChild(o);
  });
  if(cur2)sl.value=cur2;
}
function renderLimits(by){
  var el=$("lim-list");if(!el)return;
  var en=window.LANG==="en",keys=Object.keys(LIMITS).filter(function(k){return LIMITS[k]>0});
  if(!keys.length){el.innerHTML="<p class='empty'>"+(en?"No category limits yet.":"Nenhum limite de categoria ainda.")+"</p>";return}
  el.innerHTML=keys.sort().map(function(k){
    var spent=by[k]||0,lim=LIMITS[k],pct=Math.round(spent/lim*100);
    var cls=pct>=100?"over":pct>=80?"warn":"";
    var msg=pct>=100?(en?"over by ":"estourou ")+brl(spent-lim):(en?"left ":"restam ")+brl(lim-spent);
    return "<div class='cat lim "+cls+"'><div><span>"+esc(k)+"</span><span>"+brl(spent)+" / "+brl(lim)+" ("+pct+"%)</span></div>"+
      "<div class='bar'><i style='width:"+Math.min(100,pct)+"%'></i></div>"+
      "<div class='lim-row'><small>"+msg+"</small><button type='button' data-lim-del='"+esc(k)+"' aria-label='Remover limite de "+esc(k)+"'>×</button></div></div>";
  }).join("");
}
$("lim-save").onclick=function(){
  var c=$("lim-cat").value,v=parseFloat($("lim-val").value);
  if(v>0)LIMITS[c]=v;else delete LIMITS[c];
  saveLimits();$("lim-val").value="";render();
};
$("lim-list").addEventListener("click",function(e){
  var b=e.target.closest("[data-lim-del]");if(!b)return;
  delete LIMITS[b.getAttribute("data-lim-del")];saveLimits();render();
});
var boxEditId=null;
$("box-create").onclick=function(){
  var name=$("box-name").value.trim(),target=parseFloat($("box-target").value),saved=parseFloat($("box-saved").value)||0,deadline=$("box-deadline").value||"";
  if(!name||!(target>0))return;
  if(boxEditId){
    BOXES.forEach(function(b){if(b.id==boxEditId){b.name=name;b.target=target;b.saved=Math.max(0,saved);b.deadline=deadline}});
    boxEditId=null;
    $("box-form-title").textContent=window.LANG==="en"?"New savings box":"Nova caixinha";
    $("box-create").textContent=window.LANG==="en"?"Create savings box":"Criar caixinha";
  }else{
    BOXES.push({id:Date.now(),name:name,target:target,saved:Math.max(0,saved),deadline:deadline});
  }
  saveBoxes();
  $("box-name").value="";$("box-target").value="";$("box-saved").value="";$("box-deadline").value="";
  render();
};
$("box-list").addEventListener("click",function(e){
  var del=e.target.closest("[data-box-del]"),add=e.target.closest("[data-box-add]"),out=e.target.closest("[data-box-out]"),ed=e.target.closest("[data-box-edit]");
  if(ed){
    var b0=null;BOXES.forEach(function(b){if(b.id==ed.getAttribute("data-box-edit"))b0=b});
    if(!b0)return;
    boxEditId=b0.id;
    $("box-name").value=b0.name;$("box-target").value=b0.target;$("box-saved").value=b0.saved;$("box-deadline").value=b0.deadline||"";
    $("box-form-title").textContent=window.LANG==="en"?"Edit savings box":"Editar caixinha";
    $("box-create").textContent=window.LANG==="en"?"Save changes":"Salvar alterações";
    $("box-name").scrollIntoView({behavior:"smooth",block:"center"});
    return;
  }
  if(del){BOXES=BOXES.filter(function(b){return b.id!=del.getAttribute("data-box-del")});saveBoxes();render();return}
  var btn=add||out;if(!btn)return;
  var id=btn.getAttribute(add?"data-box-add":"data-box-out");
  var input=document.querySelector("[data-box-amt='"+id+"']");
  var amt=parseFloat(input&&input.value);
  if(!(amt>0))return;
  BOXES.forEach(function(b){
    if(b.id==id)b.saved=Math.max(0,Math.round((b.saved+(add?amt:-amt))*100)/100);
  });
  saveBoxes();render();
});
function del(id){tx=tx.filter(function(x){return x.id!==id});save();render()}

function renderExtras(list,by,des,m){
  var en=window.LANG==="en";
  var now=new Date();now.setHours(0,0,0,0);
  var due=(typeof BILLS!=="undefined"?BILLS:[]).filter(function(b){if(b.paid)return false;var d=new Date(b.dt+"T12:00:00");var diff=Math.round((d-now)/864e5);return diff<=3}).sort(function(x,y){return x.dt.localeCompare(y.dt)});
  var da=$("due-alert");
  if(due.length){var b=due[0],diff=Math.round((new Date(b.dt+"T12:00:00")-now)/864e5);
    da.textContent=(diff<0?(en?"Overdue bill: ":"Conta vencida: "):diff===0?(en?"Due today: ":"Vence hoje: "):(en?"Due in "+diff+" day(s): ":"Vence em "+diff+" dia(s): "))+b.d+" • "+brl(+b.v||0)+(due.length>1?" (+"+(due.length-1)+")":"");
    da.hidden=false;
  }else da.hidden=true;
  var card=$("summary-card"),el=$("summary");
  var outs=list.filter(function(x){return x.t==="out"});
  if(!outs.length){card.hidden=true}
  else{
    card.hidden=false;
    var big=outs.slice().sort(function(x,y){return y.v-x.v})[0];
    var top=Object.keys(by).sort(function(x,y){return by[y]-by[x]})[0];
    var pm=new Date(cur.getFullYear(),cur.getMonth()-1,1),pmk=ym(pm);
    var prev=tx.filter(function(x){return x.t==="out"&&x.dt.slice(0,7)===pmk}).reduce(function(t,x){return t+x.v},0);
    var cmp=prev?(des>=prev?(en?"Spent ":"Gastou ")+brl(des-prev)+(en?" more than last month":" a mais que no mês passado"):(en?"Spent ":"Gastou ")+brl(prev-des)+(en?" less than last month":" a menos que no mês passado")):"";
    el.innerHTML='<div class="cat"><div><span>'+(en?"Biggest expense":"Maior gasto")+'</span><span>'+esc(big.d)+' • '+brl(big.v)+'</span></div></div>'
      +'<div class="cat"><div><span>'+(en?"Top category":"Categoria que mais pesou")+'</span><span>'+esc(top)+' • '+brl(by[top])+'</span></div></div>'
      +(cmp?'<p class="empty" style="margin:8px 0 0">'+cmp+'.</p>':"");
  }
  $("sample-btn").hidden=tx.length>0;
  $("sample-clear").hidden=!tx.some(function(x){return x.sample});
}
$("share-month").onclick=function(){
  var s=window._gbSummary;if(!s)return;
  var en=window.LANG==="en";
  var c=document.createElement("canvas");c.width=1080;c.height=1350;
  var x=c.getContext("2d");
  x.fillStyle="#0b3d2e";x.fillRect(0,0,1080,1350);
  x.fillStyle="#22c55e";x.fillRect(0,0,1080,18);
  x.fillStyle="#ffffff";x.font="bold 64px system-ui,sans-serif";x.fillText("Greenback",80,140);
  x.font="42px system-ui,sans-serif";x.fillStyle="#bbf7d0";
  x.fillText((en?"Month closing • ":"Fechamento do mês • ")+s.month,80,215);
  function row(label,value,y,color){
    x.fillStyle="#bbf7d0";x.font="38px system-ui,sans-serif";x.fillText(label,80,y);
    x.fillStyle=color||"#ffffff";x.font="bold 58px system-ui,sans-serif";x.fillText(value,80,y+72);
  }
  row(en?"Income":"Receitas",brl(s.rec),340);
  row(en?"Expenses":"Despesas",brl(s.des),540);
  row(en?"Balance":"Saldo",brl(s.rec-s.des),740,(s.rec-s.des)>=0?"#4ade80":"#f87171");
  x.fillStyle="#bbf7d0";x.font="38px system-ui,sans-serif";
  x.fillText((en?"Biggest expense: ":"Maior gasto: ")+s.big+" • "+brl(s.bigV),80,980);
  x.fillText((en?"Top category: ":"Categoria que mais pesou: ")+s.top+" • "+brl(s.topV),80,1050);
  if(s.cmp)x.fillText(s.cmp+".",80,1120);
  x.fillStyle="#86efac";x.font="36px system-ui,sans-serif";
  x.fillText(en?"Made with Greenback":"Feito com o Greenback",80,1260);
  c.toBlob(function(blob){
    if(!blob)return;
    var file=new File([blob],"greenback-fechamento.png",{type:"image/png"});
    if(navigator.canShare&&navigator.canShare({files:[file]})){
      navigator.share({files:[file],title:"Greenback"}).catch(function(){});
    }else{
      var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="greenback-fechamento.png";a.click();
      setTimeout(function(){URL.revokeObjectURL(a.href)},4000);
    }
  },"image/png");
};
function render(){
  backfillSubs();
  $("mlabel").textContent=cur.toLocaleDateString("pt-BR",{month:"long",year:"numeric"});
  var m=ym(cur);
  var list=tx.filter(function(x){return x.dt.slice(0,7)===m}).sort(function(a,b){return b.dt.localeCompare(a.dt)||b.id-a.id});
  var rec=0,des=0,by={};
  list.forEach(function(x){if(x.t==="in")rec+=x.v;else{des+=x.v;by[x.c]=(by[x.c]||0)+x.v}});
  $("rec").textContent=brl(rec);$("des").textContent=brl(des);$("saldo").textContent=brl(rec-des);
  var pend=(typeof BILLS!=="undefined"?BILLS:[]).filter(function(b){return !b.paid&&b.dt.slice(0,7)===m}).reduce(function(a,b){return a+(+b.v||0)},0);
  var livre=rec-des-pend,now=new Date(),atual=m===ym(now),dias=atual?Math.max(1,new Date(now.getFullYear(),now.getMonth()+1,0).getDate()-now.getDate()+1):0;
  renderPro(rec,des,m);
  $("insight").textContent=!rec&&!des?"Adicione sua primeira receita para ver quanto pode gastar sem apertar o mês.":livre>=0?"Livre após contas agendadas: "+brl(livre)+".":"Atenção: faltam "+brl(Math.abs(livre))+" para fechar o mês após as contas agendadas.";
  var keys=Object.keys(by).sort(function(a,b){return by[b]-by[a]});
  $("cats").innerHTML=keys.length?keys.map(function(k){
    var p=des?Math.round(by[k]/des*100):0;
    return '<div class="cat"><div><span>'+esc(k)+'</span><span>'+brl(by[k])+' ('+p+'%)</span></div><div class="bar"><i style="width:'+p+'%"></i></div></div>';
  }).join(""):'<p class="empty">Nenhuma despesa neste mês.</p>';
  fillLimCats();renderLimits(by);renderBoxes();renderExtras(list,by,des,m);
  var ul=$("list");ul.innerHTML="";
  var q=($("search").value||"").toLowerCase();
  var shown=q?list.filter(function(x){return (x.d+" "+x.c).toLowerCase().indexOf(q)>=0}):list;
  if(!shown.length){ul.innerHTML='<li class="empty">'+(q?"Nada encontrado nesta busca.":"Toque em Lançar para adicionar sua primeira movimentação.")+'</li>';return}
  shown.forEach(function(x){
    var li=document.createElement("li");
    var d=new Date(x.dt+"T12:00:00").toLocaleDateString("pt-BR",{day:"2-digit",month:"short"});
    var info=document.createElement("div");info.className="d";
    var b=document.createElement("b");b.textContent=x.d;
    var sp=document.createElement("span");sp.textContent=x.c+(isSub(x)?" • repete todo mês":"")+" • "+d;
    info.appendChild(b);info.appendChild(sp);
    var val=document.createElement("div");val.className="v "+x.t;
    val.textContent=(x.t==="in"?"+ ":"− ")+brl(x.v);
    var bt=document.createElement("button");bt.textContent="×";bt.setAttribute("aria-label","Excluir "+x.d);
    bt.onclick=function(){del(x.id)};
    var eb=document.createElement("button");eb.textContent="✎";eb.setAttribute("aria-label","Editar "+x.d);
    eb.onclick=function(){startEdit(x.id)};
    li.appendChild(info);li.appendChild(val);li.appendChild(eb);li.appendChild(bt);ul.appendChild(li);
  });
}

$("search").addEventListener("input",render);
$("sample-btn").onclick=function(){
  var now=new Date(),y=now.getFullYear(),mo=now.getMonth();
  function d(day){return y+"-"+String(mo+1).padStart(2,"0")+"-"+String(Math.min(day,28)).padStart(2,"0")}
  var base=Date.now();
  [["Salário",3200,"in","Salário",5],["Mercado",640,"out","Mercado",8],["Aluguel",1100,"out","Moradia",10],["Delivery",89.9,"out","Delivery",12],["Transporte",180,"out","Transporte",15],["Assinatura de música",21.9,"out","Assinaturas",18]].forEach(function(r,i){
    tx.push({id:base+i,d:r[0],v:r[1],t:r[2],c:r[3],dt:d(r[4]),sample:true});
  });
  save();render();
};
$("sample-clear").onclick=function(){tx=tx.filter(function(x){return !x.sample});save();render()};
var t=new Date();$("dt").value=t.getFullYear()+"-"+String(t.getMonth()+1).padStart(2,"0")+"-"+String(t.getDate()).padStart(2,"0");
var CFG={f:0,v:0},BILLS=[],cc=new Date(),sd=null,DV=null;cc.setDate(1);
try{var a1=localStorage.getItem(KEY+'-cfg');if(a1)CFG=JSON.parse(a1)||CFG;var b1=localStorage.getItem(KEY+'-bills');if(b1)BILLS=JSON.parse(b1)||[]}catch(e){}
function saveX(){try{localStorage.setItem(KEY+'-cfg',JSON.stringify(CFG));localStorage.setItem(KEY+'-bills',JSON.stringify(BILLS))}catch(e){}}
function today(){var n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate())}
function iso(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function cd(y,m,d){return new Date(y,m,Math.min(d,new Date(y,m+1,0).getDate()))}
function fmt(d){return d.toLocaleDateString('pt-BR',{day:'2-digit',month:'short'})}
function box(a,b){return '<div><small>'+a+'</small><b>'+b+'</b></div>'}
function rel(n){return n===0?'hoje':n===1?'amanhã':'em '+n+' dias'}
sd=iso(today());
function updDel(){$('delcat').hidden=CUS[tipo].indexOf($('cat').value)<0}
$('cat').onchange=updDel;
$('delcat').onclick=function(){var i=CUS[tipo].indexOf($('cat').value);if(i<0)return;CUS[tipo].splice(i,1);try{localStorage.setItem(KEY+'-cats',JSON.stringify(CUS))}catch(e){}fillCats()};
function renderInv(){
  var el=$('inv');DV=null;
  if(!(CFG.f>0&&CFG.v>0)){el.innerHTML='<p class="empty" style="grid-column:1/-1;margin:0">Informe os dias de fechamento e vencimento para ver a fatura atual.</p>';return}
  var T=today(),c=cd(T.getFullYear(),T.getMonth(),CFG.f);
  if(c<T)c=cd(T.getFullYear(),T.getMonth()+1,CFG.f);
  var p=cd(c.getFullYear(),c.getMonth()-1,CFG.f),o=new Date(p.getFullYear(),p.getMonth(),p.getDate()+1);
  var dv=cd(c.getFullYear(),c.getMonth()+(CFG.v>CFG.f?0:1),CFG.v),best=new Date(c.getFullYear(),c.getMonth(),c.getDate()+1);
  DV=dv;
  el.innerHTML=box('Fatura abriu',fmt(o))+box('Fatura fecha',fmt(c)+' ('+rel(Math.round((c-T)/864e5))+')')+box('Vence',fmt(dv)+' ('+rel(Math.round((dv-T)/864e5))+')')+box('Melhor dia para comprar',fmt(best));
}
function renderCal(){
  var y=cc.getFullYear(),m=cc.getMonth(),g=$('cal');
  $('cl').textContent=cc.toLocaleDateString('pt-BR',{month:'long',year:'numeric'});
  g.innerHTML='';
  [0,1,2,3,4,5,6].map(function(i){return new Date(2023,0,1+i).toLocaleDateString(window.LOC,{weekday:'narrow'}).toUpperCase()}).forEach(function(w){var s=document.createElement('div');s.className='w';s.textContent=w;g.appendChild(s)});
  var first=new Date(y,m,1).getDay(),last=new Date(y,m+1,0).getDate(),ti=iso(today());
  for(var i=0;i<first;i++)g.appendChild(document.createElement('div'));
  for(var d=1;d<=last;d++){
    var k=iso(new Date(y,m,d)),btn=document.createElement('button');
    btn.type='button';btn.className='c'+(k===ti?' today':'')+(k===sd?' sel':'');btn.textContent=d;
    var dots=BILLS.filter(function(b){return b.dt===k}).map(function(b){return '<b class="'+(b.paid?'paid':'')+'"></b>'});
    if(CFG.f>0&&cd(y,m,CFG.f).getDate()===d)dots.push('<b class="fecha"></b>');
    if(dots.length){var ic=document.createElement('i');ic.innerHTML=dots.join('');btn.appendChild(ic)}
    btn.onclick=(function(kk){return function(){sd=kk;renderCal()}})(k);
    g.appendChild(btn);
  }
  $('sl').textContent=sd?'Dia selecionado: '+new Date(sd+'T12:00:00').toLocaleDateString('pt-BR',{day:'numeric',month:'long'}):'Toque em um dia para agendar uma conta.';
  var ul=$('bl');ul.innerHTML='';
  var mb=BILLS.filter(function(b){return b.dt.slice(0,7)===ym(cc)}).sort(function(a,b){return a.dt.localeCompare(b.dt)});
  if(!mb.length){ul.innerHTML='<li class="empty">Nenhuma conta agendada neste mês.</li>';return}
  mb.forEach(function(b){
    var li=document.createElement('li'),info=document.createElement('div');info.className='d';
    var n=document.createElement('b');n.textContent=b.d;
    var sp=document.createElement('span');
    sp.textContent=fmt(new Date(b.dt+'T12:00:00'))+' • '+(b.v?brl(b.v):'valor a definir')+(!b.paid&&b.dt<iso(today())?' • atrasada':'');
    info.appendChild(n);info.appendChild(sp);
    var pb=document.createElement('button');pb.className='pay'+(b.paid?' ok':'');pb.textContent=b.paid?'Paga':'Marcar paga';
    pb.onclick=function(){
      if(b.paid){b.paid=false;if(b.tx){tx=tx.filter(function(z){return z.id!==b.tx});b.tx=null;save();render()}saveX();render();renderCal();return}
      var v=b.v||parseFloat($('bv').value)||0;
      if(!(v>0)){$('sl').textContent='Digite o valor no campo ao lado e clique em Marcar paga de novo.';return}
      b.v=v;b.paid=true;b.tx=Date.now();
      tx.push({id:b.tx,t:'out',d:b.d,v:v,c:b.d==='Fatura do cartão'?'Cartão de crédito':'Contas (luz, água, internet)',dt:iso(today())});
      $('bv').value='';save();saveX();render();renderCal();
    };
    var x=document.createElement('button');x.textContent='×';x.setAttribute('aria-label','Excluir '+b.d);
    x.onclick=function(){BILLS=BILLS.filter(function(z){return z.id!==b.id});saveX();renderCal()};
    li.appendChild(info);li.appendChild(pb);li.appendChild(x);ul.appendChild(li);
  });
}
$('cp').onclick=function(){cc.setMonth(cc.getMonth()-1);renderCal()};
$('cn').onclick=function(){cc.setMonth(cc.getMonth()+1);renderCal()};
$('bf').onsubmit=function(e){e.preventDefault();if(!sd){$('sl').textContent='Escolha um dia no calendário primeiro.';return}var n0=$('bd').value.trim(),v0=parseFloat($('bv').value)||0,reps=$('br').checked?12:1,base=new Date(sd+'T12:00:00'),gid=Date.now();
for(var r=0;r<reps;r++){var dd=cd(base.getFullYear(),base.getMonth()+r,base.getDate());BILLS.push({id:gid+r,d:n0,v:v0,dt:iso(dd),paid:false})}
saveX();$('bd').value='';$('bv').value='';$('br').checked=false;render();renderCal()};
$('fech').value=CFG.f||'';$('venc').value=CFG.v||'';
function cfgIn(){CFG.f=Math.min(31,Math.max(0,parseInt($('fech').value)||0));CFG.v=Math.min(31,Math.max(0,parseInt($('venc').value)||0));saveX();renderInv();renderCal()}
$('fech').oninput=cfgIn;$('venc').oninput=cfgIn;
$('addinv').onclick=function(){if(!DV)return;var k=iso(DV);if(!BILLS.some(function(b){return b.dt===k&&b.d==='Fatura do cartão'}))BILLS.push({id:Date.now(),d:'Fatura do cartão',v:0,dt:k,paid:false});saveX();cc=new Date(DV.getFullYear(),DV.getMonth(),1);sd=k;render();renderCal()};
function setTheme(t,keep){var r=document.documentElement;if(t==='auto')r.removeAttribute('data-theme');else r.setAttribute('data-theme',t);
  ['auto','light','dark'].forEach(function(k){var b=$('th-'+k);b.className=k===t?'on':'';b.setAttribute('aria-pressed',k===t?'true':'false')});
  if(!keep){try{localStorage.setItem(KEY+'-theme',t)}catch(e){}}syncBar()}
['auto','light','dark'].forEach(function(k){$('th-'+k).onclick=function(){setTheme(k)}});
var th='auto';try{th=localStorage.getItem(KEY+'-theme')||'auto'}catch(e){}
setTheme(th,true);
window.GBuser=function(name){var n=name||'Visitante',ini=(n.trim().charAt(0)||'?').toUpperCase();['avl','avl2'].forEach(function(i){$(i).textContent=ini});$('avn').textContent=n;$('pname').textContent=n};
GBuser(window.GB_ON?'Visitante':'Meu perfil');
if(!window.GB_ON)$('cloudoff').hidden=false;
function openAcct(){go('main');$('acctov').querySelector('.sheet').classList.remove('back');$('acctov').classList.remove('out');$('acctov').hidden=false;document.documentElement.classList.add('sheet-open');var sh=$('acctov').querySelector('.sheet');sh.classList.add('opening');setTimeout(function(){sh.classList.remove('opening')},450)}
function closeAcct(){
  var o=$('acctov');if(o.hidden||o.classList.contains('out'))return;
  var done=function(){o.hidden=true;o.classList.remove('out');document.documentElement.classList.remove('sheet-open');try{$('avbtn').focus()}catch(e){}};
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches){done();return}
  o.classList.add('out');setTimeout(done,230);
}
$('avbtn').onclick=openAcct;$('acx').onclick=closeAcct;
$('acctov').onclick=function(e){if(e.target===this)closeAcct()};
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!$('acctov').hidden)closeAcct()});
var TT={main:'Configurações',conta:'Conta',seg:'Segurança',apar:'Aparência',bkp:'Backup',lang:'Idioma',priv:'Privacidade'};
function go(n){['main','conta','seg','priv','apar','bkp','lang'].forEach(function(k){$('pg-'+k).hidden=k!==n});$('sttl').textContent=TT[n];$('acb').hidden=n==='main';$('pmsg').textContent='';$('bk').textContent='';$('acctov').querySelector('.sheet').scrollTop=0;$('acctov').querySelector('.sheet').classList.toggle('back',n==='main');if(window.GBsecUi)window.GBsecUi()}
Array.prototype.forEach.call(document.querySelectorAll('.mi'),function(b){b.onclick=function(){go(b.getAttribute('data-go'))}});
$('acb').onclick=function(){go('main')};
function authView(v){
  var up=v==='up',fi=$(up?'aemail':'uemail'),ti=$(up?'uemail':'aemail');
  if(fi.value&&!ti.value)ti.value=fi.value;
  $('authcard').classList.toggle('back',!up);
  $('av-in').hidden=up;$('av-up').hidden=!up;
  $('amsg').textContent='';$('umsg').textContent='';
}
$('goup').onclick=function(){authView('up')};
$('goin').onclick=$('goin2').onclick=function(){authView('in')};
window.GBleave=function(){
  var h=document.documentElement;
  if(!h.classList.contains('needauth'))return;
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches){h.classList.remove('needauth');return}
  h.classList.add('authout');
  setTimeout(function(){h.classList.remove('needauth','authout')},260);
};
(function(){
  function tag(el,t){if(el)el.setAttribute('data-tab',t)}
  tag(document.querySelector('.hero'),'home');
  tag($('cats').closest('section'),'home');
  tag($('list').closest('section'),'home');
  tag($('f').closest('section'),'add');
  tag($('inv').closest('section'),'bills');
  tag($('cal').closest('section'),'bills');
})();
function showTab(n){
  var each=Array.prototype.forEach;
  each.call(document.querySelectorAll('[data-tab]'),function(e){e.hidden=e.getAttribute('data-tab')!==n});
  each.call(document.querySelectorAll('.grid'),function(g){g.hidden=!Array.prototype.some.call(g.children,function(c){return !c.hidden})});
  each.call(document.querySelectorAll('.tb'),function(b){var on=b.getAttribute('data-t')===n;b.classList.toggle('on',on);b.setAttribute('aria-selected',on?'true':'false')});
  document.querySelector('.month').hidden=(n!=='home'&&n!=='charts');
  var first=null;
  each.call(document.querySelectorAll('[data-tab]'),function(e){e.classList.remove('first');if(!first&&!e.hidden)first=e});
  if(first)first.classList.add('first');
  window.scrollTo(0,0);moveInd();
}
Array.prototype.forEach.call(document.querySelectorAll('.tb'),function(b){b.onclick=function(){showTab(b.getAttribute('data-t'))}});
var tbi=document.createElement('span');tbi.className='tbi';
var tbar=document.querySelector('.tabbar');tbar.insertBefore(tbi,tbar.firstChild);
function moveInd(first){
  var on=document.querySelector('.tb.on');if(!on)return;
  if(first)tbi.style.transition='none';
  tbi.style.width=on.offsetWidth+'px';tbi.style.height=on.offsetHeight+'px';tbi.style.top=on.offsetTop+'px';
  tbi.style.transform='translateX('+on.offsetLeft+'px)'+(tbar.classList.contains('press')?' scale(1.14)':'');
  if(first){void tbi.offsetWidth;tbi.style.transition=''}
}
window.addEventListener('resize',function(){moveInd(true)});
window.addEventListener('load',function(){moveInd(true)});
if(document.documentElement.classList.contains('ios')){
  var drag=null,skip=false,tabs=document.querySelectorAll('.tb');
  function tabAt(x){var best=null,bd=1e9;Array.prototype.forEach.call(tabs,function(b){var r=b.getBoundingClientRect(),d=Math.abs(x-(r.left+r.right)/2);if(d<bd){bd=d;best=b}});return best}
  tbar.addEventListener('pointerdown',function(e){
    if(!e.target.closest('.tb'))return;
    drag={x0:e.clientX,moved:false,cur:null};
    tbar.classList.add('press');moveInd();
  });
  tbar.addEventListener('pointermove',function(e){
    if(!drag)return;
    if(!drag.moved){
      if(Math.abs(e.clientX-drag.x0)<6)return;
      drag.moved=true;tbar.classList.add('dragging');
      try{tbar.setPointerCapture(e.pointerId)}catch(x){}
    }
    var w=tbi.offsetWidth,min=tabs[0].offsetLeft,max=tabs[tabs.length-1].offsetLeft+tabs[tabs.length-1].offsetWidth-w;
    var x=Math.max(min,Math.min(max,e.clientX-tbar.getBoundingClientRect().left-w/2));
    tbi.style.transition='none';tbi.style.transform='translateX('+x+'px) scale(1.14)';
    var t=tabAt(e.clientX);
    if(t!==drag.cur){drag.cur=t;Array.prototype.forEach.call(tabs,function(o){o.classList.toggle('prev',o===t)})}
  });
  function endDrag(e){
    if(!drag)return;
    var d=drag;drag=null;
    tbar.classList.remove('press','dragging');tbi.style.transition='';
    Array.prototype.forEach.call(tabs,function(o){o.classList.remove('prev')});
    if(d.moved){skip=true;setTimeout(function(){skip=false},350);var t=tabAt(e.clientX);if(t)showTab(t.getAttribute('data-t'))}
    moveInd();
  }
  tbar.addEventListener('pointerup',endDrag);tbar.addEventListener('pointercancel',endDrag);
  tbar.addEventListener('click',function(e){if(skip){e.stopPropagation();e.preventDefault()}},true);
}
showTab('home');requestAnimationFrame(function(){moveInd(true)});
var tt;function toast(t){var e=$('toast');e.textContent=t;e.classList.add('show');clearTimeout(tt);tt=setTimeout(function(){e.classList.remove('show')},1800)}
$('f').addEventListener('submit',function(){toast('Lançamento salvo')});
$('bf').addEventListener('submit',function(){if(sd)toast('Conta agendada')});
function syncBar(){var m=document.querySelector('meta[name=theme-color]');if(m)m.setAttribute('content',getComputedStyle(document.body).backgroundColor)}
if(window.matchMedia)matchMedia('(prefers-color-scheme: dark)').addEventListener('change',syncBar);
syncBar();
function bkMsg(t){$('bk').textContent=t}
function snapshot(){return {app:'greenback',versao:1,exportadoEm:new Date().toISOString(),tx:tx,cats:CUS,cfg:CFG,bills:BILLS,limits:LIMITS,boxes:BOXES}}
$('exp').onclick=function(){
  var json=JSON.stringify(snapshot(),null,2),nome='greenback-backup-'+iso(today())+'.json',file=null;
  try{file=new File([json],nome,{type:'application/json'})}catch(e){}
  function download(){
    try{var u=URL.createObjectURL(new Blob([json],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download=nome;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},4000);bkMsg('Arquivo '+nome+' gerado. Guarde-o em um lugar seguro.')}catch(e){bkMsg('Não foi possível gerar o arquivo neste navegador.')}
  }
  if(file&&navigator.canShare&&navigator.canShare({files:[file]})){
    navigator.share({files:[file],title:'Backup Greenback'}).then(function(){bkMsg('Backup compartilhado. Guarde o arquivo em um lugar seguro.')}).catch(function(err){if(err&&err.name==='AbortError')return;download()});
    return;
  }
  download();
};
$('imp').onclick=function(){$('impf').click()};
$('impf').onchange=function(){
  var f=this.files[0];this.value='';if(!f)return;if(f.size>5e6){bkMsg('Arquivo grande demais.');return}
  var r=new FileReader();
  r.onload=function(){
    try{
      var d=JSON.parse(r.result);
      if(!d||d.app!=='greenback'||!Array.isArray(d.tx)||!Array.isArray(d.bills))throw 0;
      d=GBclean(d);
      var ids={},nt=0,bi={},nb=0;
      tx.forEach(function(x){ids[x.id]=1});
      d.tx.forEach(function(x){if(x&&x.id&&x.dt&&x.v>0&&!ids[x.id]){tx.push(x);ids[x.id]=1;nt++}});
      BILLS.forEach(function(x){bi[x.id]=1});
      d.bills.forEach(function(x){if(x&&x.id&&x.dt&&!bi[x.id]){BILLS.push(x);bi[x.id]=1;nb++}});
      ['out','in'].forEach(function(k){((d.cats&&d.cats[k])||[]).forEach(function(c){if(typeof c==='string'&&CUS[k].indexOf(c)<0&&(k==='out'?CATS_OUT:CATS_IN).indexOf(c)<0)CUS[k].push(c)})});
      if(d.cfg&&!(CFG.f>0)&&!(CFG.v>0)){CFG.f=parseInt(d.cfg.f)||0;CFG.v=parseInt(d.cfg.v)||0;$('fech').value=CFG.f||'';$('venc').value=CFG.v||''}
      if(d.limits)Object.keys(d.limits).forEach(function(k){if(!(k in LIMITS))LIMITS[k]=d.limits[k]});
      if(d.boxes)d.boxes.forEach(function(b){if(!BOXES.some(function(z){return z.id===b.id}))BOXES.push(b)});
      save();saveX();saveLimits();saveBoxes();try{localStorage.setItem(KEY+'-cats',JSON.stringify(CUS))}catch(e){}
      fillCats();render();renderInv();renderCal();
      bkMsg('Importado: '+nt+' lançamentos e '+nb+' contas agendadas adicionados.');
    }catch(e){bkMsg('Arquivo inválido. Escolha um backup gerado pelo Greenback.')}
  };
  r.readAsText(f);
};
fillCats();render();renderInv();renderCal();

/* Validação de dados vindos de fora (backup importado ou nuvem): só entram campos e tipos esperados */
function GBclean(d){
  var o={tx:[],cats:{out:[],in:[]},cfg:{f:0,v:0},bills:[],limits:{},boxes:[]};
  if(!d||typeof d!=='object')return o;
  var re=/^\d{4}-\d{2}-\d{2}$/,str=function(v,n){return typeof v==='string'?v.slice(0,n):''},num=function(v){return typeof v==='number'&&isFinite(v)};
  (Array.isArray(d.tx)?d.tx:[]).slice(0,50000).forEach(function(x){
    if(x&&num(x.id)&&num(x.v)&&x.v>0&&x.v<1e12&&(x.t==='in'||x.t==='out')&&typeof x.dt==='string'&&re.test(x.dt))var y={id:x.id,t:x.t,d:str(x.d,120),v:x.v,c:str(x.c,60),dt:x.dt};
      if(x.recur==="mensal"||x.recur==="anual"||x.recur==="unica")y.recur=x.recur;if(x.sub)y.sub=1;if(x.subCopy)y.subCopy=1;if(x.subDone)y.subDone=1;if(x.sample)y.sample=1;if(num(x.subId))y.subId=x.subId;if(num(x.instId))y.instId=x.instId;if(num(x.instN))y.instN=x.instN;if(num(x.instTotal))y.instTotal=x.instTotal;
      o.tx.push(y);
  });
  (Array.isArray(d.bills)?d.bills:[]).slice(0,5000).forEach(function(x){
    if(x&&num(x.id)&&typeof x.dt==='string'&&re.test(x.dt))o.bills.push({id:x.id,d:str(x.d,120),v:(num(x.v)&&x.v>=0&&x.v<1e12)?x.v:0,dt:x.dt,paid:!!x.paid,tx:num(x.tx)?x.tx:null});
  });
  ['out','in'].forEach(function(k){
    var a=d.cats&&Array.isArray(d.cats[k])?d.cats[k]:[];
    a.slice(0,200).forEach(function(c){if(typeof c==='string'&&c.trim())o.cats[k].push(c.trim().slice(0,40))});
  });
  (Array.isArray(d.boxes)?d.boxes:[]).slice(0,100).forEach(function(b){
    if(b&&num(b.id)&&num(b.target)&&b.target>0&&b.target<1e12)o.boxes.push({id:b.id,name:str(b.name,80),target:b.target,saved:(num(b.saved)&&b.saved>=0&&b.saved<1e12)?b.saved:0,deadline:(typeof b.deadline==="string"&&/^\d{4}-\d{2}$/.test(b.deadline))?b.deadline:""});
  });
  if(d.limits&&typeof d.limits==='object')Object.keys(d.limits).slice(0,100).forEach(function(k){var v=d.limits[k];if(num(v)&&v>0&&v<1e12)o.limits[str(k,60)]=v});
  if(d.cfg&&typeof d.cfg==='object'){var f=parseInt(d.cfg.f),v=parseInt(d.cfg.v);o.cfg.f=(f>=1&&f<=31)?f:0;o.cfg.v=(v>=1&&v<=31)?v:0}
  return o;
}

/* Botão de instalar (aparece quando o navegador permite instalar o app) */
var _gbInstall=null;
window.addEventListener("beforeinstallprompt",function(e){
  e.preventDefault();_gbInstall=e;
  var b=$("install-btn");if(b)b.hidden=false;
});
window.addEventListener("appinstalled",function(){var b=$("install-btn");if(b)b.hidden=true;_gbInstall=null});
(function(){var b=$("install-btn");if(b)b.onclick=function(){if(_gbInstall){_gbInstall.prompt();_gbInstall.userChoice.then(function(){_gbInstall=null;b.hidden=true})}}})();
