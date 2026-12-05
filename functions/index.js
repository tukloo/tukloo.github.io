'use strict';
const {onCall,HttpsError}=require('firebase-functions/v2/https');
const {initializeApp}=require('firebase-admin/app');
const {getFirestore,FieldValue,Timestamp}=require('firebase-admin/firestore');
const {validStats,score}=require('./scoring');
initializeApp();const db=getFirestore();
function googleUser(request){if(!request.auth||request.auth.token.firebase?.sign_in_provider!=='google.com')throw new HttpsError('unauthenticated','Sign in with Google to record a ranked run.');return request.auth.uid;}
exports.beginRun=onCall({region:'us-central1',maxInstances:10},async request=>{
  const uid=googleUser(request),chapter=request.data?.chapter;if(!Number.isInteger(chapter)||chapter<1||chapter>10)throw new HttpsError('invalid-argument','Choose a chapter from 1 to 10.');
  const run=db.collection('runs').doc(),limit=db.doc('runLimits/'+uid);
  await db.runTransaction(async tx=>{const previous=await tx.get(limit);if(previous.exists&&Date.now()-previous.data().lastStarted.toMillis()<3000)throw new HttpsError('resource-exhausted','Wait a moment before starting another run.');tx.set(limit,{lastStarted:Timestamp.now()});tx.set(run,{uid,chapter,startedAt:Timestamp.now(),expiresAt:Timestamp.fromMillis(Date.now()+48*60*60*1000),complete:false});});
  return {runId:run.id};
});
exports.completeRun=onCall({region:'us-central1',maxInstances:10},async request=>{
  const uid=googleUser(request),data=request.data||{},runId=data.runId;if(typeof runId!=='string'||!/^[A-Za-z0-9]{20}$/.test(runId)||!validStats(data))throw new HttpsError('invalid-argument','Invalid run data.');
  const run=db.doc('runs/'+runId),bestRef=db.doc('rankedScores/'+uid),board=db.doc('leaderboard/'+uid);
  return db.runTransaction(async tx=>{
    const [runSnap,bestSnap]=await Promise.all([tx.get(run),tx.get(bestRef)]);if(!runSnap.exists||runSnap.data().uid!==uid)throw new HttpsError('permission-denied','This run belongs to another traveller.');
    const r=runSnap.data();if(r.complete)return {score:r.score,best:r.best};
    const elapsed=(Date.now()-r.startedAt.toMillis())/1000;if(elapsed<12||data.seconds>elapsed+10||Date.now()>r.expiresAt.toMillis())throw new HttpsError('failed-precondition','The run time could not be verified.');
    const result=score(data),scores=bestSnap.exists?bestSnap.data().chapters:{};scores[r.chapter]=Math.max(scores[r.chapter]||0,result);
    const name=String(request.auth.token.name||'Traveller').replace(/[\u0000-\u001f\u007f]/g,'').slice(0,32);
    tx.set(bestRef,{chapters:scores,updatedAt:FieldValue.serverTimestamp()});tx.set(board,{name,score:Object.values(scores).reduce((a,b)=>a+b,0),completed:Object.keys(scores).length,updatedAt:FieldValue.serverTimestamp()});tx.update(run,{complete:true,score:result,best:scores[r.chapter]});return {score:result,best:scores[r.chapter]};
  });
});
