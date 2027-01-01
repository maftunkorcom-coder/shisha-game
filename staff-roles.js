"use strict";
(() => {
    const admin=()=>window.ShishaOnline?.serverAdmin?.()===true&&window.GAME_STATE?.isAdmin===true;
    const perms=[["chat_moderate","Chatni moderatsiya qilish"],["table_moderate","Stolni moderatsiya qilish"],["bon_grant","Bon berish"],["vip_grant","VIP berish"]];
    async function rpc(name,args={}){
        if(!admin()||!window.__SHISHA_AUTH_KEY)throw Error("Ruxsat yo‘q");
        const {data,error}=await window.sb.rpc(name,{...args,p_auth_key:window.__SHISHA_AUTH_KEY});
        if(error||data?.ok!==true)throw Error("Serverdagi mansab funksiyasi tasdiqlanmadi");
        return data;
    }
    function open(box,el,field,tile,pid){
        const status=box.appendChild(el("p","font-size:13px","Server tekshirilmoqda…"));
        const content=box.appendChild(el("div",""));
        const button=(p,title,run)=>{let b=p.appendChild(el("button",tile+";width:100%;margin:5px 0",title));b.onclick=run;return b};
        let roles=[],busy=false;
        const say=t=>status.textContent=t;
        async function load(){
            content.replaceChildren();
            try{
                const data=await rpc("jm_staff_list");
                if(!Array.isArray(data.roles))throw Error();
                roles=data.roles.filter(x=>x&&typeof x.id==="string"&&typeof x.title==="string");
                if(box.isConnected&&admin())draw();
            }catch{say("Mansab uchun server yangilanishi kerak. Huquqlar va limitlar faollashmagan.");button(content,"Qayta tekshirish",load)}
        }
        async function action(name,args){
            if(busy||!admin()||!box.isConnected)return;
            busy=true;content.inert=true;
            try{await rpc(name,args);await load();say(window.JMLang.t("Server tasdiqladi"));}
            catch(e){say(e.message);}
            finally{busy=false;content.inert=false}
        }
        function draw(){
            content.replaceChildren();
            const pick=content.appendChild(el("select",field));
            let opt=el("option","","＋ Yangi mansab");opt.value="";pick.appendChild(opt);
            for(const role of roles){let o=el("option","",role.title);o.value=role.id;pick.appendChild(o)}
            const panel=content.appendChild(el("div",""));
            function edit(){
                panel.replaceChildren();const role=roles.find(x=>x.id===pick.value);
                const title=panel.appendChild(el("input",field));title.placeholder=window.JMLang.t("Mansab nomi");title.maxLength=40;title.value=role?.title||"";
                const checks=perms.map(([id,name])=>{
                    const l=panel.appendChild(el("label","display:flex;gap:10px;padding:8px 0",name));
                    const c=el("input","width:20px;height:20px");c.type="checkbox";c.checked=role?.permissions?.includes(id)||false;l.prepend(c);return [id,c];
                });
                const num=(name,v,max)=>{panel.appendChild(el("label","",name));const n=panel.appendChild(el("input",field));n.type="number";n.min="0";n.max=String(max);n.step="1";n.value=String(v||0);return n};
                const bon=num("Bir kunda beriladigan Bon (0 = taqiqlangan)",role?.bon_daily,1000000000);
                const vip=num("Bir kunda beriladigan VIP kunlari (0 = taqiqlangan)",role?.vip_days_daily,3650);
                button(panel,"Mansabni saqlash",()=>{
                    const permissions=checks.filter(([,c])=>c.checked).map(([id])=>id);
                    const b=Number(bon.value),v=Number(vip.value);
                    if(!title.value.trim()||!Number.isSafeInteger(b)||!Number.isSafeInteger(v)||b<0||v<0||b>1e9||v>3650)return say(window.JMLang.t("Nom va limitlarni tekshiring"));
                    if(permissions.includes("bon_grant")&&!b||permissions.includes("vip_grant")&&!v)return say("Har bir berish huquqiga musbat limit kerak");
                    return action("jm_staff_save",{p_role:{id:role?.id||null,title:title.value.trim(),permissions,bon_daily:permissions.includes("bon_grant")?b:0,vip_days_daily:permissions.includes("vip_grant")?v:0}});
                });
            }
            pick.onchange=edit;edit();
            const id=content.appendChild(el("input",field));id.type="number";id.placeholder=window.JMLang.t("O‘yinchi ID");id.value=pid||"";
            const assign=content.appendChild(el("select",field));
            for(const role of [{id:"",title:"Mansabni olish"},...roles]){const o=el("option","",role.title);o.value=role.id;assign.appendChild(o)}
            button(content,"O‘yinchiga mansab berish / olish",()=>{
                const n=Number(id.value);if(!Number.isSafeInteger(n)||n<1||!confirm("ID "+n+" uchun mansab o‘zgartirilsinmi?"))return;
                return action("jm_staff_assign",{p_player_id:n,p_role_id:assign.value||null});
            });
            say("Mansablar serverdan yuklandi");
        }
        load();
    }
    window.JMStaff={open};
})();
