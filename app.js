
const models=[["ecmwf_ifs025","ECMWF IFS","Global · 0.25°","EC","Global"],["ncep_gfs_global","GFS","NOAA · Global","GF","Global"],["icon_global","ICON Global","DWD · Global","IC","Global"],["cmc_gem_gdps","GEM","Canada · Global","GM","Global"],["jma_gsm","JMA GSM","Japan · Global","JM","Global"],["meteofrance_arpege_world","ARPEGE","France · Global","AR","Global"],["ukmo_global_deterministic_10km","UKMO Global","UK · Global","UK","Global"],["kma_gdps","KMA GDPS","Korea · Global","KM","Global"],["cma_grapes_global","CMA GRAPES","China · Global","CM","Global"],["bom_access_global","ACCESS-G","Australia · Global","AC","Global"],["ecmwf_aifs025_single","ECMWF AIFS","AI · Global","AI","Global"],["icon_eu","ICON EU","DWD · Europe","EU","Regional"],["icon_d2","ICON D2","DWD · Germany","D2","Regional"],["meteofrance_arome_france","AROME","France","AM","Regional"],["ncep_nbm_conus","NBM","US · CONUS","NB","Regional"],["cmc_gem_rdps","GEM Regional","Canada","GR","Regional"],["jma_msm","JMA MSM","Japan","MS","Regional"],["metno_nordic","MET Nordic","Nordic region","NO","Regional"],["ukmo_uk_deterministic_2km","UK UKV","United Kingdom","UV","Regional"],["knmi_harmonie_arome_europe","HARMONIE","Europe","HA","Regional"],["dmi_harmonie_arome_europe","DMI HARMONIE","Europe","DM","Regional"],["meteoswiss_icon_ch2","ICON CH2","Switzerland","CH","Regional"],["meteoswiss_icon_ch1","ICON CH1","Switzerland","C1","Regional"],["meteofrance_arome_france_hd","AROME HD","France","HD","Regional"],["meteofrance_arpege_europe","ARPEGE Europe","France · Europe","AE","Regional"],["cmc_gem_hrdps","GEM HRDPS","Canada","GH","Regional"],["kma_ldps","KMA LDPS","Korea","KL","Regional"],["knmi_harmonie_arome_netherlands","HARMONIE NL","Netherlands","NL","Regional"],["italia_meteo_arpae_icon_2i","ICON 2I","Italy","IT","Regional"],["geosphere_arome_austria","AROME Austria","Austria","AT","Regional"],["geosphere_claef_austria","C-LAEF Austria","Austria","CL","Regional"]];
const levels=[[1000,0.11,"Near surface","Low-level moisture and temperature. This surface may be below terrain."],[975,0.32,"Boundary layer","Near-surface mixing and local winds can change rapidly."],[950,0.5,"Low levels","Useful for shallow moisture and low cloud assessment."],[925,0.8,"Low-level flow","Often used to examine moisture transport and low-level jets."],[900,1,"Lower troposphere","Check warm layers and moisture transport."],[850,1.5,"Lower troposphere","Temperature and moisture advection are useful here."],[800,1.9,"Lower troposphere","Compare humidity with adjacent levels for shallow layers."],[700,3,"Mid-low levels","Humidity and ascent can help identify cloud-bearing layers."],[600,4.2,"Mid troposphere","Dry intrusions and midlevel moisture are worth checking."],[500,5.6,"Mid troposphere","Troughs and ridges are commonly analyzed using height and wind."],[400,7.2,"Upper midlevels","Cold air and moisture can influence cloud development."],[300,9.2,"Upper troposphere","Strong winds may indicate the jet stream."],[250,10.4,"Jet level","Compare wind speed and direction for jet structure."],[200,11.8,"Upper troposphere","Often near the tropopause, depending on latitude and season."],[150,13.5,"Tropopause region","Interpret temperature changes with latitude and season."],[100,15.8,"Lower stratosphere","Often above the tropopause in midlatitudes."],[70,17.7,"Stratosphere","High-altitude availability varies by model."],[50,19.3,"Stratosphere","Use model height when available to locate this surface."],[30,22,"Upper levels","High-altitude values may be unavailable for many models."]];
const $=id=>document.getElementById(id);
const MIN_WEATHER_OPACITY=0.2;
const RAIN_TRACE_MM_H=0.1;
function weatherOpacity(){let value=Number($('opacity').value);return Number.isFinite(value)?Math.max(MIN_WEATHER_OPACITY,Math.min(1,value/100)):0.9}
function transparentValue(value){return field==='precipitation' && value<RAIN_TRACE_MM_H-1e-9}
const fields={
temperature:{name:'Temperature',icon:'◉',unit:'°C',surface:'temperature_2m',colors:['#30389c','#397be6','#56c5e7','#8dd9b0','#e5e884','#f6a64c','#e34f42','#9a2555'],min:-40,max:40},
wind_speed:{name:'Wind speed',icon:'≋',unit:'km/h',surface:'wind_speed_10m',colors:['#18345b','#2669a3','#24adad','#6dcc8a','#d8df5c','#f59b43','#c43d55'],min:0,max:120},
relative_humidity:{name:'Humidity',icon:'◈',unit:'%',surface:'relative_humidity_2m',colors:['#98603e','#c39a5c','#d7c98a','#8bc5a4','#3b9cbe','#3765b7'],min:0,max:100},
precipitation:{name:'Precipitation',icon:'☂',unit:'mm/h',surface:'precipitation',only:true,colors:['#263b54','#4a82bc','#39b7ad','#69ce69','#e2de4c','#f18b38','#b8316c'],min:0,max:15},
cloud_cover:{name:'Cloud cover',icon:'☁',unit:'%',surface:'cloud_cover',colors:['#244879','#4d79a3','#7793ad','#a9b7c8','#e5eaf0'],min:0,max:100},
dew_point:{name:'Dew point',icon:'♧',unit:'°C',surface:'dew_point_2m',colors:['#30389c','#397be6','#56c5e7','#8dd9b0','#e5e884','#f6a64c','#e34f42'],min:-40,max:35},
pressure:{name:'Sea pressure',icon:'◎',unit:'hPa',surface:'pressure_msl',only:true,colors:['#5247a9','#447fd1','#44b8bc','#92d189','#e0db68','#e89049','#b74b5b'],min:960,max:1040},
cape:{name:'CAPE',icon:'ϟ',unit:'J/kg',surface:'cape',only:true,colors:['#213951','#387fac','#48b3a4','#b7d45d','#f2a344','#dc4d53','#963c8d'],min:0,max:3000},
geopotential_height:{name:'Geo. height',icon:'▥',unit:'m',pressure:true,colors:['#394aa6','#408bc9','#4fc4b4','#a3d37b','#e5d666','#f29b49','#c44b52'],min:0,max:1000}
};
let field='temperature',level='surface',model='ecmwf_ifs025',map,overlay,arrows,marker,baseLayer,labelLayer,point=null,pointSeq=0,requestSeq=0,controller,debounce,baseTime=Math.floor(Date.now()/3600000)*3600,cache=new Map(),pointController;
const elLevel=()=>levels.find(l=>String(l[0])===String(level));
const stamp=()=>baseTime+Number($('hour').value)*3600;
const dateHour=t=>new Date(t*1000).toISOString().slice(0,16);
const timeText=t=>new Intl.DateTimeFormat('en-GB',{timeZone:'UTC',weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(t*1000))+' UTC';
const fieldKey=()=>level==='surface'?fields[field].surface:field+'_'+level+'hPa';
const windKey=t=>t+'_'+(level==='surface'?'10m':level+'hPa');
function setStatus(s,ok=false){$('status').textContent=s;$('dot').style.background=ok?'#54dfbd':'#dfac60'}
function message(s){$('message').textContent=s;$('message').classList.toggle('hidden',!s)}
function initControls(){
$('model').innerHTML=['Global','Regional'].map(g=>'<optgroup label="'+g+'">'+models.filter(m=>m[4]===g).map(m=>'<option value="'+m[0]+'">'+m[1]+' · '+m[2]+'</option>').join('')+'</optgroup>').join('');$('model').value=model;
$('layers').innerHTML=Object.entries(fields).map(([k,f])=>'<button class="layer '+(k===field?'active':'')+'" data-field="'+k+'"><span>'+f.icon+'</span>'+f.name+'</button>').join('');
$('layers').querySelectorAll('button').forEach(b=>b.onclick=()=>{field=b.dataset.field;if(fields[field].only)level='surface';else if(fields[field].pressure&&level==='surface')level='500';updateControls();schedule(true)});
$('model').onchange=e=>{model=e.target.value;schedule(true)};
$('level').onchange=e=>{level=e.target.value;updateControls();schedule(true)};
$('hour').oninput=()=>{$('time').textContent=timeText(stamp())};$('hour').onchange=()=>schedule(true);
$('arrows').onchange=()=>schedule(true);$('opacity').oninput=()=>{let opacity=weatherOpacity();$('opacity').value=Math.round(opacity*100);$('opval').textContent=Math.round(opacity*100)+'%';if(overlay)overlay.setOpacity(opacity)};
$('opacity').oninput();
$('refresh').onclick=()=>{baseTime=Math.floor(Date.now()/3600000)*3600;cache.clear();updateControls();schedule(true)};
$('base').onchange=()=>setBase($('base').value);$('closecontrols').onclick=()=>$('sidebar').classList.remove('open');$('toggle').onclick=()=>$('sidebar').classList.toggle('open');
$('closeinspect').onclick=()=>{point=null;pointSeq++;if(pointController)pointController.abort();$('inspect').classList.add('hidden');if(marker){marker.remove();marker=null}};
$('searchform').onsubmit=e=>{e.preventDefault();search()};
}
function updateControls(){
$('layers').querySelectorAll('button').forEach(b=>b.classList.toggle('active',b.dataset.field===field));
$('level').innerHTML=(fields[field].pressure?'':'<option value="surface">Surface / near ground</option>')+(fields[field].only?'':levels.map(l=>'<option value="'+l[0]+'">'+l[0]+' hPa · ~'+l[1]+' km</option>').join(''));
$('level').value=level;$('level').disabled=!!fields[field].only;
let l=elLevel();$('notetitle').textContent=l?l[0]+' hPa · '+l[2]:'Surface conditions';$('notetext').textContent=l?l[3]:'Surface fields use their standard measurement heights. Wind is at 10 m, temperature and humidity at 2 m.';
$('time').textContent=timeText(stamp());updateLegend();
}
function scale(){let f=fields[field],lo=f.min,hi=f.max;if(level!=='surface'){let z=elLevel()?.[1]||0;if(field==='temperature'||field==='dew_point'){lo=Math.max(-100,-40-z*2.8);hi=Math.max(-35,40-z*3.5)}if(field==='geopotential_height'){lo=Math.max(-500,Math.round(z*1000-1300));hi=Math.round(z*1000+1300)}}return [lo,hi]}
function updateLegend(){let f=fields[field],[lo,hi]=scale();$('legendtitle').textContent=f.name;$('legendunit').textContent=f.unit;$('ramp').style.background='linear-gradient(90deg,'+f.colors.join(',')+')';$('ticks').innerHTML=[lo,(lo+hi)/2,hi].map(v=>'<span>'+Math.round(v)+'</span>').join('');$('legendnote').textContent=field==='precipitation'?'Below '+RAIN_TRACE_MM_H+' mm/h is transparent. Click map to inspect.':'Interpolated forecast grid · click map to inspect'}
const offlineCities=[['New Delhi',28.614,77.209],['Mumbai',19.076,72.878],['Kolkata',22.573,88.364],['Chennai',13.083,80.271],['Bengaluru',12.972,77.595],['Hyderabad',17.385,78.487],['Jaipur',26.912,75.787],['Lucknow',26.846,80.946],['Ahmedabad',23.023,72.571],['Lahore',31.52,74.35],['Islamabad',33.684,73.047],['Karachi',24.86,67.01],['Kathmandu',27.717,85.324],['Dhaka',23.81,90.413],['Colombo',6.927,79.861],['Beijing',39.904,116.407],['Tokyo',35.676,139.65],['Dubai',25.205,55.27],['London',51.507,-0.128],['Paris',48.857,2.352],['New York',40.713,-74.006],['Los Angeles',34.052,-118.244],['Sydney',-33.869,151.209],['Singapore',1.352,103.82],['Bangkok',13.756,100.502],['Cairo',30.044,31.236],['Nairobi',-1.292,36.822],['Cape Town',-33.925,18.424],['São Paulo',-23.55,-46.633],['Mexico City',19.433,-99.133]];
function addOfflineMap(){
map.attributionControl.addAttribution('Made with <a href="https://www.naturalearthdata.com/">Natural Earth</a>');map.createPane('offline');map.getPane('offline').style.zIndex=150;map.getPane('offline').style.pointerEvents='none';
map.createPane('offlinecities');map.getPane('offlinecities').style.zIndex=445;map.getPane('offlinecities').style.pointerEvents='none';
map.createPane('boundaries');map.getPane('boundaries').style.zIndex=420;map.getPane('boundaries').style.pointerEvents='none';
map.createPane('countrylabels');map.getPane('countrylabels').style.zIndex=440;map.getPane('countrylabels').style.pointerEvents='none';
if(window.NE_COUNTRIES){
L.geoJSON(window.NE_COUNTRIES,{pane:'offline',interactive:false,style:{color:'#78939b',weight:1,fillColor:'#355061',fillOpacity:1}}).addTo(map);
countryBorders=L.geoJSON(window.NE_COUNTRIES,{pane:'boundaries',interactive:false,style:{color:'#644f45',weight:1.25,opacity:.8,fill:false}}).addTo(map);
}
countryLabels=L.layerGroup().addTo(map);
for(const c of offlineCities){let icon=L.divIcon({className:'offline-city',html:'&#8226; '+c[0],iconSize:[90,15],iconAnchor:[2,8]});L.marker([c[1],c[2]],{pane:'offlinecities',icon,interactive:false}).addTo(map)}
syncCountries();
}
let countryBorders,countryLabels,baseType='street';
function syncCountries(){
if(!map||!countryLabels)return;
let z=map.getZoom();
if(countryBorders){if(z<=6||baseType==='offline'){if(!map.hasLayer(countryBorders))countryBorders.addTo(map)}else if(map.hasLayer(countryBorders))countryBorders.remove()}
countryLabels.clearLayers();
if(!window.NE_COUNTRIES||z>5)return;
let occupied=[],size=map.getSize(),limit=z<=2?2:z===3?3:z===4?4:5;
let props=window.NE_COUNTRIES.features.map(f=>f.properties).filter(p=>p.ADMIN!=='Antarctica'&&Number.isFinite(p.LABEL_X)&&Number.isFinite(p.LABEL_Y)&&p.LABELRANK<=limit).sort((a,b)=>a.LABELRANK-b.LABELRANK);
for(const p of props){
let ll=[p.LABEL_Y,p.LABEL_X],pt=map.latLngToContainerPoint(ll),name=p.NAME_EN||p.ADMIN,w=Math.min(150,name.length*7+10),h=19;
if(pt.x<0||pt.y<0||pt.x>size.x||pt.y>size.y)continue;
let box=[pt.x-w/2,pt.y-h/2,pt.x+w/2,pt.y+h/2];
if(occupied.some(b=>box[0]<b[2]&&box[2]>b[0]&&box[1]<b[3]&&box[3]>b[1]))continue;
occupied.push(box);
let safe=String(name).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
L.marker(ll,{pane:'countrylabels',interactive:false,icon:L.divIcon({className:'country-label',html:safe,iconSize:[w,h],iconAnchor:[w/2,h/2]})}).addTo(countryLabels)
}
}
function showOffline(visible){
map.getPane('offline').style.display=visible?'':'none';
map.getPane('offlinecities').style.display=visible?'':'none';
map.getContainer().classList.toggle('offline-mode',visible);
if(countryBorders)countryBorders.setStyle({color:visible?'#94aab5':'#644f45'});
}
function setBase(type){
baseType=type;
if(baseLayer){baseLayer.remove();baseLayer=null}if(labelLayer){labelLayer.remove();labelLayer=null}
$('tilemsg').classList.add('hidden');
showOffline(type==='offline');
if(type!=='offline'){
baseLayer=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',maxZoom:19}).addTo(map);
let tileFailures=false;
baseLayer.on('loading',()=>{tileFailures=false});
baseLayer.on('tileerror',e=>{tileFailures=true;e.tile.style.visibility='hidden';showOffline(true);$('tilemsg').classList.remove('hidden')});
baseLayer.on('load',()=>{if(!tileFailures){showOffline(false);$('tilemsg').classList.add('hidden')}});
}else{
}
syncCountries();
$('retrytiles').onclick=()=>{if(baseLayer)baseLayer.redraw();$('tilemsg').classList.add('hidden')};
}
function start(){if(!window.L){setStatus('Map library unavailable');message('Leaflet could not load. Check your internet connection and reload.');return}
map=L.map('map',{zoomControl:true,minZoom:1,maxZoom:13,worldCopyJump:true}).setView([27,77],5);map.createPane('weather');map.getPane('weather').style.zIndex=350;map.getPane('weather').style.pointerEvents='none';map.createPane('labels');map.getPane('labels').style.zIndex=450;map.getPane('labels').style.pointerEvents='none';map.createPane('arrows');map.getPane('arrows').style.zIndex=460;map.getPane('arrows').style.pointerEvents='none';
addOfflineMap();setBase('street');arrows=L.layerGroup().addTo(map);map.on('movestart',()=>{requestSeq++;if(controller)controller.abort();clearTimeout(debounce)});map.on('moveend',()=>{syncCountries();schedule(false)});map.on('zoomend',syncCountries);$('worldview').onclick=()=>map.fitBounds([[-60,-180],[80,180]],{padding:[12,40]});map.on('click',e=>{if(window.innerWidth<=700)$('sidebar').classList.remove('open');inspectPoint(e.latlng)});schedule(false)}
function schedule(refreshPoint){clearTimeout(debounce);requestSeq++;if(controller)controller.abort();if(overlay){overlay.remove();overlay=null}if(arrows)arrows.clearLayers();if(refreshPoint&&point)loadPoint();setStatus('Updating map');message('');debounce=setTimeout(loadGrid,650)}
const normalizeLon=x=>((x+180)%360+360)%360-180;
async function loadGrid(){
if(!map)return;const id=++requestSeq;controller=new AbortController();
const size=map.getSize(),nx=9,ny=7;if(size.x<10||size.y<10)return;
let coords=[];for(let y=0;y<ny;y++){for(let x=0;x<nx;x++){let ll=map.containerPointToLatLng([size.x*x/(nx-1),size.y*y/(ny-1)]);coords.push({lat:Math.max(-85,Math.min(85,ll.lat)),lon:ll.lng})}}
let key=fieldKey(),wantWind=$('arrows').checked,vars=[key];if(wantWind)vars.push(windKey('wind_speed'),windKey('wind_direction'));vars=[...new Set(vars)];
let params=new URLSearchParams({latitude:coords.map(c=>c.lat.toFixed(4)).join(','),longitude:coords.map(c=>normalizeLon(c.lon).toFixed(4)).join(','),models:model,hourly:vars.join(','),timezone:'UTC',timeformat:'unixtime',start_hour:dateHour(stamp()),end_hour:dateHour(stamp())});
let ck=params.toString();try{let rows=cache.get(ck);if(!rows){let r=await fetchWeather('https://api.open-meteo.com/v1/forecast?'+params,{signal:controller.signal});let j=await r.json();if(!r.ok)throw Error(j.reason||'API error');rows=Array.isArray(j)?j:[j];if(cache.size>24)cache.clear();cache.set(ck,rows)}if(id!==requestSeq)return;
let values=rows.map(r=>r?.hourly?.[key]?.[0]);if(values.length!==coords.length||!values.some(Number.isFinite))throw Error('No data for this model, level or region.');
drawGrid(values,nx,ny,coords);if(wantWind)drawArrows(rows,coords,nx,ny);setStatus('Forecast connected',true);message('');
}catch(e){if(id!==requestSeq||e.name==='AbortError')return;setStatus('Layer unavailable');message('Weather layer unavailable. '+(e.message||'Network error')+' Try another model, level or region, then refresh.')}
}
function rgb(hex){return [parseInt(hex.slice(1,3),16),parseInt(hex.slice(3,5),16),parseInt(hex.slice(5,7),16)]}
function color(v,lo,hi,colors){let t=Math.max(0,Math.min(1,(v-lo)/(hi-lo)))*(colors.length-1),i=Math.min(colors.length-2,Math.floor(t)),a=rgb(colors[i]),b=rgb(colors[i+1]),f=t-i;return a.map((n,k)=>Math.round(n+(b[k]-n)*f))}
function drawGrid(values,nx,ny,coords){
const canvas=document.createElement('canvas');canvas.width=480;canvas.height=320;const ctx=canvas.getContext('2d'),im=ctx.createImageData(480,320),[lo,hi]=scale(),colors=fields[field].colors;
for(let py=0;py<320;py++){let gy=py/319*(ny-1),y=Math.min(ny-2,Math.floor(gy)),fy=gy-y;for(let px=0;px<480;px++){let gx=px/479*(nx-1),x=Math.min(nx-2,Math.floor(gx)),fx=gx-x,ids=[y*nx+x,y*nx+x+1,(y+1)*nx+x,(y+1)*nx+x+1],ws=[(1-fx)*(1-fy),fx*(1-fy),(1-fx)*fy,fx*fy],sum=0,w=0;
for(let k=0;k<4;k++){let v=values[ids[k]];if(Number.isFinite(v)){sum+=v*ws[k];w+=ws[k]}}if(w<.55||transparentValue(sum/w))continue;let c=color(sum/w,lo,hi,colors),i=(py*480+px)*4;im.data[i]=c[0];im.data[i+1]=c[1];im.data[i+2]=c[2];im.data[i+3]=255}}
ctx.putImageData(im,0,0);let nw=coords[0],se=coords[coords.length-1];if(overlay)overlay.remove();overlay=L.imageOverlay(canvas.toDataURL(),[[se.lat,nw.lon],[nw.lat,se.lon]],{pane:'weather',opacity:weatherOpacity(),interactive:false}).addTo(map)
}
function drawArrows(rows,coords,nx,ny){arrows.clearLayers();for(let y=1;y<ny;y+=2)for(let x=1;x<nx;x+=2){let i=y*nx+x,d=rows[i]?.hourly?.[windKey('wind_direction')]?.[0],s=rows[i]?.hourly?.[windKey('wind_speed')]?.[0];if(!Number.isFinite(d)||!Number.isFinite(s)||s<1)continue;let icon=L.divIcon({className:'windarrow',iconSize:[25,25],iconAnchor:[12,12],html:'<svg width="25" height="25" viewBox="0 0 24 24" style="transform:rotate('+(d+180)+'deg)" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 21V4M6 10l6-6 6 6"/></svg>'});L.marker([coords[i].lat,coords[i].lon],{icon,pane:'arrows',interactive:false}).addTo(arrows)}}
async function inspectPoint(ll){point={lat:ll.lat,lon:normalizeLon(ll.lng),displayLon:ll.lng};if(marker)marker.remove();marker=L.circleMarker([ll.lat,ll.lng],{radius:7,color:'#fff',weight:2,fillColor:'#173b4a',fillOpacity:1}).addTo(map);loadPoint()}
async function loadPoint(){if(!point)return;let id=++pointSeq;if(pointController)pointController.abort();pointController=new AbortController();$('inspect').classList.remove('hidden');$('pointname').textContent=point.lat.toFixed(3)+'°, '+point.lon.toFixed(3)+'°';$('pointvalue').textContent='Loading…';$('pointtime').textContent=timeText(stamp());$('minichart').innerHTML='';$('pointnote').textContent=elLevel()?.[3]||'Surface forecast at the selected point.';
let params=new URLSearchParams({latitude:point.lat,longitude:point.lon,models:model,hourly:fieldKey(),timezone:'UTC',timeformat:'unixtime',forecast_days:6});
try{let r=await fetchWeather('https://api.open-meteo.com/v1/forecast?'+params,{signal:pointController.signal}),j=await r.json();if(!r.ok||!j.hourly)throw Error();if(id!==pointSeq)return;let times=j.hourly.time,values=j.hourly[fieldKey()],i=times.indexOf(stamp()),v=values?.[i];$('pointvalue').innerHTML=(Number.isFinite(v)?v.toFixed(1).replace(/\.0$/,''):'—')+' <small>'+fields[field].unit+'</small>';drawMini(times,values,i)}catch(e){if(id!==pointSeq||e.name==='AbortError')return;$('pointvalue').textContent='Unavailable';$('pointnote').textContent='Point forecast could not be loaded.'}}
function drawMini(times,values,selected){if(!values)return;let start=Math.max(0,selected-12),end=Math.min(values.length,start+48),a=values.slice(start,end),valid=a.filter(Number.isFinite);if(!valid.length)return;let lo=Math.min(...valid),hi=Math.max(...valid);if(hi===lo)hi=lo+1;let path='',pen=false;for(let i=0;i<a.length;i++){if(!Number.isFinite(a[i])){pen=false;continue}let x=4+242*i/Math.max(1,a.length-1),y=55-45*(a[i]-lo)/(hi-lo);path+=(pen?' L':' M')+x+','+y;pen=true}
$('minichart').innerHTML='<svg class="mini" viewBox="0 0 250 65" aria-label="Point forecast time series"><path d="M4 58H246" stroke="#34495e"/><path d="'+path+'" stroke="#54dfbd" stroke-width="2" fill="none" stroke-linejoin="round"/></svg><div class="row muted"><span>'+new Date(times[start]*1000).toISOString().slice(5,10)+'</span><span>48 h trend</span></div>'}
async function search(){let q=$('search').value.trim(),box=$('results');if(!q)return;let a=q.split(',').map(x=>Number(x.trim()));if(a.length===2&&a.every(Number.isFinite)&&Math.abs(a[0])<=85&&Math.abs(a[1])<=180){map.setView(a,7);box.classList.add('hidden');return}
box.classList.remove('hidden');let matches=offlineCities.filter(c=>c[0].toLowerCase().includes(q.toLowerCase())).slice(0,6);
if(matches.length){box.innerHTML='';for(let c of matches){let b=document.createElement('button');b.textContent=c[0];b.onclick=()=>{map.setView([c[1],c[2]],7);box.classList.add('hidden');$('search').value=c[0]};box.appendChild(b)}return}
box.innerHTML='<button>Searching…</button>';try{let r=await fetchWeather('https://geocoding-api.open-meteo.com/v1/search?'+new URLSearchParams({name:q,count:6,language:'en',format:'json'}));if(!r.ok)throw Error();let j=await r.json();box.innerHTML='';let rows=j.results||[];if(!rows.length)box.textContent='No places found';for(let c of rows){let b=document.createElement('button');b.textContent=[c.name,c.admin1,c.country].filter(Boolean).join(', ');b.onclick=()=>{map.setView([c.latitude,c.longitude],7);box.classList.add('hidden');$('search').value=c.name};box.appendChild(b)}}catch(e){box.textContent='Search unavailable. Enter latitude, longitude.'}}
let localProxy=false;
async function fetchWeather(url,options){
if(localProxy){let prefix='https://api.open-meteo.com/v1/forecast?',geo='https://geocoding-api.open-meteo.com/v1/search?';if(url.startsWith(prefix))url='/api/forecast?'+url.slice(prefix.length);else if(url.startsWith(geo))url='/api/geocode?'+url.slice(geo.length)}
return fetch(url,options)
}
async function boot(){
if(location.protocol==='http:'||location.protocol==='https:'){try{let r=await fetch('viewer-config.json',{cache:'no-store'});if(r.ok)localProxy=!!(await r.json()).localProxy}catch(e){}}
initControls();updateControls();start()
}
boot();

// Service workers require HTTPS or localhost. The viewer still works without one.
if ('serviceWorker' in navigator && window.isSecureContext) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./service-worker.js', {scope:'./'}).catch(error => {
      console.warn('Offline viewer registration failed:', error);
    });
  });
}


