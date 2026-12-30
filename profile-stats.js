"use strict";
// Har bir hisob alohida. Mahalliy yozuvlar reyting yoki to'lovga asos bo'lmaydi.
window.JMStats = (() => {
    const memory = new Map();
    const keys = ['music','smile','kiss','uxaj','online','spent'];
    const n = x => Math.max(0,Math.floor(Number(x)||0));
    const state = () => window.GAME_STATE || {};
    function identity(p) {
        return n(p.pid) ? 'id-'+n(p.pid) : 'name-'+encodeURIComponent(p.name || '');
    }
    function cache(p) {
        const key = 'jm.profile.v2.'+identity(state().currentUser || {})+'.'+identity(p);
        if (!memory.has(key)) {
            let saved;
            try { saved = JSON.parse(localStorage.getItem(key)); } catch {}
            memory.set(key,{key,values:saved?.values || {},unsynced:saved?.unsynced || {},writing:{}});
        }
        return memory.get(key);
    }
    function save(c) {
        try { localStorage.setItem(c.key, JSON.stringify({values:c.values,unsynced:c.unsynced})); } catch {}
        window.scheduleSaveState?.();
    }
    function local(p,k) {
        return n(k==='uxaj' ? p.likes555 ?? p.stsMetrics?.uxaj : p.stsMetrics?.[k]);
    }
    function read(p,k,remote) {
        const c=cache(p);
        if (remote!=null && !c.writing[k] && !c.unsynced[k] && c.values[k]==null) return n(remote);
        return Math.max(n(remote),n(c.values[k]),local(p,k));
    }
    function received(p,d) {
        if (!d || (n(p.pid) && n(d.id) && n(p.pid)!==n(d.id))) return;
        const c=cache(p);
        for (const k of keys) {
            if (d[k]==null || c.writing[k]) continue;
            if (n(d[k])>=n(c.values[k])) delete c.unsynced[k];
            if (!c.unsynced[k]) c.values[k]=n(d[k]);
        }
    }
    function resolve(name) {
        const u=state().currentUser;
        if (u && (!name || name===u.name)) return u;
        return window.findPlayerRecord?.(name) || (name ? {name} : null);
    }
    async function point(name,k,hit=false) {
        const p=resolve(name);
        if (!p || !keys.includes(k)) return false;
        const c=cache(p), value=read(p,k)+1;
        c.values[k]=value;
        c.writing[k]=(c.writing[k]||0)+1;
        p.stsMetrics ||= {};
        if(k==='uxaj') p.likes555=value; else p.stsMetrics[k]=value;
        save(c);
        let ok=false;
        try {
            if(hit && window.sb && window.__SHISHA_AUTH_KEY){
                const r=await window.sb.rpc('shisha_music_hit',{p_auth_key:window.__SHISHA_AUTH_KEY,p_name:p.name});
                ok=!r.error && r.data!=null && r.data!==false;
                if(ok && Number.isFinite(r.data)) c.values[k]=Math.max(c.values[k],n(r.data));
            } else if (!hit && window.ShishaOnline?.recordStat) {
                let id=n(p.pid);
                if (!id && window.sb) {
                    const r=await window.sb.rpc('shisha_profile_stats',{p_player_id:0,p_name:p.name});
                    if(!r.error) id=n(r.data?.id);
                }
                if(id) ok=await window.ShishaOnline.recordStat(id,k);
            }
        } catch {}
        finally {
            c.writing[k]--;
            if (!ok) c.unsynced[k]=true;
            save(c);
            window.jmRefreshStats?.(p.name);
        }
        return !!ok;
    }
    function musicGift(name) {
        const dj=window.__dj;
        if(!dj || dj.table!==(Number(state().activeTable)||1) || dj.n!==name ||
           Date.now()>=(dj.until ?? (dj.t+360000))) return;
        return point(name,'music',true);
    }
    function summary(p,d={}) {
        return keys.map(k=>read(p,k,d[k]));
    }
    return {point,read,received,musicGift,summary,localOnly:p=>Object.values(cache(p).unsynced).some(Boolean)};
})();
