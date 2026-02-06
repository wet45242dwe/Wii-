/*** Appending following code to script.js ***/
/* --- Footnote modals, PDF export via html2pdf, and external links --- */

// Default canonical links for footnotes (you may change these later)
const canonicalLinks = {
  a: 'https://en.wikipedia.org/wiki/GameCube',
  c: 'https://en.wikipedia.org/wiki/Nintendo_Wi-Fi_Connection',
  d: 'https://en.wikipedia.org/wiki/WiiConnect24',
  e: 'https://en.wikipedia.org/wiki/Wii_Shop_Channel'
};

// Reuse systemInfo and footnotes objects defined earlier in script.js; if not present, redefine minimally
if(typeof systemInfo === 'undefined' || typeof footnotes === 'undefined'){
  window.systemInfo = {
    "System": "Wii system software",
    "CPU": "IBM Broadway @ 729 MHz",
    "Memory": "24 MB 1T-SRAM + 64 MB GDDR3 SDRAM",
    "Storage": "512 MB flash memory",
    "Removable storage": "SD card; GameCube Memory Card[a]",
    "Display": "Video output formats (composite/component/others via adapter)",
    "Graphics": "ATI Hollywood @ 243 MHz",
    "Controller input": "Wii Remote (Plus); GameCube controller[a]; Nintendo DS; Wii Balance Board",
    "Connectivity": "Wi‑Fi (802.11b/g); Bluetooth 2.0; 2 × USB 2.0[17]",
    "Online services": "Nintendo Wi‑Fi Connection[c]; WiiConnect24[d]; Wii Shop Channel[e]"
  };
  window.footnotes = {
    a: { title: 'GameCube compatibility', text: 'Some Wii models included GameCube controller ports and supported GameCube games and memory cards. Not all Wii revisions support GameCube controllers.' },
    c: { title: 'Nintendo Wi‑Fi Connection (service)', text: 'Nintendo Wi‑Fi Connection was an online multiplayer service operated by Nintendo for Wii and DS games. The service has been discontinued (July 2014).' },
    d: { title: 'WiiConnect24', text: 'WiiConnect24 allowed the Wii to stay connected for background updates and messages. The service was discontinued in 2013-2014 in many regions.' },
    e: { title: 'Wii Shop Channel', text: 'Wii Shop Channel allowed users to purchase and download games and channels. The channel was discontinued; content availability may no longer exist.' }
  };
}

// Panel DOM refs
const panelElem = document.getElementById('system-panel');
const panelBodyElem = document.getElementById('system-panel-body');
const panelFootnotesElem = document.getElementById('system-panel-footnotes');
const btnPdf = document.getElementById('system-pdf');

// Render panel content with footnote "More" buttons
function renderPanelWithFootnoteButtons(){
  if(!panelBodyElem) return;
  panelBodyElem.innerHTML = '';

  const intro = document.createElement('p');
  intro.style.color = '#445b5f';
  intro.textContent = 'Below are system software/hardware details for the Wii. Click a footnote marker to jump to details, or click "More" for each footnote to see sources and open them.';
  panelBodyElem.appendChild(intro);

  const dl = document.createElement('dl');
  dl.className = 'system-specs';

  Object.entries(systemInfo).forEach(([k,v]) => {
    const dt = document.createElement('dt'); dt.textContent = k;
    const dd = document.createElement('dd');
    // replace markers [a], [c]... with clickable fn link and a 'More' button near footnotes area
    const replaced = String(v).replace(/\[([a-z0-9]+)\]/gi, (m, id) => {
      return ` <a href="#fn-${id}" class="fn-link" data-fn="${id}">[${id}]</a>`;
    });
    dd.innerHTML = replaced;
    dl.appendChild(dt); dl.appendChild(dd);
  });

  panelBodyElem.appendChild(dl);

  // Footnotes area with More buttons
  panelFootnotesElem.innerHTML = '';
  const h3 = document.createElement('h3'); h3.textContent = 'Footnotes'; panelFootnotesElem.appendChild(h3);

  Object.entries(footnotes).forEach(([id, obj]) => {
    const wrap = document.createElement('div'); wrap.id = `fn-${id}`; wrap.style.marginBottom = '10px';
    const strong = document.createElement('strong'); strong.textContent = `[${id}] ${obj.title}`;
    const p = document.createElement('div'); p.textContent = obj.text; p.style.marginTop = '6px';
    // More button
    const more = document.createElement('button'); more.className = 'panel-btn'; more.style.marginLeft = '10px'; more.textContent = 'More';
    more.addEventListener('click', () => openFootnoteModal(id));
    // Source link (open in new tab)
    const src = document.createElement('a'); src.href = canonicalLinks[id] || '#'; src.target = '_blank'; src.rel = 'noopener'; src.textContent = 'Open source'; src.style.marginLeft = '10px'; src.className = 'fn-link';

    wrap.appendChild(strong); wrap.appendChild(more); wrap.appendChild(src); wrap.appendChild(p);
    panelFootnotesElem.appendChild(wrap);
  });

  // timestamp
  const meta = document.createElement('div'); meta.style.marginTop = '10px'; meta.style.fontSize = '12px'; meta.style.color = '#6b7b80'; meta.textContent = `Rendered: ${new Date().toLocaleString()}`;
  panelBodyElem.appendChild(meta);
}

