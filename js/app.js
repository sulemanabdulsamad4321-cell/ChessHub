/* ChessHub v1: a browser-local prototype. Do not store private information here. */
const STORE_KEY = "chesshub_v1";
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const emptyData = () => ({games:[],results:[],puzzles:[],photos:[],videos:[],profile:{name:"My Chess Profile",bio:"Add a short biography, your chess goals and the events you have played."}});
let data = loadData();
let currentView = "overview";
let replayGame = null;
let replayMoves = [];
let replayIndex = 0;
let replayChess = null;

function loadData(){
  try { return {...emptyData(), ...JSON.parse(localStorage.getItem(STORE_KEY) || "{}")}; }
  catch { return emptyData(); }
}
function saveData(){ localStorage.setItem(STORE_KEY, JSON.stringify(data)); renderAll(); }
function esc(value=""){ return String(value).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch])); }
function toast(message){ const el=$("#toast"); el.textContent=message; el.classList.add("show"); setTimeout(()=>el.classList.remove("show"),2200); }
function empty(message){ return `<div class="empty-state">${message}</div>`; }
function setView(view){
  currentView=view;
  $$(".view").forEach(el=>el.classList.toggle("active",el.id===`view-${view}`));
  $$(".nav-link").forEach(el=>el.classList.toggle("active",el.dataset.view===view));
  $("#page-title").textContent=({overview:"Overview",games:"My Games",results:"Tournament Results",puzzles:"Daily Puzzles",gallery:"Photo Gallery",videos:"Videos",about:"About Me"})[view]||"ChessHub";
  renderAll();
}
function renderAll(){
  $("#stat-games").textContent=data.games.length;
  $("#stat-results").textContent=data.results.length;
  $("#stat-puzzles").textContent=data.puzzles.length;
  $("#stat-media").textContent=data.photos.length+data.videos.length;
  renderRecent(); renderGames(); renderResults(); renderPuzzles(); renderGallery(); renderVideos();
  $("#about-name").textContent=data.profile.name;
  $("#about-bio").textContent=data.profile.bio;
}
function actions(type,id,extra=""){
  return `<div class="item-actions">${extra}<button class="small-btn delete" data-delete="${type}" data-id="${esc(id)}">Delete</button></div>`;
}
function renderRecent(){
  const items=[
    ...data.games.map(x=>({...x,kind:"Game",type:"game",sub:`${x.white||"White"} vs ${x.black||"Black"}`})),
    ...data.results.map(x=>({...x,kind:"Tournament",type:"result",sub:`${x.event||"Event"} · ${x.position||"Result not entered"}`})),
    ...data.puzzles.map(x=>({...x,kind:"Puzzle",type:"puzzle",sub:x.description||"Training position"}))
  ].sort((a,b)=>(b.created||0)-(a.created||0)).slice(0,5);
  $("#recent-list").innerHTML=items.length?items.map(x=>`<div class="record-row"><div><strong>${esc(x.title||x.kind)}</strong><small>${esc(x.kind)} · ${esc(x.sub)}</small></div><span class="eyebrow">${esc(x.date||"")}</span></div>`).join(""):empty("Your latest chess records will appear here. Use <b>＋ Add content</b> to get started.");
}
function renderGames(){
  $("#games-list").innerHTML=data.games.length?data.games.map(g=>`<article class="item-card"><div class="meta">${esc(g.date||"Date not entered")} · ${esc(g.result||"Result not entered")}</div><h3>${esc(g.title||"Untitled game")}</h3><p>${esc(g.white||"White")} vs ${esc(g.black||"Black")}</p><p>${esc(g.event||"")} ${g.notes?"· "+esc(g.notes):""}</p>${actions("game",g.id,`<button class="small-btn" data-replay="${esc(g.id)}">Replay game</button>`)}</article>`).join(""):empty("No games yet. Add a game and paste its PGN to enable replay.");
}
function renderResults(){
  $("#results-list").innerHTML=data.results.length?data.results.map(r=>`<div class="record-row"><div><strong>${esc(r.event||"Tournament")}</strong><small>${esc(r.date||"")} · ${esc(r.position||"Position not entered")} · Score: ${esc(r.score||"—")}</small>${r.notes?`<small>${esc(r.notes)}</small>`:""}</div>${actions("result",r.id)}</div>`).join(""):empty("No tournament results recorded yet.");
}
function renderPuzzles(){
  $("#puzzles-list").innerHTML=data.puzzles.length?data.puzzles.map(p=>`<article class="item-card"><div class="meta">${esc(p.date||"")} · ${esc(p.side||"White to move")}</div><h3>${esc(p.title||"Chess puzzle")}</h3><p>${esc(p.description||"No description")}</p>${p.fen?`<p>FEN position saved</p>`:""}${actions("puzzle",p.id,p.fen?`<button class="small-btn" data-puzzle="${esc(p.id)}">Open position</button>`:"")}</article>`).join(""):empty("No puzzles yet. Add a title, description and optional FEN position.");
}
function renderGallery(){
  $("#gallery-list").innerHTML=data.photos.length?data.photos.map(p=>`<article class="media-card"><img src="${p.src}" alt="${esc(p.title)}"><h3>${esc(p.title||"Chess photo")}</h3><p>${esc(p.caption||"")}</p>${actions("photo",p.id)}</article>`).join(""):empty("Your chess photographs will appear here.");
}
function renderVideos(){
  $("#videos-list").innerHTML=data.videos.length?data.videos.map(v=>`<article class="item-card"><div class="meta">VIDEO</div><h3>${esc(v.title||"Chess video")}</h3><p>${esc(v.description||"")}</p>${v.url?`<p><a href="${esc(v.url)}" target="_blank" rel="noopener">Open video ↗</a></p>`:""}${actions("video",v.id)}</article>`).join(""):empty("No videos yet. Add a YouTube or other video link.");
}
const field=(name,label,type="text",required=false,placeholder="",hint="")=>`<div class="field"><label for="f-${name}">${label}${required?" *":""}</label><input id="f-${name}" name="${name}" type="${type}" ${required?"required":""} placeholder="${esc(placeholder)}">${hint?`<div class="hint">${hint}</div>`:""}</div>`;
const area=(name,label,placeholder="",hint="")=>`<div class="field"><label for="f-${name}">${label}</label><textarea id="f-${name}" name="${name}" placeholder="${esc(placeholder)}"></textarea>${hint?`<div class="hint">${hint}</div>`:""}</div>`;
function openForm(type){
  const forms={
    game:{title:"Add a chess game",html:field("title","Game title","text",true,"e.g. Round 3 — Sicilian Defence")+field("white","White player","text",true,"White player")+field("black","Black player","text",true,"Black player")+field("date","Date","date")+field("result","Result","text",false,"1-0, 0-1 or ½-½")+field("event","Tournament / event")+area("notes","Notes","Opening, lessons learned, annotations…")+area("pgn","PGN notation","Paste the complete PGN here","PGN is the standard text format for chess games. A valid PGN enables replay on the board.")},
    result:{title:"Add tournament result",html:field("event","Tournament name","text",true,"Tournament name")+field("date","Date","date")+field("position","Position / achievement","text",false,"e.g. 3rd place")+field("score","Score","text",false,"e.g. 5/7")+area("notes","Notes","Location, section, memorable details…")},
    puzzle:{title:"Add a daily puzzle",html:field("title","Puzzle title","text",true,"e.g. Find the winning move")+field("date","Date","date")+field("side","Side to move","text",false,"White to move")+field("fen","FEN position","text",false,"Paste a FEN position","FEN describes the exact chess position. You can leave this blank for now.")+area("description","Puzzle description","What is the tactical idea?")+field("solution","Solution (optional)","text",false,"e.g. Nf7+")},
    photo:{title:"Add a photograph",html:field("title","Photo title","text",true,"e.g. Inter-school tournament")+field("file","Choose image","file",true,"","Image files only. Keep the first prototype images reasonably small.")+area("caption","Caption","Add a short description…")},
    video:{title:"Add a video",html:field("title","Video title","text",true,"e.g. My best tournament game")+field("url","Video URL","url",false,"https://…","Use a YouTube or other shareable video link. Large video uploads are not supported in this first version.")+area("description","Description","What is this video about?")},
    profile:{title:"Edit player profile",html:field("name","Display name","text",true,"Your chess name")+area("bio","Biography","Your chess journey, goals and achievements…")}
  };
  const config=forms[type]; if(!config)return;
  $("#content-form").dataset.type=type;
  $("#modal-title").textContent=config.title;
  $("#form-fields").innerHTML=config.html;
  if(type==="profile"){ $("#f-name").value=data.profile.name; $("#f-bio").value=data.profile.bio; }
  $("#content-dialog").showModal();
}
function fileToDataURL(file){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file);});}
$("#content-form").addEventListener("submit",async e=>{
  e.preventDefault();
  const form=e.currentTarget,type=form.dataset.type,fd=new FormData(form),v=Object.fromEntries(fd.entries());
  if(type==="profile"){data.profile={name:v.name,bio:v.bio};}
  else if(type==="photo"){
    const file=fd.get("file"); if(!file||!file.size)return toast("Choose an image first.");
    if(file.size>1500000)return toast("For this prototype, choose an image under 1.5 MB.");
    v.src=await fileToDataURL(file); delete v.file; v.id=crypto.randomUUID();v.created=Date.now();data.photos.unshift(v);
  } else {
    v.id=crypto.randomUUID();v.created=Date.now();
    const bucket=({game:"games",result:"results",puzzle:"puzzles",video:"videos"})[type];
    data[bucket].unshift(v);
  }
  saveData();$("#content-dialog").close();toast("Saved successfully.");
});
function deleteItem(type,id){
  const bucket=({game:"games",result:"results",puzzle:"puzzles",photo:"photos",video:"videos"})[type];
  if(!bucket)return;
  if(!confirm("Delete this item? This cannot be undone."))return;
  data[bucket]=data[bucket].filter(x=>x.id!==id);saveData();toast("Item deleted.");
}
function getChess(){
  const ChessConstructor = window.Chess || (typeof Chess !== "undefined" ? Chess : null);
  return ChessConstructor ? new ChessConstructor() : null;
}
function openReplay(game){
  const chess=getChess();
  if(!chess){toast("Chess.js has not loaded yet. Refresh once while online; offline cache will then be available.");return;}
  if(!game.pgn||!chess.load_pgn(game.pgn)){toast("This game has no valid PGN. Edit it by adding a valid PGN.");return;}
  replayGame=game;replayMoves=chess.history({verbose:true});replayIndex=0;
  $("#replay-title").textContent=game.title||"Game replay";
  $("#replay-dialog").showModal();renderReplay();
}
function appendChessPiece(square,piece){
  if(!piece)return;
  const names={k:"king",q:"queen",r:"rook",b:"bishop",n:"knight",p:"pawn"};
  const color=piece.color==="w"?"w":"b";
  const img=document.createElement("img");
  img.className="chess-piece-image";
  img.src=`./assets/pieces/${color}${piece.type.toUpperCase()}.svg`;
  img.alt=`${color==="w"?"White":"Black"} ${names[piece.type]}`;
  img.draggable=false;
  img.decoding="async";
  square.classList.add(color==="w"?"piece-white":"piece-black");
  square.appendChild(img);
}
function renderReplay(){
  const chess=getChess();if(!chess)return;
  chess.reset();
  for(let i=0;i<replayIndex;i++)chess.move(replayMoves[i].san);
  replayChess=chess;
  const board=$("#replay-board");board.innerHTML="";
  const rows=chess.board();
  rows.forEach((row,r)=>row.forEach((piece,c)=>{
    const sq=document.createElement("div");
    sq.className=`square ${(r+c)%2?"dark":"light"}`;
    const squareName="abcdefgh"[c]+(8-r);
    sq.title=squareName;
    sq.setAttribute("aria-label", squareName + (piece ? ` ${piece.color==="w"?"white":"black"} ${({k:"king",q:"queen",r:"rook",b:"bishop",n:"knight",p:"pawn"})[piece.type]}` : " empty"));
    appendChessPiece(sq,piece);
    board.appendChild(sq);
  }));
  $("#replay-status").textContent=replayIndex===0?"Starting position":`Move ${Math.ceil(replayIndex/2)} · ${replayIndex===replayMoves.length?"Final position":replayMoves[replayIndex-1].san}`;
  $("#replay-moves").textContent=replayMoves.length?replayMoves.map((m,i)=>`${i%2===0?Math.floor(i/2)+1+". ":""}${m.san}`).join("  "):"No moves in this PGN.";
  $("#replay-back").disabled=replayIndex===0;$("#replay-start").disabled=replayIndex===0;
  $("#replay-next").disabled=replayIndex===replayMoves.length;$("#replay-end").disabled=replayIndex===replayMoves.length;
}
function openPuzzle(id){
  const p=data.puzzles.find(x=>x.id===id);if(!p)return;
  const chess=getChess();
  if(!chess){toast("Chess.js has not loaded yet. Refresh once while online; offline cache will then be available.");return;}
  if(!p.fen||!chess.load(p.fen)){toast("This puzzle has no valid FEN position.");return;}
  replayGame={title:p.title,pgn:""};replayMoves=[];replayIndex=0;
  $("#replay-title").textContent=p.title||"Puzzle";
  $("#replay-dialog").showModal();
  const board=$("#replay-board");board.innerHTML="";
  chess.board().forEach((row,r)=>row.forEach((piece,c)=>{
    const sq=document.createElement("div");
    sq.className=`square ${(r+c)%2?"dark":"light"}`;
    appendChessPiece(sq,piece);
    board.appendChild(sq);
  }));
  $("#replay-status").textContent=p.side||"Puzzle position";
  $("#replay-moves").textContent=`${p.description||""} ${p.solution?"Solution: "+p.solution:""}`;
  ["#replay-start","#replay-back","#replay-next","#replay-end"].forEach(s=>$(s).disabled=true);
}
document.addEventListener("click",e=>{
  const nav=e.target.closest("[data-view]");if(nav){e.preventDefault();setView(nav.dataset.view);return;}
  const go=e.target.closest("[data-go]");if(go){setView(go.dataset.go);return;}
  const add=e.target.closest("[data-add]");if(add){openForm(add.dataset.add);return;}
  const del=e.target.closest("[data-delete]");if(del){deleteItem(del.dataset.delete,del.dataset.id);return;}
  const replay=e.target.closest("[data-replay]");if(replay){const g=data.games.find(x=>x.id===replay.dataset.replay);if(g)openReplay(g);return;}
  const puzzle=e.target.closest("[data-puzzle]");if(puzzle){openPuzzle(puzzle.dataset.puzzle);return;}
});
$("#add-button").addEventListener("click",()=>{
  const choice=prompt("What would you like to add?\\n1. Chess game\\n2. Tournament result\\n3. Daily puzzle\\n4. Photo\\n5. Video");
  const type=({"1":"game","2":"result","3":"puzzle","4":"photo","5":"video"})[(choice||"").trim()];
  if(type) openForm(type);
});
$("#close-dialog").addEventListener("click",()=>$("#content-dialog").close());
$("#cancel-dialog").addEventListener("click",()=>$("#content-dialog").close());
$("#edit-profile").addEventListener("click",()=>openForm("profile"));
$("#close-replay").addEventListener("click",()=>$("#replay-dialog").close());
$("#replay-start").addEventListener("click",()=>{replayIndex=0;renderReplay();});
$("#replay-back").addEventListener("click",()=>{replayIndex=Math.max(0,replayIndex-1);renderReplay();});
$("#replay-next").addEventListener("click",()=>{replayIndex=Math.min(replayMoves.length,replayIndex+1);renderReplay();});
$("#replay-end").addEventListener("click",()=>{replayIndex=replayMoves.length;renderReplay();});
renderAll();


// Register offline cache. The first successful online visit downloads and caches
// the chess rules library; subsequent visits on this same origin can replay offline.
if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js").catch(err => {
      console.warn("ChessHub offline cache could not be registered:", err);
    });
  });
}
window.addEventListener("online", () => toast("Connection restored."));
window.addEventListener("offline", () => toast("Offline mode: cached features remain available."));
