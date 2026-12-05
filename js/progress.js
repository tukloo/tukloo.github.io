(() => {
  const VERSION=2,KEY='tukloo-progress-v2',GUEST='tukloo-guest-v2';
  const fresh=()=>({version:VERSION,chapters:{},lastChapter:1});
  const read=k=>{try{return JSON.parse(localStorage.getItem(k));}catch{return null;}};
  let storageOK=true;
  const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true;}catch{storageOK=false;return false;}};
  const valid=v=>v&&v.version===VERSION&&v.chapters&&typeof v.chapters==='object';
  const clean=v=>valid(v)?v:fresh();
  let user=null,state=clean(read(GUEST)),cloud=null,syncing=false,pending=false,status='local',boardError=false;
  const listeners=new Set();let timer,authReady;
  function emit(){listeners.forEach(fn=>fn());}
  function merge(a,b){const out=fresh();for(let i=1;i<=10;i++){const x=a.chapters?.[i],y=b.chapters?.[i];if(!x&&!y)continue;const newer=(x?.updatedAt||0)>(y?.updatedAt||0)?x:y;out.chapters[i]={...newer,best:Math.max(x?.best||0,y?.best||0),completed:!!(x?.completed||y?.completed),rankedBest:Math.max(x?.rankedBest||0,y?.rankedBest||0)};}out.lastChapter=(a.lastChapter||1);return out;}
  function persist(){write(user?KEY+'-'+user.uid:GUEST,state);emit();}
  function queue(){if(!cloud||!user)return;pending=true;status='pending';clearTimeout(timer);timer=setTimeout(sync,500);emit();}
  async function sync(){
    if(syncing||!cloud||!user)return;syncing=true;pending=false;const uid=user.uid,local=structuredClone(state);status='syncing';emit();
    try{const ref=cloud.db.doc(cloud.store,'players',uid);const merged=await cloud.db.runTransaction(cloud.store,async tx=>{const snap=await tx.get(ref);const result=merge(local,clean(snap.exists()?snap.data().progress:null));tx.set(ref,{progress:result,updatedAt:cloud.db.serverTimestamp()});return result;});if(user?.uid===uid){state=merge(state,merged);persist();status='synced';}}
    catch(e){status='offline';console.warn('Tukloo cloud save:',e.code||e.message);}
    finally{syncing=false;emit();if(pending&&user?.uid===uid)queue();}
  }
  const P=Tukloo.progress={
    get state(){return state;},get user(){return user;},get configured(){return !!window.TUKLOO_FIREBASE_CONFIG?.projectId;},get status(){return storageOK?status:'storage-unavailable';},get boardError(){return boardError;},
    on(fn){listeners.add(fn);return()=>listeners.delete(fn);},
    chapter(id){return state.chapters[id]||{};},
    save(id,snapshot){state.lastChapter=id;state.chapters[id]={...P.chapter(id),snapshot,updatedAt:Date.now()};persist();queue();},
    async beginRun(id){await authReady;if(!cloud||!user)return null;try{return(await cloud.fn.httpsCallable(cloud.functions,'beginRun')({chapter:id})).data.runId;}catch(e){console.warn('Ranked run unavailable:',e.code);return null;}},
    async finish(id,stats,runId){const owner=user?.uid;const score=P.score(stats),old=P.chapter(id);state.chapters[id]={...old,completed:true,best:Math.max(old.best||0,score),snapshot:null,updatedAt:Date.now()};state.lastChapter=Math.min(10,id+1);persist();queue();if(cloud&&user&&runId){try{const result=(await cloud.fn.httpsCallable(cloud.functions,'completeRun')({runId,...stats})).data;if(user?.uid===owner){state.chapters[id].rankedBest=result.best;persist();queue();}return {score,ranked:true};}catch(e){console.warn('Score submission:',e.code);return {score,ranked:false};}}return {score,ranked:false};},
    score({seconds=0,deaths=0,memories=0}){return Math.max(1000,2000+Math.min(3,memories)*250+Math.max(0,1000-Math.floor(seconds)*2)-Math.max(0,deaths)*75);},
    async signIn(){if(!P.configured)throw new Error('Firebase is not connected yet. You can play every chapter now; Google saves and global rankings can be connected later.');await authReady;if(!cloud)throw new Error('Cloud connection unavailable. Check your connection and Firebase configuration.');await cloud.auth.signInWithPopup(cloud.session,new cloud.auth.GoogleAuthProvider());},
    async signOut(){await authReady;if(cloud)await cloud.auth.signOut(cloud.session);},
    async board(){boardError=false;await authReady;if(cloud){try{const q=cloud.db.query(cloud.db.collection(cloud.store,'leaderboard'),cloud.db.orderBy('score','desc'),cloud.db.limit(5));const s=await cloud.db.getDocs(q);return {global:true,rows:s.docs.map(d=>d.data())};}catch(e){boardError=true;console.warn('Leaderboard unavailable:',e.code);}}
      const score=Object.values(state.chapters).reduce((a,c)=>a+(c.best||0),0),completed=Object.values(state.chapters).filter(c=>c.completed).length;return {global:false,rows:score?[{name:user?.displayName||'You · Guest traveller',score,completed}]:[]};},
    flush(){if(pending)sync();},
    merge
  };
  authReady=(async()=>{
    if(!P.configured)return;
    try{
      const base='https://www.gstatic.com/firebasejs/13.4.0/';const [app,auth,db,fn]=await Promise.all(['app','auth','firestore','functions'].map(n=>import(base+'firebase-'+n+'.js')));
      const instance=app.initializeApp(window.TUKLOO_FIREBASE_CONFIG);cloud={auth,db,fn,session:auth.getAuth(instance),store:db.getFirestore(instance),functions:fn.getFunctions(instance,window.TUKLOO_FIREBASE_CONFIG.functionsRegion||'us-central1')};
      await new Promise(resolve=>{let first=true;auth.onAuthStateChanged(cloud.session,async next=>{
        // Pause and save the old account before changing the active save namespace.
        window.dispatchEvent(new Event('tukloo-account-changing'));clearTimeout(timer);pending=false;
        const guest=clean(read(GUEST));user=next;state=next?merge(clean(read(KEY+'-'+next.uid)),guest):guest;status=next?'pending':'local';persist();
        if(next)await sync();emit();if(first){first=false;resolve();}
      });});
    }catch(e){cloud=null;status='offline';console.warn('Firebase initialization:',e.code||e.message);emit();}
  })();
  addEventListener('online',()=>{if(user)queue();});addEventListener('pagehide',()=>P.flush());
})();
