(() => {
    const LIMIT=420000;
    let away=0, timer, leaving, expired=false, paused=document.hidden;
    const key=()=> "jm.room.v11."+String(window.Telegram?.WebApp?.initDataUnsafe?.user?.id||window.GAME_STATE?.currentUser?.pid||"local");
    function forget(){try{localStorage.removeItem(key())}catch{}}
    function save(){
        if(expired)return;
        try{
            const state=window.GAME_STATE;
            if(!state?.activeTable||!window.jmDecor)return;
            localStorage.setItem(key(),JSON.stringify({room:Number(state.activeTable),time:away||Date.now(),items:window.jmDecor.snapshot(),receipts:window.jmDecor.receipts()}));
        }catch{forget()}
    }
    function restore(room){
        try{
            const saved=JSON.parse(localStorage.getItem(key()));
            if(!saved||saved.room!==Number(room)||Date.now()-saved.time>=LIMIT){forget();return}
            window.jmDecor?.restore(saved.items);window.jmDecor?.replay(saved.receipts);
        }catch{forget()}
    }
    function expire(){
        if(!away||expired)return;
        const left=away+LIMIT-Date.now();
        if(left>0){timer=setTimeout(expire,left);return}
        expired=true;forget();
        window.JMChat?.resetVisual();window.__clearGiftDecor?.();
        if(window.ShishaOnline?.isConnected())leaving=Promise.resolve(window.ShishaOnline.leave()).catch(()=>{});
    }
    function hide(){
        paused=true;
        if(away)return;
        away=Date.now();save();timer=setTimeout(expire,LIMIT);
    }
    function show(){
        if(document.hidden)return;
        paused=false;
        if(!away)return;
        clearTimeout(timer);
        if(Date.now()-away>=LIMIT)expire();
        away=0;
        if(expired){
            const reload=()=>location.reload();
            Promise.race([leaving,new Promise(ok=>setTimeout(ok,3000))]).then(reload);
            return;
        }
        window.jmDecor?.sync();
        window.dispatchEvent(new Event("jm-return"));
    }
    let write;
    function dirty(){if(!write)write=setTimeout(()=>{write=0;if(away)save()},600)}
    function recent(){try{
 const s=JSON.parse(localStorage.getItem(key()));
 if(s&&Date.now()-s.time>=0&&Date.now()-s.time<LIMIT&&Number.isInteger(s.room)&&s.room>0&&s.room<=600)return s.room;
 }catch{}return 0}
 window.JMRoom={recent,dirty,save,restore,forget,get paused(){return paused||expired||document.hidden}};
    document.addEventListener("visibilitychange",()=>document.hidden?hide():show());
    window.addEventListener("pagehide",hide);
    window.addEventListener("pageshow",show);
    const tg=window.Telegram?.WebApp;
    tg?.onEvent?.("deactivated",hide);tg?.onEvent?.("activated",show);
    if(paused)hide();
})();
