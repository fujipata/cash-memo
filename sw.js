'use strict';
const CACHE='cash-memo-v1.4-20261219';
const ASSETS=['./','./index.html','./manifest.webmanifest','./apple-touch-icon-v14.png','./icon-192-v14.png','./icon-512-v14.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('cash-memo-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const req=e.request;if(req.method!=='GET'||new URL(req.url).origin!==self.location.origin||!req.url.startsWith(self.registration.scope))return;if(req.mode==='navigate'){e.respondWith(fetch(req).catch(()=>caches.match(new URL('./index.html',self.registration.scope).href)));return}e.respondWith(caches.match(req).then(c=>c||fetch(req)))});
