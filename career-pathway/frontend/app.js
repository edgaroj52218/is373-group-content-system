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
  root.querySelectorAll("[data-icon]:empty").forEach(s=>s.append(icon(s.dataset.icon).firstChild));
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
const state={catalog:[],loaded:false,error:false,saved:listState("saved"),compare:listState("compare").slice(0,3),progress:readLocal("progress",{}),skills:listState("skills"),levels:readLocal("skillLevels",null),deliverables:readLocal("deliverables",{}),portfolio:readLocal("portfolio",{}),focus:readLocal("focus",null),details:new Map(),page:"discover",version:0};
if(!state.progress || typeof state.progress!=="object" || Array.isArray(state.progress))state.progress={};
const identity={
  "PW-SOFTWARE":{name:"Software Developer",category:"Development",icon:"code",fg:"#4b75b4",bg:"#e7eef9",order:0},
  "PW-SOC":{name:"SOC Analyst",category:"Cybersecurity",icon:"shield",fg:"#8a64aa",bg:"#f0e9f8",order:1},
  "PW-DATA":{name:"Data Analyst",category:"Data & Analytics",icon:"chart",fg:"#367d64",bg:"#e3f3e9",order:2},
  "PW-CLOUD":{name:"Cloud Engineer",category:"Infrastructure",icon:"cloud",fg:"#4881a7",bg:"#e4f0f8",order:3},
  "PW-SUPPORT":{name:"IT Support Specialist",category:"IT Operations",icon:"monitor",fg:"#a87331",bg:"#faefdd",order:4},
  "PW-NETWORK":{name:"Network Administrator",category:"Networking",icon:"network",fg:"#6275a6",bg:"#e8edf7",order:5}
};
// Supplemental planning guidance, not occupational claims or employer requirements.
// Stable topic IDs are shared across careers. The reviewed Markdown remains authoritative.
const skillLabels={
  programming:"Programming basics",git:"Git & version control",debugging:"Debugging",
  testing:"Software testing",web:"Web fundamentals",documentation:"Technical documentation",
  networking:"Networking basics",linux:"Linux & command line",dns:"DNS & connectivity",
  permissions:"Accounts & permissions",containers:"Containers",monitoring:"System monitoring",
  security:"Security fundamentals",logs:"Log analysis",communication:"User communication",
  troubleshooting:"Troubleshooting",hardware:"Computer hardware",spreadsheets:"Spreadsheets",
  sql:"SQL",cleaning:"Data cleaning",statistics:"Basic statistics",visualization:"Data visualization"
};
const preparation={
  "PW-SOFTWARE":{
    focus:"Build and maintain applications and software systems.",
    activities:"Understand user needs, design features, test and document changes.",
    skills:["programming","git","debugging","testing","web","documentation"],
    project:"Build a small student-focused app",
    outcome:"A working app with a README, version history and a feature test.",
    steps:[["Choose a problem and sketch a feature","Define a small student problem and write a simple acceptance criterion."],["Build the smallest working version","Implement one useful feature and track changes with Git."],["Test and improve it","Test a normal case and an edge case; document one bug you fixed."],["Publish a portfolio-ready explanation","Write setup instructions and explain your design decisions."]]
  },
  "PW-SOC":{
    focus:"Investigate security issues and protect networks and systems.",
    activities:"Monitor security events, investigate breaches and communicate risks.",
    skills:["security","networking","logs","linux","troubleshooting","documentation"],
    project:"Investigate a fictional security alert",
    outcome:"A short incident report with evidence, findings and recommended next steps.",
    steps:[["Learn what security events look like","Review basic authentication and network concepts."],["Inspect sample logs","Use synthetic or public training logs; identify unusual events and record evidence."],["Write a timeline of the fictional incident","Distinguish observed evidence from assumptions and explain what you cannot determine."],["Prepare an incident report","Summarize findings and propose defensive improvements; use only authorized lab data."]]
  },
  "PW-DATA":{
    focus:"Use data to answer practical questions (related BLS occupations).",
    activities:"Gather and clean data, analyze patterns, visualize findings and explain conclusions.",
    skills:["spreadsheets","sql","cleaning","statistics","visualization","documentation"],
    project:"Answer a question with a public dataset",
    outcome:"A cleaned dataset, a clear chart and a brief explanation of limitations.",
    steps:[["Pick a public dataset and question","Choose a non-sensitive dataset and a question its columns can answer."],["Clean and document the data","Handle missing values, check duplicates and document your choices."],["Analyze and visualize","Use a spreadsheet or SQL to summarize patterns; create one informative chart."],["Explain what the results mean","Describe the finding and its limitations in a short reproducible report."]]
  },
  "PW-CLOUD":{
    focus:"Explore connected cloud infrastructure through related network architecture work.",
    activities:"Plan, test and document networks and diagnose connection failures.",
    skills:["linux","networking","dns","containers","monitoring","documentation"],
    project:"Deploy and diagram a small local service",
    outcome:"A reproducible local deployment with a network diagram and troubleshooting notes.",
    steps:[["Run a simple service locally","Practice Linux commands and identify which port the service listens on."],["Package the service","Try a local container and document how to start and stop it."],["Trace a request","Draw the connection between a client and the service; diagnose a simulated local failure."],["Document the deployment","Include startup instructions, a diagram and a connectivity checklist."]]
  },
  "PW-SUPPORT":{
    focus:"Help people resolve problems with computers and software.",
    activities:"Diagnose issues, guide users through fixes, record tickets and train users.",
    skills:["troubleshooting","hardware","networking","communication","permissions","documentation"],
    project:"Create a miniature help-desk knowledge base",
    outcome:"Three simulated support tickets with clear, repeatable resolutions.",
    steps:[["Create three fictional support tickets","Describe common problems, symptoms and questions to ask a user."],["Practice a systematic diagnosis","Reproduce harmless issues in a lab or use fictional cases; record your checks."],["Write user-friendly resolutions","Explain the steps in plain language and note when escalation is appropriate."],["Assemble a knowledge base","Organize the tickets and solutions and have someone check the instructions for clarity."]]
  },
  "PW-NETWORK":{
    focus:"Keep network and computing infrastructure working reliably.",
    activities:"Manage networks, servers, upgrades, performance and permissions.",
    skills:["networking","dns","linux","permissions","monitoring","troubleshooting"],
    project:"Build a small simulated network",
    outcome:"A topology diagram, connectivity tests and documented troubleshooting steps.",
    steps:[["Sketch a network topology","Diagram a few fictional devices, their connections and addresses."],["Configure an isolated practice network","Use a simulator or your own local lab to set up the devices."],["Test connectivity and access","Check local connectivity and practice diagnosing an intentionally introduced lab issue."],["Write an operations guide","Record configurations, test results and how to restore the lab to working order."]]
  }
};
// Learning resources are supplementary instruction, not published employment evidence.
// URLs checked against their providers' own pages (December 17, 2026).
const resources={
  programming:["Harvard CS50P","Introductory programming course","https://cs50.harvard.edu/python/","Write a tiny program that accepts input and produces a result."],
  git:["Pro Git","Version-control book","https://git-scm.com/book/en/v2","Create a local repository, commit a change, and examine its history."],
  debugging:["VS Code debugging","Practical documentation","https://code.visualstudio.com/docs/debugtest/debugging","Reproduce a small bug, inspect a variable, and record the fix."],
  testing:["Python unittest","Testing reference","https://docs.python.org/3/library/unittest.html","Write one test for an expected result and one for an edge case."],
  web:["MDN Learn Web Development","Guided web lessons","https://developer.mozilla.org/en-US/docs/Learn_web_development","Build a small accessible page with HTML and CSS."],
  documentation:["Google Technical Writing","Writing lessons","https://developers.google.com/tech-writing","Write clear setup instructions and ask someone to follow them."],
  networking:["Microsoft Learn","Computer networking fundamentals","https://learn.microsoft.com/en-us/training/modules/network-fundamentals/","Diagram a small network and identify how its devices communicate."],
  linux:["Ubuntu command line tutorial","Hands-on introductory guide","https://ubuntu.com/tutorials/command-line-for-beginners","Practice navigating directories and inspecting files in a test environment."],
  dns:["Cloudflare Learning Center","DNS explanation","https://www.cloudflare.com/learning/dns/what-is-dns/","Use a DNS lookup tool to inspect a public domain and explain the result."],
  permissions:["Microsoft Learn access control","Access management reference","https://learn.microsoft.com/en-us/windows/security/identity-protection/access-control/access-control","In your own lab, explain which fictional users should have access to each file."],
  containers:["Docker Learn","Container learning path","https://docs.docker.com/learn/paths/get-started-with-docker-containers/","Run a sample container locally and document how to stop it."],
  monitoring:["Microsoft Process Explorer","System monitoring tool documentation","https://learn.microsoft.com/en-us/sysinternals/downloads/process-explorer","Observe process resource use in your own machine or virtual lab."],
  security:["Microsoft Learn","Cybersecurity concepts and defensive mitigations","https://learn.microsoft.com/en-us/training/modules/describe-basic-cybersecurity-threats-attacks-mitigations/","Describe a fictional security risk and propose a defensive safeguard."],
  logs:["systemd journalctl","Linux logging reference","https://www.freedesktop.org/software/systemd/man/latest/journalctl.html","Inspect only your own lab logs; identify a routine event and explain its context."],
  communication:["Google Technical Writing","Clear explanations for a technical audience","https://developers.google.com/tech-writing","Rewrite a technical instruction in plain language for a novice user."],
  troubleshooting:["Google SRE","Systematic troubleshooting guide","https://sre.google/sre-book/effective-troubleshooting/","Document symptoms, a hypothesis, a safe lab check, and the result."],
  hardware:["LearnFree Computer Basics","Computer hardware lessons","https://www.learnfree.org/series/computer-basics","Label the main components of a computer and explain one function of each."],
  spreadsheets:["Google Sheets Learning Center","Spreadsheet training","https://support.google.com/a/users/answer/9282959?hl=en","Practice a formula, sort a table, and check the output."],
  sql:["PostgreSQL SQL tutorial","SQL language lessons","https://www.postgresql.org/docs/current/tutorial-sql.html","Query a sample database and group results to answer one question."],
  cleaning:["pandas introductory tutorials","Data handling practice","https://pandas.pydata.org/docs/getting_started/intro_tutorials/","Identify missing or duplicate values in a small public dataset."],
  statistics:["OpenStax Introductory Statistics","Descriptive statistics textbook","https://openstax.org/books/introductory-statistics-2e/pages/2-introduction","Summarize a sample with a mean, median and measure of spread."],
  visualization:["Datawrapper documentation","Chart-building guidance","https://www.datawrapper.de/docs/category/getting-started","Create one readable chart and explain what question it answers."]
};
const careerExperience={
  "PW-SOFTWARE":{
    day:[["Understand a request","Clarify what a student needs from a feature and define a small change."],["Build a solution","Create or revise a component and keep track of changes."],["Test and review","Check behavior, investigate a bug and discuss a possible improvement."],["Document the result","Explain the change and how others can run or maintain it."]],
    deliverables:["Working small application","Version history","At least one repeatable feature test","README with setup instructions and design decisions"],
    reflection:{build:"Designing a small feature is a way to explore your interest in creating new things.",code:"Try a small programming exercise and see whether debugging also appeals to you.",creative:"Sketch a feature and consider how a user would interact with it.",maintain:"Maintaining an existing feature is another useful software development exercise."}
  },
  "PW-SOC":{
    day:[["Review security events","Look through fictional alerts and decide what needs more investigation."],["Investigate an issue","Inspect authorized sample logs to distinguish evidence from assumptions."],["Explain the findings","Write an incident summary and communicate what remains uncertain."],["Suggest improvements","Discuss defensive changes and follow-up checks."]],
    deliverables:["Synthetic or authorized sample logs","An evidence-based event timeline","Incident report with uncertainty noted","Suggested defensive follow-up actions"],
    reflection:{investigate:"A fictional alert investigation gives you a chance to explore analytical problem-solving.",maintain:"Consider how reviewing alerts and improving monitoring fits your interest in maintaining systems.",people:"Practice explaining a fictional incident to a nontechnical reader.",systems:"Explore how network and system logs relate to each other."}
  },
  "PW-DATA":{
    day:[["Clarify a question","Define what a small public dataset can help you understand."],["Prepare the data","Check quality, handle duplicates and document assumptions."],["Find a pattern","Summarize data and choose a visualization."],["Share findings","Explain what the analysis does and does not support."]],
    deliverables:["Public dataset and source reference","Cleaned dataset with documented changes","Chart and reproducible analysis","Short findings report with limitations"],
    reflection:{math:"Explore your interest in quantitative reasoning with a small descriptive analysis.",creative:"Try designing a chart that makes a finding easier to understand.",investigate:"Investigate why a pattern appears in a public dataset.",code:"Try querying or cleaning a dataset with code to explore this interest."}
  },
  "PW-CLOUD":{
    day:[["Review a service design","Sketch how a local application connects to a client."],["Plan a change","Identify the components and connections involved in a deployment."],["Test connectivity","Check a local service, observe a simulated failure and trace the cause."],["Document the setup","Prepare a diagram and repeatable startup instructions."]],
    deliverables:["Local service with reproducible setup","Simple container or service configuration","Network or request-flow diagram","Connectivity checks and troubleshooting notes"],
    reflection:{systems:"Explore your interest in interconnected systems with a local deployment diagram.",maintain:"Practice tracing a simulated failure to see if reliability work interests you.",build:"Try packaging a local service and documenting its setup.",investigate:"Trace a request that fails in an isolated lab."}
  },
  "PW-SUPPORT":{
    day:[["Understand the issue","Ask a user questions about a fictional computer problem."],["Diagnose and test","Reproduce a harmless issue and check likely causes."],["Guide the user","Explain a resolution in plain language or identify when escalation is appropriate."],["Document the case","Record the symptoms, checks and solution for future reference."]],
    deliverables:["Three fictional support tickets","Diagnosis notes for each issue","Clear step-by-step user instructions","Escalation notes and organized knowledge base"],
    reflection:{people:"Practicing a clear explanation to a novice connects directly to your interest in helping people.",maintain:"Try documenting resolutions to recurring technical problems.",investigate:"Practice identifying the cause of a simulated hardware or software problem.",practical:"Try a hands-on diagnosis in your own lab or a fictional support case."}
  },
  "PW-NETWORK":{
    day:[["Review system health","Inspect a simulated network's connectivity and note abnormalities."],["Make a planned change","Configure a device or access rule in an isolated lab."],["Check the outcome","Test connectivity and diagnose an intentionally introduced lab issue."],["Update records","Document configurations, tests and recovery instructions."]],
    deliverables:["Labeled topology diagram","Simulator project or lab configuration notes","Connectivity and access test results","Troubleshooting and recovery guide"],
    reflection:{systems:"A small simulated network can help you explore your interest in system connectivity.",maintain:"Check how you feel about maintaining reliable connections and access.",investigate:"Try diagnosing an isolated connectivity issue.",practical:"Design and test a small network in a simulator."}
  }
};
const preferenceQuestions=[
  ["Who or what do you enjoy working with?",[["people","Helping people directly"],["systems","Understanding technical systems"]]],
  ["Which kind of work appeals to you?",[["build","Creating new features or solutions"],["maintain","Keeping existing systems working"]]],
  ["How do you feel about programming?",[["code","I enjoy writing code"],["less-code","I'd like to explore less code-heavy activities"]]],
  ["What types of activities do you prefer?",[["math","Quantitative analysis"],["practical","Hands-on practical work"]]],
  ["How do you like to solve problems?",[["creative","Designing and creating"],["investigate","Investigating and analyzing"]]]
];
const levelNames=["Not started","Learning","Familiar","Practiced"];

