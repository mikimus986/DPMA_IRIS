(() => {
  const data = (() => { try { return JSON.parse(localStorage.getItem("dpma_iris_data_v1")) || window.IRIS_DATA; } catch (e) { return window.IRIS_DATA; } })();
  const $ = (id) => document.getElementById(id);
  const stopSelect = $("stop-select");
  const dateSelect = $("date-select");
  const departuresEl = $("departures");
  const dialog = $("trip-dialog");
  const fmt = (n) => String(n).padStart(2, "0");
  const minutesToTime = (minutes) => `${fmt(Math.floor(minutes / 60) % 24)}:${fmt(minutes % 60)}`;
  const timeToMinutes = (time) => { const [h,m] = time.split(":").map(Number); return h*60+m; };
  const dateKey = (date) => `${date.getFullYear()}-${fmt(date.getMonth()+1)}-${fmt(date.getDate())}`;

  function serviceType(date) {
    const day = date.getDay();
    return day === 0 ? "sunday" : day === 6 ? "saturday" : "weekdays";
  }
  function serviceLabel(type) {
    return ({weekdays:"Pracovní den",saturday:"Sobota",sunday:"Neděle / svátek"})[type];
  }
  function generateDepartures(line, direction, service) {
    const periods = direction.calendars[service] || [];
    const result = [];
    periods.forEach(period => {
      const start = timeToMinutes(period.from), end = timeToMinutes(period.to);
      for (let t = start; t <= end; t += period.interval) {
        result.push({ line, direction, startMinutes:t, service });
      }
    });
    return result;
  }
  function stopName(id) { return data.stops.find(s => s.id === id)?.name || id; }
  function vehicleFor(line) { return data.vehicles.find(v => v.id === line.vehicleId) || {name:"Neuvedeno",category:"Neuvedeno"}; }

  function render() {
    const stopId = stopSelect.value;
    const date = dateSelect.value ? new Date(`${dateSelect.value}T12:00:00`) : new Date();
    const service = serviceType(date);
    const stop = data.stops.find(s => s.id === stopId);
    $("selected-stop-name").textContent = stop?.name || "—";
    $("today-label").textContent = date.toLocaleDateString("cs-CZ",{weekday:"long",day:"numeric",month:"long",year:"numeric"});
    const now = new Date();
    const isToday = dateKey(date) === dateKey(now);
    const nowMinutes = isToday ? now.getHours()*60+now.getMinutes() : -1;
    const all = [];

    data.lines.forEach(line => line.directions.forEach(direction => {
      const index = direction.stops.findIndex(s => s.stopId === stopId);
      if (index < 0) return;
      generateDepartures(line,direction,service).forEach(dep => {
        const offset = direction.stops[index].minutes;
        const atStop = dep.startMinutes + offset;
        if (!$("show-all").checked && isToday && atStop < nowMinutes) return;
        all.push({...dep,atStop,index});
      });
    }));
    all.sort((a,b)=>a.atStop-b.atStop);
    $("result-count").textContent = `${all.length} ${all.length===1?"spoj":all.length<5?"spoje":"spojů"}`;
    departuresEl.innerHTML = "";
    if (!all.length) {
      departuresEl.innerHTML = `<div class="empty">Pro vybranou zastávku a den nejsou v ukázkových datech žádné další odjezdy.</div>`;
      return;
    }
    all.slice(0,80).forEach(dep => {
      const vehicle = vehicleFor(dep.line);
      const card = document.createElement("button");
      card.type = "button";
      card.className = "departure";
      card.innerHTML = `<span class="line-number" style="background:${dep.line.color}">${dep.line.number}</span>
        <span class="departure-main"><strong>${escapeHtml(dep.direction.name)}</strong><small>${escapeHtml(vehicle.category)} · ${escapeHtml(vehicle.name)} · ${serviceLabel(service)}</small></span>
        <span class="departure-time"><strong>${minutesToTime(dep.atStop)}</strong><small>${isToday && dep.atStop-nowMinutes>=0 ? `za ${dep.atStop-nowMinutes} min` : "jízdní řád"}</small></span><span class="arrow">›</span>`;
      card.addEventListener("click",()=>showTrip(dep,stopId));
      departuresEl.appendChild(card);
    });
  }
  function escapeHtml(s) { return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }

  function showTrip(dep, selectedStopId) {
    const vehicle = vehicleFor(dep.line);
    const selectedIndex = dep.direction.stops.findIndex(s=>s.stopId===selectedStopId);
    $("dialog-title").textContent = `Linka ${dep.line.number} · ${dep.direction.name}`;
    const date = dateSelect.value ? new Date(`${dateSelect.value}T12:00:00`) : new Date();
    const service = serviceType(date);
    const rows = dep.direction.stops.map((stop,i)=>{
      const time = minutesToTime(dep.startMinutes+stop.minutes);
      const current = stop.stopId===selectedStopId;
      return `<li class="${i<selectedIndex?"passed":""}"><time>${time}</time><span>${escapeHtml(stopName(stop.stopId))}</span><span class="stop-tag">${current?"VYBRANÁ ZASTÁVKA":""}</span></li>`;
    }).join("");
    $("trip-detail").innerHTML = `
      <div class="detail-meta">
        <div class="meta-card"><span>Směr</span><strong>${escapeHtml(dep.direction.name)}</strong></div>
        <div class="meta-card"><span>Odjezd ze zastávky</span><strong>${minutesToTime(dep.atStop)}</strong></div>
        <div class="meta-card"><span>Provozní den</span><strong>${serviceLabel(service)}</strong></div>
      </div>
      <div class="vehicle-card"><div class="vehicle-symbol">▰</div><div><small>${escapeHtml(vehicle.category)}</small><strong>${escapeHtml(vehicle.name)}</strong></div></div>
      <h3 class="timetable-title">Jízdní řád spoje · celý směr</h3>
      <ol class="timetable">${rows}</ol>`;
    dialog.showModal();
  }

  data.stops.forEach(stop=>{
    const option=document.createElement("option");option.value=stop.id;option.textContent=stop.name;stopSelect.appendChild(option);
  });
  const today=new Date();dateSelect.value=dateKey(today);
  stopSelect.value=data.stops[0]?.id || "";
  stopSelect.addEventListener("change",render);
  dateSelect.addEventListener("change",render);
  $("show-all").addEventListener("change",render);
  $("refresh-btn").addEventListener("click",render);
  $("close-dialog").addEventListener("click",()=>dialog.close());
  dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close();});
  function tick(){const d=new Date();$("clock").textContent=`${fmt(d.getHours())}:${fmt(d.getMinutes())}:${fmt(d.getSeconds())}`;}
  tick();setInterval(tick,1000);render();
})();