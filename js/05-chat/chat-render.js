"use strict";
// === Chat qatorlarini chizish va incremental append ===
        function buildChatRowElement(msg) {
            const maxLen = Math.max(10, Number(GAME_CONFIG.chatMaxLength) || 100);
            const row = document.createElement("div");
            if (msg.isSystem) {
                row.className = "chat-row-card chat-row-sys";
                row.innerHTML = `
                    <div class="w-8 h-8 rounded-md bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center text-base flex-shrink-0 border border-pink-300/50">🍾</div>
                    <div class="chat-row-divider"></div>
                    <div class="chat-row-body font-bold text-pink-100">${escapeHtml(String(msg.text || "").slice(0, maxLen + 40))}</div>
                `;
                return row;
            }
            const senderRec = findPlayerRecord(msg.sender);
            const safeSender = escapeHtml(msg.sender);
            const safeTarget = msg.target ? escapeHtml(msg.target) : "";
            const safeColor = safeGradientClass((senderRec && senderRec.color) || msg.color);
            const safeEmoji = escapeHtml((senderRec && senderRec.emoji) || msg.emoji || "🙂");
            const activeNickKey = senderRec ? syncNickFrameExpiry(senderRec) : "none";
            const nickFrameCls = getNickFrameCssClass(activeNickKey);
            const nickObj = senderRec ? getNickFrameByKey(activeNickKey) : null;
            const nickBadge = (nickObj && nickObj.badge) ? `${escapeHtml(nickObj.badge)} ` : "";
            const fObj = senderRec ? getTableFrameByKey(senderRec.tableFrame || "none") : null;
            const avatarFrameCls = fObj ? `${fObj.cls} ${fObj.anim || ""}` : "border border-white/40";
            const avatarMedia = (senderRec && senderRec.customAvatar && isSafeImageSrc(senderRec.customAvatar))
                ? `<img src="${escapeHtml(senderRec.customAvatar)}" alt="${safeSender}" loading="lazy" decoding="async" class="w-full h-full object-cover" />`
                : safeEmoji;
            const targetBadge = safeTarget
                ? `<span class="text-pink-300 font-extrabold text-[10px]">→</span><button type="button" data-action="reply-player" data-name="${safeTarget}" class="px-1.5 py-[1px] rounded bg-cyan-500/20 border border-cyan-300/45 text-cyan-100 text-[9.5px] font-bold truncate max-w-[78px]">${safeTarget}</button>`
                : "";

            row.className = "chat-row-card";
            row.innerHTML = `
                <button type="button" data-action="open-profile" data-name="${safeSender}" class="relative w-8 h-8 rounded-md overflow-hidden bg-gradient-to-br ${safeColor} ${escapeHtml(avatarFrameCls)} flex items-center justify-center text-lg flex-shrink-0 active:scale-95 transition" title="${safeSender} profilini ko'rish">
                    ${avatarMedia}
                </button>
                <div class="chat-row-divider"></div>
                <div class="chat-row-body">
                    <button type="button" data-action="reply-player" data-name="${safeSender}" class="${escapeHtml(nickFrameCls)} truncate max-w-[92px] active:scale-95 transition">
                        <span class="truncate">${nickBadge}${safeSender}</span>
                    </button>
                    ${targetBadge}
                    <span class="text-slate-100 break-words">${escapeHtml(String(msg.text || "").slice(0, maxLen))}</span>
                </div>
            `;
            return row;
        }

        function renderChat() {
            const list = document.getElementById("chat-list");
            if (!list) return;
            const frag = document.createDocumentFragment();
            chatMessages.forEach(msg => {
                if (!msg.isSystem) {
                    const rec = findPlayerRecord(msg.sender);
                    if (rec && rec.isBlocked) return;
                }
                frag.appendChild(buildChatRowElement(msg));
            });
            list.innerHTML = "";
            list.appendChild(frag);
            list.scrollTop = list.scrollHeight;
        }

        function resetChatOnEmptyTable() {
            chatMessages = [];
            const list = document.getElementById("chat-list");
            if (list) list.innerHTML = "";
            showToast("Stolda odam qolmadi — chat tozalandi");
        }

        function addChatMessage(msg) {
            const maxHist = Math.max(8, Math.min(100, Number(GAME_CONFIG.chatHistoryMax) || 24));
            chatMessages.push(msg);
            const list = document.getElementById("chat-list");
            if (chatMessages.length > maxHist) {
                chatMessages = chatMessages.slice(-maxHist);
                if (list) {
                    while (list.children.length >= maxHist && list.firstChild) list.removeChild(list.firstChild);
                }
            }
            if (list) {
                const blocked = !msg.isSystem && (() => { const r = findPlayerRecord(msg.sender); return r && r.isBlocked; })();
                if (!blocked) {
                    list.appendChild(buildChatRowElement(msg));
                    list.scrollTop = list.scrollHeight;
                }
            }
        }

        function replyToPlayer(name) {
            const input = document.getElementById("chat-input");
            if (!input) return;
            input.value = `@${String(name ?? "")} `;
            input.focus();
        }

