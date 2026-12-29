import { escapeHtml as esc, t, tHtml } from "./i18n";
import { IOS_ICONS as icon } from "./ios_redesign";
import type { GroupChatMessage } from "./types";

// Local fallback artwork. Only a palette index is derived from the account ID.
const scenes = [
  ["#296beb","#aee7ff","#ffffdf","#628fde","#2456ad","#12377e","peak"],
  ["#ff816b","#ffe6ad","#fff9d3","#f48e65","#c75154","#672e52","bay"],
  ["#6d4fc0","#ffd0cc","#ffeac3","#aa71ae","#653d90","#352569","dusk"],
  ["#ffb057","#fff1a3","#fffde9","#fa9941","#dc572f","#78313c","dunes"],
  ["#0d1b58","#77a3ed","#fff8de","#3e62b0","#222b70","#111738","moon"],
  ["#175575","#c1f8f3","#fffde2","#49869b","#255672","#15334e","peak"],
  ["#2aaba5","#e2f6ca","#fff9c9","#59b799","#13877b","#07565e","pine"],
  ["#d4749a","#ffded8","#ffedbd","#ed96a5","#b35179","#743464","peak"],
  ["#222948","#acbcf7","#b7fcf2","#2e7c98","#0c4c66","#112944","moon"],
  ["#bc603c","#ffdbad","#fff7cc","#ee9852","#c55434","#6a2a22","dusk"],
  ["#1453c3","#98daff","#fffeef","#4998ef","#1e58c5","#122f8a","bay"]
];
const artCache = new Map<number,string>();
const vectorUrl=(body:string)=>"data:image/svg+xml,"+encodeURIComponent(body);
function scene(id:number):string {
  if(artCache.has(id)) return artCache.get(id)!;
  const [sky,haze,sun,far,mid,ink,view]=scenes[id];
  const night=view==="moon";
  const sunX=view==="peak" ? 72: view==="pine" ? 62:38;
  const sea=view==="bay"||night;
  const dots=[[13,28],[32,10],[64,9],[58,31],[73,23],[84,37],[24,47],[16,38],[79,10],[52,16],[92,25],[67,46]];
  const art=vectorUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
    <defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset=".73" stop-color="${haze}"/></linearGradient>
    <linearGradient id="w" x2="0" y2="1"><stop stop-color="${haze}"/><stop offset="1" stop-color="${mid}"/></linearGradient>
    <path id="t" d="M0 0l4 11H2l5 8H4l5 9h-18l5-9h-3l5-8h-2Z"/></defs>
    <path fill="url(#s)" d="M0 0h100v100H0z"/>
    ${night ? `<g fill="${sun}">${dots.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i%2?.85:1.15}"/>`).join("")}
      <path d="M49 34a14 14 0 0 1-10-21 14 14 0 1 0 10 21Z"/></g>`
      : `<circle cx="${sunX}" cy="35" r="22" fill="${sun}" opacity=".16"/><circle cx="${sunX}" cy="35" r="14" fill="${sun}"/>
      <path d="M-4 28h39l-10-2-6-4-5 1-7-5-11 2zm71 13h47l-10-11-8 2-8-4-6 6-9 3z" fill="${sun}" opacity=".76"/>`}
    <path d="M0 50 15 42 23 47 34 42 52 54 62 44 70 48 89 32 100 38V100H0Z" fill="${far}"/>
    ${view==="peak" ? `<path fill="${mid}" d="M0 74 22 48 30 45 46 24 55 36 61 39 70 53 100 69V100H0Z"/>
    <path fill="${sun}" d="M20 52 30 43 46 21 55 34 61 38 70 53 56 43 54 47 47 39 39 49 38 40Z"/>
    <path fill="${sky}" d="M29 69 46 21 44 39 39 49 38 40 28 48 17 58Z"/>
    <path fill="${ink}" d="M0 56 30 72 48 78 86 56 100 51V100H0Z"/>
    <path fill="${haze}" d="m4 82 45-4 46 3-35 3 11 4-52-2 19-2z"/>`
    : sea ? `<path d="M0 58h100v44H0z" fill="url(#w)"/>
    <path d="M0 40 16 51 22 52 33 62H0ZM100 32 87 42 79 45 71 54 58 59h42Z" fill="${mid}"/>
    <path d="M28 60h20l-14 4 19 1-13 2-11 4 16-1-6 5-20 1 9-4-7-1 13-5-10-1 15-3Z" opacity=".85" fill="${sun}"/>
    <path fill="${ink}" d="M100 49 85 57 80 55 68 67 51 71 84 73 100 72ZM0 64 21 83 35 87 7 88 64 95 100 83V100H0Z"/>
    <g transform="translate(55 68)" fill="${sun}"><path d="M0 0V-17L-8 0ZM2 0V-10L7 0Z"/><path fill="${ink}" d="M-9 2H9L6 5H-5Z"/></g>`
    : `<path d="M0 42Q18 42 44 59T100 48V100H0Z" fill="${mid}"/><path d="M0 72Q16 83 51 66T100 60V100H0Z" fill="${ink}"/>
    ${view!=="dunes"?`<g fill="${ink}"><use href="#t" transform="translate(16 52)"/><use href="#t" transform="translate(26 35) scale(1.6)"/><use href="#t" transform="translate(38 59) scale(.75)"/><use href="#t" transform="translate(83 41) scale(.92)"/><use href="#t" transform="translate(73 46) scale(.67)"/></g>`:
    `<path d="M-4 80Q22 55 56 74T100 76V100H0Z" fill="${far}"/><path d="M0 100Q26 68 72 84T101 78V100Z" fill="${ink}"/>`}`}
    ${night ? "" : `<path d="M49 23q4 0 6 4 2-4 7-4m2-6q3 0 4 3 1-3 4-3" fill="none" stroke="${ink}" stroke-linecap="round" stroke-width="1.8"/>`}
  </svg>`);
  artCache.set(id,art);return art;
}
export const lakeArt = `<svg viewBox="0 0 460 260" preserveAspectRatio="none" aria-hidden="true" class="im-lake">
    <circle cx="342" cy="84" r="33" class="lake-sun"/>
    <g fill="currentColor"><path opacity=".23" d="M0 86 35 93 67 75 84 79 113 60 138 82 155 86 184 119 200 111 235 123 284 89 300 93 314 80 330 92 360 98 404 44 416 60 427 54 460 27V183H0Z"/>
    <path opacity=".27" d="M0 58 34 82 53 77 88 103 100 101 120 111 164 120 184 136 237 144 264 136 296 117 304 121 331 111 359 125 392 89 403 95 419 81 460 63V166H0Z"/>
    <path opacity=".42" d="M0 72 14 83 34 87 43 95 61 100 92 121 107 122 129 139 155 145 184 156 207 166H0ZM460 78 446 86 418 116 408 114 393 125 378 122 348 140 288 157 272 166H460Z"/>
    <path opacity=".52" d="M0 109 36 120 56 142 90 150 121 159 167 170 112 176 32 174 0 178ZM460 130 424 136 398 152 383 154 352 170 330 174 405 178 460 186Z"/>
    <path opacity=".23" d="M0 180 145 180 85 189 120 191 44 208 0 204ZM460 186 300 185 373 192 339 198 460 214Z"/>
    <path opacity=".6" d="M0 178Q39 180 72 195L91 200 122 216 167 229 185 253H0ZM460 186 419 192 397 207 351 216 307 246 287 260H460Z"/>
    <path opacity=".46" d="M0 196 30 202 78 234 105 242 120 260H0ZM460 214 437 219 422 232 385 240 360 260H460Z"/></g>
    <g class="lake-sun" opacity=".8"><path d="M256 177h80l-43 3h24l-59 4 28-5ZM156 193h165l-100 4 66 3-93 3 19-4-61-1 67-3ZM36 66h92l-14-2-9-6-8 2-6-6-6 1-6 4-6-1-8 5-16 1Z"/></g>
    <g fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><path d="M63 38q6 0 9 5 3-5 10-5m-36 8q4 0 6 4 2-4 6-4m20-18q3 0 5 3 2-3 5-3"/></g>
  </svg>`;
