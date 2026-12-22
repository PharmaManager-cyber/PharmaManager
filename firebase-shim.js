/* Pont entre PharmaManager et Firebase : reproduit les services db / user / downloads attendus par l'application. */
(function(){
  const C=window.PM_CONFIG;
  const demo=!C||!C.firebase||/REMPLACER/.test(C.firebase.apiKey);
  let resolveMe;const mePromise=new Promise(r=>resolveMe=r);
  let fs=null,auth=null,cur=null;
  const isAdmin=()=>!!(cur&&C.admins.map(a=>a.toLowerCase()).includes((cur.email||'').toLowerCase()));

  function overlay(html){let o=document.getElementById('fbauth');if(!o){o=document.createElement('div');o.id='fbauth';
    o.style.cssText='position:fixed;inset:0;z-index:99999;display:grid;place-items:center;background:#0b2545;font-family:Inter,system-ui,sans-serif;padding:16px';document.body.appendChild(o)}
    o.innerHTML='<div style="background:#fff;color:#14213a;border-radius:18px;padding:28px;width:min(380px,100%);box-shadow:0 20px 60px #0006">'+html+'</div>';return o}
  function loginForm(msg){
    const o=overlay('<div style="font:800 22px Manrope,Inter,sans-serif;text-align:center;margin-bottom:4px">PharmaManager</div><div style="text-align:center;color:#5b6b85;font-size:13px;margin-bottom:18px">Connexion à l’espace de l’officine</div>'+
      '<form id="fbf" style="display:grid;gap:10px"><input id="fbe" type="email" autocomplete="username" placeholder="Adresse e-mail" required style="padding:11px;border:1px solid #dde5f0;border-radius:10px;font-size:15px"><input id="fbp" type="password" autocomplete="current-password" placeholder="Mot de passe" required style="padding:11px;border:1px solid #dde5f0;border-radius:10px;font-size:15px">'+
      '<button style="padding:12px;border:0;border-radius:10px;background:#1f9d6b;color:#fff;font-weight:700;font-size:15px;cursor:pointer">Se connecter</button><div id="fbm" style="color:#c53030;font-size:13px;min-height:16px">'+(msg||'')+'</div></form>'+
      '<div style="text-align:center"><a href="#" id="fbr" style="font-size:12px;color:#1c5fb8">Mot de passe oublié ?</a></div>');
    o.querySelector('#fbf').onsubmit=async e=>{e.preventDefault();const m=o.querySelector('#fbm');m.textContent='';
      try{await auth.signInWithEmailAndPassword(o.querySelector('#fbe').value.trim(),o.querySelector('#fbp').value)}
      catch(er){m.textContent=/network/.test(er.code)?'Réseau indisponible.':'Adresse ou mot de passe incorrect.'}};
    o.querySelector('#fbr').onclick=async e=>{e.preventDefault();const v=o.querySelector('#fbe').value.trim();const m=o.querySelector('#fbm');
      if(!v){m.textContent='Saisissez d’abord votre adresse e-mail.';return}try{await auth.sendPasswordResetEmail(v);m.style.color='#1f9d6b';m.textContent='E-mail de réinitialisation envoyé.'}catch(er){m.textContent='Envoi impossible.'}};
  }

  if(demo){document.addEventListener('DOMContentLoaded',()=>overlay('<div style="font:800 20px Manrope,sans-serif">Configuration requise</div><p style="font-size:14px;line-height:1.5">Renseignez le fichier <b>firebase-config.js</b> (voir le README) puis rechargez la page.</p>'))}
  else{
    firebase.initializeApp(C.firebase);auth=firebase.auth();fs=firebase.firestore();
    // Connexion conservée sur l'appareil : l'e-mail n'est demandé qu'une seule fois par poste.
    auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(()=>{});
    // Copie locale des données : les ouvertures suivantes sont quasi instantanées.
    fs.enablePersistence({synchronizeTabs:true}).catch(()=>{});
    auth.onAuthStateChanged(async u=>{cur=u;
      if(!u){if(document.body)loginForm();else document.addEventListener('DOMContentLoaded',()=>loginForm());return}
      const o=document.getElementById('fbauth');if(o)o.remove();
      resolveMe({id:u.uid});
      if(isAdmin()&&window.PM_SEED&&!localStorage.getItem('pm_seeded')){(async()=>{for(const [p,v] of Object.entries(window.PM_SEED)){try{const r=fs.doc(p);if(!(await r.get()).exists)await r.set(v)}catch(e){console.warn('seed',p,e)}}try{localStorage.setItem('pm_seeded','1')}catch(e){}})()}});
  }
  const user={
    me:()=>mePromise,
    canEdit:async()=>{await mePromise;return isAdmin()},
    can:async()=>true,
    isOwner:async()=>isAdmin(),
    profiles:async ids=>{const o={};ids.forEach(i=>{o[i]={name:(cur&&i===cur.uid)?(cur.displayName||(cur.email||'').split('@')[0]):''}});return o},
    signOut:()=>auth&&auth.signOut()
  };
  const downloads={save:async({filename,data})=>{const b=new Blob([data],{type:'application/octet-stream'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=filename;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)}};
  const dbProxy={collection:p=>fs.collection(p),doc:p=>fs.doc(p)};
  window.claude={use:async n=>n==='user'?user:n==='db'?(fs?dbProxy:null):n==='downloads'?downloads:null};
})();
