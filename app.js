let D={personagens:[],hqs:[]};
const $=s=>document.querySelector(s), app=$('#app'), leitor=$('#leitor');
const esc=t=>String(t||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const pers=id=>D.personagens.find(p=>p.id===id);
const capa=(h,cls='')=>`<div class="capa ${cls}">${h.capa?`<img src="${esc(h.capa)}" alt="" loading="lazy">`:esc((h.titulo||h.nome||'?')[0])}</div>`;
const cardHQ=h=>`<a class="card" href="#/hq/${esc(h.id)}">${capa(h)}<b>${esc(h.titulo)}</b><small>${esc((pers(h.personagem)||{}).nome)}</small></a>`;
const cardP=p=>`<a class="card" href="#/personagem/${esc(p.id)}">${capa({capa:p.foto,titulo:p.nome},'avatar')}<b>${esc(p.nome)}</b></a>`;

function inicio(){
  const dest=D.hqs.filter(h=>h.destaque), novas=[...D.hqs].reverse();
  app.innerHTML=`<div class="hero"><img src="logo.png" alt="Web-Verse Archives"></div>
  <h2>Recomendadas</h2><div class="fileira">${(dest.length?dest:D.hqs).map(cardHQ).join('')||'<p class="vazio">Nenhuma HQ ainda.</p>'}</div>
  <h2>Novidades</h2><div class="fileira">${novas.map(cardHQ).join('')}</div>
  <h2>Personagens</h2><div class="fileira">${D.personagens.map(cardP).join('')}</div>`;
}
function busca(){
  app.innerHTML=`<h2>Buscar</h2><input class="busca" id="q" type="search" placeholder="Título ou personagem" autofocus><div class="grade" id="res"></div>`;
  const f=()=>{
    const q=$('#q').value.trim().toLowerCase();
    const r=D.hqs.filter(h=>!q||(h.titulo+' '+h.descricao+' '+((pers(h.personagem)||{}).nome||'')).toLowerCase().includes(q));
    $('#res').innerHTML=r.map(cardHQ).join('')||'<p class="vazio">Nada encontrado. Tente outra palavra.</p>';
  };
  $('#q').oninput=f;f();
}
function personagens(){app.innerHTML=`<h2>Personagens</h2><div class="grade">${D.personagens.map(cardP).join('')}</div>`}
function personagem(id){
  const p=pers(id); if(!p)return personagens();
  app.innerHTML=`<h2>${esc(p.nome)}</h2><p class="texto">${esc(p.descricao)}</p>
  <h2>HQs</h2><div class="grade">${D.hqs.filter(h=>h.personagem===id).map(cardHQ).join('')||'<p class="vazio">Este personagem ainda não tem HQs.</p>'}</div>`;
}
function hq(id){
  const h=D.hqs.find(x=>x.id===id); if(!h)return inicio();
  const p=pers(h.personagem);
  app.innerHTML=`<div class="hero">${capa(h).replace('class="capa "','class="capa" style="max-width:220px;margin:0 auto"')}</div>
  <h2>${esc(h.titulo)}</h2>
  ${p?`<p class="texto"><a href="#/personagem/${esc(p.id)}">${esc(p.nome)}</a></p>`:''}
  <p class="texto">${esc(h.descricao)}</p>
  <div class="botoes">${h.pdf?`<button class="btn" id="ler">Ler agora</button><a class="btn escuro" href="${esc(h.pdf)}" download>Baixar PDF</a>`:''}
  ${h.cbr?`<a class="btn escuro" href="${esc(h.cbr)}" download>Baixar CBR</a>`:''}</div>`;
  if(h.pdf)$('#ler').onclick=()=>abrir(h);
}
async function abrir(h){
  leitor.classList.add('aberto');
  leitor.innerHTML=`<div class="barra"><b>${esc(h.titulo)}</b><button class="btn" id="fechar">Fechar</button></div><p>Carregando…</p>`;
  $('#fechar').onclick=()=>{leitor.classList.remove('aberto');leitor.innerHTML=''};
  try{
    pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    const pdf=await pdfjsLib.getDocument(h.pdf).promise;
    leitor.querySelector('p').remove();
    for(let n=1;n<=pdf.numPages;n++){
      const pg=await pdf.getPage(n), v=pg.getViewport({scale:1.6}), c=document.createElement('canvas');
      c.width=v.width;c.height=v.height;leitor.appendChild(c);
      await pg.render({canvasContext:c.getContext('2d'),viewport:v}).promise;
    }
  }catch(e){
    const p=leitor.querySelector('p');
    if(p)p.innerHTML=`Não foi possível abrir este PDF. Confira se o arquivo está na pasta <b>hqs</b> com o nome certo, ou use <a href="${esc(h.pdf)}" download>Baixar PDF</a>.`;
  }
}
function rota(){
  const [,r,id]=(location.hash||'#/').slice(1).split('/');
  leitor.classList.remove('aberto');
  document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('ativo',a.dataset.r===(r==='personagem'?'personagens':r==='hq'?'inicio':r||'inicio')));
  window.scrollTo(0,0);
  if(r==='busca')busca();else if(r==='personagens')personagens();else if(r==='personagem')personagem(id);else if(r==='hq')hq(id);else inicio();
}
fetch('hqs.json?'+Date.now()).then(r=>r.json()).then(j=>{D=j;rota()}).catch(()=>{app.innerHTML='<p class="vazio">Não foi possível carregar o catálogo (hqs.json).</p>'});
addEventListener('hashchange',rota);
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