export function iosFace(key:string, avatar?:string|null, logo=""):string {
  let index = 0;
  for (const c of key) index = (index * 31 + c.charCodeAt(0)) % scenes.length;
  return `<span class="im-face"><img src="${esc(avatar || scene(index))}" alt="" draggable="false">${logo}</span>`;
}

export function iosCheck(selected:boolean):string {
  return `<span class="im-check" aria-hidden="true">${selected ? icon.check : ""}</span>`;
}

export function iosInboxNav(tab:"contacts"|"messages",keys:string[],n:number|null,filtered=false):string {
  const accounts = tab==="contacts";
  const id = accounts ? "mobile-chat-multiselect-btn" : "im-pick";
  if(n!==null) {
    const title = accounts ? n ? t("已选 {0} 个账号",n) : t("选择账号") : n ? t("已选 {0} 个会话",n) : t("选择会话");
    return `<div class="im-nav picking">
      <button id="${id}" type="button">${tHtml("取消")}</button>
      <strong aria-live="polite">${esc(title)}</strong>
      <button id="${accounts?"chat-batch-select-all":"im-all"}" type="button" ${!keys.length?"disabled":""}>${n && n===keys.length?tHtml("取消全选"):tHtml("全选")}</button>
    </div>`;
  }
  return `<div class="im-nav">
    <button id="${id}" type="button" ${!keys.length?"disabled":""}>${tHtml("多选")}</button>
    <strong>${accounts?tHtml("联系人"):tHtml("消息")}</strong>
    <div>${accounts ? `<button data-open-account-groups="all" aria-label="${tHtml("管理分组")}" type="button"><img class="im-folder-icon" src="/icons/jelly/JellyFolder.svg" alt="" draggable="false"></button>` :
      `<button id="ios-msg-filter-btn" class="${filtered?"active":""}" aria-label="${tHtml("筛选会话")}" type="button">${icon.filter}</button>`}
      <button id="${accounts?"ios-contacts-add-btn":"mobile-quick-menu-btn"}" class="im-add" aria-label="${accounts?tHtml("添加账号"):tHtml("快捷菜单")}" type="button">${icon.plus}</button>
    </div></div>`;
}

