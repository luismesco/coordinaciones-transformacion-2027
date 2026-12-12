const agenda = [
 ['09:00','Venustiano Carranza','Elena Edith Segura Trejo','https://www.youtube.com/watch?v=SAamsdnvKGI&t=1629s'],
 ['10:00','Álvaro Obregón','Javier López Casarín','https://www.youtube.com/watch?v=gpNttTmZzXI&t=203s'],
 ['11:00','Iztacalco','María de Lourdes Paz Reyes','https://www.youtube.com/watch?v=oW_w18BFdvg&t=408s'],
 ['12:00','Iztapalapa',null,'https://www.youtube.com/watch?v=TLJZdxd_TPM','La grabación revisada no contiene un anuncio audible.'],
 ['13:00','La Magdalena Contreras','José Fernando Mercado Guaida','https://www.youtube.com/watch?v=RnHQMHNecjk'],
 ['14:00','Benito Juárez',null,'https://www.youtube.com/watch?v=SAamsdnvKGI&t=1567s','Pendiente. La dirigencia enumeró ocho alcaldías y omitió Benito Juárez.'],
 ['16:00','Gustavo A. Madero'],
 ['17:00','Azcapotzalco'],
 ['18:00','Tlalpan']
];
const portraits = {
 venustianocarranza: ['./fotos/elena-segura.png','https://postamexico.com/cdmx/morena-perfila-a-elena-segura-para-competir-por-venustiano-carranza-en-2027/vl2290225','Morena / POSTA'],
 alvaroobregon: ['./fotos/javier-lopez-casarin.png','https://javierlopezcasarin.com/?page_id=1113','Sitio personal'],
 iztacalco: ['./fotos/lourdes-paz.png','https://sirec.iecm.mx/conoceles/informacion?cdto=ARCgcw%3D%3D','IECM'],
 lamagdalenacontreras: ['./fotos/fernando-mercado.png','https://mcontreras.gob.mx/directorio-alcaldia-2024-2027/','Alcaldía La Magdalena Contreras']
};
const eventStart = Date.parse('2026-12-12T00:00:00-06:00');
const eventEnd = Date.parse('2026-12-13T00:00:00-06:00');
const clock = new Intl.DateTimeFormat('es-MX',{timeZone:'America/Mexico_City',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
const byId = id => document.getElementById(id);

function element(tag, value, className) {
 const node = document.createElement(tag);
 if (value) node.textContent = value;
 if (className) node.className = className;
 return node;
}

function externalLink(label, url) {
 const link = element('a',label);
 link.href = url;
 link.target = '_blank';
 link.rel = 'noopener';
 return link;
}

const normalize = value => value.normalize('NFD').replace(/\p{Diacritic}/gu,'').replace(/[^a-z0-9]/gi,'').toLowerCase();
const mapPaths = Array.from(document.querySelectorAll('[data-borough]'));
const filterButtons = Array.from(document.querySelectorAll('[data-filter]'));
let filter = 'all';
let selected = '';
let cardIndex = 0;
const profileTypes = {
 venustianocarranza: 'Perfil nuevo · diputada federal',
 alvaroobregon: 'Posible reelección · alcalde en funciones',
 iztacalco: 'Posible reelección · alcaldesa en funciones',
 lamagdalenacontreras: 'Posible reelección · alcalde en funciones'
};

function renderAgenda() {
 const count = agenda.filter(row => row[2]).length;
 byId('confirmed').textContent = String(count).padStart(2,'0');
 byId('pending').textContent = String(agenda.length-count).padStart(2,'0');
 const query = normalize(byId('search').value);
 const shown = agenda.filter(([,borough,name]) => {
   const matchesFilter = filter === 'all' || (filter === 'confirmed' ? !!name : !name);
   return matchesFilter && (!selected || selected === normalize(borough)) && normalize(borough + (name || '')).includes(query);
 });
 byId('card-count').textContent = shown.length + (shown.length === 1 ? ' alcaldía' : ' alcaldías');
 cardIndex = Math.min(cardIndex, Math.max(0, shown.length - 1));
 const picker = byId('borough-select');
 picker.replaceChildren(...shown.map(([,borough], index) => {
   const option = element('option',borough);
   option.value = String(index);
   return option;
 }));
 picker.value = String(cardIndex);
 picker.disabled = shown.length < 2;
 byId('previous').disabled = cardIndex === 0;
 byId('next').disabled = cardIndex >= shown.length - 1;
 if (!shown.length) {
   byId('agenda').replaceChildren(element('p','Sin alcaldías para este filtro.'));
   return;
 }
 byId('agenda').replaceChildren(...shown.slice(cardIndex, cardIndex + 1).map(([time,borough,name,source,note]) => {
   const card = element('article',null,'profile');
   const body = element('div',null,'profile__body');
   const portrait = portraits[normalize(borough)];
   if (portrait) {
     const image = element('img',null,'portrait');
     image.src = portrait[0];
     image.alt = 'Retrato de ' + name;
     image.loading = 'lazy';
     card.append(image);
   }
   const status = name ? 'Verificada' : borough === 'Benito Juárez' ? 'Pendiente' : 'Por verificar';
   body.append(
     element('p',time + ' h · ' + borough,'profile__state'),
     element('h3',name || status),
     element('p',note || (name ? profileTypes[normalize(borough)] : 'Horario del cartel original'),'profile__role')
   );
   const posted = Array.from(publishedVideos).find(([,title]) => normalize(title).includes(normalize(borough.replace(/^La /,''))));
   const announcement = source || (posted && 'https://www.youtube.com/watch?v=' + posted[0]);
   if (announcement || portrait) {
     const actions = element('div',null,'profile__actions');
     if (announcement) {
       const link = externalLink(name ? 'Ver anuncio' : 'Ver fuente',announcement);
       link.className = 'button';
       actions.append(link);
     }
     if (portrait) {
       const credit = externalLink('Foto · ' + portrait[2],portrait[1]);
       credit.className = 'button';
       actions.append(credit);
     }
     body.append(actions);
   }
   card.append(body);
   return card;
 }));
}

function selectBorough(path) {
 selected = selected === path.dataset.borough ? '' : path.dataset.borough;
 filter = 'all';
 byId('search').value = '';
 updateFilters();
}

byId('borough-select').addEventListener('change',event => {
 cardIndex = Number(event.target.value);
 renderAgenda();
});
byId('previous').addEventListener('click',() => { cardIndex -= 1; renderAgenda(); });
byId('next').addEventListener('click',() => { cardIndex += 1; renderAgenda(); });
byId('open-sources').addEventListener('click',() => byId('sources').showModal());

function updateFilters() {
 cardIndex = 0;
 for (const button of filterButtons) {
   const active = button.dataset.filter === filter;
   button.classList.toggle('active',active);
   button.setAttribute('aria-pressed',active);
 }
 for (const path of mapPaths) {
   const active = path.dataset.borough === selected;
   path.classList.toggle('selected',active);
   if (path.getAttribute('role') === 'button') path.setAttribute('aria-pressed',active);
 }
 renderAgenda();
}

for (const path of mapPaths) {
 const entry = agenda.find(([,borough]) => normalize(borough) === path.dataset.borough);
 if (!entry) continue;
 path.classList.add('scheduled');
 path.classList.toggle('focus',Boolean(entry[2]));
 path.setAttribute('role','button');
 path.setAttribute('tabindex','0');
 path.addEventListener('click',() => selectBorough(path));
 path.addEventListener('keydown',event => {
   if (event.key !== 'Enter' && event.key !== ' ') return;
   event.preventDefault();
   selectBorough(path);
 });
}
for (const button of filterButtons) {
 button.addEventListener('click',() => {
   selected = '';
   filter = button.dataset.filter;
   updateFilters();
 });
}
byId('search').addEventListener('input',() => {
 selected = '';
 updateFilters();
});

const channelFeed = 'https://www.youtube.com/feeds/videos.xml?channel_id=UCRKhP7WtX0pWiSDWqW4gK0g';
const feedEndpoint = 'https://api.rss2json.com/v1/api.json?rss_url=' + encodeURIComponent(channelFeed);
const officialEndpoint = 'https://morenacdmx.mx/wp-json/wp/v2/posts?after=2026-12-12T00%3A00%3A00&before=2026-12-12T23%3A59%3A59&per_page=30&_fields=title,link';
const relevant = /coordinaci[oó]n|coordinador|designaci[oó]n|nombramiento|comit[eé]s.*defensa|venustiano carranza|[aá]lvaro obreg[oó]n|iztacalco|iztapalapa|magdalena contreras|benito ju[aá]rez|gustavo a\.? madero|azcapotzalco|tlalpan/i;
const publishedVideos = new Map([
 ['SAamsdnvKGI','Venustiano Carranza'],
 ['gpNttTmZzXI','Álvaro Obregón'],
 ['oW_w18BFdvg','Iztacalco'],
 ['TLJZdxd_TPM','Iztapalapa'],
 ['RnHQMHNecjk','La Magdalena Contreras']
]);
let refreshing = false;

async function getJSON(url) {
 const response = await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(11000)});
 if (!response.ok) throw Error('HTTP ' + response.status);
 return response.json();
}

