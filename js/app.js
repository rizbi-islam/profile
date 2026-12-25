(function(){
  const $ = (s,r=document)=>r.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let dataCache = null;

  fetch('data/profile.json').then(r=>r.json()).then(d=>{dataCache=d;render(d);wire();});

  function renderMod(m){
    $('#modPanel').innerHTML = `<div class="card-top"><h3>${esc(m.name)}</h3><span class="tag-pill">${esc(m.scope)}</span></div>
      <p style="margin-top:.45rem">${esc(m.summary)}</p>
      <ul>${m.checks.map(c=>`<li>${esc(c)}</li>`).join('')}</ul>`;
  }

  function render(d){
    const p = d.personal;
    $('#availability').textContent = p.availability;
    $('#headline').textContent = p.headline;
    $('#tagline').textContent = p.tagline;
    $('#heroPhoto').innerHTML = `<img src="${d.assets.hero.src}" alt="${esc(d.assets.hero.alt)}">`;

    $('#impact').innerHTML = d.impact.map(i=>{
      const val = i.value === 'auto' ? '1.8+' : i.value;
      return `<div class="kpi"><b>${esc(val)}</b><span>${esc(i.label)}</span><small>${esc(i.note||'')}</small></div>`;
    }).join('');

    $('#modTabs').innerHTML = d.modules.map((m,i)=>`<button class="chip" data-mod="${esc(m.id)}" aria-pressed="${i===0}">${esc(m.name)}</button>`).join('');
    renderMod(d.modules[0]);

    const hasUrl = x => Boolean((x.links && (x.links.github || x.links.demo)));
    const filters = ['Live & Repos', 'Internal Work', 'All'];
    $('#projFilters').innerHTML = filters.map((f,i)=>`<button class="chip" data-pf="${f}" aria-pressed="${i===0}">${f}</button>`).join('');

    const drawProjs = mode => {
      const list = d.projects.filter(x => mode==='All' ? true : mode==='Live & Repos' ? hasUrl(x) : !hasUrl(x));
      $('#projGrid').innerHTML = list.map(x=>{
        const links = [];
        if(x.links && x.links.demo) links.push(`<a href="${esc(x.links.demo)}" target="_blank" rel="noopener">Live Demo ↗</a>`);
        if(x.links && x.links.github) links.push(`<a href="${esc(x.links.github)}" target="_blank" rel="noopener">GitHub ↗</a>`);
        return `<article class="card">
          <div class="card-top"><span class="tag-pill">${esc(x.kind)}</span><span class="tag-pill ${hasUrl(x)?'live':''}">${esc(x.status)}</span></div>
          <h3>${esc(x.title)}</h3>
          <p>${esc(x.problem || x.solution || '')}</p>
          ${links.length?`<div class="card-links">${links.join('')}</div>`:''}
          <div class="stack">${(x.technologies||[]).map(t=>`<span>${esc(t)}</span>`).join('')}</div>
        </article>`;
      }).join('');
    };
    drawProjs('Live & Repos');

    $('#timeline').innerHTML = d.experience.map(e=>`<article class="card">
      <div class="card-top"><h3>${esc(e.position)} · ${esc(e.company)}</h3><span class="tag-pill">${esc(e.period)}</span></div>
      <p class="muted-note">${esc(e.location)}</p>
      <ul style="list-style:disc;padding-left:1.2rem;font-size:.9rem">${e.achievements.map(a=>`<li>${esc(a)}</li>`).join('')}</ul>
    </article>`).join('');

    $('#skillGrid').innerHTML = d.skills.groups.slice(0,3).map(g=>`<div class="card">
      <h3>${esc(g.name)}</h3>
      <ul>${g.items.map(i=>`<li>${esc(i.name)} <span class="muted-note">(${esc(i.tier)})</span></li>`).join('')}</ul>
    </div>`).join('');

    const edu = d.education[0];
    const certs = d.certifications.map(c=>`${c.name} (${c.issuer})`).join(' · ');
    $('#eduGrid').innerHTML = `<div class="card"><h3>${esc(edu.degree)}</h3><p>${esc(edu.institution)} · ${esc(edu.period)}</p></div>
      <div class="card"><h3>Certifications</h3><p>${esc(certs)}</p></div>`;

    $('#contactMeta').textContent = `${p.location} · ${p.phone} · ${p.email}`;
    $('#clinks').innerHTML = `<a href="mailto:${esc(p.email)}">Email</a>
      <a href="${esc(p.social.linkedin)}" target="_blank" rel="noopener">LinkedIn</a>
      <a href="${esc(p.social.github)}" target="_blank" rel="noopener">GitHub</a>`;
  }

  function wire(){
    $('#yr').textContent = new Date().getFullYear();
    const tb = $('#theme');
    tb.addEventListener('click',()=>{
      const root = document.documentElement;
      const next = root.getAttribute('data-theme')==='dark'?'light':'dark';
      root.setAttribute('data-theme',next);
      tb.textContent = next==='dark'?'☀':'☾';
    });
    $('#burger').addEventListener('click',()=>$('#links').classList.toggle('open'));
    document.addEventListener('click',e=>{
      const mb = e.target.closest('[data-mod]');
      if(mb && dataCache){
        $('#modTabs').querySelectorAll('.chip').forEach(b=>b.setAttribute('aria-pressed',b===mb));
        renderMod(dataCache.modules.find(m=>m.id===mb.dataset.mod));
      }
      const pf = e.target.closest('[data-pf]');
      if(pf && dataCache){
        $('#projFilters').querySelectorAll('.chip').forEach(b=>b.setAttribute('aria-pressed',b===pf));
        const mode = pf.dataset.pf;
        const hasUrl = x => Boolean((x.links && (x.links.github || x.links.demo)));
        const list = dataCache.projects.filter(x => mode==='All' ? true : mode==='Live & Repos' ? hasUrl(x) : !hasUrl(x));
        $('#projGrid').innerHTML = list.map(x=>{
          const links = [];
          if(x.links && x.links.demo) links.push(`<a href="${esc(x.links.demo)}" target="_blank" rel="noopener">Live Demo ↗</a>`);
          if(x.links && x.links.github) links.push(`<a href="${esc(x.links.github)}" target="_blank" rel="noopener">GitHub ↗</a>`);
          return `<article class="card">
            <div class="card-top"><span class="tag-pill">${esc(x.kind)}</span><span class="tag-pill ${hasUrl(x)?'live':''}">${esc(x.status)}</span></div>
            <h3>${esc(x.title)}</h3>
            <p>${esc(x.problem || x.solution || '')}</p>
            ${links.length?`<div class="card-links">${links.join('')}</div>`:''}
            <div class="stack">${(x.technologies||[]).map(t=>`<span>${esc(t)}</span>`).join('')}</div>
          </article>`;
        }).join('');
      }
    });
    addEventListener('scroll',()=>{
      const h = document.documentElement;
      $('#progress').style.width = (h.scrollTop/Math.max(1,h.scrollHeight-h.clientHeight)*100)+'%';
    },{passive:true});
  }
})();
