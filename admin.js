(() => {
  const KEY="dpma_iris_data_v1";
  const clone=o=>JSON.parse(JSON.stringify(o));
  let db=load();
  const $=id=>document.getElementById(id);
  function load(){try{return JSON.parse(localStorage.getItem(KEY))||clone(window.IRIS_DATA)}catch(e){return clone(window.IRIS_DATA)}}
  function save(msg="Změny byly uloženy v tomto prohlížeči."){localStorage.setItem(KEY,JSON.stringify(db));render();$("admin-message").textContent=msg;}
  function slug(s){return s.toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");}
  function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
  function empty(text){return `<div class="empty-admin">${text}</div>`;}
  function renderStops(){
    $("stops-count").textContent=db.stops.length+" zastávek";
    $("stops-list").innerHTML=db.stops.map(s=>`<div class="admin-item"><div><strong>${escapeHtml(s.name)}</strong><small>ID: ${escapeHtml(s.id)}</small></div><button class="delete-btn" data-delete-stop="${escapeHtml(s.id)}">Smazat</button></div>`).join("")||empty("Zatím nejsou vytvořené žádné zastávky.");
  }
  function renderVehicles(){
    $("vehicles-count").textContent=db.vehicles.length+" typů vozidel";
    $("vehicles-list").innerHTML=db.vehicles.map(v=>`<div class="admin-item"><div><strong>${escapeHtml(v.name)}</strong><small>${escapeHtml(v.category)} · ID: ${escapeHtml(v.id)}</small></div><button class="delete-btn" data-delete-vehicle="${escapeHtml(v.id)}">Smazat</button></div>`).join("")||empty("Zatím nejsou vytvořené typy vozidel.");
    const options=db.vehicles.map(v=>`<option value="${escapeHtml(v.id)}">${escapeHtml(v.name)}</option>`).join("");
    $("line-vehicle").innerHTML=options||'<option value="">Nejprve přidej vozidlo</option>';
    $("line-vehicle").disabled=!db.vehicles.length;
  }
  function renderLines(){
    $("lines-count").textContent=db.lines.length+" linek";
    const lineOptions=db.lines.map(l=>`<option value="${escapeHtml(l.id)}">Linka ${escapeHtml(l.number)}</option>`).join("");
    $("direction-line").innerHTML=lineOptions||'<option value="">Nejprve vytvoř linku</option>';
    $("direction-line").disabled=!db.lines.length;
    $("lines-list").innerHTML=db.lines.map(l=>{
      const vehicle=db.vehicles.find(v=>v.id===l.vehicleId);
      return `<div class="admin-item line-item"><div class="line-top"><div><strong><span class="line-chip" style="background:${escapeHtml(l.color)}"></span>Linka ${escapeHtml(l.number)}</strong><small>${escapeHtml(vehicle?.name||"Bez přiřazeného vozidla")} · ${l.directions.length} směrů</small></div><button class="delete-btn" data-delete-line="${escapeHtml(l.id)}">Smazat linku</button></div><div class="line-directions">${l.directions.map(d=>`<div class="direction-row"><span><strong>${escapeHtml(d.name)}</strong> · ${d.stops.length} zastávek · intervaly: ${Object.keys(d.calendars).length} typy dnů</span><button data-delete-direction="${escapeHtml(l.id)}|${escapeHtml(d.id)}">Odebrat směr</button></div>`).join("")||'<div class="direction-row">Zatím bez směrů. Přidej směr formulářem výše.</div>'}</div></div>`;
    }).join("")||empty("Zatím nejsou vytvořené žádné linky.");
  }
  function render(){renderStops();renderVehicles();renderLines();}
  document.querySelectorAll(".tab").forEach(btn=>btn.addEventListener("click",()=>{
    document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b===btn));
    document.querySelectorAll(".admin-panel").forEach(p=>p.classList.toggle("active",p.id==="panel-"+btn.dataset.tab));
  }));
  $("stop-form").addEventListener("submit",e=>{
    e.preventDefault();const name=$("stop-name").value.trim(),id=slug($("stop-id").value.trim());
    if(!name||!id)return;if(db.stops.some(s=>s.id===id)){alert("Toto ID zastávky už existuje.");return;}
    db.stops.push({id,name});$("stop-form").reset();save("Zastávka byla přidána.");
  });
  $("vehicle-form").addEventListener("submit",e=>{
    e.preventDefault();const name=$("vehicle-name").value.trim(),id=slug($("vehicle-id").value.trim()),category=$("vehicle-category").value;
    if(db.vehicles.some(v=>v.id===id)){alert("Toto ID vozidla už existuje.");return;}
    db.vehicles.push({id,name,category});$("vehicle-form").reset();save("Typ vozidla byl přidán.");
  });
  $("line-form").addEventListener("submit",e=>{
    e.preventDefault();const number=$("line-number").value.trim(),id=slug(number),vehicleId=$("line-vehicle").value;
    if(db.lines.some(l=>l.id===id)){alert("Tato linka už existuje.");return;}
    db.lines.push({id,number,color:$("line-color").value,vehicleId,directions:[]});$("line-form").reset();save("Linka byla vytvořena. Nyní jí přidej alespoň jeden směr.");
  });
  $("add-direction").addEventListener("click",()=>{
    const line=db.lines.find(l=>l.id===$("direction-line").value);
    const name=$("direction-name").value.trim();
    if(!line||!name){alert("Vyber linku a zadej název směru.");return;}
    let stops=[];
    try{stops=$("direction-stops").value.trim().split(/\\n+/).map(row=>{const [stopId,mins]=row.split("|").map(x=>x.trim());if(!db.stops.some(s=>s.id===stopId))throw Error("Neznámé ID zastávky: "+stopId);const minutes=Number(mins);if(!Number.isFinite(minutes)||minutes<0)throw Error("Neplatný počet minut u "+stopId);return {stopId,minutes};});}
    catch(err){alert(err.message);return;}
    if(stops.length<2||stops[0].minutes!==0){alert("Trasa musí mít alespoň dvě zastávky a první zastávka musí mít 0 minut.");return;}
    let calendars;
    try{calendars=JSON.parse($("direction-calendars").value);}catch(err){alert("Intervaly nejsou platný JSON: "+err.message);return;}
    for(const day of ["weekdays","saturday","sunday"]){if(!Array.isArray(calendars[day])){alert("V intervalech chybí pole "+day+".");return;}for(const p of calendars[day]){if(!p.from||!p.to||!Number.isInteger(Number(p.interval))||Number(p.interval)<1){alert("Každý interval musí mít from, to a kladný interval v minutách.");return;}}}
    line.directions.push({id:slug(name)+"-"+Date.now().toString(36),name,stops,calendars});
    $("direction-name").value="";$("direction-stops").value="";save("Směr a jeho automatický jízdní řád byly přidány.");
  });
  $("stops-list").addEventListener("click",e=>{const id=e.target.dataset.deleteStop;if(!id)return;if(db.lines.some(l=>l.directions.some(d=>d.stops.some(s=>s.stopId===id)))){alert("Zastávka je použita v trase linky. Nejdříve ji odeber z tras.");return;}db.stops=db.stops.filter(s=>s.id!==id);save("Zastávka byla smazána.");});
  $("vehicles-list").addEventListener("click",e=>{const id=e.target.dataset.deleteVehicle;if(!id)return;if(db.lines.some(l=>l.vehicleId===id)){alert("Vozidlo je přiřazeno k lince. Nejdříve změň přiřazení linky.");return;}db.vehicles=db.vehicles.filter(v=>v.id!==id);save("Typ vozidla byl smazán.");});
  $("lines-list").addEventListener("click",e=>{
    const lineId=e.target.dataset.deleteLine;
    if(lineId){if(confirm("Opravdu smazat celou linku a její směry?")){db.lines=db.lines.filter(l=>l.id!==lineId);save("Linka byla smazána.");}return;}
    const raw=e.target.dataset.deleteDirection;if(raw){const [lid,did]=raw.split("|");const line=db.lines.find(l=>l.id===lid);if(line){line.directions=line.directions.filter(d=>d.id!==did);save("Směr byl odebrán.");}}
  });
  $("export-btn").addEventListener("click",()=>{
    const blob=new Blob([JSON.stringify(db,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");
    a.href=url;a.download="dpma-iris-data.json";a.click();URL.revokeObjectURL(url);$("admin-message").textContent="Data byla exportována do JSON.";
  });
  $("import-btn").addEventListener("click",()=>$("import-file").click());
  $("import-file").addEventListener("change",async e=>{
    const file=e.target.files[0];if(!file)return;
    try{const parsed=JSON.parse(await file.text());if(!Array.isArray(parsed.stops)||!Array.isArray(parsed.vehicles)||!Array.isArray(parsed.lines))throw Error("Soubor neobsahuje platná pole stops, vehicles a lines.");db=parsed;save("Data byla úspěšně importována.");}
    catch(err){alert("Import se nezdařil: "+err.message);}e.target.value="";
  });
  const sample={"weekdays":[{"from":"04:00","to":"23:30","interval":10}],"saturday":[{"from":"05:00","to":"23:00","interval":20}],"sunday":[{"from":"06:00","to":"22:00","interval":30}]};
  $("direction-calendars").value=JSON.stringify(sample,null,2);
  render();
})();