'use strict';
const {onCall,HttpsError}=require('firebase-functions/v2/https');
const {initializeApp}=require('firebase-admin/app');
const {getFirestore,Timestamp}=require('firebase-admin/firestore');
const {substitute}=require('./presence.cjs');
initializeApp();
exports.substituteAbsent=onCall({region:'europe-west1',timeoutSeconds:30,maxInstances:5},async request=>{
  if(!request.auth)throw new HttpsError('unauthenticated','Authentication required');
  try{
    return await substitute(getFirestore(),request.auth.uid,request.data,Date.now,ms=>Timestamp.fromMillis(ms));
  }catch(err){
    // Avoid returning private room/hand data or internal exception details.
    console.error('substituteAbsent failed',err.code||err.name);
    throw new HttpsError('internal','Substitution failed');
  }
});

const {matchmake}=require('./matchmaking.cjs');
exports.findPublicDuel=onCall({region:'europe-west1',timeoutSeconds:15,maxInstances:5},async request=>{
  if(!request.auth)throw new HttpsError('unauthenticated','Authentication required');
  try{
    return await matchmake(getFirestore(),request.auth.uid,request.data,Date.now,ms=>Timestamp.fromMillis(ms));
  }catch(err){
    console.error('findPublicDuel failed',err.code||err.name);
    throw new HttpsError('internal','Matchmaking failed');
  }
});