function renderVideos(entries) {
 for (const entry of entries) {
   const rawDate = String(entry.pubDate || '');
   const date = Date.parse(rawDate.replace(' ','T') + (/^\d{4}-\d\d-\d\d[ T]\d\d:\d\d:\d\d$/.test(rawDate) ? 'Z' : ''));
   const url = new URL(entry.link || 'https://www.youtube.com/');
   const id = url.searchParams.get('v');
   if (date < eventStart || date >= eventEnd || !Number.isFinite(date) ||
       url.hostname !== 'www.youtube.com' || !/^[\w-]{11}$/.test(id || '') ||
       !relevant.test(entry.title || '')) continue;
   publishedVideos.set(id,entry.title);
 }
 const list = byId('videos');
 list.hidden = publishedVideos.size === 0;
 list.replaceChildren(...Array.from(publishedVideos,([id,title]) => {
   const li = element('li');
   const link = externalLink(title,'https://www.youtube.com/watch?v=' + id);
   li.append(link);
   if (location.protocol !== 'file:') {
     const play = element('button','Reproducir aquí');
     play.type = 'button';
     play.onclick = () => {
       const frame = element('iframe',null,'video');
       frame.title = title;
       frame.src = 'https://www.youtube-nocookie.com/embed/' + id;
       frame.allowFullscreen = true;
       byId('player').replaceChildren(frame);
     };
     li.append(' ',play);
   }
   return li;
 }));
}

