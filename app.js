// Built by @frenkiofficial — https://github.com/frenkiofficial
const LA = { preset:0, channel:"Instagram", copies:0 };
const $ = id => document.getElementById(id);
const fields = ["business","product","audience","benefit","price","discount","code","launchDay","tone"];
const CHANNELS = ["Instagram","WhatsApp","Email","X"];
function laState(){
  const s = {}; fields.forEach(f=>s[f]=String($(f).value).trim());
  s.price = Number(s.price)||0; s.discount = Number(s.discount)||0;
  s.earlyBird = $("earlyBird").checked;
  s.tags = LAUNCH_DATA.presets[LA.preset].tags;
  s.launchPrice = s.price*(1-s.discount/100);
  return s;
}
const money = n => "$"+n.toFixed(2);
function laPosts(s){
  const deal = s.discount>0 ? `${s.discount}% off${s.code?` with code ${s.code}`:""} — ${money(s.launchPrice)} instead of ${money(s.price)}` : money(s.price);
  const bird = s.earlyBird ? " First 50 orders get a little bonus from us." : "";
  const open = s.tone==="Playful" ? "Guess what just dropped?" : s.tone==="Professional" ? "Now available:" : "It's here!";
  return {
    Instagram: `${open} The ${s.product} has landed at ${s.business}.\n\nMade for ${s.audience} — it ${s.benefit}.\n\nLaunch offer: ${deal}, from ${s.launchDay}.${bird}\n\nTap the link in bio to shop.\n\n${s.tags.join(" ")}`,
    WhatsApp: `Hi! ${s.business} here — our ${s.product} launches ${s.launchDay}. It ${s.benefit}. Launch price: ${deal}.${bird} Reply YES and we'll send the order link. Reply STOP to opt out.`,
    Email: `Subject: ${s.product} is live at ${s.business} (${s.discount>0?s.discount+"% off":"just launched"})\n\nHello,\n\n${open} The ${s.product} is now available at ${s.business}, made for ${s.audience}. It ${s.benefit}.\n\nLaunch offer: ${deal}, starting ${s.launchDay}.${bird}\n\nShop now and be one of the first to try it.\n\n— ${s.business}`,
    X: `${open} ${s.product} is live at ${s.business} — ${s.benefit}. ${deal} from ${s.launchDay}.${bird} ${s.tags.slice(0,2).join(" ")}`
  };
}
function laChecks(s,posts){
  return [
    ["Product and business named", !!s.product && !!s.business],
    ["Clear audience and benefit", !!s.audience && !!s.benefit],
    ["Price and launch deal shown", s.price>0 && s.discount>0 && !!s.code],
    ["Launch day stated", !!s.launchDay],
    ["X post fits 280 characters", posts.X.length<=280],
    ["WhatsApp has an opt-out line", posts.WhatsApp.includes("STOP")]
  ];
}
function render(){
  const s = laState(), posts = laPosts(s), checks = laChecks(s,posts);
  const score = Math.round(checks.filter(c=>c[1]).length/checks.length*100);
  $("statScore").textContent = score+" / 100";
  $("statChannels").textContent = CHANNELS.length+" / "+CHANNELS.length;
  $("statChars").textContent = posts[LA.channel].length;
  $("statCopies").textContent = LA.copies;
  $("checklist").innerHTML = checks.map(c=>`<li class="${c[1]?"ok":"miss"}">${c[1]?"✓":"○"} ${c[0]}</li>`).join("");
  $("channels").innerHTML = CHANNELS.map(c=>`<button data-c="${c}" class="${c===LA.channel?"active":""}">${c}</button>`).join("");
  document.querySelectorAll("#channels button").forEach(b=>b.onclick=()=>{LA.channel=b.dataset.c;$("copyNote").textContent="";render();});
  $("previewTitle").textContent = "Preview · "+LA.channel;
  $("previewText").textContent = posts[LA.channel];
  $("previewMeta").textContent = posts[LA.channel].length+" characters"+(LA.channel==="X"?" · limit 280":"")+" · launch price "+money(s.launchPrice);
  $("allChannels").innerHTML = CHANNELS.filter(c=>c!==LA.channel).map(c=>`<article class="panel variant" data-c="${c}"><h3>${c}</h3><p>${posts[c].replace(/\n/g,"<br>")}</p><small>${posts[c].length} characters — click to preview</small></article>`).join("");
  document.querySelectorAll("#allChannels .variant").forEach(el=>el.onclick=()=>{LA.channel=el.dataset.c;render();});
  document.querySelectorAll("#presets button").forEach((b,i)=>b.classList.toggle("active",i===LA.preset));
}
function loadPreset(i){
  LA.preset=i; LA.channel="Instagram"; const p=LAUNCH_DATA.presets[i];
  fields.forEach(f=>$(f).value=p[f]); $("earlyBird").checked=p.earlyBird; $("copyNote").textContent=""; render();
}
$("presets").innerHTML = LAUNCH_DATA.presets.map((p,i)=>`<button data-i="${i}">${p.label}</button>`).join("");
document.querySelectorAll("#presets button").forEach(b=>b.onclick=()=>loadPreset(Number(b.dataset.i)));
fields.forEach(f=>$(f).addEventListener("input",render));
$("earlyBird").addEventListener("change",render);
$("copyBtn").onclick = async ()=>{
  try{ await navigator.clipboard.writeText(laPosts(laState())[LA.channel]); }catch(e){}
  LA.copies++; $("copyNote").textContent="Copied ✓ "+LA.channel+" announcement is ready to paste."; render();
};
$("resetBtn").onclick = ()=>{ LA.copies=0; loadPreset(0); };
loadPreset(0);
