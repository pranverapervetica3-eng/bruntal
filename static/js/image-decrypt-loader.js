// Image decrypt loader (auto-generated)
(function(){
  const KEY_B64 = '/ren2LuYNU03ER061L/rPd5XcPiwFTgt/PJAuPy5GD0=';
  const ENCRYPTED_FILES = [{"original":"/favicon.ico","encrypted":"/favicon.ico.enc","mime":"image/x-icon"},{"original":"/images/miguelos.png","encrypted":"/images/miguelos.png.enc","mime":"image/png"},{"original":"/images/xyqkz.png","encrypted":"/images/xyqkz.png.enc","mime":"image/png"},{"original":"/logo192.png","encrypted":"/logo192.png.enc","mime":"image/png"},{"original":"/logo512.png","encrypted":"/logo512.png.enc","mime":"image/png"},{"original":"/static/media/dajkisa.0ea0f976567f8ecea0b5.png","encrypted":"/static/media/dajkisa.0ea0f976567f8ecea0b5.png.enc","mime":"image/png"}];
  console.log('Image decrypt loader initialized. Encrypted files:', ENCRYPTED_FILES.length);
  function b64ToBytes(b64){ try { return Uint8Array.from(atob(b64), c => c.charCodeAt(0)); } catch(e){ return new Uint8Array(); } }
  const KEY = b64ToBytes(KEY_B64);
  function decryptXor(buf){ const out = new Uint8Array(buf.byteLength); for (let i=0;i<out.length;i++) out[i] = buf[i] ^ KEY[i % KEY.length]; return out; }

  // Try multiple candidate URLs for the encrypted resource to handle different deploy bases
  async function tryFetchCandidates(candidates, mime){
    const baseEl = document.querySelector('base');
    const baseHref = baseEl ? baseEl.href : document.baseURI;
    const origin = location.origin;
    const pageBase = origin + (location.pathname.replace(//[^/]*$/,'/'));
    for (const c of candidates){
      const candidate = (c && (c.startsWith('http') || c.startsWith('blob:'))) ? c : (c && c.startsWith('/') ? origin + c : pageBase + c);
      try {
        const res = await fetch(candidate, {cache:'no-store'});
        if (!res.ok) { console.warn('Fetch failed', candidate, res.status); continue; }
        const arr = new Uint8Array(await res.arrayBuffer());
        const dec = decryptXor(arr);
        const blob = new Blob([dec], {type: mime||'application/octet-stream'});
        return URL.createObjectURL(blob);
      } catch (e) {
        console.warn('Fetch error for', candidate, e && e.message ? e.message : e);
        continue;
      }
    }
    return null;
  }

  function stripQuery(url){ return url ? url.split('?')[0] : url; }
  function filenameOf(url){ try { return stripQuery(url).split('/').pop(); } catch (e) { return url; } }

  function findMeta(url){ if(!url) return null; const clean = stripQuery(url); const name = filenameOf(clean); for(const f of ENCRYPTED_FILES){ if(clean === f.original || clean === f.encrypted) return f; if(clean.replace(/^//,'') === f.original.replace(/^//,'')) return f; if(name && f.original.split('/').pop() === name) return f; if(clean.indexOf(f.original)!==-1) return f; } return null; }

  async function fetchAndDecrypt(url, encPath, mime){
    const candidates = [];
    if (encPath) candidates.push(encPath);
    if (encPath && encPath.startsWith('/')) candidates.push(encPath.slice(1));
    if (encPath && !encPath.startsWith('/')) candidates.push('/' + encPath);
    // also try candidate relative to current path
    if (encPath) candidates.push(location.pathname.replace(//[^/]*$/,'/') + encPath.replace(/^//,''));
    // try original url as a last resort
    candidates.push(url);
    return await tryFetchCandidates(candidates, mime);
  }

  async function replaceImgs(root){ const imgs=(root||document).querySelectorAll('img[src]'); for(const img of imgs){ const src = img.getAttribute('src'); const meta = findMeta(src); if(!meta) continue; const blob = await fetchAndDecrypt(src, meta.encrypted, meta.mime); if(blob) img.src = blob; else console.warn('Could not decrypt image for', src); } }
  async function replaceLinks(root){ const links=(root||document).querySelectorAll('link[rel][href]'); for(const l of links){ const href = l.getAttribute('href'); const meta = findMeta(href); if(!meta) continue; const blob = await fetchAndDecrypt(href, meta.encrypted, meta.mime); if(blob) l.href = blob; else console.warn('Could not decrypt link href', href); } }
  async function replaceBackgrounds(root){ const els=(root||document).querySelectorAll('*'); const re = new RegExp('url\(["\']?(.*?\.(png|jpe?g|gif|webp|svg|ico|bmp))(?:\?[^)]+)?["\']?\)','i'); for(const el of els){ const style = getComputedStyle(el); if(!style) continue; const bg = style.backgroundImage || ''; const m = bg && bg.match(re); if(m && m[1]){ const meta = findMeta(m[1]); if(!meta) continue; const blob = await fetchAndDecrypt(m[1], meta.encrypted, meta.mime); if(blob) el.style.backgroundImage = 'url("'+blob+'")'; else console.warn('Could not decrypt background image for', m[1]); } } }
  const observer = new MutationObserver((records)=>{ for(const r of records){ if(r.addedNodes && r.addedNodes.length){ for(const n of r.addedNodes){ if(n.nodeType!==1) continue; replaceImgs(n); replaceBackgrounds(n); replaceLinks(n); } } } });
  document.addEventListener('DOMContentLoaded', async ()=>{ await replaceImgs(document); await replaceBackgrounds(document); await replaceLinks(document); observer.observe(document.documentElement||document.body,{ childList:true, subtree:true }); });
  if(document.readyState==='complete' || document.readyState==='interactive'){ replaceImgs(document); replaceBackgrounds(document); replaceLinks(document); observer.observe(document.documentElement||document.body,{ childList:true, subtree:true }); }
})();