const skillGroups=[
  ["Development",["programming","git","debugging","testing","web"]],
  ["Systems & networks",["networking","linux","dns","permissions","containers","monitoring","hardware"]],
  ["Security & operations",["security","logs","troubleshooting","communication","documentation"]],
  ["Data & analytics",["spreadsheets","sql","cleaning","statistics","visualization"]]
];
function record(value){return value!==null&&typeof value==="object"&&!Array.isArray(value);}
function normalizeLevels(value){
  const clean={};
  if(record(value))for(const k of Object.keys(skillLabels))if(Number.isInteger(value[k])&&value[k]>=0&&value[k]<=3)clean[k]=value[k];
  return clean;
}
// Legacy "familiar" selections become level 2, never level 3.
state.levels=record(state.levels)?normalizeLevels(state.levels):Object.fromEntries(state.skills.filter(k=>Object.hasOwn(skillLabels,k)).map(k=>[k,2]));
state.skills=Object.keys(state.levels).filter(k=>state.levels[k]>=2);
if(!record(state.deliverables))state.deliverables={};
if(!record(state.portfolio))state.portfolio={};
function levelOf(k){return state.levels[k]||0;}
function saveLevels(){
  state.skills=Object.keys(state.levels).filter(k=>state.levels[k]>=2);
  const levelsSaved=writeLocal("skillLevels",state.levels),legacySaved=writeLocal("skills",state.skills);
  return levelsSaved&&legacySaved;
}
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
  renderComparisonTray();
}
function renderComparisonTray(){
  const tray=$("#compare-tray"),selected=state.compare.filter(isPublished).map(itemFor);
  tray.hidden=!selected.length||!["discover","explore","saved"].includes(state.page);
  tray.replaceChildren();if(tray.hidden)return;
  const content=el("div","compare-tray-copy");
  content.append(el("strong","",selected.length+" of 3 careers selected"+(selected.length===1?" · Choose one more":"")),el("p","",selected.map(c=>meta(c).name).join(" · ")));
  tray.append(icon("columns"),content,link("View comparison","#compare","primary","arrow"));
}
function planLabel(id){
  return completedSteps(id).size||doneDeliverables(id).size||safePortfolioURL(state.portfolio[id])?"Continue learning plan":state.saved.includes(id)?"Open learning plan":"Start learning plan";
}
function planButton(id,cls="primary"){
  const b=btn(planLabel(id),cls,()=>startPlan(id),"route");b.dataset.planAction=id;return b;
}
function compareProfile(c){
  const selected=state.compare.filter(isPublished),already=selected.includes(c.id),full=selected.length>=3;
  return btn(already?"View comparison":full?"View comparison (full)":"Compare career","secondary",()=>{
    if(!state.compare.includes(c.id)){
      if(state.compare.filter(isPublished).length>=3){notify("Comparison is full. Remove a career before adding "+meta(c).name+".");location.hash="#compare";return;}
      toggle(c.id,"compare");
    }
    location.hash="#compare";
  },"columns");
}
function actionButton(item,kind,labeled=false) {
  const active=state[kind].includes(item.id),label=kind==="saved"?(active?"Remove saved career":"Save career"):(active?"Remove from comparison":"Add to comparison");
  const b=btn("", (labeled?"secondary action-labeled":"icon-button")+(active?" active":""),()=>toggle(item.id,kind),kind==="saved"?"bookmark":"columns");
  if(labeled)b.prepend(el("span","action-label",active?"Remove saved":label));
  b.title=label;b.setAttribute("aria-label",label+": "+meta(item).name);b.setAttribute("aria-pressed",String(active));b.dataset.action=kind;b.dataset.id=item.id;return b;
}
function refreshActions(){
  document.querySelectorAll("[data-action][data-id]").forEach(b=>{
    const on=state[b.dataset.action].includes(b.dataset.id);
    b.classList.toggle("active",on);b.setAttribute("aria-pressed",String(on));
    const item=itemFor(b.dataset.id);
    const label=b.dataset.action==="saved"?(on?"Remove saved career":"Save career"):(on?"Remove from comparison":"Add to comparison");
    b.title=label;b.setAttribute("aria-label",label+": "+(item?meta(item).name:b.dataset.id));
    if(b.querySelector(".action-label"))b.querySelector(".action-label").textContent=on?"Remove saved":label;
  });
  document.querySelectorAll("[data-plan-action]").forEach(b=>b.firstChild.textContent=planLabel(b.dataset.planAction));
  updateCounts();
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
function comparisonRemove(c,compact=false){
  const label="Remove "+meta(c).name+" from comparison";
  const remove=btn(compact?"":"Remove",compact?"icon-button compare-remove":"compare-remove-labeled",()=>{
    toggle(c.id,"compare");
    $("#compare-view select")?.focus();
  },"x");
  remove.title=label;remove.setAttribute("aria-label",label);return remove;
}
let pendingPreferences=null;
function preferenceNotes(id,choices){
  const guide=careerExperience[id];if(!guide||!choices?.length)return null;
  const section=el("div","preference-notes");
  section.append(el("h4","","Explore your preferences"));
  const matched=choices.map(k=>guide.reflection[k]).filter(Boolean);
  const prompts=matched.length?matched.slice(0,2):["Compare the reviewed work activities with your preferences; a search match alone cannot establish personal suitability."];
  if(choices.includes("less-code"))prompts.push("Ask how much coding is involved in a specific role; the title alone does not tell you.");
  prompts.slice(0,3).forEach(p=>section.append(el("p","",p)));
  return section;
}
function card(c,match=null,comparisonView=false,preferences=null,rank=0){
  const m=meta(c),available=c.status==="published",node=el(match?"article":"div","career-card"+(!available?" pending":"")+(match?" result-card":""));
  node.style.setProperty("--career-color",m.fg);
  const top=el("div","card-top");top.append(careerIcon(c),el("span","category-name",m.category));
  if(available&&c.id)top.append(actionButton(c,"saved"));
  const title=el("h3","",match?match.title:m.name);
  if(match){
    node.classList.toggle("top-match",rank===0);
    node.append(el("span","match-rank",rank===0?"Top search match":"Related pathway"));
  }
  node.append(top,title);
  if(match){node.append(el("p","reason","Why this appeared: "+match.reason));node.append(sourceList(match.sources));const notes=preferenceNotes(c.id,preferences);if(notes)node.append(notes);}
  else if(available)node.append(el("p","summary",clean(c.summary)||"Explore reviewed responsibilities, skills, education and sources."));
  else node.append(el("p","","Career research is awaiting independent review."));
  const bottom=el("div","card-bottom");
  if(available&&c.id){bottom.append(link("Explore career",profileURL(c.id)),comparisonView?comparisonRemove(c):actionButton(c,"compare"));}
  else if(match){bottom.append(el("span","muted","Source-backed suggestion"));}
  else {const mark=el("span","pending-status","In review");mark.prepend(icon("clock"));bottom.append(mark);}
  node.append(bottom);return node;
}
function render(matches,preferences=null){
  for(const [rank,match] of matches.entries()){
    const found=match.id?itemFor(match.id):published().find(c=>c.title===match.title);
    const c=found?.status==="published"?found:{id:null,title:match.title,status:"published"};
    results.append(card(c,match,false,preferences,rank));
  }
}
form.addEventListener("submit",async event=>{
  event.preventDefault();if(submit.disabled)return;
  const preferences=pendingPreferences;pendingPreferences=null;const query=input.value.trim();results.replaceChildren();
  if(!query){status.textContent="Enter at least one interest before searching.";input.focus();return;}
  submit.disabled=true;status.textContent="Searching pathways…";
  try{
    const matches=normalize(await request("/api/match?"+new URLSearchParams({q:query})));
    render(matches,preferences);
    status.textContent=matches.length?matches.length+" suggested "+(matches.length===1?"pathway.":"pathways.") :"No matching pathways found. Try different interests or browse careers.";
    if(matches.length&&preferences?.length)status.textContent+=" Preference reflections are learning prompts, not fit scores.";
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
  const filtered=state.catalog.filter(c=>(!q||[c.title,meta(c).name,meta(c).category,c.tags||"",...(c.status==="published"?(preparation[c.id]?.skills||[]).map(k=>skillLabels[k]):[])].join(" ").toLowerCase().includes(q))&&(!category||meta(c).category===category)&&(!availability||(availability==="published"?c.status==="published":c.status!=="published")));
  $("#clear-filters").hidden=!q&&!category&&!availability;
  $("#catalog-status").textContent=filtered.length+" "+(filtered.length===1?"pathway":"pathways")+" shown · "+filtered.filter(c=>c.status==="published").length+" published";
  if(!filtered.length)catalog.append(empty("No careers found","Try another search or change the filters."));
  else filtered.forEach(c=>catalog.append(card(c)));
}
["#catalog-search","#category","#availability"].forEach(s=>$(s).addEventListener(s==="#catalog-search"?"input":"change",renderDirectory));
$("#clear-filters").addEventListener("click",()=>{for(const s of ["#catalog-search","#category","#availability"])$(s).value="";renderDirectory();$("#catalog-search").focus();});
async function getDetail(id){
  if(state.details.has(id))return state.details.get(id);
  if(!isPublished(id))throw new Error("Not published");
  const d=await request("/api/pathways/"+encodeURIComponent(id));
  if(d.id!==id||d.status!=="published"||!Array.isArray(d.sections))throw new Error("Unexpected profile");
  d.sections.forEach(s=>{if(typeof s.heading!=="string"||typeof s.text!=="string"||!Array.isArray(s.sources))throw new Error("Unexpected section");s.sources=s.sources.map(validSource);});
  state.details.set(id,d);return d;
}
function skillsFor(id){
  return (preparation[id]?.skills||[]).map(key=>({key,label:skillLabels[key],level:levelOf(key),known:levelOf(key)>=2}));
}
function skillCoverage(id){
  const skills=skillsFor(id);return {known:skills.filter(s=>s.known).length,total:skills.length};
}
function skillTags(id,onlyMissing=false){
  const tags=el("div","learning-tags");
  for(const s of skillsFor(id).filter(s=>!onlyMissing||!s.known)){
    const chip=el("span","learning-tag"+(s.known?" known":""),s.label);
    if(s.known){chip.prepend(icon("check"));chip.title=levelNames[s.level]+" in your skills inventory";}
    tags.append(chip);
  }
  if(!tags.children.length)tags.append(el("span","muted",onlyMissing?"No unmarked topics in this starter list.":"No starter topics have been added yet."));
  return tags;
}
function externalLearningLink(label,url){
  const a=link(label,url,"text-link","external");a.target="_blank";a.rel="noopener noreferrer";return a;
}
function relatedResources(id){
  const list=el("div","learning-resource-list");
  const skills=skillsFor(id).sort((a,b)=>a.level-b.level);
  for(const skill of skills){
    const r=resources[skill.key],row=el("div","learning-resource"),head=el("div","resource-head"),tag=el("span","level-label level-"+skill.level,levelNames[skill.level]);
    head.append(el("strong","",skill.label),tag);row.append(head);
    if(r){
      const action=skill.level===0?"Start with the guide, then try the activity.":skill.level===1?"Use the reference as you practice.":skill.level===2?"Try the activity without step-by-step instructions.":"Use the skill in your starter project or explain it to someone else.";
      const activity=skill.level===3?" As a refresher: "+r[3]:" "+r[3];
      row.append(externalLearningLink(r[0],r[2]),el("span","resource-kind",r[1]),el("p","resource-action",action+activity));
    }
    list.append(row);
  }
  return list;
}
function workdaySection(id){
  const guide=careerExperience[id];if(!guide)return null;
  const panel=el("section","profile-section workday-section");
  panel.append(el("h2","","What a workday might look like"),el("p","muted","Illustrative activities based on the published role description, not a fixed schedule or a reviewed factual account."));
  const list=el("ol","workday-list");
  guide.day.forEach(([title,desc])=>{const item=el("li"),content=el("div");content.append(el("strong","",title),el("p","",desc));item.append(content);list.append(item);});panel.append(list);return panel;
}
function startPlan(id){
  if(!isPublished(id))return;
  state.focus=id;writeLocal("focus",id);
  if(!state.saved.includes(id)){state.saved=[...state.saved.filter(isPublished),id];writeLocal("saved",state.saved);refreshActions();notify("Career saved to your roadmap");}
  if(state.page==="prepare")renderPrepare();else location.hash="#prepare";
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
    const actions=el("div","profile-actions");actions.append(actionButton(c,"saved",true),compareProfile(c),planButton(id));heading.append(actions);
    header.append(careerIcon(c),heading);root.append(header);
    const grid=el("div","profile-grid"),left=el("div"),right=el("div");
    const facts=d.sections.filter(s=>/education|pay|salary|outlook/i.test(s.heading));
    const limits=relevantSections(d,/limitations/i);
    if(facts.length){
      const snapshot=el("section","profile-section occupation-snapshot"),columns=el("div","snapshot-grid");
      snapshot.append(el("h2","","Education, pay & outlook"),el("p","muted","Reviewed occupational research · national figures, not starting salaries."));
      facts.forEach(s=>{const item=el("div","snapshot-fact");item.append(el("h3","",s.heading),el("p","",clean(s.text)));if(s.sources.length)item.append(sourceList(s.sources));columns.append(item);});
      snapshot.append(columns);
      limits.forEach(s=>{const note=el("div","scope-note");note.append(el("strong","","Occupational context"),el("p","",clean(s.text)));if(s.sources.length)note.append(sourceList(s.sources));snapshot.append(note);});
      root.append(snapshot);
    }
    d.sections.forEach((s,i)=>{if(!facts.includes(s)&&!(facts.length&&limits.includes(s)))left.append(profileSection(s));if(i===0){const day=workdaySection(id);if(day)left.append(day);}});
    const sources=el("section","profile-section");sources.append(el("h2","","Original sources"),el("p","","Open the underlying occupational information to verify claims. Related occupations may not exactly match a career title."));
    sources.append(sourceList(d.sections.flatMap(s=>s.sources)));right.append(sources);
    const next=el("section","profile-section learning-preview"),guide=preparation[id];
    next.append(el("h2","","Your next step"),el("p","","Suggested practice, not formal job requirements."));
    if(guide){
      const coverage=skillCoverage(id);
      next.append(el("h3","","Starter learning topics"),el("p","",coverage.known+" of "+coverage.total+" topics marked familiar"),skillTags(id),el("h3","","Starter project"),el("p","project-title",guide.project),el("p","",guide.outcome));
    }
    right.prepend(next);
    if(guide){const learning=el("section","profile-section resource-panel"),expand=el("details");learning.append(el("h2","","Learning resources"),el("p","muted","Supplemental tutorials and references, separate from occupational citations."));expand.append(el("summary","","View resources for all "+guide.skills.length+" topics"),relatedResources(id));learning.append(expand);right.insertBefore(learning,sources);}
    grid.append(left,right);root.append(grid);
  }catch{if(version===state.version)root.append(empty("Could not open the career profile","Try again from the directory.","Explore careers","#explore"));}
}
function renderSaved(){
  const root=$("#saved-view");root.replaceChildren();
  const items=published().filter(c=>state.saved.includes(c.id));
  if(!items.length)root.append(empty("Your collection is empty","Bookmark a published pathway to keep it here.","Explore careers","#explore","bookmark"));
  else items.forEach(c=>{
    const n=card(c),top=n.querySelector(".card-top"),save=top.querySelector('[data-action="saved"]');
    if(save)save.remove();
    const done=completedSteps(c.id).size,total=planSteps(c.id).length,coverage=skillCoverage(c.id);
    const progress=el("div","saved-progress");
    progress.append(el("strong","",done+" of "+total+" roadmap steps complete"),progressBar(done,total,meta(c).name+" roadmap progress"));
    if(coverage.total)progress.append(el("p","muted",coverage.known+" of "+coverage.total+" topics marked familiar"));
    n.insertBefore(progress,n.querySelector(".card-bottom"));
    const actions=el("div","saved-actions");actions.append(planButton(c.id),actionButton(c,"saved",true));n.append(actions);root.append(n);
  });
}
function relevantSections(d,pattern){return d.sections.filter(s=>pattern.test(s.heading));}
function compareFacts(d,pattern,includeScope=false){
  const box=el("div","compare-facts"),ss=relevantSections(d,pattern);
  if(!ss.length)box.append(el("p","muted","Not specified in published content."));
  ss.forEach(s=>{box.append(el("p","",clean(s.text)));if(s.sources.length)box.append(sourceList(s.sources));});
  if(includeScope)relevantSections(d,/limitations/i).forEach(s=>{const note=el("div","scope-note");note.append(el("strong","","Occupational context"),el("p","",clean(s.text)));if(s.sources.length)note.append(sourceList(s.sources));box.append(note);});
  return box;
}
async function renderCompare(){
  const token=++compareBuild;
  const root=$("#compare-view");root.replaceChildren();
  const items=published(),selected=items.filter(c=>state.compare.includes(c.id));
  const picker=el("div","compare-select"),select=el("select");select.setAttribute("aria-label","Choose a career to compare");
  select.append(new Option("Select a published career…",""),...items.filter(c=>!state.compare.includes(c.id)).map(c=>new Option(meta(c).name,c.id)));
  const add=btn("Add career","primary",()=>{if(select.value)toggle(select.value,"compare");},"plus");
  const updateAdd=()=>{add.disabled=!select.value||selected.length>=3;};select.addEventListener("change",updateAdd);select.disabled=selected.length>=3;updateAdd();
  picker.append(select,add);root.append(picker);
  if(selected.length<2){root.append(el("p","compare-notice",selected.length+" of at least 2 careers selected. You can compare up to three published careers."));
    if(selected.length){const g=el("div","career-grid");selected.forEach(c=>g.append(card(c,null,true)));root.append(g);}
    else root.append(empty("Choose careers to compare","Add careers here, or select the compare icon from the career directory.","Browse careers","#explore","columns"));return;}
  if(selected.length===3)root.append(el("p","compare-notice","Comparison is full. Remove a career to add another."));
  const loading=el("p","muted","Loading reviewed profiles…");root.append(loading);
  try{
    const ds=await Promise.all(selected.map(c=>getDetail(c.id)));
    if(token!==compareBuild||state.page!=="compare")return;
    loading.remove();
    const wrap=el("div","compare-wrap"),table=el("table","comparison-table"),head=el("thead"),hr=el("tr");hr.append(el("th","","Career"));
    ds.forEach(d=>{
      const th=el("th"), heading=el("div","compare-column-heading");
      th.scope="col";
      heading.append(link(meta(d).name,profileURL(d.id),"text-link",""),comparisonRemove(d,true));
      th.append(heading);hr.append(th);
    });head.append(hr);table.append(head);
    const body=el("tbody");
    const summaryRows=[
      ["Career focus",d=>el("p","",preparation[d.id]?.focus||"See reviewed career profile.")],
      ["Work activities",d=>el("p","",preparation[d.id]?.activities||"See reviewed career profile.")],
      ["Education",d=>compareFacts(d,/education/i)],
      ["Pay and outlook",d=>compareFacts(d,/pay|salary|outlook/i,true)],
      ["Starter learning topics",d=>skillTags(d.id)],
      ["Suggested project",d=>{const box=el("div");const guide=preparation[d.id];if(guide)box.append(el("strong","",guide.project),el("p","project-outcome",guide.outcome));else box.append(el("p","muted","No project guide yet."));return box;}],
      ["Your next step",d=>{const box=el("div","compare-next");const n=skillCoverage(d.id);if(n.total)box.append(el("p","",n.known+" of "+n.total+" suggested topics marked familiar"));box.append(planButton(d.id,"secondary"));return box;}]
    ];
    for(const [label,build] of summaryRows){
      const row=el("tr"),th=el("th","",label);th.scope="row";row.append(th);
      ds.forEach(d=>{const td=el("td");td.append(build(d));row.append(td);});body.append(row);
    }
    table.append(body);wrap.append(table);root.append(wrap);
    root.append(el("p","compare-notice","Career summaries are based on the reviewed profiles. Learning topics and projects are suggestions, not hiring requirements. Topic familiarity is self-reported, not a measure of job readiness."));
    const evidence=el("section","evidence-section");
    evidence.append(el("h2","","Explore the reviewed evidence"),el("p","muted","Open a section to see the original team research, context and source links."));
    for(const [label,pattern] of [["Role and duties",/overview|what the job|what the role|responsibilit/i],["Skills and interests",/skills|interest|might fit|might enjoy/i],["Education",/education/i],["Pay and outlook",/pay|salary|outlook/i],["Preparation",/preparation|try this|experience/i],["Occupational limitations",/limitations/i]]){
      const detail=el("details","evidence-detail"), summary=el("summary","",label),grid=el("div","evidence-grid");
      grid.style.setProperty("--evidence-columns",String(ds.length));
      ds.forEach(d=>{const col=el("div","evidence-column"),ss=relevantSections(d,pattern);col.append(link(meta(d).name,profileURL(d.id),"text-link",""));
        if(!ss.length)col.append(el("p","muted","Not specified in published content."));
        ss.forEach(s=>{const block=el("div","evidence-block");if(s.kind==="judgment")block.append(el("span","editorial-label","Team perspective"));block.append(el("p","",clean(s.text)));if(s.sources.length)block.append(sourceList(s.sources));col.append(block);});grid.append(col);});
      detail.append(summary,grid);evidence.append(detail);
    }
    evidence.append(el("p","compare-notice","Statistics retain their original occupational and time-period context. They're not starting salary estimates."));root.append(evidence);
  }catch{loading.remove();if(token===compareBuild&&state.page==="compare")root.append(empty("Comparison unavailable","One of the published profiles could not be loaded."));}
}
let compareBuild=0;
const milestones=["Read the career overview and typical responsibilities","Review the listed skills and identify what to practice","Open an original source and check education requirements","Choose a small project idea and write down a next step"];
function planSteps(id){
  // Original numeric IDs 0–3 remain unchanged to preserve existing progress.
  const common=milestones.map((title,i)=>({id:i,title,desc:""}));
  const specific=(preparation[id]?.steps||[]).map(([title,desc],i)=>({id:"project-"+(i+1),title,desc}));
  return [...common,...specific];
}
function completedSteps(id){
  const valid=new Set(planSteps(id).map(s=>s.id));
  const raw=Array.isArray(state.progress[id])?state.progress[id]:[];
  return new Set(raw.filter(i=>valid.has(i)));
}
function progressBar(value,total,label){
  const track=el("div","progress-track"),bar=el("div");
  track.setAttribute("role","progressbar");track.setAttribute("aria-label",label);
  track.setAttribute("aria-valuemin","0");track.setAttribute("aria-valuemax",String(total||1));track.setAttribute("aria-valuenow",String(value));
  bar.style.width=(total?value/total*100:0)+"%";track.append(bar);return track;
}
function safePortfolioURL(value){
  if(typeof value!=="string"||value.length>500)return "";
  try{const u=new URL(value.trim());return u.protocol==="https:"&&!u.username&&!u.password&&u.hostname?u.href:"";}catch{return "";}
}
function doneDeliverables(id){
  const count=careerExperience[id]?.deliverables.length||0,raw=Array.isArray(state.deliverables[id])?state.deliverables[id]:[];
  return new Set(raw.filter(n=>Number.isInteger(n)&&n>=0&&n<count));
}
function portfolioPanel(id){
  const guide=careerExperience[id],panel=el("div","project-deliverables");
  if(!guide)return panel;
  const done=doneDeliverables(id),header=el("div","deliverable-heading"),summary=el("span","muted",done.size+" of "+guide.deliverables.length+" complete");
  header.append(el("h3","","Project deliverables"),summary);panel.append(header);
  guide.deliverables.forEach((label,i)=>{
    const row=el("label","deliverable-option"),check=el("input");check.type="checkbox";check.checked=done.has(i);check.dataset.deliverable=String(i);
    row.append(check,el("span","",label));panel.append(row);
    check.addEventListener("change",()=>{check.checked?done.add(i):done.delete(i);state.deliverables[id]=[...done];writeLocal("deliverables",state.deliverables);summary.textContent=done.size+" of "+guide.deliverables.length+" complete";});
  });
  const repo=el("div","portfolio-field"),label=el("label","","Project link (optional)"),input=el("input"),status=el("p","portfolio-status"),actions=el("div","portfolio-actions"),open=el("div","portfolio-open");
  input.type="url";input.id="project-link";input.maxLength=500;input.placeholder="https://github.com/you/project";input.value=safePortfolioURL(state.portfolio[id]);label.htmlFor=input.id;status.setAttribute("role","status");
  function refreshLink(){
    const url=safePortfolioURL(state.portfolio[id]);open.replaceChildren();
    if(url)open.append(externalLearningLink("Open saved project",url),btn("Remove link","compare-remove-labeled",()=>{delete state.portfolio[id];writeLocal("portfolio",state.portfolio);input.value="";refreshLink();status.textContent="Project link removed.";},"x"));
  }
  const save=btn("Save link","secondary",()=>{
    const url=safePortfolioURL(input.value);
    if(!url){status.textContent="Enter a valid HTTPS project URL, without embedded credentials.";input.focus();return;}
    state.portfolio[id]=url;writeLocal("portfolio",state.portfolio);input.value=url;refreshLink();status.textContent="Project link saved in this browser.";
  });actions.append(input,save);repo.append(label,actions,el("p","learning-note","Use a public project link only. Don't include access tokens or private documents."),status,open);refreshLink();panel.append(repo);return panel;
}
const PLAN_FORMAT="pathways-learning-plan";
function planSnapshot(){
  const ids=published().map(c=>c.id),progress={},deliverables={},portfolio={};
  for(const id of ids){
    progress[id]=[...completedSteps(id)];deliverables[id]=[...doneDeliverables(id)];
    const url=safePortfolioURL(state.portfolio[id]);if(url)portfolio[id]=url;
  }
  return {format:PLAN_FORMAT,version:1,saved:state.saved.filter(isPublished),compare:state.compare.filter(isPublished).slice(0,3),focus:isPublished(state.focus)?state.focus:null,levels:normalizeLevels(state.levels),progress,deliverables,portfolio};
}
function downloadPlan(){
  const blob=new Blob([JSON.stringify(planSnapshot(),null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=el("a");
  a.href=url;a.download="pathways-learning-plan.json";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);notify("Learning plan exported");
}
function mergePlan(data){
  if(!record(data)||data.format!==PLAN_FORMAT||data.version!==1||!Array.isArray(data.saved)||!Array.isArray(data.compare)||!record(data.levels)||!record(data.progress)||!record(data.deliverables)||!record(data.portfolio))throw new Error("This file is not a supported Pathways learning plan.");
  const union=(a,b)=>[...new Set([...a,...b])];
  const ids=published().map(c=>c.id),known=new Set(ids);
  const validIds=list=>list.filter(x=>typeof x==="string"&&known.has(x));
  const nextSaved=union(state.saved,validIds(data.saved)),nextCompare=union(validIds(state.compare),validIds(data.compare)).slice(0,3);
  const levels={...normalizeLevels(data.levels),...normalizeLevels(state.levels)},progress={...state.progress},deliverables={...state.deliverables},portfolio={...state.portfolio};
  for(const id of ids){
    const validSteps=new Set(planSteps(id).map(s=>s.id)),validArtifacts=careerExperience[id]?.deliverables.length||0;
    const importedSteps=Array.isArray(data.progress[id])?data.progress[id].filter(x=>validSteps.has(x)):[];
    const importedArtifacts=Array.isArray(data.deliverables[id])?data.deliverables[id].filter(x=>Number.isInteger(x)&&x>=0&&x<validArtifacts):[];
    progress[id]=union([...completedSteps(id)],importedSteps);deliverables[id]=union([...doneDeliverables(id)],importedArtifacts);
    const url=safePortfolioURL(state.portfolio[id])||safePortfolioURL(data.portfolio[id]);if(url)portfolio[id]=url;
  }
  state.saved=nextSaved;state.compare=nextCompare;state.levels=levels;state.progress=progress;state.deliverables=deliverables;state.portfolio=portfolio;
  const visibleSaved=validIds(nextSaved);
  state.focus=visibleSaved.includes(state.focus)?state.focus:visibleSaved.includes(data.focus)?data.focus:visibleSaved[0]||null;
  let persisted=saveLevels();for(const key of ["saved","compare","progress","deliverables","portfolio","focus"])if(!writeLocal(key,state[key]))persisted=false;
  refreshActions();renderPrepare();notify(persisted?"Learning plan merged into this browser":"Plan merged for this session; browser storage is unavailable.");
}
function portabilityPanel(){
  const panel=el("section","prep-panel portability-panel"),header=el("div","prep-panel-heading"),row=el("div","portability-actions"),file=el("input"),status=el("p","import-status");
  header.append(el("h2","","Keep a copy of your plan"),el("p","","Export a backup, merge a previous plan into this browser, or print the selected roadmap."));
  file.type="file";file.accept=".json,application/json";file.hidden=true;file.setAttribute("aria-label","Import Pathways learning plan");status.setAttribute("role","status");
  const load=btn("Import","secondary",()=>file.click(),"plus"),print=btn("Print roadmap","secondary",()=>{const closed=[...document.querySelectorAll("#prepare-view .roadmap-details:not([open])")];closed.forEach(d=>d.open=true);try{window.print();}finally{closed.forEach(d=>d.open=false);}},"book");
  print.disabled=!state.saved.some(isPublished);row.append(btn("Export","secondary",downloadPlan,"external"),load,print);
  file.addEventListener("change",async()=>{
    const chosen=file.files?.[0];if(!chosen)return;load.disabled=true;
    try{if(chosen.size>100000)throw new Error("Choose a Pathways JSON file smaller than 100 KB.");mergePlan(JSON.parse(await chosen.text()));}
    catch(e){status.textContent=e instanceof SyntaxError?"That file is not valid JSON.":e.message||"Could not import the plan.";}
    finally{file.value="";load.disabled=false;}
  });
  panel.append(header,row,file,status,el("p","learning-note","Imports merge saved careers and completed items. Existing skill levels and valid project links take priority. Files are processed locally; nothing is uploaded."));return panel;
}
function renderPrepare(){
  const root=$("#prepare-view");root.replaceChildren();
  if(!state.loaded){root.append(el("p","muted","Loading your roadmap…"));return;}
  if(state.error){root.append(empty("Roadmap unavailable","The career catalog could not be loaded."));return;}
  const items=published().filter(c=>state.saved.includes(c.id));
  const focus=items.find(c=>c.id===state.focus)||items[0];
  root.append(el("p","compare-notice","Your plans and skills stay in this browser. Suggested activities are for learning, not formal prerequisites or tests of aptitude."));
  const overview=el("div","prep-stats"), inventoryCount=()=>state.skills.filter(k=>Object.hasOwn(skillLabels,k)).length;
  const stats=[
    ["bookmark",String(items.length),"Saved careers"],
    ["check",String(inventoryCount()),"Topics marked familiar"],
    ["route",String(items.reduce((sum,c)=>sum+completedSteps(c.id).size,0)),"Steps completed"]
  ];
  stats.forEach(([ico,value,label],i)=>{const tile=el("div","prep-stat"),mark=el("span","mini-mark"),info=el("div"),number=el("strong","prep-number",value);mark.append(icon(ico));number.dataset.stat=String(i);info.append(number,el("span","",label));tile.append(mark,info);overview.append(tile);});root.append(overview);
  const layout=el("div","prep-layout"),main=el("div","prep-main"),side=el("div","prep-side");
  const inventory=el("section","prep-panel inventory-panel"),inventoryHeading=el("div","prep-panel-heading");
  inventoryHeading.append(el("h2","","My skills inventory"),el("p","","Choose your experience with each topic. Familiar means you understand the basics; practiced means you have applied them."));inventory.append(inventoryHeading);
  const skillBox=el("div","inventory-groups");
  for(const [label,keys] of skillGroups){
    const group=el("fieldset","inventory-group"),legend=el("legend","",label),list=el("div","inventory-options");group.append(legend);
    keys.forEach(key=>{
      const row=el("label","skill-option skill-level-option"),select=el("select");select.dataset.skill=key;select.append(...levelNames.map((label,i)=>new Option(label,String(i))));select.value=String(levelOf(key));select.dataset.level=select.value;
      row.append(el("span","",skillLabels[key]),select);list.append(row);
      select.addEventListener("change",()=>{
        state.levels[key]=Number(select.value);select.dataset.level=select.value;saveLevels();
        overview.querySelector('[data-stat="1"]').textContent=String(inventoryCount());renderLearningSummary();
      });
    });group.append(list);skillBox.append(group);
  }
  const relevantKeys=new Set(preparation[focus?.id]?.skills||[]);
  let showAll=!relevantKeys.size;
  const filter=btn("","secondary inventory-filter",()=>{showAll=!showAll;applyInventoryFilter();});
  function applyInventoryFilter(){
    skillBox.querySelectorAll(".skill-option").forEach(row=>{row.hidden=!showAll&&!relevantKeys.has(row.querySelector("select").dataset.skill);});
    skillBox.querySelectorAll("fieldset").forEach(group=>{group.hidden=!group.querySelector(".skill-option:not([hidden])");});
    filter.textContent=showAll?"Show current career’s topics":"Show all "+Object.keys(skillLabels).length+" topics";
    filter.setAttribute("aria-pressed",String(showAll));
  }
  if(relevantKeys.size)inventory.append(filter);
  inventory.append(skillBox);applyInventoryFilter();side.append(inventory,portabilityPanel());
  if(items.length>1){
    const selection=el("section","prep-panel plan-picker"),selectHead=el("div","prep-panel-heading");
    selectHead.append(el("h2","","Active roadmap"));selection.append(selectHead);
    const choice=el("select");choice.setAttribute("aria-label","Select roadmap career");choice.append(...items.map(c=>new Option(meta(c).name,c.id)));choice.value=focus.id;
    choice.addEventListener("change",()=>{state.focus=choice.value;writeLocal("focus",state.focus);renderPrepare();$("#prepare-view select[aria-label='Select roadmap career']")?.focus();});selection.append(choice);main.append(selection);
  }else if(!items.length)main.append(empty("Save your first career","Pick a published pathway to unlock a tailored learning plan.","Explore careers","#explore","route"));
  const learning=el("section","prep-panel learning-summary");
  function renderLearningSummary(){
    const wasOpen=learning.querySelector("details")?.open||false;learning.replaceChildren();
    if(!focus){learning.append(el("h2","","Discover what to learn next"),el("p","muted","Your experience levels will be compared with a saved career’s suggested practice topics."));return;}
    const coverage=skillCoverage(focus.id);
    const learningHead=el("div","learning-head"),copy=el("div");copy.append(el("h2","","What to learn next"),el("p","muted","Suggested topics for "+meta(focus).name));learningHead.append(copy,btn("Edit skills","secondary",()=>{inventory.scrollIntoView({block:"start",behavior:"auto"});inventory.querySelector(".skill-option:not([hidden]) select")?.focus({preventScroll:true});}));learning.append(learningHead);
    if(!coverage.total){learning.append(el("p","","A tailored topic list has not been added for this career."));return;}
    const row=el("div","coverage-row");row.append(el("strong","",coverage.known+" of "+coverage.total+" topics"),el("span","",Math.round(coverage.known/coverage.total*100)+"% marked familiar"));learning.append(row,progressBar(coverage.known,coverage.total,"Familiar starter topics"));
    const skills=skillsFor(focus.id).sort((a,b)=>a.level-b.level),first=skills[0],r=resources[first.key];
    if(r){
      const priority=el("div","priority-learning");priority.append(el("strong","",first.level<2?"Start here: "+first.label:"Practice next: "+first.label),el("p","",r[3]),externalLearningLink(r[0],r[2]));learning.append(priority);
    }
    const expand=el("details","roadmap-details");expand.open=wasOpen;expand.append(el("summary","","View all "+skills.length+" learning resources"),relatedResources(focus.id));learning.append(expand,el("p","learning-note","Topics are ordered by self-reported experience, not a job readiness score."));

  }
  renderLearningSummary();
  if(focus){
    const guide=preparation[focus.id],steps=planSteps(focus.id),done=completedSteps(focus.id),plan=el("section","prep-panel roadmap-card custom-roadmap");
    const heading=el("div","roadmap-heading"),title=el("div");title.append(el("h2","",meta(focus).name+" roadmap"),el("p","","Research first, then build something practical."));heading.append(careerIcon(focus),title);plan.append(heading);
    const progressText=el("p","roadmap-count",done.size+" of "+steps.length+" steps complete"),track=progressBar(done.size,steps.length,"Roadmap progress");plan.append(progressText,track);
    const next=el("div","next-milestone");next.setAttribute("role","status");
    function updateNext(){
      next.replaceChildren();const step=steps.find(s=>!done.has(s.id));
      next.append(el("span","project-kicker",step?"YOUR NEXT STEP":"ROADMAP COMPLETE"),el("strong","",step?step.title:"All roadmap steps complete"));
      if(step?.desc)next.append(el("p","",step.desc));else if(!step)next.append(el("p","","Review your project deliverables and save a link to your finished work."));
    }
    updateNext();plan.append(next);
    function updateStep(row,check,step){
      check.checked?done.add(step.id):done.delete(step.id);state.progress[focus.id]=[...done];writeLocal("progress",state.progress);
      progressText.textContent=done.size+" of "+steps.length+" steps complete";track.firstElementChild.style.width=done.size/steps.length*100+"%";track.setAttribute("aria-valuenow",String(done.size));row.classList.toggle("checked",check.checked);
      overview.querySelector('[data-stat="2"]').textContent=String(items.reduce((sum,c)=>sum+completedSteps(c.id).size,0));
      updateNext();
    }
    function renderSteps(group,label){
      plan.append(el("h3","roadmap-phase",label));
      group.forEach(step=>{
        const row=el("label","roadmap-step"+(done.has(step.id)?" checked":"")),check=el("input"),copy=el("span","roadmap-copy");check.type="checkbox";check.checked=done.has(step.id);check.dataset.step=String(step.id);copy.append(el("strong","",step.title));if(step.desc)copy.append(el("small","",step.desc));row.append(check,copy);check.addEventListener("change",()=>updateStep(row,check,step));plan.append(row);
      });
    }
    renderSteps(steps.slice(0,milestones.length),"Research fundamentals");
    if(guide){
      const project=el("div","project-box"),mark=el("span","mini-mark");mark.append(icon("code"));const copy=el("div");copy.append(el("span","project-kicker","SUGGESTED PORTFOLIO PROJECT"),el("h3","",guide.project),el("p","",guide.outcome));project.append(mark,copy);plan.append(project);
      renderSteps(steps.slice(milestones.length),"Build your starter project");
      const projectDetails=el("details","roadmap-details project-details");
      projectDetails.append(el("summary","","Project deliverables & optional link"),portfolioPanel(focus.id));plan.append(projectDetails);
    }
    const planLinks=el("div","roadmap-links");planLinks.append(link("Read reviewed career profile",profileURL(focus.id),"text-link"),link("Explore more careers","#explore","text-link"));plan.append(planLinks);main.append(plan);
  }
  main.append(learning);layout.append(main,side);root.append(layout);
}
const pages={discover:"Discover",explore:"Explore careers",compare:"Compare",prepare:"My roadmap",saved:"Saved careers",profile:"Career profile",about:"About"};
function renderPage(){
  const hash=location.hash.slice(1)||"discover",isProfile=hash.startsWith("career/");
  const p=isProfile?"profile":Object.hasOwn(pages,hash)?hash:"discover";
  const changed=state.page!==p;state.page=p;const version=++state.version;
  document.querySelectorAll(".view").forEach(v=>v.hidden=v.id!=="view-"+p);
  document.querySelectorAll("[data-page]").forEach(a=>{if(a.dataset.page===(p==="profile"?"explore":p))a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");});
  $("#breadcrumb").textContent=pages[p];document.title=pages[p]+" | Pathways";renderComparisonTray();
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
preferenceQuestions.forEach(([label,options],i)=>{
  const row=el("label","preference-question"),select=el("select");
  select.name="preference-"+i;select.append(new Option("No preference / unsure",""),...options.map(([value,name])=>new Option(name,value)));
  row.append(el("span","",label),select);$("#preference-options").append(row);
});
$("#assessment-open").addEventListener("click",()=>$("#assessment").showModal());
$("#assessment-close").addEventListener("click",()=>$("#assessment").close());
$("#assessment-form").addEventListener("submit",e=>{
  e.preventDefault();const choices=[...$("#assessment-options").querySelectorAll("input:checked")].map(x=>x.value);
  if(!choices.length){$("#assessment-status").textContent="Choose at least one activity.";return;}
  if(submit.disabled){$("#assessment-status").textContent="Please wait for the current search to finish.";return;}
  pendingPreferences=[...$("#preference-options").querySelectorAll("select")].map(s=>s.value).filter(Boolean);
  $("#assessment-status").textContent="";$("#assessment").close();input.value=choices.join(" ").slice(0,300);form.requestSubmit();
});
initializeIcons();renderPage();loadCatalog();
