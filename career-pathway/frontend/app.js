"use strict";
// The original student search contract stays intact. Catalog, profiles and
// local collections are additive views over the existing FastAPI/SQLite system.
const $ = s => document.querySelector(s);
const form = $("#search"), input = $("#interests"), status = $("#status"), results = $("#results"), submit = $("#submit");
const icons = {
  compass:'<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  columns:'<rect x="3" y="4" width="7" height="16" rx="1.5"/><rect x="14" y="4" width="7" height="16" rx="1.5"/>',
  route:'<circle cx="5" cy="5" r="2.5"/><circle cx="19" cy="19" r="2.5"/><path d="M7.5 5h8a4 4 0 0 1 0 8h-7a3 3 0 0 0 0 6h8"/>',
  bookmark:'<path d="M6 4h12v16l-6-4-6 4z"/>',
  shield:'<path d="M12 2 4 5v6c0 5 3 8 8 11 5-3 8-6 8-11V5z"/><path d="m8.5 12 2.2 2.2 4.8-5"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10h.01"/>',
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>',
  arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
  spark:'<path d="m12 3 2.3 6.7L21 12l-6.7 2.3L12 21l-2.3-6.7L3 12l6.7-2.3L12 3Z"/>',
  code:'<path d="m8 6-6 6 6 6M16 6l6 6-6 6M14 3l-4 18"/>',
  cloud:'<path d="M6 18a4.5 4.5 0 1 1 1.1-8.9 6 6 0 0 1 11.5 1.4A3.8 3.8 0 1 1 19 18Z"/>',
  chart:'<path d="M3 4v17h18M7 16v-5m5 5V7m5 9V9"/>',
  monitor:'<rect x="3" y="3" width="18" height="13" rx="2"/><path d="M12 16v5m-5 0h10"/>',
  network:'<rect x="9" y="2" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="16" y="16" width="6" height="6" rx="1"/><path d="M12 8v4m-7 4v-4h14v4"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v6l4 2"/>',
  external:'<path d="M13 4h7v7m0-7-9 9m8 0v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h6"/>',
  menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',x:'<path d="m6 6 12 12M18 6 6 18"/>',
  check:'<path d="m4 12 5 5L20 6"/>',book:'<path d="M3 5c4-2 7 0 9 2 2-2 5-4 9-2v14c-4-2-7 0-9 2-2-2-5-4-9-2zM12 7v14"/>',
  back:'<path d="M20 12H5m6-6-6 6 6 6"/>',plus:'<path d="M12 5v14M5 12h14"/>'
};
function icon(name) {
  const span = document.createElement("span");
  span.dataset.icon = name;
  span.innerHTML = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">'+(icons[name]||icons.compass)+'</svg>';
  return span;
}
function initializeIcons(root=document) {
  root.querySelectorAll("[data-icon]:empty").forEach(s=>s.replaceWith(icon(s.dataset.icon)));
}
function el(tag,cls="",content="") {
  const node=document.createElement(tag);
  if(cls) node.className=cls;
  if(content) node.textContent=content;
  return node;
}
function btn(label,cls,fn,ico) {
  const node=el("button",cls,label);
  node.type="button";
  if(ico) node.append(icon(ico));
  node.addEventListener("click",fn);
  return node;
}
function link(label,href,cls="text-link",ico="arrow") {
  const node=el("a",cls,label);node.href=href;if(ico)node.append(icon(ico));return node;
}
function readLocal(key,fallback) {
  try { return JSON.parse(localStorage.getItem("pathways:"+key)) ?? fallback; } catch { return fallback; }
}
function writeLocal(key,value) {
  try { localStorage.setItem("pathways:"+key,JSON.stringify(value)); return true; }
  catch { notify("Browser storage is unavailable. Changes will last for this session.");return false; }
}
function listState(kind) {
  const v=readLocal(kind,[]);
  return Array.isArray(v) ? [...new Set(v.filter(x=>typeof x==="string"))] : [];
}
const state={catalog:[],loaded:false,error:false,saved:listState("saved"),compare:listState("compare").slice(0,3),progress:readLocal("progress",{}),details:new Map(),page:"discover",version:0};
if(!state.progress || typeof state.progress!=="object" || Array.isArray(state.progress))state.progress={};
const identity={
  "PW-SOFTWARE":{name:"Software Developer",category:"Development",icon:"code",fg:"#4b75b4",bg:"#e7eef9",order:0},
  "PW-SOC":{name:"SOC Analyst",category:"Cybersecurity",icon:"shield",fg:"#8a64aa",bg:"#f0e9f8",order:1},
  "PW-DATA":{name:"Data Analyst",category:"Data & Analytics",icon:"chart",fg:"#367d64",bg:"#e3f3e9",order:2},
  "PW-CLOUD":{name:"Cloud Engineer",category:"Infrastructure",icon:"cloud",fg:"#4881a7",bg:"#e4f0f8",order:3},
  "PW-SUPPORT":{name:"IT Support Specialist",category:"IT Operations",icon:"monitor",fg:"#a87331",bg:"#faefdd",order:4},
  "PW-NETWORK":{name:"Network Administrator",category:"Networking",icon:"network",fg:"#6275a6",bg:"#e8edf7",order:5}
};
const meta = item => identity[item.id]||{name:item.title,category:"IT Careers",icon:"compass",fg:"#367d64",bg:"#e3f3e9",order:99};
const published = () => state.catalog.filter(c=>c.status==="published");
const itemFor = id => state.catalog.find(c=>c.id===id);
const isPublished = id => itemFor(id)?.status==="published";
const profileURL=id=>"#career/"+encodeURIComponent(id);
let toastTimer;
function notify(message){const toast=$("#toast");toast.textContent=message;toast.classList.add("visible");clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove("visible"),3000);}
async function request(url){
  const r=await fetch(url,{headers:{Accept:"application/json"},cache:"no-store",signal:AbortSignal.timeout(12000)});
  if(!r.ok)throw new Error("Request unavailable");return r.json();
}
// Preserved HTTPS/BLS citation validation from the original student search.
function validSource(source) {
  if (!source||typeof source.title!=="string"||!source.title.trim()||typeof source.url!=="string") throw new Error("Missing citation");
  const url=new URL(source.url);
  if(url.protocol!=="https:"||url.username||url.password||!(url.hostname==="bls.gov"||url.hostname.endsWith(".bls.gov")))throw new Error("Unapproved source URL");
  return {...source,url:url.href};
}
function normalize(payload) {
  if(!payload||!Array.isArray(payload.matches))throw new Error("Unexpected response shape");
  return payload.matches.slice(0,3).map(m=>{
    if(!m||typeof m.title!=="string"||!m.title.trim()||typeof m.reason!=="string"||!m.reason.trim()||!Array.isArray(m.sources)||!m.sources.length)throw new Error("Missing result fields");
    return {id:typeof m.id==="string"?m.id:null,title:m.title,reason:m.reason,sources:m.sources.map(validSource)};
  });
}
function sourceList(sources) {
  const ul=el("ul","source-list");
  const seen=new Set();
  sources.map(validSource).forEach(s=>{
    if(seen.has(s.url))return;seen.add(s.url);
    const li=el("li"),a=link(s.title,s.url,"","external");
    a.target="_blank";a.rel="noopener noreferrer";a.setAttribute("aria-label",s.title+" (opens in a new tab)");li.append(a);ul.append(li);
  });return ul;
}
function clean(text) {
  return String(text||"").replace(/\s*\[[A-Z0-9-]+\]/g,"").replace(/\*\*/g,"").replace(/^(Author's (?:experience|judgment), not a sourced fact:\s*)+/,"").trim();
}
function careerIcon(c){const m=meta(c),node=el("span","career-icon");node.style.background=m.bg;node.style.color=m.fg;node.append(icon(m.icon));return node;}
function updateCounts() {
  $("#saved-count").textContent=state.saved.filter(isPublished).length||"";
  $("#compare-count").textContent=state.compare.filter(isPublished).length||"";
}
function actionButton(item,kind) {
  const active=state[kind].includes(item.id),label=kind==="saved"?(active?"Remove saved career":"Save career"):(active?"Remove from comparison":"Add to comparison");
  const b=btn("", "icon-button"+(active?" active":""),()=>toggle(item.id,kind),kind==="saved"?"bookmark":"columns");
  b.title=label;b.setAttribute("aria-label",label+": "+meta(item).name);b.setAttribute("aria-pressed",String(active));b.dataset.action=kind;b.dataset.id=item.id;return b;
}
function refreshActions(){
  document.querySelectorAll("[data-action][data-id]").forEach(b=>{
    const on=state[b.dataset.action].includes(b.dataset.id);
    b.classList.toggle("active",on);b.setAttribute("aria-pressed",String(on));
    const item=itemFor(b.dataset.id);
    const label=b.dataset.action==="saved"?(on?"Remove saved career":"Save career"):(on?"Remove from comparison":"Add to comparison");
    b.title=label;b.setAttribute("aria-label",label+": "+(item?meta(item).name:b.dataset.id));
  });updateCounts();
}
function toggle(id,kind){
  if(!isPublished(id)){notify("Only published careers can be added.");return;}
  const arr=state[kind];
  if(arr.includes(id))state[kind]=arr.filter(x=>x!==id);
  else {if(kind==="compare"&&arr.filter(isPublished).length>=3){notify("You can compare up to three careers.");return;}state[kind]=[...arr.filter(isPublished),id];}
  writeLocal(kind,state[kind]);refreshActions();
  if(state.page==="saved")renderSaved();
  if(state.page==="compare")renderCompare();
  if(state.page==="prepare")renderPrepare();
  notify(state[kind].includes(id)?(kind==="saved"?"Career saved":"Added to comparison"):(kind==="saved"?"Career removed":"Removed from comparison"));
}
function empty(title,desc,cta,href,ico="compass"){
  const node=el("div","empty-card"),mark=el("span","career-icon");mark.append(icon(ico));
  node.append(mark,el("h3","",title),el("p","",desc));if(cta)node.append(link(cta,href,"secondary"));return node;
}
function card(c,match=null){
  const m=meta(c),available=c.status==="published",node=el(match?"article":"div","career-card"+(!available?" pending":"")+(match?" result-card":""));
  node.style.setProperty("--career-color",m.fg);
  const top=el("div","card-top");top.append(careerIcon(c),el("span","category-name",m.category));
  if(available&&c.id)top.append(actionButton(c,"saved"));
  const title=el("h3","",match?match.title:m.name);
  node.append(top,title);
  if(match){node.append(el("p","reason","Why it fits: "+match.reason));node.append(sourceList(match.sources));}
  else if(available)node.append(el("p","summary",clean(c.summary)||"Explore reviewed responsibilities, skills, education and sources."));
  else node.append(el("p","","Career research is awaiting independent review."));
  const bottom=el("div","card-bottom");
  if(available&&c.id){bottom.append(link("Explore career",profileURL(c.id)),actionButton(c,"compare"));}
  else if(match){bottom.append(el("span","muted","Source-backed suggestion"));}
  else {const mark=el("span","pending-status","In review");mark.prepend(icon("clock"));bottom.append(mark);}
  node.append(bottom);return node;
}
function render(matches){
  for(const match of matches){
    const found=match.id?itemFor(match.id):published().find(c=>c.title===match.title);
    const c=found?.status==="published"?found:{id:null,title:match.title,status:"published"};
    results.append(card(c,match));
  }
}
form.addEventListener("submit",async event=>{
  event.preventDefault();if(submit.disabled)return;
  const query=input.value.trim();results.replaceChildren();
  if(!query){status.textContent="Enter at least one interest before searching.";input.focus();return;}
  submit.disabled=true;status.textContent="Searching pathways…";
  try{
    const matches=normalize(await request("/api/match?"+new URLSearchParams({q:query})));
    render(matches);
    status.textContent=matches.length?matches.length+" suggested "+(matches.length===1?"pathway.":"pathways."):"No matching pathways found. Try different interests or browse careers.";
  }catch{status.textContent="Search is unavailable or the response could not be verified. Please try again later.";}
  finally{submit.disabled=false;}
});
document.querySelectorAll("[data-query]").forEach(b=>b.addEventListener("click",()=>{input.value=b.dataset.query;form.requestSubmit();}));
input.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();form.requestSubmit();}});
async function loadCatalog(){
  try{
    const payload=await request("/api/catalog");
    if(!Array.isArray(payload))throw new Error("Unexpected catalog");
    state.catalog=payload.filter(c=>c&&typeof c.id==="string"&&typeof c.title==="string"&&["draft","approved","published"].includes(c.status)).sort((a,b)=>meta(a).order-meta(b).order||a.title.localeCompare(b.title));
    state.loaded=true;state.error=false;
    const categories=[...new Set(state.catalog.map(c=>meta(c).category))].sort();
    const select=$("#category");select.replaceChildren(new Option("All categories",""),...categories.map(c=>new Option(c,c)));
    updateCounts();renderDirectory();renderPage();
  }catch{
    state.error=true;state.loaded=true;renderDirectory();renderPage();
  }
}
function renderDirectory(){
  const home=$("#featured"),catalog=$("#catalog");home.replaceChildren();catalog.replaceChildren();
  if(!state.loaded){home.append(el("p","muted","Loading career directory…"));return;}
  if(state.error){const failure=()=>{const e=empty("Career directory unavailable","The catalog could not be loaded. Search may still be available.");e.append(btn("Retry","secondary",loadCatalog));return e;};home.append(failure());catalog.append(failure());return;}
  if(!state.catalog.length)home.append(empty("No career records yet","The content catalog has not been imported."));
  else state.catalog.slice(0,6).forEach(c=>home.append(card(c)));
  const q=$("#catalog-search").value.trim().toLowerCase(),category=$("#category").value,availability=$("#availability").value;
  const filtered=state.catalog.filter(c=>(!q||[c.title,meta(c).name,meta(c).category,c.tags||""].join(" ").toLowerCase().includes(q))&&(!category||meta(c).category===category)&&(!availability||(availability==="published"?c.status==="published":c.status!=="published")));
  $("#catalog-status").textContent=filtered.length+" "+(filtered.length===1?"pathway":"pathways")+" shown · "+filtered.filter(c=>c.status==="published").length+" published";
  if(!filtered.length)catalog.append(empty("No careers found","Try another search or change the filters."));
  else filtered.forEach(c=>catalog.append(card(c)));
}
["#catalog-search","#category","#availability"].forEach(s=>$(s).addEventListener(s==="#catalog-search"?"input":"change",renderDirectory));
async function getDetail(id){
  if(state.details.has(id))return state.details.get(id);
  if(!isPublished(id))throw new Error("Not published");
  const d=await request("/api/pathways/"+encodeURIComponent(id));
  if(d.id!==id||d.status!=="published"||!Array.isArray(d.sections))throw new Error("Unexpected profile");
  d.sections.forEach(s=>{if(typeof s.heading!=="string"||typeof s.text!=="string"||!Array.isArray(s.sources))throw new Error("Unexpected section");s.sources=s.sources.map(validSource);});
  state.details.set(id,d);return d;
}
function profileSection(s){
  const section=el("section","profile-section");section.append(el("h2","",s.heading));
  if(s.kind==="judgment")section.append(el("span","editorial-label","Team perspective · not a sourced fact"));
  section.append(el("p","",clean(s.text)));
  if(s.sources.length)section.append(sourceList(s.sources));return section;
}
async function renderProfile(id,version){
  const root=$("#profile");root.replaceChildren(link("Back to careers","#explore","text-link profile-top","back"));
  if(!state.loaded){root.append(el("p","muted","Loading pathway…"));return;}
  if(!isPublished(id)){root.append(empty("This career is not published","Only reviewed, published career profiles are available.","Explore careers","#explore"));return;}
  try{
    const d=await getDetail(id);if(version!==state.version)return;
    const c=itemFor(id),m=meta(c),header=el("div","profile-header");
    const heading=el("div","profile-heading");heading.append(el("span","category-name",m.category),el("h1","",d.title),el("p","", "Written by "+d.author+" · Reviewed by "+d.reviewer));
    const tags=el("div","tag-list");(d.tags||"").split(",").filter(Boolean).forEach(t=>tags.append(el("span","tag",t.trim())));heading.append(tags);
    const actions=el("div","profile-actions");actions.append(actionButton(c,"saved"),actionButton(c,"compare"),link("Compare careers","#compare","secondary","columns"),link("View my roadmap","#prepare","secondary","route"));heading.append(actions);
    header.append(careerIcon(c),heading);root.append(header);
    const grid=el("div","profile-grid"),left=el("div"),right=el("div");
    d.sections.forEach(s=>left.append(profileSection(s)));
    const sources=el("section","profile-section");sources.append(el("h2","","Original sources"),el("p","","Open the underlying occupational information to verify claims. Related occupations may not exactly match a career title."));
    sources.append(sourceList(d.sections.flatMap(s=>s.sources)));right.append(sources);
    const next=el("section","profile-section");next.append(el("h2","","Next step"),el("p","","Save this career, compare it with other published pathways, or start a research checklist."),btn("Save career","secondary",()=>{if(!state.saved.includes(id))toggle(id,"saved");else notify("Already saved");},"bookmark"),link("Open roadmap","#prepare","text-link"));right.append(next);
    grid.append(left,right);root.append(grid);
  }catch{if(version===state.version)root.append(empty("Could not open the career profile","Try again from the directory.","Explore careers","#explore"));}
}
function renderSaved(){
  const root=$("#saved-view");root.replaceChildren();
  const items=published().filter(c=>state.saved.includes(c.id));
  if(!items.length)root.append(empty("Your collection is empty","Bookmark a published pathway to keep it here.","Explore careers","#explore","bookmark"));
  else items.forEach(c=>root.append(card(c)));
}
function relevantSections(d,pattern){return d.sections.filter(s=>pattern.test(s.heading));}
async function renderCompare(){
  const token=++compareBuild;
  const root=$("#compare-view");root.replaceChildren();
  const items=published(),selected=items.filter(c=>state.compare.includes(c.id));
  const picker=el("div","compare-select"),select=el("select");select.setAttribute("aria-label","Choose a career to compare");
  select.append(new Option("Select a published career…",""),...items.filter(c=>!state.compare.includes(c.id)).map(c=>new Option(meta(c).name,c.id)));
  const add=btn("Add career","primary",()=>{if(select.value)toggle(select.value,"compare");},"plus");add.disabled=selected.length>=3||select.options.length===1;
  picker.append(select,add);root.append(picker);
  if(selected.length<2){root.append(el("p","compare-notice",selected.length+" of at least 2 careers selected. You can compare up to three published careers."));
    if(selected.length){const g=el("div","career-grid");selected.forEach(c=>g.append(card(c)));root.append(g);}
    else root.append(empty("Choose careers to compare","Add careers here, or select the compare icon from the career directory.","Browse careers","#explore","columns"));return;}
  try{
    const ds=await Promise.all(selected.map(c=>getDetail(c.id)));
    if(token!==compareBuild||state.page!=="compare")return;
    const wrap=el("div","compare-wrap"),table=el("table","comparison-table"),head=el("thead"),hr=el("tr");hr.append(el("th","","Career"));
    ds.forEach(d=>{
      const th=el("th"), heading=el("div","compare-column-heading");
      th.scope="col";
      const name=meta(d).name, remove=btn("","icon-button compare-remove",()=>toggle(d.id,"compare"),"x");
      remove.title="Remove "+name+" from comparison";
      remove.setAttribute("aria-label",remove.title);
      heading.append(link(name,profileURL(d.id),"text-link",""),remove);
      th.append(heading);hr.append(th);
    });head.append(hr);table.append(head);
    const body=el("tbody");
    for(const [label,pattern] of [["Role and duties",/overview|what the job|what the role|responsibilit/i],["Skills and interests",/skills|interest|might fit|might enjoy/i],["Education",/education/i],["Pay and outlook",/pay|salary|outlook/i],["Preparation",/preparation|try this|experience/i],["Occupational limitations",/limitations/i]]){
      const row=el("tr"),th=el("th","",label);th.scope="row";row.append(th);
      ds.forEach(d=>{const td=el("td"),ss=relevantSections(d,pattern);if(!ss.length)td.append(el("p","muted","Not specified in published content."));
        ss.forEach(s=>{if(s.kind==="judgment")td.append(el("span","editorial-label","Team perspective"));td.append(el("p","",clean(s.text)));if(s.sources.length)td.append(sourceList(s.sources));});row.append(td);});body.append(row);
    }
    table.append(body);wrap.append(table);root.append(wrap);
    root.append(el("p","compare-notice","Statistics retain their original occupational and time-period context. They're not starting salary estimates."));
  }catch{if(token===compareBuild&&state.page==="compare")root.append(empty("Comparison unavailable","One of the published profiles could not be loaded."));}
}
let compareBuild=0;
const milestones=["Read the career overview and typical responsibilities","Review the listed skills and identify what to practice","Open an original source and check education requirements","Choose a small project idea and write down a next step"];
function renderPrepare(){
  const root=$("#prepare-view");root.replaceChildren();const items=published().filter(c=>state.saved.includes(c.id));
  if(!items.length){root.append(empty("Start with a career that interests you","Save a published career to create your own research and preparation checklist.","Explore careers","#explore","route"));return;}
  root.append(el("p","compare-notice","Suggested research steps are planning prompts, not published occupation requirements. Progress stays in this browser."));
  const grid=el("div","roadmap-grid");items.forEach(c=>{
    const card=el("section","roadmap-card"),m=meta(c),progress=Array.isArray(state.progress[c.id])?state.progress[c.id]:[];
    const checked=progress.filter(i=>Number.isInteger(i)&&i>=0&&i<milestones.length).length;
    card.append(careerIcon(c),el("h2","",m.name),el("p","",checked+" of "+milestones.length+" research steps complete"));
    const track=el("div","progress-track"),bar=el("div");bar.style.width=checked/milestones.length*100+"%";track.append(bar);card.append(track);
    milestones.forEach((label,i)=>{
      const row=el("label","roadmap-step"+(progress.includes(i)?" checked":"")),check=el("input");check.type="checkbox";check.checked=progress.includes(i);row.append(check,el("span","",label));
      check.addEventListener("change",()=>{const next=new Set(Array.isArray(state.progress[c.id])?state.progress[c.id]:[]);check.checked?next.add(i):next.delete(i);state.progress[c.id]=[...next];writeLocal("progress",state.progress); const count=next.size;card.querySelector("p").textContent=count+" of "+milestones.length+" research steps complete";bar.style.width=count/milestones.length*100+"%";row.classList.toggle("checked",check.checked);});card.append(row);
    });card.append(link("Read career profile",profileURL(c.id)));grid.append(card);
  });root.append(grid);
}
const pages={discover:"Discover",explore:"Explore careers",compare:"Compare",prepare:"My roadmap",saved:"Saved careers",profile:"Career profile",about:"About"};
function renderPage(){
  const hash=location.hash.slice(1)||"discover",isProfile=hash.startsWith("career/");
  const p=isProfile?"profile":Object.hasOwn(pages,hash)?hash:"discover";
  const changed=state.page!==p;state.page=p;const version=++state.version;
  document.querySelectorAll(".view").forEach(v=>v.hidden=v.id!=="view-"+p);
  document.querySelectorAll("[data-page]").forEach(a=>{if(a.dataset.page===(p==="profile"?"explore":p))a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");});
  $("#breadcrumb").textContent=pages[p];document.title=pages[p]+" | Pathways";
  if(changed)window.scrollTo(0,0);
  if(p==="profile"){let id;try{id=decodeURIComponent(hash.slice(7));}catch{id="";}renderProfile(id,version);}
  if(p==="saved")renderSaved();if(p==="compare")renderCompare();if(p==="prepare")renderPrepare();
  $("#sidebar").classList.remove("open");$("#menu").setAttribute("aria-expanded","false");syncSidebar();
}
window.addEventListener("hashchange",()=>{if(location.hash==="#main")return;renderPage();$("#main").focus({preventScroll:true});});
const mobileQuery=window.matchMedia("(max-width: 850px)");
function syncSidebar(){ $("#sidebar").inert=mobileQuery.matches&&!$("#sidebar").classList.contains("open"); }
mobileQuery.addEventListener("change",syncSidebar);
$("#menu").addEventListener("click",()=>{const open=$("#sidebar").classList.toggle("open");$("#menu").setAttribute("aria-expanded",String(open));syncSidebar();if(open)$("#sidebar a").focus();});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&$("#sidebar").classList.contains("open")){$("#sidebar").classList.remove("open");$("#menu").setAttribute("aria-expanded","false");syncSidebar();$("#menu").focus();}});
const activities=[
  ["Helping people fix technical problems","helping people troubleshooting computers"],
  ["Building websites or apps","coding software building applications"],
  ["Investigating digital threats","cybersecurity monitoring threats investigation"],
  ["Analyzing data and charts","data statistics analysis charts patterns"],
  ["Managing servers and systems","cloud infrastructure servers linux systems"],
  ["Solving network connectivity issues","network troubleshooting routers connectivity"]
];
activities.forEach(([label,value])=>{const l=el("label"),check=el("input");check.type="checkbox";check.value=value;l.append(check,el("span","",label));$("#assessment-options").append(l);});
$("#assessment-open").addEventListener("click",()=>$("#assessment").showModal());
$("#assessment-close").addEventListener("click",()=>$("#assessment").close());
$("#assessment-form").addEventListener("submit",e=>{
  e.preventDefault();const choices=[...$("#assessment-options").querySelectorAll("input:checked")].map(x=>x.value);
  if(!choices.length){$("#assessment-status").textContent="Choose at least one activity.";return;}
  $("#assessment-status").textContent="";$("#assessment").close();input.value=choices.join(" ").slice(0,300);form.requestSubmit();
});
initializeIcons();renderPage();loadCatalog();
