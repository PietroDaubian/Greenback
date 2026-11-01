/* Greenback – tradução da interface.
   Aqui fica só o mecanismo. Os textos de cada idioma ficam em lang-<idioma>.js:
   lang-pt-BR.js tem os textos originais (chave → texto) e os demais idiomas usam as mesmas chaves. */
(function(){
  var L=window.GB_LANGS||{},SRC=(L.pt&&L.pt.t)||{},ATTRS=['placeholder','aria-label','title'],OT=new WeakMap(),DICT={},RX=[],active=false;

  /* monta texto-original → tradução para o idioma escolhido */
  function build(lang){
    DICT={};RX=[];
    var T=(L[lang]&&L[lang].t)||{};
    Object.keys(SRC).forEach(function(k){if(T[k]!=null&&T[k]!==SRC[k])DICT[SRC[k]]=T[k]});
    ((L[lang]&&L[lang].rules)||[]).forEach(function(r){RX.push([new RegExp(r[0],r[1]||''),r[2]])});
    active=Object.keys(DICT).length>0||RX.length>0;
  }
  function trOne(t){
    if(Object.prototype.hasOwnProperty.call(DICT,t))return DICT[t];
    if(t.indexOf(' • ')>-1)return t.split(' • ').map(trOne).join(' • ');
    var o=t;RX.forEach(function(r){o=o.replace(r[0],r[1])});return o;
  }
  function trs(str){
    var t=str.trim();if(!t)return str;
    var lead=str.slice(0,str.indexOf(t)),trail=str.slice(lead.length+t.length),o=trOne(t);
    return o===t?str:lead+o+trail;
  }
  function doText(n){
    var p=n.parentNode;if(p&&/^(SCRIPT|STYLE)$/.test(p.nodeName))return;
    var v=n.nodeValue;if(!v||!v.trim())return;
    var o=trs(v);if(o!==v){OT.set(n,v);n.nodeValue=o}
  }
  function doEl(e){
    ATTRS.forEach(function(a){
      if(!e.hasAttribute(a))return;
      var v=e.getAttribute(a),o=trs(v);
      if(o!==v){e.setAttribute('data-o-'+a,v);e.setAttribute(a,o)}
    });
  }
  function walk(root){
    if(root.nodeType===3){doText(root);return}
    if(root.nodeType!==1)return;
    doEl(root);
    var w=document.createTreeWalker(root,5),n;
    while((n=w.nextNode())){if(n.nodeType===3)doText(n);else doEl(n)}
  }
  function undo(root){
    var w=document.createTreeWalker(root,5),n;
    while((n=w.nextNode())){
      if(n.nodeType===3){if(OT.has(n)){n.nodeValue=OT.get(n);OT.delete(n)}}
      else ATTRS.forEach(function(a){var k='data-o-'+a;if(n.hasAttribute(k)){n.setAttribute(a,n.getAttribute(k));n.removeAttribute(k)}});
    }
  }
  /* textos criados depois (listas, mensagens, gráficos) também são traduzidos */
  var mo=new MutationObserver(function(ms){
    if(!active)return;
    mo.disconnect();
    ms.forEach(function(m){
      if(m.type==='characterData')doText(m.target);
      else if(m.type==='attributes')doEl(m.target);
      else Array.prototype.forEach.call(m.addedNodes,walk);
    });
    attach();
  });
  function attach(){mo.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTRS})}

  function setLang(l,boot){
    if(!L[l])l='pt';
    mo.disconnect();
    undo(document.body);
    window.LANG=l;window.LOC=L[l].meta.loc;build(l);
    try{localStorage.setItem('gb-lang',l)}catch(e){}
    document.documentElement.lang=L[l].meta.html;
    if(L[l].meta.title)document.title=L[l].meta.title;
    if(!boot){var cv=$('cat').value;fillCats(cv);render();renderInv();renderCal();if(window.GBloc)window.GBloc()}
    if(active)walk(document.body);
    Array.prototype.forEach.call(document.querySelectorAll('.lg'),function(b){b.classList.toggle('on',b.getAttribute('data-l')===l)});
    attach();
  }
  window.GBsetLang=setLang;

  /* lista de idiomas: cada arquivo em lang- vira uma opção */
  var box=document.getElementById('lglist');
  Object.keys(L).forEach(function(k){
    var b=document.createElement('button');
    b.type='button';b.className='lg';b.setAttribute('data-l',k);b.textContent=L[k].meta.name;
    b.onclick=function(){setLang(k)};
    box.appendChild(b);
  });
  setLang(window.LANG,true);
})();