// Footnote modal implementation
let fnModalBackdrop = null;
function createFnModal(){
  if(fnModalBackdrop) return;
  fnModalBackdrop = document.createElement('div'); fnModalBackdrop.className = 'fn-modal-backdrop';
  const modal = document.createElement('div'); modal.className = 'fn-modal';
  const close = document.createElement('button'); close.className = 'fn-close'; close.innerHTML = '&times;';
  close.addEventListener('click', () => fnModalBackdrop.classList.remove('open'));
  const title = document.createElement('h3'); title.id = 'fn-modal-title';
  const body = document.createElement('div'); body.id = 'fn-modal-body'; body.style.marginTop = '8px';
  const links = document.createElement('div'); links.className = 'fn-links'; links.id = 'fn-modal-links';
  modal.appendChild(close); modal.appendChild(title); modal.appendChild(body); modal.appendChild(links);
  fnModalBackdrop.appendChild(modal);
  document.body.appendChild(fnModalBackdrop);
}
function openFootnoteModal(id){
  createFnModal();
  const obj = footnotes[id];
  if(!obj) return;
  document.getElementById('fn-modal-title').textContent = `${obj.title} [${id}]`;
  document.getElementById('fn-modal-body').textContent = obj.text;
  const links = document.getElementById('fn-modal-links'); links.innerHTML = '';
  const srcUrl = canonicalLinks[id];
  if(srcUrl){
    const a = document.createElement('a'); a.href = srcUrl; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Open canonical source'; links.appendChild(a);
  }
  const closeBtn = document.createElement('button'); closeBtn.textContent = 'Close'; closeBtn.className = 'panel-btn'; closeBtn.style.marginLeft = '12px'; closeBtn.addEventListener('click', () => fnModalBackdrop.classList.remove('open'));
  links.appendChild(closeBtn);
  fnModalBackdrop.classList.add('open');
}
// Dismiss modal by clicking backdrop
document.addEventListener('click', (e) => {
  if(fnModalBackdrop && e.target === fnModalBackdrop) fnModalBackdrop.classList.remove('open');
});

// Attach handlers for fn-link clicks (scroll to footnote inside panel)
document.addEventListener('click', (e) => {
  const a = e.target.closest('.fn-link');
  if(!a) return;
  e.preventDefault();
  const id = a.dataset.fn || (a.getAttribute('href') || '').replace('#fn-','');
  const target = document.getElementById(`fn-${id}`);
  if(target){
    if(!panelElem.classList.contains('open')) panelElem.classList.add('open');
    target.scrollIntoView({behavior:'smooth', block:'center'});
  }
});

// PDF export using html2pdf (client-side)
if(btnPdf){
  btnPdf.addEventListener('click', () => {
    if(!panelElem.classList.contains('open')) panelElem.classList.add('open');
    // small timeout to ensure panel is fully in DOM and visible
    setTimeout(() => {
      const opt = {
        margin:       10,
        filename:     'wii-system-info.pdf',
        image:        { type: 'jpeg', quality: 0.95 },
        html2canvas:  { scale: 2, useCORS: true },
        jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
      };
      html2pdf().set(opt).from(panelElem).save();
    }, 420);
  });
}

// Wire up Download JSON button (if present)
const btnJson = document.getElementById('system-download');
if(btnJson){
  btnJson.addEventListener('click', () => {
    const obj = { systemInfo, footnotes, exportedAt: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'wii-system-info.json'; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  });
}

// Render the panel content initially when panel opens
const origOpenPanel = window.openPanel || function(){ if(panelElem) panelElem.classList.add('open'); };
function openPanelWithRender(){ renderPanelWithFootnoteButtons(); origOpenPanel(); }
// Override existing global openPanel function if it exists
window.openPanel = openPanelWithRender;

// If the wiiButton exists, rebind its click to openPanelWithRender
const wiiBtn = document.getElementById('wii-button');
if(wiiBtn){ wiiBtn.removeEventListener('click', window.openPanel); wiiBtn.addEventListener('click', () => { if(panelElem.classList.contains('open')) closePanel(); else openPanelWithRender(); }); }

// Ensure panel is initially closed
if(panelElem) panelElem.classList.remove('open');