async function refresh() {
 if (refreshing) return;
 refreshing = true;
 byId('refresh').disabled = true;
 renderAgenda();
 try {
   await Promise.all([
     getJSON(feedEndpoint).then(data => {
       if (data.status !== 'ok' || !Array.isArray(data.items)) throw Error('Respuesta de YouTube');
       renderVideos(data.items);
       renderAgenda();
       byId('video-status').textContent = (publishedVideos.size ?
         'Videos del canal relacionados con la jornada.' : 'Sin videos de la jornada en el canal consultado.') +
         ' Última consulta ' + clock.format(new Date()) + ' h.';
     }).catch(() => { byId('video-status').textContent = 'YouTube no respondió. El enlace al canal sigue disponible.'; }),
     getJSON(officialEndpoint).then(posts => {
       if (!Array.isArray(posts)) throw Error('Respuesta del sitio oficial');
       const list = byId('official');
       const links = posts.flatMap(post => {
         const title = new DOMParser().parseFromString(post.title?.rendered || '','text/html').body.textContent.trim();
         const url = new URL(post.link);
         if (!relevant.test(title) || url.origin !== 'https://morenacdmx.mx') return [];
         const li = element('li');
         li.append(externalLink(title,url.href));
         return [li];
       });
       list.replaceChildren(...links);
       list.hidden = !links.length;
       byId('source-status').textContent = links.length ? 'Publicaciones detectadas en Morena CDMX.' : 'Sin publicaciones de la jornada en el sitio oficial consultado.';
     }).catch(() => { byId('source-status').textContent = 'El sitio oficial no respondió en esta consulta.'; })
   ]);
 } finally {
   refreshing = false;
   byId('refresh').disabled = false;
 }
}

function tick() {
 byId('clock').textContent = clock.format(new Date()) + ' CDMX';
}
byId('refresh').addEventListener('click',refresh);
document.addEventListener('visibilitychange',() => { if (!document.hidden) refresh(); });
tick();
updateFilters();
renderVideos([]);
refresh();
setInterval(tick,1000);
setInterval(() => { if (!document.hidden) refresh(); },60000);
