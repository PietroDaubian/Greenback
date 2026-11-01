/* Greenback – inicialização (roda antes da página): configuração, idioma, plataforma e sincronização local. */
(function(){
  var H=document.documentElement,c=window.FIREBASE_CONFIG||{};
  function ls(k){try{return localStorage.getItem(k)}catch(e){return null}}
  window.GB_ON=!!(c.apiKey&&c.apiKey.indexOf("COLE")<0&&c.projectId&&c.projectId.indexOf("COLE")<0);
  window.GB_UID=ls("gb-uid")||"";
  if(window.GB_ON&&!window.GB_UID)H.classList.add("needauth");

  /* bloqueio do app: ativo quando há biometria ou código para este usuário */
  try{
    var u=window.GB_UID||"local",sec=JSON.parse(ls("gb-sec-"+u)||"null")||{};
    if(sec.bio||sec.pin||ls("gb-lock-"+u))H.classList.add("locked");
  }catch(e){}
  if(ls("gb-hv")==="1")H.classList.add("hv");

  /* idioma: os textos ficam em lang/<idioma>.js */
  var G=window.GB_LANGS||{},l=ls("gb-lang"),m;
  window.LANG=G[l]?l:"pt";
  m=(G[window.LANG]&&G[window.LANG].meta)||{};
  window.LOC=m.loc||"pt-BR";
  H.lang=m.html||"pt-BR";
  /* datas e números do código (escritos para pt-BR) seguem o idioma escolhido */
  var _d=Date.prototype.toLocaleDateString;
  Date.prototype.toLocaleDateString=function(a,b){return _d.call(this,a==="pt-BR"?window.LOC:a,b)};
  var _n=Number.prototype.toLocaleString;
  Number.prototype.toLocaleString=function(a,b){return _n.call(this,a==="pt-BR"?window.LOC:a,b)};

  /* plataforma: iPhone/iPad usam a barra de vidro */
  try{
    var ua=navigator.userAgent||"";
    if(/iPad|iPhone|iPod/.test(ua)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1))H.classList.add("ios");
  }catch(e){}

  /* cada gravação local da conta marca a hora da alteração e avisa a sincronização */
  var o=Storage.prototype.setItem;
  Storage.prototype.setItem=function(k,v){
    o.call(this,k,v);
    try{
      if(this===localStorage&&window.GB_ON&&window.KEY&&String(k).indexOf(window.KEY)===0&&!/-(theme|ts)$/.test(k)){
        o.call(this,window.KEY+"-ts",String(Date.now()));
        if(window.GBlocal)window.GBlocal();
      }
    }catch(e){}
  };
})();
