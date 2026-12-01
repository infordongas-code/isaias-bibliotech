const defaultElectives = [
  {id:1,titulo:"Programação Criativa",area:"Tecnologia",descricao:"Aprenda lógica e crie pequenos projetos usando programação.",icon:"⌘"},
  {id:2,titulo:"Robótica na Prática",area:"Tecnologia",descricao:"Conheça sensores, circuitos e a construção de protótipos.",icon:"⚙"},
  {id:3,titulo:"Arte e Expressão",area:"Arte",descricao:"Explore desenho, criatividade, cores e diferentes linguagens artísticas.",icon:"✿"},
  {id:4,titulo:"Ciência em Ação",area:"Ciências",descricao:"Investigue fenômenos e desenvolva experiências científicas.",icon:"⚗"},
  {id:5,titulo:"Educação Financeira",area:"Sociedade",descricao:"Aprenda a organizar seu dinheiro e tomar decisões conscientes.",icon:"＄"},
  {id:6,titulo:"Comunicação e Mídias",area:"Sociedade",descricao:"Desenvolva sua comunicação e produza conteúdos digitais.",icon:"◎"}
];
const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
let electives = read("conecta_eletivas", defaultElectives);
let registrations = read("conecta_inscricoes", []);
let currentFilter = "Todas";
const grid = document.getElementById("electiveGrid");
const select = document.getElementById("electiveSelect");

function save(){localStorage.setItem("conecta_eletivas",JSON.stringify(electives));localStorage.setItem("conecta_inscricoes",JSON.stringify(registrations));}
function renderElectives(){
  const term=document.getElementById("searchInput").value.toLowerCase();
  const list=electives.filter(e=>(currentFilter==="Todas"||e.area===currentFilter)&&(e.titulo.toLowerCase().includes(term)||e.descricao.toLowerCase().includes(term)));
  grid.innerHTML=list.length?list.map(e=>`<article class="elective-card"><div class="card-top"><span class="card-icon">${e.icon||"✦"}</span><span class="area-tag">${e.area}</span></div><h3>${escapeHTML(e.titulo)}</h3><p>${escapeHTML(e.descricao)}</p><a class="card-link" href="#inscricao" data-choose="${e.id}">Quero participar →</a></article>`).join(""):'<p class="empty">Nenhuma eletiva encontrada.</p>';
  select.innerHTML='<option value="">Selecione uma eletiva</option>'+electives.map(e=>`<option value="${escapeHTML(e.titulo)}">${escapeHTML(e.titulo)}</option>`).join("");
}
function escapeHTML(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function renderRegistrations(){
  document.getElementById("totalRegistrations").textContent=registrations.length;
  document.getElementById("totalElectives").textContent=electives.length;
  document.getElementById("uniqueStudents").textContent=new Set(registrations.map(r=>r.nome.toLowerCase())).size;
  const tbody=document.getElementById("registrationTable");
  tbody.innerHTML=registrations.length?registrations.map((r,i)=>`<tr><td>${escapeHTML(r.nome)}</td><td>${escapeHTML(r.turma)}</td><td>${escapeHTML(r.turno)}</td><td>${escapeHTML(r.eletiva)}</td><td>${r.data}</td><td><button class="delete-btn" data-delete="${i}">Excluir</button></td></tr>`).join(""):'<tr><td colspan="6" class="empty">Nenhuma inscrição registrada ainda.</td></tr>';
}
document.getElementById("filterRow").addEventListener("click",e=>{const b=e.target.closest("button[data-filter]");if(!b)return;currentFilter=b.dataset.filter;document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===b));renderElectives();});
document.getElementById("searchInput").addEventListener("input",renderElectives);
grid.addEventListener("click",e=>{const link=e.target.closest("[data-choose]");if(link){const item=electives.find(x=>x.id===Number(link.dataset.choose));if(item)select.value=item.titulo;}});
document.getElementById("signupForm").addEventListener("submit",e=>{
  e.preventDefault();const data=Object.fromEntries(new FormData(e.target).entries());
  if(!electives.some(x=>x.titulo===data.eletiva)){return;}
  if(registrations.some(r=>r.nome.toLowerCase()===data.nome.trim().toLowerCase()&&r.eletiva===data.eletiva)){
    document.getElementById("formFeedback").textContent="Você já possui uma inscrição nesta eletiva.";return;
  }
  registrations.push({...data,nome:data.nome.trim(),data:new Date().toLocaleDateString("pt-BR")});save();renderRegistrations();e.target.reset();
  document.getElementById("formFeedback").textContent="Inscrição registrada com sucesso neste dispositivo!";
});
document.getElementById("registrationTable").addEventListener("click",e=>{const b=e.target.closest("[data-delete]");if(!b)return;if(confirm("Deseja excluir esta inscrição?")){registrations.splice(Number(b.dataset.delete),1);save();renderRegistrations();}});
document.getElementById("addElectiveForm").addEventListener("submit",e=>{
  e.preventDefault();const d=Object.fromEntries(new FormData(e.target).entries());
  if(electives.some(x=>x.titulo.toLowerCase()===d.titulo.trim().toLowerCase())){alert("Já existe uma eletiva com esse nome.");return;}
  electives.push({id:Date.now(),titulo:d.titulo.trim(),area:d.area,descricao:d.descricao.trim(),icon:"✦"});save();renderElectives();renderRegistrations();e.target.reset();
});
document.getElementById("exportBtn").addEventListener("click",()=>{
  if(!registrations.length){alert("Ainda não há inscrições para exportar.");return;}
  const rows=[["Nome","Turma","Turno","Eletiva","Motivo","Data"],...registrations.map(r=>[r.nome,r.turma,r.turno,r.eletiva,r.motivo,r.data])];
  const csv=rows.map(row=>row.map(v=>'"'+String(v??"").replace(/"/g,'""')+'"').join(";")).join("\n");
  const blob=new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8;"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="inscricoes-eletivas.csv";a.click();URL.revokeObjectURL(url);
});
document.getElementById("menuToggle").addEventListener("click",()=>document.getElementById("mainNav").classList.toggle("open"));
document.querySelectorAll("nav a").forEach(a=>a.addEventListener("click",()=>document.getElementById("mainNav").classList.remove("open")));
renderElectives();renderRegistrations();
