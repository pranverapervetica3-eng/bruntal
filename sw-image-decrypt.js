// Image decrypt Service Worker (auto-generated)
/* global self, caches */
const KEY_B64 = '/ren2LuYNU03ER061L/rPd5XcPiwFTgt/PJAuPy5GD0=';
const ENCRYPTED_FILES = [{"original":"/favicon.ico","encrypted":"/favicon.ico.enc","mime":"image/x-icon"},{"original":"/images/miguelos.png","encrypted":"/images/miguelos.png.enc","mime":"image/png"},{"original":"/images/xyqkz.png","encrypted":"/images/xyqkz.png.enc","mime":"image/png"},{"original":"/logo192.png","encrypted":"/logo192.png.enc","mime":"image/png"},{"original":"/logo512.png","encrypted":"/logo512.png.enc","mime":"image/png"},{"original":"/static/media/dajkisa.0ea0f976567f8ecea0b5.png","encrypted":"/static/media/dajkisa.0ea0f976567f8ecea0b5.png.enc","mime":"image/png"}];
function b64ToBytes(b64){ try { return Uint8Array.from(atob(b64), c=>c.charCodeAt(0)); } catch(e) { return new Uint8Array(); } }
const KEY = b64ToBytes(KEY_B64);
function decryptXor(buf){ const out = new Uint8Array(buf.byteLength); for(let i=0;i<out.length;i++) out[i] = buf[i] ^ KEY[i % KEY.length]; return out; }
function stripQuery(url){ return url ? url.split('?')[0] : url; }
function matchEntry(url){ const u = stripQuery(url); const name = u.split('/').pop(); for(const f of ENCRYPTED_FILES){ if(u === f.original || u === f.encrypted) return f; if(u.indexOf(f.original) !== -1) return f; if(name && f.original.split('/').pop() === name) return f; } return null; }
self.addEventListener('install', (ev)=>{ self.skipWaiting(); });
self.addEventListener('activate', (ev)=>{ ev.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', (ev)=>{ try { const req = ev.request; if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return; const entry = matchEntry(new URL(req.url).pathname); if (!entry) return; ev.respondWith((async ()=>{ try { const encUrl = entry.encrypted; const r = await fetch(encUrl, {cache: 'no-store'}); if (r && r.ok) { const arr = new Uint8Array(await r.arrayBuffer()); const dec = decryptXor(arr); const headers = new Headers(r.headers); headers.set('Content-Type', entry.mime || 'application/octet-stream'); return new Response(dec, { status: 200, statusText: 'OK', headers }); } } catch (e) { } try { return await fetch(req); } catch (e) { return new Response(null, {status:502, statusText:'Bad Gateway'}); } })()); } catch (e) { } });