const glyph = (path:string)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
export const iosFilterActions = glyph('<path d="M10 6h11M10 12h11M10 18h11M2 5.5l1.5 1.6L6.6 4"/><circle cx="4" cy="12" r="1.7"/><circle cx="4" cy="18" r="1.7"/>');
export const iosPin = glyph('<path d="M6 3h12M8 3v6c0 3-4 3-4 6h16c0-3-4-3-4-6V3M12 15v7"/>');

export function iosSelectionBar(accounts:boolean,count:number,unread:boolean,busy=false):string {
  const button = (id:string,svg:string,label:string,enabled:boolean)=>`<button type="button" id="${id}" ${!enabled||busy?"disabled":""}>${svg}${esc(label)}</button>`;
  return `<div class="im-tools">
    ${accounts ? button("ios-batch-status-btn",iosFilterActions,t("按状态选择"),true)
      + button("chat-batch-group-btn",icon.folder,t("移至分组"),count>0)
      + button("chat-batch-delete-btn",icon.trash,t("删除账号"),count>0)
      : button("im-read",glyph('<rect x="2" y="4.5" width="20" height="15" rx="3"/><path d="m3 6 9 7 9-7"/>'),t("标为已读"),unread)
      + button("im-remove",glyph('<circle cx="12" cy="12" r="9.25"/><path d="M7.5 12h9"/>'),t("从列表移除"),count>0)}
    </div>`;
}

export function iosRowTime(ms:number):string {
  if (!ms) return "";
  const d=new Date(ms), now=new Date();
  if (d.toDateString()!==now.toDateString()) {
    now.setDate(now.getDate()-1);
    return d.toDateString()===now.toDateString()?t("昨天"):`${d.getMonth()+1}/${d.getDate()}`;
  }
  return [d.getHours(),d.getMinutes()].map(x=>String(x).padStart(2,"0")).join(":");
}

export function iosInboxRow(name:string, preview:string, time:number, face:string, attrs:string, selected?:boolean, unread=0, flag=""):string {
  const status = unread ? `<b>${unread>99?"99+":unread}</b>` : flag ? `<small class="${flag==="!"?"warn":""}">${esc(flag)}</small>` : "";
  return `<button class="im-item" type="button" ${attrs}>
    ${selected===undefined ? "" : iosCheck(selected)}${face}
    <span class="im-body">
      <span class="im-line"><strong>${esc(name)}</strong><time>${esc(iosRowTime(time))}</time></span>
      <span class="im-line"><span>${esc(preview.replaceAll("**",""))}</span>${status}</span>
    </span></button>`;
}

export function iosHistoryResults(messages:GroupChatMessage[],query:string,sender:(m:GroupChatMessage)=>string,avatar:(m:GroupChatMessage)=>string):string {
  const q=query.trim().toLowerCase();
  const highlight=(s:string,clip=false)=>{
    const i=s.toLowerCase().indexOf(q);
    if(!q || i<0) return esc(clip?s.slice(0,96):s);
    const from=clip?Math.max(0,i-9):0;
    return (from?"…":"")+esc(s.slice(from,i))+"<mark>"+esc(s.slice(i,i+q.length))+"</mark>"+esc(s.slice(i+q.length,clip?i+q.length+80:undefined));
  };
  const hits = messages.filter(m=>!q || m.content.toLowerCase().includes(q) || sender(m).toLowerCase().includes(q));
  const rows = hits.reverse().map(m=>`<button type="button" data-im-result="${esc(m.id)}" class="im-item">
    ${avatar(m)}<span class="im-body"><span class="im-line"><strong>${highlight(sender(m))}</strong><time>${esc(iosRowTime(m.createdAtMs))}</time></span>
    <span class="im-snippet">${highlight(m.content || t("[附件]"),true)}</span></span></button>`).join("");
  return `<div class="im-section" aria-live="polite">${q?tHtml("{0} 条结果",hits.length):tHtml("最近消息")}</div>${rows || `<div class="ios-empty-state">${q?tHtml("没有找到相关消息"):tHtml("暂无聊天记录")}</div>`}`;
}
