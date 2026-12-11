/* Greenback – contas online (Firebase Auth + Firestore). */
(async function(){
  if(!window.GB_ON)return;
  var q=function(i){return document.getElementById(i)};
  var B="https://www.gstatic.com/firebasejs/10.14.1/",N,A,F;
  try{
    var m=await Promise.all([import(B+"firebase-app.js"),import(B+"firebase-auth.js"),import(B+"firebase-firestore.js"),import(B+"firebase-app-check.js").catch(function(){return null})]);
    N=m[0];A=m[1];F=m[2];var AC=m[3];
  }catch(e){return}
  var app=N.initializeApp(window.FIREBASE_CONFIG);
  /* App Check: só ativa quando a chave pública do reCAPTCHA Enterprise estiver em firebase-config.js */
  if(AC&&window.GB_APPCHECK_KEY){
    try{AC.initializeAppCheck(app,{provider:new AC.ReCaptchaEnterpriseProvider(window.GB_APPCHECK_KEY),isTokenAutoRefreshEnabled:true})}catch(e){}
  }
  var auth=A.getAuth(app),db=F.getFirestore(app);
  var user=null,quiet=false,timer=null,html=document.documentElement;
  function st(t){q("syncst").textContent=t}
  function snap(){return {tx:window.tx,cats:window.CUS,cfg:window.CFG,bills:window.BILLS,limits:window.LIMITS,boxes:window.BOXES}}
  function ts(){return +localStorage.getItem(window.KEY+"-ts")||0}
  function refresh(){fillCats();render();renderInv();renderCal();q("fech").value=window.CFG.f||"";q("venc").value=window.CFG.v||""}
  function blank(){window.tx=[];window.CUS={out:[],in:[]};window.CFG={f:0,v:0};window.BILLS=[];window.LIMITS={};window.BOXES=[]}
  function persist(){save();saveX();try{localStorage.setItem(window.KEY+"-cats",JSON.stringify(window.CUS));localStorage.setItem(window.KEY+"-limits",JSON.stringify(window.LIMITS||{}));localStorage.setItem(window.KEY+"-boxes",JSON.stringify(window.BOXES||[]))}catch(e){}}
  function apply(d,t){
    quiet=true;
    var c=window.GBclean(d);window.tx=c.tx;window.CUS=c.cats;window.CFG=c.cfg;window.BILLS=c.bills;window.LIMITS=c.limits||{};window.BOXES=c.boxes||[];
    persist();
    localStorage.setItem(window.KEY+"-ts",String(t));
    refresh();
    quiet=false;
  }
  async function push(){
    if(!user)return;
    try{
      await F.setDoc(F.doc(db,"users",user.uid),{data:JSON.stringify(snap()),updatedAt:ts()});
      st("Sincronizado");
    }catch(e){st("Sem conexão. Vai sincronizar quando voltar.")}
  }
  async function pull(){
    if(!user)return;
    try{
      var s=await F.getDoc(F.doc(db,"users",user.uid)),t=ts();
      if(s.exists()){
        var c=s.data(),ct=c.updatedAt||0;
        if(ct>t){apply(JSON.parse(c.data),ct);st("Sincronizado")}
        else if(t>ct)await push();
        else st("Sincronizado");
      }else{
        if(!t&&(window.tx.length||window.BILLS.length))localStorage.setItem(window.KEY+"-ts",String(Date.now()));
        await push();
      }
    }catch(e){st("Sem conexão. Usando os dados salvos neste aparelho.")}
  }
  function enter(u){
    user=u;
    var prev=localStorage.getItem("gb-uid")||"";
    if(prev!==u.uid){
      if(prev)blank();
      window.KEY="gb-"+u.uid;
      quiet=true;persist();quiet=false;
      localStorage.setItem(window.KEY+"-ts","0");
      localStorage.setItem("gb-uid",u.uid);
      refresh();
    }
    window.GBleave();
    q("acctbox").hidden=false;html.classList.add("loggedin");
    q("acct").textContent=u.email||"Google";
    GBuser(u.displayName||(u.email||"Conta").split("@")[0]);
    q("nn").value=u.displayName||"";
    var hasPw=u.providerData.some(function(x){return x.providerId==="password"});
    q("mailbox").hidden=!hasPw;q("passbox").hidden=!hasPw;q("dpwbox").hidden=!hasPw;q("gnote").hidden=hasPw;
    q("evbox").hidden=!hasPw;q("evs").textContent=u.emailVerified?"Verificado":"Não verificado";q("evres").hidden=!!u.emailVerified;
    pull();
  }
  window.GBlocal=function(){
    if(!user||quiet)return;
    clearTimeout(timer);st("Salvando...");
    timer=setTimeout(push,1200);
  };
  function msg(t){q("amsg").textContent=t}
  function why(e){
    var c=(e&&e.code)||"";
    if(/invalid-credential|wrong-password|user-not-found|invalid-login/.test(c))return "E-mail ou senha incorretos.";
    if(c==="auth/email-already-in-use")return "Este e-mail já tem conta. Use Entrar.";
    if(c==="auth/weak-password")return "Use uma senha com pelo menos 10 caracteres, com letra e número.";
    if(c==="auth/invalid-email")return "E-mail inválido.";
    if(c==="auth/missing-password")return "Digite a senha atual.";
    if(c==="auth/requires-recent-login")return "Por segurança, saia, entre de novo e tente outra vez.";
    if(c==="auth/network-request-failed")return "Sem conexão com a internet.";
    if(c==="auth/unauthorized-domain")return "Este endereço ainda não foi autorizado no Firebase.";
    if(c==="auth/popup-closed-by-user"||c==="auth/cancelled-popup-request")return "";
    return "Não foi possível concluir. Tente novamente.";
  }
  function strongPw(p){return p.length>=10&&/[A-Za-z]/.test(p)&&/\d/.test(p)}
  function loginWait(){try{var f=JSON.parse(localStorage.getItem("gb-login-fail")||"{}");return Math.max(0,Math.ceil(((f.u||0)-Date.now())/1000))}catch(e){return 0}}
  function loginFail(){try{var f=JSON.parse(localStorage.getItem("gb-login-fail")||"{}");f.n=(f.n||0)+1;if(f.n>=3)f.u=Date.now()+Math.min(1800,60*Math.pow(2,f.n-3))*1000;localStorage.setItem("gb-login-fail",JSON.stringify(f))}catch(e){}}
  function creds(){
    var e=q("aemail").value.trim(),p=q("apass").value;
    if(!e||!p){msg("Preencha e-mail e senha.");return null}
    return [e,p];
  }
  q("ain").onclick=async function(){var c=creds();if(!c)return;var w=loginWait();if(w>0){msg("Muitas tentativas. Tente de novo em "+w+" s.");return}msg("Entrando...");try{await A.signInWithEmailAndPassword(auth,c[0],c[1]);try{localStorage.removeItem("gb-login-fail")}catch(z){}msg("")}catch(e){if(/invalid-credential|wrong-password|user-not-found|invalid-login/.test((e&&e.code)||""))loginFail();msg(why(e))}};
  function um(t){q("umsg").textContent=t}
  q("ucreate").onclick=async function(){
    var e=q("uemail").value.trim(),p=q("upass").value,p2=q("upass2").value;
    if(!e||!p){um("Preencha e-mail e senha.");return}
    if(p!==p2){um("As senhas não são iguais.");return}
    if(!strongPw(p)){um("Use uma senha com pelo menos 10 caracteres, com letra e número.");return}
    um("Criando conta...");
    try{var cr=await A.createUserWithEmailAndPassword(auth,e,p);try{await A.sendEmailVerification(cr.user)}catch(z){}um("")}catch(x){um(why(x))}
  };
  q("upass2").onkeydown=function(e){if(e.key==="Enter")q("ucreate").click()};
  q("agoogle").onclick=async function(){msg("");try{await A.signInWithPopup(auth,new A.GoogleAuthProvider())}catch(e){msg(why(e))}};
  q("areset").onclick=async function(){
    var e=q("aemail").value.trim();
    if(!e){msg("Digite seu e-mail e toque aqui de novo.");return}
    try{await A.sendPasswordResetEmail(auth,e);msg("Se o e-mail tiver conta, enviamos um link para redefinir a senha.")}catch(x){msg(why(x))}
  };
  q("apass").onkeydown=function(e){if(e.key==="Enter")q("ain").click()};
  q("logout").onclick=async function(){
    await push();
    try{await A.signOut(auth)}catch(e){}
    localStorage.removeItem("gb-uid");
    blank();refresh();
    q("aemail").value="";q("apass").value="";q("uemail").value="";q("upass").value="";q("upass2").value="";
  };
  function pm(t){q("pmsg").textContent=t}
  async function reauth(pw){
    var isPw=user.providerData.some(function(x){return x.providerId==="password"});
    if(isPw){
      if(!pw)throw {code:"auth/missing-password"};
      await A.reauthenticateWithCredential(user,A.EmailAuthProvider.credential(user.email,pw));
    }else{
      await A.reauthenticateWithPopup(user,new A.GoogleAuthProvider());
    }
  }
  q("evres").onclick=async function(){try{await A.sendEmailVerification(user);pm("Enviamos o e-mail de verificação.")}catch(e){pm(why(e))}};
  q("nsave").onclick=async function(){
    var v=q("nn").value.trim();
    if(!v){pm("Digite um nome.");return}
    try{await A.updateProfile(user,{displayName:v});GBuser(v);pm("Nome atualizado.")}catch(e){pm(why(e))}
  };
  q("msave").onclick=async function(){
    if(!(await window.GBgate()))return;
    var n=q("nm").value.trim();
    if(!n){pm("Digite o novo e-mail.");return}
    try{await reauth(q("nmp").value);await A.verifyBeforeUpdateEmail(user,n);q("nmp").value="";pm("Enviamos um link de confirmação para "+n+". O e-mail só muda depois que você clicar nele.")}catch(e){pm(why(e))}
  };
  q("psave").onclick=async function(){
    if(!(await window.GBgate()))return;
    var o=q("opw").value,n=q("npw").value;
    if(!strongPw(n)){pm("A nova senha precisa ter pelo menos 10 caracteres, com letra e número.");return}
    try{await reauth(o);await A.updatePassword(user,n);q("opw").value="";q("npw").value="";pm("Senha alterada.")}catch(e){pm(why(e))}
  };
  q("dsave").onclick=async function(){
    if(!(await window.GBgate()))return;
    var wd=q("dtxt").value.trim().toUpperCase();if(wd!=="EXCLUIR"&&wd!=="DELETE"){pm("Digite EXCLUIR para confirmar.");return}
    var uid=user.uid;
    try{
      await reauth(q("dpw").value);
      await F.deleteDoc(F.doc(db,"users",uid));
      await A.deleteUser(user);
      for(var i=localStorage.length-1;i>=0;i--){var k=localStorage.key(i);if(k&&k.indexOf("gb-"+uid)===0)localStorage.removeItem(k)}
      localStorage.removeItem("gb-uid");
      blank();refresh();q("dtxt").value="";q("dpw").value="";pm("");
    }catch(e){pm(why(e))}
  };
  document.addEventListener("visibilitychange",function(){if(!document.hidden)pull()});
  window.addEventListener("online",pull);
  A.onAuthStateChanged(auth,function(u){
    if(u)enter(u);
    else{user=null;q("acctbox").hidden=true;html.classList.remove("loggedin","locked");GBuser("Visitante");closeAcct();html.classList.add("needauth")}
  });
})();
