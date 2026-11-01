/* Greenback – segurança no aparelho: biometria, código, bloqueio automático,
   confirmação de ações sensíveis e privacidade na tela. */
(function(){
  'use strict';
  var H=document.documentElement,gateRes=null;
  function uid(){try{return localStorage.getItem('gb-uid')||'local'}catch(e){return 'local'}}
  function sk(){return 'gb-sec-'+uid()}
  function get(){try{return JSON.parse(localStorage.getItem(sk())||'null')||{}}catch(e){return {}}}
  function put(o){try{localStorage.setItem(sk(),JSON.stringify(o))}catch(e){}}
  function ls(k){try{return localStorage.getItem(k)}catch(e){return null}}
  function b64(buf){return btoa(String.fromCharCode.apply(null,new Uint8Array(buf)))}
  function unb64(t){var b=atob(t),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a}
  function configured(){var s=get();return !!(s.bio||s.pin)}
  function msg(t){$('pmsg').textContent=t}

  /* migra o bloqueio por biometria da versão anterior */
  try{var lk='gb-lock-'+uid(),old=ls(lk);if(old){var s0=get();if(!s0.bio){s0.bio=old;put(s0)}localStorage.removeItem(lk)}}catch(e){}

  /* ---- código (PIN): guardado só como resumo (PBKDF2), nunca o número em si ---- */
  async function pbk(pin,salt,iter){
    var k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pin),'PBKDF2',false,['deriveBits']);
    return new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:salt,iterations:iter},k,256));
  }
  async function setPin(pin){
    var salt=crypto.getRandomValues(new Uint8Array(16)),s=get();
    s.pin={s:b64(salt),h:b64(await pbk(pin,salt,150000)),i:150000};put(s);
  }
  async function checkPin(pin){
    var s=get();if(!s.pin)return false;
    var h=await pbk(pin,unb64(s.pin.s),s.pin.i),e=unb64(s.pin.h),d=h.length^e.length;
    for(var i=0;i<e.length&&i<h.length;i++)d|=h[i]^e[i];
    return d===0;
  }
  /* tentativas erradas: a partir da 5ª, espera crescente (30 s, 1 min, 2 min... até 15 min) */
  function fails(){try{return JSON.parse(ls('gb-sec-fail')||'{}')}catch(e){return {}}}
  function waitSec(){return Math.max(0,Math.ceil(((fails().u||0)-Date.now())/1000))}
  function addFail(){
    var f=fails();f.n=(f.n||0)+1;
    if(f.n>=5)f.u=Date.now()+Math.min(900,30*Math.pow(2,f.n-5))*1000;
    try{localStorage.setItem('gb-sec-fail',JSON.stringify(f))}catch(e){}
  }
  function clearFail(){try{localStorage.removeItem('gb-sec-fail')}catch(e){}}

  /* ---- tela de bloqueio / confirmação ---- */
  function show(mode){
    var s=get(),gate=mode==='gate';
    $('lk-title').textContent=gate?'Confirme sua identidade':'Greenback bloqueado';
    $('lk-sub').textContent=gate?'Confirme para continuar.':'Confirme sua identidade para abrir.';
    $('unlock').hidden=!s.bio;$('pinbox').hidden=!s.pin;
    $('lkcancel').hidden=!gate;$('lockout').hidden=gate;
    $('lkmsg').textContent='';$('pinin').value='';
    H.classList.add(gate?'gate':'locked');
  }
  function release(){
    clearFail();H.classList.remove('locked','gate');
    var r=gateRes;gateRes=null;if(r)r(true);
  }
  async function bioAuth(){
    var s=get();if(!s.bio)return false;
    try{
      await navigator.credentials.get({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),allowCredentials:[{type:'public-key',id:unb64(s.bio),transports:['internal']}],userVerification:'required',timeout:60000}});
      return true;
    }catch(e){return false}
  }
  async function tryPin(){
    var w=waitSec();
    if(w>0){$('lkmsg').textContent='Muitas tentativas. Tente de novo em '+w+' s.';return}
    var p=$('pinin').value;
    if(!p){$('lkmsg').textContent='Digite o código.';return}
    if(await checkPin(p)){release();return}
    addFail();$('pinin').value='';
    var w2=waitSec();
    $('lkmsg').textContent=w2>0?'Muitas tentativas. Tente de novo em '+w2+' s.':'Código incorreto.';
  }
  $('unlock').onclick=async function(){
    if(await bioAuth())release();else $('lkmsg').textContent='Não foi possível desbloquear. Tente de novo.';
  };
  $('pinok').onclick=tryPin;
  $('pinin').onkeydown=function(e){if(e.key==='Enter')tryPin()};
  $('lkcancel').onclick=function(){H.classList.remove('gate');var r=gateRes;gateRes=null;if(r)r(false)};
  $('lockout').onclick=function(){$('lkmsg').textContent='Saindo da conta...';$('logout').click()};

  /* confirmação antes de ações sensíveis: devolve true se não houver bloqueio ou se o usuário confirmar */
  window.GBgate=function(){
    return new Promise(function(res){
      if(!configured()){res(true);return}
      if(gateRes)gateRes(false);
      gateRes=res;show('gate');
    });
  };

  /* ---- configurações: biometria, código e bloqueio automático ---- */
  function ui(){
    var s=get();
    $('biost').textContent=s.bio?'Ativada':'Desativada';$('bioon').hidden=!!s.bio;$('biooff').hidden=!s.bio;
    $('pinst').textContent=s.pin?'Ativado':'Desativado';
    $('pinset').textContent=s.pin?'Alterar código':'Definir código';$('pinoff').hidden=!s.pin;
    $('autol').value=String(s.auto==null?30:s.auto);
    $('pvhv').checked=H.classList.contains('hv');$('pvsh').checked=ls('gb-shield')!=='0';
  }
  window.GBsecUi=ui;
  $('bioon').onclick=async function(){
    try{
      if(!(window.PublicKeyCredential&&navigator.credentials&&await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable())){msg('Este aparelho ou navegador não oferece biometria para sites.');return}
      var c=await navigator.credentials.create({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),rp:{name:'Greenback'},user:{id:crypto.getRandomValues(new Uint8Array(16)),name:$('acct').textContent||'usuario',displayName:$('pname').textContent||'Usuário'},pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required'},timeout:60000,attestation:'none'}});
      var s=get();s.bio=b64(c.rawId);put(s);ui();msg('Biometria ativada.');
    }catch(e){msg('Não foi possível ativar a biometria.')}
  };
  $('biooff').onclick=async function(){
    if(!(await window.GBgate()))return;
    var s=get();delete s.bio;put(s);ui();msg('Biometria desativada.');
  };
  $('pinset').onclick=function(){$('pinform').hidden=!$('pinform').hidden};
  $('pinsave').onclick=async function(){
    var a=$('pin1').value,b=$('pin2').value;
    if(!/^\d{4,6}$/.test(a)){msg('O código precisa ter de 4 a 6 números.');return}
    if(a!==b){msg('Os códigos não são iguais.');return}
    if(get().pin&&!(await window.GBgate()))return;
    await setPin(a);
    $('pin1').value='';$('pin2').value='';$('pinform').hidden=true;ui();msg('Código salvo.');
  };
  $('pinoff').onclick=async function(){
    if(!(await window.GBgate()))return;
    var s=get();delete s.pin;put(s);ui();msg('Código removido.');
  };
  $('autol').onchange=function(){var s=get();s.auto=+$('autol').value;put(s)};

  /* backup exige confirmação (a restauração só soma dados, não precisa) */
  var oe=$('exp').onclick;
  $('exp').onclick=function(ev){var self=this;window.GBgate().then(function(ok){if(ok&&oe)oe.call(self,ev)})};

  /* ---- bloqueio automático e cobertura da tela ao trocar de app ---- */
  var hidAt=0;
  function shieldOn(){return ls('gb-shield')!=='0'}
  document.addEventListener('visibilitychange',function(){
    if(document.hidden){hidAt=Date.now();if(shieldOn())H.classList.add('shield');return}
    H.classList.remove('shield');
    if(configured()&&hidAt){
      var s=get(),a=(s.auto==null?30:s.auto)*1000;
      if(Date.now()-hidAt>=a)show('lock');
    }
  });
  window.addEventListener('pagehide',function(){if(shieldOn())H.classList.add('shield')});
  window.addEventListener('pageshow',function(){H.classList.remove('shield')});
  $('pvsh').onchange=function(){try{localStorage.setItem('gb-shield',this.checked?'1':'0')}catch(e){}};

  /* ---- ocultar valores ---- */
  function hv(on){
    H.classList.toggle('hv',on);
    try{localStorage.setItem('gb-hv',on?'1':'0')}catch(e){}
    $('eye').setAttribute('aria-label',on?'Mostrar valores':'Ocultar valores');
    $('pvhv').checked=on;
  }
  $('eye').onclick=function(){hv(!H.classList.contains('hv'))};
  $('pvhv').onchange=function(){hv(this.checked)};
  hv(H.classList.contains('hv'));

  if(H.classList.contains('locked'))show('lock');
  ui();
  /* todos os arquivos do app carregaram? (senão o aviso de "arquivos faltando" continua na tela) */
  var L=window.GB_LANGS||{};
  if(window.LOC&&L.pt&&L.en&&typeof GBclean==='function'&&typeof window.GBloc==='function'&&typeof window.GBsetLang==='function'&&typeof window.GBgate==='function')H.classList.add('gb-ok');
})();
