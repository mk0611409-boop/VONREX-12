const $=s=>document.querySelector(s);
function toast(t){const x=$("#toast");x.textContent=t;x.classList.add("show");setTimeout(()=>x.classList.remove("show"),2300)}
function view(name){document.querySelectorAll(".view").forEach(x=>x.classList.remove("active"));$("#"+name).classList.add("active");document.querySelectorAll(".nav").forEach(x=>x.classList.toggle("active",x.dataset.view===name));$("#pageTitle").textContent=({chat:"المحادثة",files:"مدير الملفات",editor:"محرر الأكواد"})[name];$("#sidebar").classList.remove("open")}
document.querySelectorAll(".nav").forEach(x=>x.onclick=()=>view(x.dataset.view));
$("#menu").onclick=()=>$("#sidebar").classList.toggle("open");
$("#newChat").onclick=()=>{$("#messages").innerHTML="";$("#welcome").style.display="block";view("chat")};
document.querySelectorAll(".card").forEach(x=>x.onclick=()=>{$("#prompt").value=x.dataset.prompt;$("#prompt").focus()});
function message(role,text){const d=document.createElement("div");d.className="msg "+role;d.textContent=text;$("#messages").append(d);$("#messages").scrollTop=$("#messages").scrollHeight;$("#welcome").style.display="none"}
$("#chatForm").onsubmit=async e=>{e.preventDefault();const text=$("#prompt").value.trim();if(!text)return;$("#prompt").value="";message("user",text);const wait=document.createElement("div");wait.className="msg";wait.textContent="VONREX بيفكر...";$("#messages").append(wait);try{const r=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:text})});const d=await r.json();wait.remove();message("assistant",d.reply||d.error||"لم يصل رد.");}catch{wait.remove();message("assistant","تعذر الاتصال بالخادم.");}};
$("#prompt").onkeydown=e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();$("#chatForm").requestSubmit()}};
function addFiles(list){if($("#fileList").textContent.includes("لم تتم"))$("#fileList").textContent="";[...list].forEach(f=>{const row=document.createElement("div");row.className="file";const a=document.createElement("b"),b=document.createElement("span");a.textContent=f.name;b.textContent=(f.size/1024).toFixed(1)+" KB";row.append(a,b);$("#fileList").append(row)});toast("تمت إضافة الملفات للقائمة")}
$("#drop").onclick=()=>$("#filePicker").click();$("#filePicker").onchange=e=>addFiles(e.target.files);
$("#drop").ondragover=e=>e.preventDefault();$("#drop").ondrop=e=>{e.preventDefault();addFiles(e.dataTransfer.files)};
$("#save").onclick=()=>{const blob=new Blob([$("#code").value],{type:"text/plain"}),a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=$("#filename").value||"untitled.txt";a.click();URL.revokeObjectURL(a.href);toast("تم تنزيل الملف")};
