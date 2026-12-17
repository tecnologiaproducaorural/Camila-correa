{
/* ============ dados de partida ============ */
const PRECOS=[['Drenagem linfática',120],['Massagem relaxante',120],['Liberação miofascial',140],['Limpeza de pele',200],['Dermaplaning',150],['Microagulhamento',300],['Pacote com 4 sessões',380,4],['Pacote com 8 sessões',680,8]]
 .map(([nome,valor,sessoes=0],i)=>({id:'s'+(i+1),nome,valor,sessoes,min:60,ordem:i+1}));
const MSG={conf:'Olá, {nome}! Seu horário está marcado: {procedimento}, {data} às {hora}. Posso confirmar? Responda SIM para confirmar ou NÃO para remarcar. Camila Corrêa, Fisioterapeuta',
 lemb:'Oi, {nome}! Passando para lembrar do seu horário: {procedimento}, {data} às {hora}. Posso confirmar? Responda SIM ou NÃO. Camila Corrêa, Fisioterapeuta'};
const DECL='Declaro que realizei o procedimento descrito acima nesta data.';
const COLS=['servicos','clientes','agenda','atendimentos','pacotes','ajustes'];
const FORMAS=['Pix','Dinheiro','Cartão de débito','Cartão de crédito'];
const ST={marcado:'A confirmar',confirmado:'Confirmado',realizado:'Realizado',faltou:'Faltou',cancelado:'Cancelado'};
const{LO,LI,TX}=self.LOGO;document.querySelectorAll('[data-l]').forEach(p=>p.setAttribute('d',self.LOGO[p.dataset.l]));

/* ============ utilidades ============ */
const $=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const p2=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
const dia=s=>{const[a,m,d]=String(s).split('-').map(Number);return new Date(a,m-1,d)};
const mais=(s,n)=>{const d=dia(s);d.setDate(d.getDate()+n);return iso(d)};
const hoje=()=>iso(new Date());
const agora=()=>{const d=new Date();return p2(d.getHours())+':'+p2(d.getMinutes())};
const br=s=>s?String(s).split('-').reverse().join('/'):'';
const SEM=['domingo','segunda-feira','terça-feira','quarta-feira','quinta-feira','sexta-feira','sábado'];
const MES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const extenso=s=>SEM[dia(s).getDay()]+', '+br(s).slice(0,5);
const cap=s=>s[0].toUpperCase()+s.slice(1);
const rs=n=>'R$ '+(Number(n)||0).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
const num=s=>{s=String(s).trim();if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');return Math.max(0,Number(s.replace(/[^\d.]/g,''))||0)};
const novo=c=>c+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const limpa=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const minu=h=>{const[a,b]=String(h).split(':').map(Number);return a*60+(b||0)};
const fim=a=>{const m=minu(a.hora)+(+a.min||60);return p2(Math.floor(m/60)%24)+':'+p2(m%60)};
const fone=t=>{let d=String(t||'').replace(/\D/g,'').replace(/^0+/,'');return d.length===10||d.length===11?'55'+d:d.length===12||d.length===13?d:''};
const foneBr=t=>{const d=fone(t).slice(2);return d?`(${d.slice(0,2)}) ${d.slice(2,-4)}-${d.slice(-4)}`:String(t||'')};
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){return null}};
const I=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC={agenda:I('<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),clientes:I('<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c.8-4 3.700-6 7.500-6s6.700 2 7.500 6"/>'),fichas:I('<path d="M6 3.500h9l4 4v13H6z"/><path d="M9.500 16.500c1.500-3 2.500-3 3 0 .8-1.500 1.700-1.500 3 0M9.500 10h5"/>'),precos:I('<path d="M3.500 12.500V4.500h8l9 9-8 8z"/><circle cx="8" cy="9" r="1.300"/>'),
 mais:I('<path d="M12 5v14M5 12h14"/>'),x:I('<path d="M6 6l12 12M18 6L6 18"/>'),e:I('<path d="M15 5l-7 7 7 7"/>'),d:I('<path d="M9 5l7 7-7 7"/>'),zap:I('<path d="M4 20l1.200-4A8.300 8.300 0 1 1 8.300 19z"/><path d="M9 9c.3 3 2.800 5.600 6 6l1-1.800-2.200-1-.9.9c-1-.5-1.700-1.300-2.200-2.200l.9-.9-1-2.100z"/>'),cal:I('<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.500 10h17M12 13v5M9.500 15.500h5"/>')};
const FLOR=`<svg viewBox="164 141 47 33" aria-hidden="true"><path fill="currentColor" d="${LO}"/></svg>`;
let tt;function toast(m){let t=$('toast');if(!t){t=document.createElement('div');t.id='toast';t.setAttribute('role','status')}t.textContent=m;([...document.querySelectorAll('dialog[open]')].pop()||document.body).append(t);clearTimeout(tt);tt=setTimeout(()=>t.remove(),2600)}

/* ============ guarda dos dados ============
   No Claude: banco da página. Instalado: IndexedDB no aparelho + receptor no Google (config.js). */
const S=Object.fromEntries(COLS.map(c=>[c,{}]));
const CFG=self.CONFIG||{};
const NOCLAUDE=!!(self.claude&&self.claude.use);
let base=null,idb=null,pend={},estado='',pronto=false;
const vivos=c=>Object.values(S[c]).filter(d=>!d.apagado);
/* Repetição: a regra é um registro da agenda com `freq`. Cada data dela é calculada na hora (id = regra_AAAAMMDD)
   e só vira registro próprio quando alguém mexe naquela data. */
const FREQ={semana:'Toda semana',quinzena:'A cada 15 dias',mes:'Todo mês'};
const diasEntre=(a,b)=>Math.round((dia(b)-dia(a))/864e5);
function ocorre(s,d){if(d<s.data||s.ate&&d>s.ate)return false;if(s.freq!=='mes')return diasEntre(s.data,d)%(s.freq==='semana'?7:14)===0;
 const x=dia(d),ult=new Date(x.getFullYear(),x.getMonth()+1,0).getDate();return x.getDate()===Math.min(+s.data.slice(8),ult)}
const idOc=(s,d)=>s.id+'_'+d.replace(/-/g,'');
const dataOc=id=>{const m=/_(\d{4})(\d\d)(\d\d)$/.exec(id);return m?m.slice(1).join('-'):''};
function virtual(s,d){const{freq,ate,upd,...x}=s;return{...x,id:idOc(s,d),serie:s.id,data:d,status:'marcado',aviso:''}}
const pega=(c,id)=>{const d=S[c][id];if(d)return d.apagado?null:d;
 const q=c==='agenda'&&dataOc(String(id||'')),s=q&&S.agenda[id.slice(0,-9)];return s&&s.freq&&!s.apagado&&ocorre(s,q)?virtual(s,q):null};
const txn=(loja,modo,f)=>new Promise((ok,no)=>{if(!idb)return ok();const t=idb.transaction(loja,modo),r=f(t.objectStore(loja));t.oncomplete=()=>ok(r&&r.result);t.onerror=t.onabort=()=>no(t.error)});
async function grava(c,d){
 d={...d,upd:Math.max(Date.now(),(S[c][d.id]?.upd||0)+1)};
 if(base){await base.doc(c+'/'+d.id).set(d);S[c][d.id]=d;return d}
 pend[c+'/'+d.id]=d.upd;
 await txn('docs','readwrite',s=>s.put({k:c+'/'+d.id,c,d,p:1}));
 S[c][d.id]=d;agendaSync();return d}
const apaga=(c,id)=>grava(c,{...pega(c,id),id,apagado:true});

async function abreLocal(){
 try{idb=await new Promise((ok,no)=>{const r=indexedDB.open('camila',1);r.onupgradeneeded=()=>r.result.createObjectStore('docs',{keyPath:'k'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}catch(e){if(!NOCLAUDE)throw e}
 for(const r of await txn('docs','readonly',s=>s.getAll())||[]){S[r.c][r.d.id]=r.d;if(r.p)pend[r.k]=r.d.upd}
 if(!Object.keys(S.servicos).length)for(const p of PRECOS){const d={...p,upd:1};S.servicos[d.id]=d;pend['servicos/'+d.id]=1;await txn('docs','readwrite',s=>s.put({k:'servicos/'+d.id,c:'servicos',d,p:1}))}
 navigator.storage?.persist?.().catch(()=>{});
 pronto=true;tudo();
 addEventListener('online',sync);document.addEventListener('visibilitychange',()=>document.hidden||sync());setInterval(()=>document.hidden||sync(),60000);
 if(CFG.url&&!ls('cc_senha'))pedeSenha();else sync()}

let rodando=false,outra=false,ts;
const agendaSync=()=>{clearTimeout(ts);ts=setTimeout(sync,900)};
async function chama(senha,desde,docs){const r=await fetch(CFG.url,{method:'POST',body:JSON.stringify({senha,desde,docs})});return r.json()}
async function sync(){
 if(!CFG.url||!ls('cc_senha')||!idb)return;
 if(rodando){outra=true;return}
 rodando=true;
 try{
  const lote=Object.entries(pend).slice(0,60);
  const r=await chama(ls('cc_senha'),+ls('cc_rev')||0,lote.map(([k])=>{const[c,id]=k.split('/');return{c,d:S[c][id]}}));
  if(!r.ok){estado=r.erro||'erro';if(r.erro==='senha'){ls('cc_senha',null);pedeSenha('A senha mudou. Digite a senha nova.')}}
  else{
   let mudou=false;
   for(const[k,u]of lote)if(pend[k]===u){delete pend[k];const[c,id]=k.split('/');await txn('docs','readwrite',s=>s.put({k,c,d:S[c][id],p:0}))}
   for(const{c,d}of r.docs||[]){if(!S[c]||!d?.id||(S[c][d.id]?.upd||0)>=d.upd)continue;S[c][d.id]=d;delete pend[c+'/'+d.id];await txn('docs','readwrite',s=>s.put({k:c+'/'+d.id,c,d,p:0}));mudou=true}
   ls('cc_rev',String(r.rev||0));estado='ok';if(Object.keys(pend).length)outra=true;if(mudou)tudo()}
 }catch(e){estado='off'}
 rodando=false;faixa();if(outra&&estado==='ok'){outra=false;agendaSync()}else outra=false}

async function abreClaude(){
 const t=setTimeout(()=>{if(!pronto)$('faixa').textContent='Ainda carregando os dados. Confira a internet.'},10000);
 base=await self.claude.use('db');
 const teste=()=>{if(pronto)return;base=null;clearTimeout(t);for(const c of COLS)S[c]={};return abreLocal()};
 if(!base)return teste();
 let falta=new Set(COLS);
 for(const c of COLS)base.collection(c).onSnapshot(s=>{if(!base)return;if(c==='servicos'&&!s.docs.length&&!pronto&&!s.metadata?.fromCache)return teste();S[c]=Object.fromEntries(s.docs.map(d=>[d.id,{...d.data(),id:d.id}]));falta.delete(c);if(!falta.size){if(!pronto){pronto=true;clearTimeout(t);$('faixa').textContent=''}tudo()}},()=>{if(!pronto)teste()})}
function faixa(){if(NOCLAUDE){if(pronto)$('faixa').textContent=base?'':'Modo de teste: o que você cadastrar fica só neste celular.';return}const n=Object.keys(pend).length;$('faixa').textContent=estado==='off'&&n?`Sem internet: ${n} ${n>1?'alterações guardadas':'alteração guardada'} no aparelho, para enviar depois.`:estado&&!['ok','off','senha'].includes(estado)?'Não consegui sincronizar: '+estado:''}

/* ============ consultas ============ */
const cli=id=>pega('clientes',id);
const nomeC=x=>cli(x.cli)?.nome||x.cliNome||'Cliente';
const servs=()=>vivos('servicos').sort((a,b)=>(a.ordem||99)-(b.ordem||99));
const procs=()=>servs().filter(s=>!s.sessoes);
const doDia=d=>{const v=vivos('agenda');return[...v.filter(a=>!a.freq&&a.data===d),...v.filter(a=>a.freq&&!S.agenda[idOc(a,d)]&&ocorre(a,d)).map(a=>virtual(a,d))].sort((a,b)=>a.hora<b.hora?-1:1)};
const aberto=a=>['marcado','confirmado'].includes(a.status);
async function encerra(sid,de){ /* tira a repetição a partir do dia `de` */
 const s=pega('agenda',sid);for(const a of vivos('agenda'))if(a.serie===sid&&dataOc(a.id)>=de&&aberto(a))await apaga('agenda',a.id);
 if(s)await(de<=s.data?apaga('agenda',sid):grava('agenda',{...s,ate:mais(de,-1)}))}
const usadas=p=>vivos('atendimentos').filter(a=>a.pac===p.id).length;
const pacDe=(c,s)=>vivos('pacotes').filter(p=>p.cli===c&&(!s||!p.serv||p.serv===s)&&usadas(p)<p.total).sort((a,b)=>a.data<b.data?-1:1);
const geral=()=>({conf:MSG.conf,lemb:MSG.lemb,...pega('ajustes','geral')});
function texto(a,tipo){const v={nome:nomeC(a).split(' ')[0],procedimento:a.servNome,data:extenso(a.data),hora:a.hora};return geral()[tipo].replace(/\{(nome|procedimento|data|hora)\}/g,(m,k)=>v[k])}
const zap=(t,m)=>'https://wa.me/'+fone(t)+'?text='+encodeURIComponent(m);
function aConfirmar(){const h=hoje();for(let n=1;n<5;n++){const l=doDia(mais(h,n)).filter(a=>a.status==='marcado');if(l.length)return l}return[]}

/* ============ telas ============ */
const V={tela:'agenda',dia:hoje(),q:'',mes:hoje().slice(0,7)};
const TELAS={agenda:['Agenda','Marcar'],clientes:['Clientes','Nova cliente'],fichas:['Fichas','Atendimento'],precos:['Preços','Novo serviço']};
$('nav').innerHTML=Object.entries(TELAS).map(([k,v])=>`<button data-a="ir" data-id="${k}">${IC[k]}${v[0]}</button>`).join('');
const vazio=(t,s)=>`<div class="vaz">${FLOR}<b>${t}</b>${s}</div>`;
function tudo(){
 document.querySelectorAll('nav button').forEach(b=>b.dataset.id===V.tela?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
 $('mais').innerHTML=IC.mais+TELAS[V.tela][1];
 if(V.tela!=='agenda'&&$('cab').dataset.t!==V.tela)$('cab').innerHTML=`<div class="tit"><h1>${TELAS[V.tela][0]}</h1></div>`;
 if(V.tela==='clientes'&&$('q')&&$('cab').dataset.t==='clientes')listaC();else R[V.tela]();
 $('cab').dataset.t=V.tela;$('mais').hidden=!pronto;if(!pronto)$('main').innerHTML=vazio('Abrindo…','');faixa()}
const ALT=64;
const linhaAg=a=>`<button class="ag ${a.status}" data-a="ag" data-id="${esc(a.id)}"><b>${esc(a.hora)} ${esc(nomeC(a))}</b> ${ST[a.status]||''}</button>`;
/* horários que se cruzam ficam lado a lado */
function faixas(l){const out=[];let g=[],f=0;const fecha=()=>{const n=Math.max(0,...g.map(x=>x.k))+1;g.forEach(x=>out.push({...x,n}));g=[]};
 for(const a of l){const i=minu(a.hora),t=i+(+a.min||60);if(g.length&&i>=f)fecha();let k=0;while(g.some(x=>x.k===k&&x.t>i))k++;g.push({a,i,t,k});f=g.length===1?t:Math.max(f,t)}fecha();return out}
function coluna(x,h0,h1){const l=doDia(x),n=new Date(),nm=n.getHours()*60+n.getMinutes(),fora=l.filter(a=>['cancelado','faltou'].includes(a.status));
 return`<section class="col ${x===V.dia?'sel':''}" aria-label="${extenso(x)}"><div class="grade" data-a="vaga" data-id="${x}" data-h="${h0}" style="height:${(h1-h0)*ALT}px">${faixas(l.filter(a=>!fora.includes(a))).map(({a,i,t,k,n})=>`<button class="bl ${a.status}${t-i<45?' cur':''}" data-a="ag" data-id="${esc(a.id)}" style="top:${(i-h0*60)/60*ALT+1}px;height:${Math.max(26,(t-i)/60*ALT-3)}px;left:${k*100/n}%;width:calc(${100/n}% - 4px)"><b>${esc(nomeC(a))}</b><span>${esc(a.hora)} ${esc(a.servNome)}</span><span>${a.serie?'Repete. ':''}${ST[a.status]}</span></button>`).join('')}${x===hoje()&&nm>=h0*60&&nm<=h1*60?`<i class="ja" style="top:${(nm-h0*60)/60*ALT}px"></i>`:''}</div>${fora.map(linhaAg).join('')}</section>`}
const R={
agenda(){
 const ini=mais(V.dia,-((dia(V.dia).getDay()+6)%7)),ds=[0,1,2,3,4,5,6].map(n=>mais(ini,n)),d=dia(V.dia);
 $('cab').innerHTML=`<div id="sem"><div class="mes"><b>${cap(MES[d.getMonth()])} ${d.getFullYear()}</b><button class="hj" data-a="dia" data-id="${hoje()}">Hoje</button><button class="ico" data-a="dia" data-id="${mais(V.dia,-7)}" aria-label="Semana anterior">${IC.e}</button><button class="ico" data-a="dia" data-id="${mais(V.dia,7)}" aria-label="Próxima semana">${IC.d}</button></div>
 <div class="dias">${ds.map(x=>`<button class="${doDia(x).some(a=>a.status!=='cancelado')?'tem ':''}${x===hoje()?'hoje':''}" data-a="dia" data-id="${x}" aria-pressed="${x===V.dia}" aria-label="${extenso(x)}">${cap(SEM[dia(x).getDay()].slice(0,3))}<strong>${+x.slice(8)}</strong><i></i></button>`).join('')}</div></div>`;
 const c=aConfirmar(),tds=ds.flatMap(doDia),h0=Math.min(7,...tds.map(a=>Math.floor(minu(a.hora)/60))),h1=Math.min(24,Math.max(20,...tds.map(a=>Math.ceil((minu(a.hora)+(+a.min||60))/60))));
 $('main').innerHTML=(c.length?`<button class="avs" data-a="avisos">${IC.zap}<span>${c.length} ${c.length>1?'horários':'horário'} de ${c[0].data===mais(hoje(),1)?'amanhã':extenso(c[0].data)} para confirmar</span>${IC.d}</button>`:'')+
 `<h3 class="dtit">${cap(extenso(V.dia))} <span class="mut">Toque em um horário para marcar</span></h3><div class="semana"><div class="horas" style="height:${(h1-h0)*ALT}px">${Array.from({length:h1-h0},(_,i)=>`<span style="top:${i*ALT}px">${p2(h0+i)}:00</span>`).join('')}</div>${ds.map(x=>coluna(x,h0,h1)).join('')}</div>`},
clientes(){
 $('main').innerHTML=`<input class="busca" id="q" type="search" placeholder="Buscar por nome ou telefone" aria-label="Buscar cliente" autocomplete="off" value="${esc(V.q)}"><div id="lc" class="duas" style="margin-top:8px"></div>`;
 $('q').oninput=e=>{V.q=e.target.value;listaC()};listaC()},
fichas(){
 const l=vivos('atendimentos').filter(a=>a.data.startsWith(V.mes)).sort((a,b)=>(a.data+a.hora)<(b.data+b.hora)?1:-1),pc=vivos('pacotes').filter(p=>p.data.startsWith(V.mes));
 const soma=(x,pg)=>x.filter(a=>!!a.pago===pg).reduce((t,a)=>t+(+a.valor||0),0);
 const[y,m]=V.mes.split('-').map(Number),mv=n=>iso(new Date(y,m-1+n,1)).slice(0,7);
 $('main').innerHTML=`<div class="mes"><b>${cap(MES[m-1])} ${y}</b><button class="ico" data-a="mes" data-id="${mv(-1)}" aria-label="Mês anterior">${IC.e}</button><button class="ico" data-a="mes" data-id="${mv(1)}" aria-label="Próximo mês">${IC.d}</button></div>
 <div class="sum"><div><b>${rs(soma(l,true)+soma(pc,true))}</b><span>recebido</span></div><div><b>${rs(soma(l,false)+soma(pc,false))}</b><span>a receber</span></div></div><p class="mut">${l.length} ${l.length===1?'atendimento':'atendimentos'} no mês</p>
 <div class="duas">${l.map(a=>linhaAt(a,true)).join('')}${pc.map(p=>`<button class="lin" data-a="cli" data-id="${esc(p.cli)}"><span><b>${esc(nomeC(p))}</b><span class="mut">${br(p.data).slice(0,5)} · venda de pacote, ${p.total} sessões</span></span><span class="v">${rs(p.valor)}${p.pago?'':'<br><span class="st deve">a receber</span>'}</span></button>`).join('')}</div>${l.length+pc.length?'':vazio('Nada neste mês','Registre um atendimento e colha a assinatura')}`},
precos(){
 const ln=s=>`<button class="lin" data-a="serv" data-id="${esc(s.id)}"><span><b>${esc(s.nome)}</b><span class="mut">${s.sessoes?rs(s.valor/s.sessoes)+' por sessão':(s.min||60)+' minutos'}</span></span><span class="v">${rs(s.valor)}</span></button>`;
 const a=procs(),b=servs().filter(s=>s.sessoes);
 $('main').innerHTML=`<div class="bts" style="margin-top:0"><button class="b p" data-a="imgPreco">${IC.zap}Enviar tabela em imagem</button><button class="b" data-a="txtPreco">Copiar como texto</button></div><h3>Procedimentos</h3><div class="duas">${a.map(ln).join('')}</div>${b.length?`<h3 style="margin-top:24px">Pacotes</h3><div class="duas">${b.map(ln).join('')}</div>`:''}${a.length+b.length?'':vazio('Tabela vazia','Cadastre o primeiro serviço')}`}
};
const linhaAt=(a,n)=>`<button class="lin" data-a="at" data-id="${esc(a.id)}"><span><b>${esc(n?nomeC(a):a.servNome)}</b><span class="mut">${br(a.data).slice(0,n?5:10)}${n?' · '+esc(a.servNome):' às '+esc(a.hora)}</span></span><span class="v">${a.pac?'Pacote':rs(a.valor)}${a.pac||a.pago?'':'<br><span class="st deve">a receber</span>'}${a.ass?'':'<br><span class="st deve">sem assinatura</span>'}</span></button>`;
const iniciais=n=>esc(String(n).trim().split(/\s+/).filter((x,i,v)=>!i||i===v.length-1).map(x=>x[0]).join('').toUpperCase());
function achaC(q){const s=limpa(q),n=s.replace(/\D/g,'');return vivos('clientes').filter(c=>!s||limpa(c.nome).includes(s)||n.length>2&&String(c.tel).replace(/\D/g,'').includes(n)).sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR'))}
function listaC(){const l=achaC(V.q);$('lc').innerHTML=l.slice(0,200).map(c=>`<button class="lin" data-a="cli" data-id="${esc(c.id)}"><span class="av" style="flex:none">${iniciais(c.nome)}</span><span style="flex:1"><b>${esc(c.nome)}</b><span class="mut">${esc(foneBr(c.tel))||'sem telefone'}</span></span></button>`).join('')||`<div style="grid-column:1/-1">${V.q?vazio('Ninguém encontrado','Confira o nome ou cadastre'):vazio('Nenhuma cliente ainda','Toque em Nova cliente para começar')}</div>`}

/* ============ janelas ============ */
const dlg=$('dlg');let refaz=null,aoSalvar=null;
function abre(t,corpo,salvar,bot='Salvar'){
 aoSalvar=salvar;const tv=$('toast');
 dlg.innerHTML=`<div class="cx"><div class="dt"><h2>${t}</h2><button class="ico" data-a="fecha" aria-label="Fechar">${IC.x}</button></div>${salvar?`<form id="fm" autocomplete="off">${corpo}<p class="erro" id="er" role="alert"></p><button class="b p" style="width:100%;margin-top:8px">${bot}</button></form>`:corpo}</div>`;
 if(tv)dlg.append(tv);if(!dlg.open){dlg.showModal();if(!NOCLAUDE)history.pushState({d:1},'')}dlg.scrollTop=0}
function fecha(){refaz=null;if(dlg.open)dlg.close()}
dlg.addEventListener('close',()=>{refaz=null;if(!NOCLAUDE&&history.state?.d)history.back()});
addEventListener('popstate',()=>{if($('ass').open)$('ass').close();if(dlg.open)dlg.close()});
dlg.addEventListener('click',e=>{if(e.target===dlg&&!aoSalvar)fecha()});
dlg.addEventListener('submit',async e=>{e.preventDefault();const b=e.target.querySelector('.p:last-of-type');if(b.disabled)return;b.disabled=true;
 try{await aoSalvar(Object.fromEntries(new FormData(e.target)))}catch(x){if($('er'))$('er').textContent=x.message||'Não consegui salvar.'}b.disabled=false});
const opt=(l,v)=>l.map(([a,b])=>`<option value="${esc(a)}"${a===v?' selected':''}>${esc(b)}</option>`).join('');
const del=(a,id,t='Apagar')=>`<button type="button" class="b d" data-a="${a}" data-id="${esc(id)}">${t}</button>`;
function certeza(b){if(b.dataset.ok)return true;b.dataset.ok=1;const t=b.textContent;b.textContent='Toque de novo para apagar';setTimeout(()=>{delete b.dataset.ok;b.textContent=t},3500);return false}

/* escolha de cliente: digita o nome; se não existe, cadastra na hora */
const campoC=(id,trava)=>{const c=id&&cli(id);return`<label>Cliente<input id="fc" name="cnome" required placeholder="Digite o nome" autocomplete="off" value="${esc(c?.nome||'')}" ${trava?'readonly':''}></label><input type="hidden" name="cid" id="fcid" value="${esc(c?.id||'')}"><div class="sug" id="sg"></div><label id="ft" hidden>WhatsApp da nova cliente<input name="ctel" type="tel" inputmode="tel" placeholder="(67) 99999-9999"></label>`};
function ligaC(ao){const i=$('fc');const ve=()=>{const id=$('fcid').value,q=i.value.trim();$('ft').hidden=!!id||!q||achaC('').some(c=>limpa(c.nome)===limpa(q));$('sg').innerHTML=!id&&q?achaC(q).slice(0,5).map(c=>`<button type="button" data-c="${esc(c.id)}">${esc(c.nome)}</button>`).join(''):'';ao?.(id)};
 i.oninput=()=>{$('fcid').value='';ve()};$('sg').onclick=e=>{const id=e.target.dataset.c;if(id){$('fcid').value=id;i.value=cli(id).nome;ve()}};ve()}
async function resolveC(f){if(f.cid)return cli(f.cid);const n=f.cnome.trim();if(!n)throw Error('Informe a cliente.');const j=achaC('').find(c=>limpa(c.nome)===limpa(n));if(j)return j;if(f.ctel&&!fone(f.ctel))throw Error('Confira o WhatsApp: use DDD e número.');return grava('clientes',{id:novo('c'),nome:n,tel:f.ctel||'',nasc:'',obs:'',criado:hoje()})}

function fAgenda(a={}){
 const ps=procs().map(s=>[s.id,s.nome]);if(a.serv&&!ps.some(p=>p[0]===a.serv))ps.push([a.serv,a.servNome]);
 const passou=V.dia<hoje()?hoje():V.dia;
 const sr=a.serie&&pega('agenda',a.serie);
 abre(a.id?'Alterar horário':'Marcar horário',(sr?`<label>O que mudar<select name="alc" id="fa">${opt([['um','Só este dia'],['todos','Este e os próximos']],'um')}</select></label>`:'')+campoC(a.cli)+`<label>Procedimento<select name="serv" id="fs" required><option value="">Escolha</option>${opt(ps,a.serv)}</select></label>
 <div class="g2"><label>Dia<input type="date" name="data" id="fd" required value="${a.data||passou}"></label><label>Hora<input type="time" name="hora" id="fh" required value="${a.hora||''}"></label></div>
 <label>Duração em minutos<input name="min" id="fm2" type="number" inputmode="numeric" min="5" max="600" step="5" required value="${a.min||60}"></label>
 <div id="dr"><label>Repetir<select name="rep" id="fr">${opt([['','Não repetir'],...Object.entries(FREQ)],sr?.freq||'')}</select></label><label id="lu">Repetir até<input type="date" name="ate" id="fu" value="${sr?.ate||''}"></label><p class="mut" id="tu" style="margin-top:4px">Deixe em branco para repetir sempre.</p></div><p class="erro" id="cf"></p>
 <label>Observação<textarea name="obs" placeholder="Opcional">${esc(a.obs||'')}</textarea></label>`,async f=>{
  const todos=!sr||f.alc==='todos',rep=todos?f.rep:'';
  if(rep&&f.ate&&f.ate<f.data)throw Error('A data final da repetição é antes do primeiro dia.');
  const c=await resolveC(f),s=pega('servicos',f.serv);
  if(rep||sr&&todos){
   const base={cli:c.id,cliNome:c.nome,serv:f.serv,servNome:s?.nome||a.servNome,data:f.data,hora:f.hora,min:+f.min,obs:f.obs.trim(),aviso:''};
   const d=await grava('agenda',rep?{...base,id:novo('a'),status:'repete',freq:rep,ate:f.ate||''}:{...base,id:novo('a'),status:'marcado'});
   if(sr)await encerra(sr.id,dataOc(a.id));
   if(a.id&&pega('agenda',a.id))await apaga('agenda',a.id);
   V.dia=d.data;V.tela='agenda';tudo();toast(rep?'Horário marcado, '+FREQ[rep].toLowerCase():'Horário salvo');return vAgenda(rep?idOc(d,d.data):d.id)}
  const mudou=a.id&&(a.data!==f.data||a.hora!==f.hora);
  const d=await grava('agenda',{...a,id:a.id||novo('a'),cli:c.id,cliNome:c.nome,serv:f.serv,servNome:s?.nome||a.servNome,data:f.data,hora:f.hora,min:+f.min,obs:f.obs.trim(),status:a.id&&!mudou?a.status:'marcado',aviso:mudou?'':a.aviso||''});
  V.dia=d.data;V.tela='agenda';tudo();toast('Horário salvo');vAgenda(d.id)});
 ligaC();
 const ch=()=>{const h=$('fh').value,d=$('fd').value,m=+$('fm2').value||60,um=sr&&$('fa').value==='um',rep=um?'':$('fr').value,u=$('fu').value;
  $('dr').hidden=!!um;$('lu').hidden=$('tu').hidden=!rep;let x=null;
  if(h&&d)for(let n=0;n<=(rep?92:0)&&!x;n++){const q=mais(d,n);if(n&&!ocorre({data:d,freq:rep,ate:u},q))continue;x=doDia(q).find(o=>o.id!==a.id&&!(sr&&!um&&o.serie===sr.id)&&aberto(o)&&minu(h)<minu(o.hora)+(+o.min||60)&&minu(o.hora)<minu(h)+m)}
  $('cf').textContent=x?`Atenção: ${x.data===d?'':'em '+br(x.data).slice(0,5)+' '}já tem ${nomeC(x)} das ${x.hora} às ${fim(x)}.`:''};
 $('fs').onchange=()=>{const s=pega('servicos',$('fs').value);if(s)$('fm2').value=s.min||60;ch()};for(const i of['fd','fh','fm2','fr','fu','fa'])if($(i))$(i).onchange=ch;ch()}

function botZap(a,tipo,t,cls=''){const c=cli(a.cli);return fone(c?.tel)?`<a class="b ${cls}" data-a="zapou" data-id="${esc(a.id)}" target="_blank" rel="noopener" href="${esc(zap(c.tel,texto(a,tipo)))}">${IC.zap}${t}</a>`:''}
function vAgenda(id){const a=pega('agenda',id);if(!a)return fecha();refaz=()=>vAgenda(id);const c=cli(a.cli),ab=['marcado','confirmado'].includes(a.status),at=vivos('atendimentos').find(x=>x.ag===id);
 abre(esc(nomeC(a)),`<p>${esc(a.servNome)}</p><p><b>${cap(extenso(a.data))}, ${esc(a.hora)} às ${fim(a)}</b></p><span class="st ${a.status}">${ST[a.status]}</span>${a.serie&&pega('agenda',a.serie)?` <span class="st">${FREQ[pega('agenda',a.serie).freq]}</span>`:''}${a.obs?`<p class="mut" style="margin-top:10px">${esc(a.obs)}</p>`:''}
 ${ab?`<div class="bts">${botZap(a,'conf','Enviar confirmação','p')}${botZap(a,'lemb','Enviar lembrete')}${fone(c?.tel)?'':`<button class="b r" data-a="edCli" data-id="${esc(a.cli)}">Cadastrar WhatsApp para enviar mensagem</button>`}</div>${a.aviso?`<p class="mut">Mensagem aberta no WhatsApp em ${esc(a.aviso)}</p>`:''}
 <h3 style="margin-top:18px">A cliente respondeu?</h3><div class="bts" style="margin-top:10px">${a.status==='marcado'?`<button class="b" data-a="st" data-v="confirmado" data-id="${esc(id)}">Confirmou</button>`:''}<button class="b" data-a="edAg" data-id="${esc(id)}">Remarcar</button><button class="b" data-a="st" data-v="cancelado" data-id="${esc(id)}">Cancelou</button>${a.data<=hoje()?`<button class="b" data-a="st" data-v="faltou" data-id="${esc(id)}">Faltou</button>`:''}</div>
 <button class="b p" style="width:100%" data-a="atender" data-id="${esc(id)}">${IC.fichas}Registrar atendimento e assinar</button>`
 :at?`<div class="bts"><button class="b p" data-a="at" data-id="${esc(at.id)}">Ver ficha do atendimento</button></div>`:`<div class="bts"><button class="b" data-a="st" data-v="marcado" data-id="${esc(id)}">Reabrir horário</button></div>`}
 <div class="bts" style="margin-bottom:0">${cli(a.cli)?`<button class="b" data-a="cli" data-id="${esc(a.cli)}">Ver cliente</button>`:''}${a.serie&&pega('agenda',a.serie)?del('delAg',id,'Apagar só este')+del('delSerie',id,'Apagar este e os próximos'):del('delAg',id,'Apagar horário')}</div>`)}
function vAvisos(){const l=aConfirmar();if(!l.length){fecha();return toast('Tudo confirmado')}refaz=vAvisos;
 abre('Confirmar horários',`<p class="mut">${cap(extenso(l[0].data))}. Toque em Enviar: o WhatsApp abre com a mensagem pronta.</p>${l.map(a=>`<div class="lin" style="flex-wrap:wrap"><span style="flex:1 1 100%"><b>${esc(a.hora)} ${esc(nomeC(a))}</b><span class="mut">${a.aviso?'Aberta em '+esc(a.aviso):esc(a.servNome)}</span></span>${botZap(a,'lemb',a.aviso?'De novo':'Enviar',a.aviso?'':'p')||`<button class="b r" data-a="edCli" data-id="${esc(a.cli)}">Pôr telefone</button>`}<button class="b" data-a="st" data-v="confirmado" data-id="${esc(a.id)}">Confirmou</button></div>`).join('')}`)}

function fCli(c={}){abre(c.id?'Alterar cadastro':'Nova cliente',`<label>Nome<input name="nome" id="cn" required autocomplete="off" value="${esc(c.nome||'')}"></label><label>WhatsApp<input name="tel" id="ct" type="tel" inputmode="tel" placeholder="(67) 99999-9999" value="${esc(c.tel?foneBr(c.tel):'')}"></label><div class="g2"><label>Nascimento<input name="nasc" id="cna" type="date" value="${esc(c.nasc||'')}"></label><label>CPF<input name="cpf" id="ccp" inputmode="numeric" placeholder="Opcional" value="${esc(c.cpf||'')}"></label></div><label>Cuidados e observações<textarea name="obs" id="cob" placeholder="Alergias, gestação, remédios, queixas">${esc(c.obs||'')}</textarea></label>`,async f=>{
  if(!f.nome.trim())throw Error('Informe o nome.');if(f.tel.trim()&&!fone(f.tel))throw Error('Confira o WhatsApp: use DDD e número.');
  if(!c.id&&achaC('').some(x=>limpa(x.nome)===limpa(f.nome)))throw Error('Já existe uma cliente com esse nome. Acrescente o sobrenome.');
  const d=await grava('clientes',{...c,...f,nome:f.nome.trim(),id:c.id||novo('c'),criado:c.criado||hoje()});tudo();toast('Cliente salva');vCli(d.id)})}
function vCli(id){const c=cli(id);if(!c){toast('Cadastro apagado');return}refaz=()=>vCli(id);
 const at=vivos('atendimentos').filter(a=>a.cli===id).sort((a,b)=>(a.data+a.hora)<(b.data+b.hora)?1:-1),px=Array.from({length:62},(_,n)=>doDia(mais(hoje(),n))).flat().filter(a=>a.cli===id&&aberto(a)).slice(0,5),pc=vivos('pacotes').filter(p=>p.cli===id).sort((a,b)=>a.data<b.data?1:-1);
 abre(esc(c.nome),`<p class="mut">${esc(foneBr(c.tel))||'Sem telefone'}${c.nasc?' · nasceu em '+br(c.nasc):''}</p>${c.obs?`<p class="avs" style="margin:12px 0 0">${esc(c.obs)}</p>`:''}
 <div class="bts"><button class="b p" data-a="marcaC" data-id="${esc(id)}">${IC.cal}Marcar</button>${fone(c.tel)?`<a class="b" target="_blank" rel="noopener" href="https://wa.me/${fone(c.tel)}">${IC.zap}WhatsApp</a>`:''}<button class="b" data-a="vendeP" data-id="${esc(id)}">Vender pacote</button></div>
 ${px.length?`<h3>Próximos horários</h3>${px.map(a=>`<button class="lin" data-a="ag" data-id="${esc(a.id)}"><span><b>${cap(extenso(a.data))}, ${esc(a.hora)}</b><span class="mut">${esc(a.servNome)}</span></span><span class="st ${a.status}" style="margin:0">${ST[a.status]}</span></button>`).join('')}`:''}
 ${pc.length?`<h3 style="margin-top:20px">Pacotes</h3>${pc.map(p=>{const u=usadas(p);return`<div class="pac"><b>${esc(p.servNome||'Qualquer procedimento')}</b><p class="mut">${u} de ${p.total} sessões feitas · ${rs(p.valor)} em ${br(p.data)}</p><div class="bol">${Array.from({length:p.total},(_,i)=>`<i class="${i<u?'f':''}">${i+1}</i>`).join('')}</div><div class="bts" style="margin:10px 0 0">${p.pago?'':`<button class="b r" data-a="pagoP" data-id="${esc(p.id)}">Marcar como pago</button>`}${u?'':del('delP',p.id,'Apagar pacote')}</div></div>`}).join('')}`:''}
 <h3 style="margin-top:20px">Folha de procedimentos</h3>${at.map(a=>linhaAt(a)).join('')||'<p class="mut" style="padding:8px 0">Nenhum atendimento registrado.</p>'}
 <div class="bts" style="margin-bottom:0"><button class="b" data-a="edCli" data-id="${esc(id)}">Alterar cadastro</button>${del('delCli',id,'Apagar cliente')}</div>`)}
function fPac(cid){const ps=servs().filter(s=>s.sessoes);if(!ps.length)return toast('Cadastre um pacote na tabela de preços');
 abre('Vender pacote',`<p>${esc(cli(cid).nome)}</p><label>Pacote<select name="p" id="pp">${opt(ps.map(s=>[s.id,s.nome]),ps[0].id)}</select></label><label>Procedimento das sessões<select name="serv" id="ps">${opt([['','Qualquer procedimento'],...procs().map(s=>[s.id,s.nome])],'')}</select></label><div class="g2"><label>Valor<input name="valor" id="pv" inputmode="decimal" required value="${String(ps[0].valor).replace('.',',')}"></label><label>Dia da venda<input type="date" id="pd" name="data" required value="${hoje()}"></label></div>${pagto({pago:true})}`,async f=>{
  const s=pega('servicos',f.p);await grava('pacotes',{id:novo('p'),cli:cid,cliNome:cli(cid).nome,nome:s.nome,total:s.sessoes,serv:f.serv,servNome:pega('servicos',f.serv)?.nome||'',valor:num(f.valor),data:f.data,pago:!!f.pago,forma:f.pago?f.forma:''});tudo();toast('Pacote salvo');vCli(cid)});
 $('pp').onchange=()=>$('pv').value=String(pega('servicos',$('pp').value).valor).replace('.',',')}
const pagto=a=>`<label class="ck"><input type="checkbox" name="pago" id="pg" ${a.pago?'checked':''}>Já foi pago</label><label>Forma de pagamento<select name="forma" id="pf">${opt(FORMAS.map(x=>[x,x]),a.forma||'Pix')}</select></label>`;

function fAt(a={}){
 const ps=procs().map(s=>[s.id,s.nome]);if(a.serv&&!ps.some(p=>p[0]===a.serv))ps.push([a.serv,a.servNome]);
 abre(a.id?'Alterar atendimento':'Registrar atendimento',campoC(a.cli,!!a.ag)+`<label>Procedimento realizado<select name="serv" id="fs" required><option value="">Escolha</option>${opt(ps,a.serv)}</select></label><div class="g2"><label>Dia<input type="date" name="data" id="fd" required value="${a.data||hoje()}"></label><label>Hora<input type="time" name="hora" id="fh" required value="${a.hora||agora()}"></label></div>
 <label id="lp" hidden>Cobrança<select name="pac" id="fp"></select></label><div id="dv"><label>Valor<input name="valor" id="fv" inputmode="decimal" value="${a.id?String(a.valor).replace('.',','):''}"></label>${pagto(a.id?a:{pago:true})}</div><label>Anotações do atendimento<textarea name="obs" id="fo" placeholder="Opcional">${esc(a.obs||'')}</textarea></label>`,async f=>{
  const c=await resolveC(f),s=pega('servicos',f.serv),pac=f.pac||'';
  const d={...a,id:a.id||novo('t'),cli:c.id,cliNome:c.nome,serv:f.serv,servNome:s?.nome||a.servNome,data:f.data,hora:f.hora,pac,valor:pac?0:num(f.valor),pago:pac?true:!!f.pago,forma:pac?'Pacote':f.pago?f.forma:'',obs:f.obs.trim()};
  if(a.ass&&(a.servNome!==d.servNome||a.data!==d.data||a.cli!==d.cli))d.ass=null;
  await grava('atendimentos',d);
  if(d.ag&&pega('agenda',d.ag))await grava('agenda',{...pega('agenda',d.ag),status:'realizado'});
  tudo();vAt(d.id);if(!d.ass)assina(d.id)},a.ass?'Salvar':'Salvar e colher assinatura');
 const cob=()=>{const id=$('fcid').value,l=id?pacDe(id,$('fs').value):[];if(a.pac&&!l.some(p=>p.id===a.pac)&&pega('pacotes',a.pac))l.unshift(pega('pacotes',a.pac));const antes=$('fp').value;$('lp').hidden=!l.length;$('fp').innerHTML=opt([...l.map(p=>[p.id,`Pacote: sessão ${a.pac===p.id?usadas(p):usadas(p)+1} de ${p.total}`]),['','Cobrar avulso']],a.id&&!antes?a.pac||'':antes||l[0]?.id||'');$('dv').hidden=!!$('fp').value};
 const val=()=>{const s=pega('servicos',$('fs').value);if(s)$('fv').value=String(s.valor).replace('.',',');cob()};
 $('fs').onchange=val;$('fp').onchange=()=>$('dv').hidden=!!$('fp').value;ligaC(cob);if(!a.id)val()}
const desenho=s=>s&&/^[ML\d .-]*$/.test(s.d)?`<svg viewBox="0 0 ${+s.w} ${+s.h}" role="img" aria-label="Assinatura"><path d="${s.d}" fill="none" stroke="#3b1622" stroke-width="${Math.max(2,s.w/180)}" stroke-linecap="round" stroke-linejoin="round"/></svg>`:'';
function vAt(id){const a=pega('atendimentos',id);if(!a)return fecha();refaz=()=>vAt(id);
 abre('Ficha do atendimento',`<p><b>${esc(nomeC(a))}</b></p><p>${esc(a.servNome)}</p><p>${cap(extenso(a.data))}/${a.data.slice(0,4)} às ${esc(a.hora)}</p><p style="margin-top:8px"><b>${a.pac?'Sessão de pacote':rs(a.valor)}</b> ${a.pac?'':`<span class="st ${a.pago?'confirmado':'deve'}">${a.pago?'Pago, '+esc(a.forma):'A receber'}</span>`}</p>${a.obs?`<p style="margin-top:10px;white-space:pre-wrap">${esc(a.obs)}</p>`:''}
 ${a.ass?`<div class="assin">${desenho(a.ass)}Assinado por ${esc(nomeC(a))} em ${esc(a.ass.em)}</div><p class="mut" style="margin-top:6px">${DECL}</p>`:''}
 <div class="bts">${a.ass?'':`<button class="b p" data-a="assina" data-id="${esc(id)}">${IC.fichas}Colher assinatura</button>`}${a.pago?'':`<button class="b r" data-a="pagoA" data-id="${esc(id)}">Marcar como pago</button>`}</div>
 <div class="bts" style="margin-bottom:0">${cli(a.cli)?`<button class="b" data-a="cli" data-id="${esc(a.cli)}">Folha da cliente</button>`:''}<button class="b" data-a="edAt" data-id="${esc(id)}">Alterar</button>${del('delAt',id)}</div>`)}

/* ============ assinatura ============ */
function assina(id){const a=pega('atendimentos',id),D=$('ass');let tr=[],at=null;
 D.innerHTML=`<div class="cx"><div class="dt"><h2>${esc(nomeC(a))}</h2><button class="ico" id="asx" aria-label="Fechar sem assinar">${IC.x}</button></div><p><b>${esc(a.servNome)}</b>, ${br(a.data)} às ${esc(a.hora)}</p><p class="mut">${DECL}</p><div class="cv"><canvas id="cv"></canvas></div><div class="bts" style="margin-bottom:0"><button class="b" id="asl">Limpar</button><button class="b p" id="ass-ok" style="flex:2">Salvar assinatura</button></div></div>`;
 D.showModal();const c=$('cv'),g=c.getContext('2d');
 const pinta=()=>{const r=c.getBoundingClientRect(),k=devicePixelRatio||1;c.width=r.width*k;c.height=r.height*k;g.scale(k,k);g.lineWidth=2.6;g.lineCap=g.lineJoin='round';g.strokeStyle='#3b1622';for(const t of tr){g.beginPath();g.moveTo(...t[0]);t.slice(1).forEach(p=>g.lineTo(...p));g.stroke()}};
 const ro=new ResizeObserver(pinta);ro.observe(c);
 const pt=e=>{const r=c.getBoundingClientRect();return[Math.round(e.clientX-r.left),Math.round(e.clientY-r.top)]};
 c.onpointerdown=e=>{if(at)return;try{c.setPointerCapture(e.pointerId)}catch(x){}at=[pt(e)];at.pid=e.pointerId;tr.push(at)};
 c.onpointermove=e=>{if(!at||e.pointerId!==at.pid)return;for(const v of e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e]){const p=pt(v),u=at[at.length-1];if(Math.hypot(p[0]-u[0],p[1]-u[1])<2)continue;g.beginPath();g.moveTo(...u);g.lineTo(...p);g.stroke();at.push(p)}};
 c.onpointerup=c.onpointercancel=()=>at=null;
 $('asl').onclick=()=>{tr=[];pinta()};$('asx').onclick=()=>D.close();D.onclose=()=>ro.disconnect();
 $('ass-ok').onclick=async()=>{const t=tr.filter(x=>x.length>1);if(t.reduce((s,x)=>s+x.length,0)<8)return toast('Falta a assinatura');
  const xs=t.flat().map(p=>p[0]),ys=t.flat().map(p=>p[1]),x0=Math.min(...xs)-8,y0=Math.min(...ys)-8;
  const passo=Math.max(1,Math.ceil(t.flat().length/2500));
  const d=t.map(l=>'M'+l.filter((p,i)=>i%passo===0||i===l.length-1).map(p=>(p[0]-x0)+' '+(p[1]-y0)).join('L')).join('');
  try{await grava('atendimentos',{...pega('atendimentos',id),ass:{w:Math.max(...xs)-x0+8,h:Math.max(...ys)-y0+8,d,em:br(hoje())+' às '+agora()}});D.close();tudo();vAt(id);toast('Assinatura salva')}catch(e){toast(e.message||'Não consegui salvar')}}}

/* ============ preços ============ */
function fServ(s={}){abre(s.id?'Alterar serviço':'Novo serviço',`<label>Nome<input name="nome" id="sn" required value="${esc(s.nome||'')}"></label><div class="g2"><label>Valor<input name="valor" id="sv" inputmode="decimal" required placeholder="120,00" value="${s.id?String(s.valor).replace('.',','):''}"></label><label>Minutos<input name="min" id="sm" type="number" inputmode="numeric" min="5" max="600" step="5" value="${s.min||60}"></label></div><label>Sessões, se for pacote<input name="sessoes" id="ss" type="number" inputmode="numeric" min="0" max="60" placeholder="Deixe vazio se for avulso" value="${s.sessoes||''}"></label>${s.id?`<div class="bts" style="margin-bottom:0">${del('delServ',s.id,'Apagar serviço')}</div>`:''}`,async f=>{
  if(!num(f.valor))throw Error('Informe o valor.');await grava('servicos',{...s,id:s.id||novo('s'),nome:f.nome.trim(),valor:num(f.valor),min:+f.min||60,sessoes:+f.sessoes||0,ordem:s.ordem||Math.max(0,...servs().map(x=>x.ordem||0))+1});tudo();fecha();toast('Tabela atualizada')})}
const tabTxt=()=>{const l=s=>`${s.nome}: ${rs(s.valor)}`,b=servs().filter(s=>s.sessoes);return'*Camila Corrêa, Fisioterapeuta*\nTabela de preços\n\n'+procs().map(l).join('\n')+(b.length?'\n\n*Pacotes*\n'+b.map(l).join('\n'):'')};
async function tabImg(){
 await document.fonts.load('700 40px Figtree');
 const a=procs(),b=servs().filter(s=>s.sessoes),W=1080,lh=92,H=Math.max(1350,640+a.length*lh+(b.length?130+b.length*lh:0)+60),c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
 g.fillStyle='#fff';g.fillRect(0,0,W,H);g.fillStyle='#f89bb4';g.fillRect(0,0,W,470);
 g.save();g.translate(W/2,235);g.scale(4.900,4.900);g.translate(-187,-175);g.fillStyle=g.strokeStyle='#4d0f23';g.fill(new Path2D(LO));g.fill(new Path2D(TX));g.stroke(new Path2D(LI));g.restore();
 let y=570;const F=(w,s)=>g.font=`${w} ${s}px Figtree,sans-serif`;
 const bl=(t,l)=>{F(750,46);g.fillStyle='#4d0f23';g.textAlign='left';g.fillText(t,80,y);y+=84;for(const s of l){g.fillStyle='#3b1622';g.textAlign='right';F(700,40);const v=rs(s.valor),vw=g.measureText(v).width;g.fillText(v,W-80,y);g.textAlign='left';let z=40;F(500,z);while(g.measureText(s.nome).width>W-200-vw&&z>22)F(500,--z);g.fillText(s.nome,80,y);g.fillStyle='#5cceb4';g.fillRect(80,y+28,W-160,2);y+=lh}y+=46};
 bl('Tabela de preços',a);if(b.length)bl('Pacotes',b);
 return new Promise(ok=>c.toBlob(ok,'image/png'))}
let figura=null;
async function vImg(){if(figura)URL.revokeObjectURL(figura.url);const bl=await tabImg();figura={bl,url:URL.createObjectURL(bl),arq:new File([bl],'tabela-de-precos.png',{type:'image/png'})};
 const comp=!NOCLAUDE&&navigator.canShare?.({files:[figura.arq]});
 abre('Tabela de preços',`<img src="${figura.url}" alt="Tabela de preços" style="width:100%;max-height:60vh;object-fit:contain;border-radius:16px;background:var(--campo)"><div class="bts" style="margin-bottom:0">${comp?`<button class="b p" data-a="comp">${IC.zap}Enviar no WhatsApp</button>`:''}<button class="b ${comp?'':'p'}" data-a="baixa">Salvar imagem</button></div>${comp?'':'<p class="mut" style="margin-top:12px">Salve a imagem e anexe na conversa do WhatsApp.</p>'}`)}
async function baixar(nome,bl){
 if(NOCLAUDE){const d=await self.claude.use('downloads');if(!d)return toast(nome.endsWith('.png')?'Segure o dedo na imagem para salvar':'No modo de teste não dá para salvar arquivo');try{await d.save({filename:nome,data:bl});toast('Arquivo salvo')}catch(e){toast('Arquivo não foi salvo')}return}
 const u=URL.createObjectURL(bl),x=document.createElement('a');x.href=u;x.download=nome;x.click();setTimeout(()=>URL.revokeObjectURL(u),9000)}

/* ============ ajustes ============ */
function vAj(){const g=geral(),n=Object.keys(pend).length;
 const s=NOCLAUDE&&!base?'Modo de teste: os dados ficam só neste aparelho e podem se perder. Use clientes inventadas.':NOCLAUDE?'Os dados ficam salvos nesta página e aparecem no celular e no computador.':!CFG.url?'Os dados estão só neste aparelho. Para juntar celular e computador, siga o passo a passo da instalação.':n?`${n} ${n>1?'alterações':'alteração'} para enviar.`:estado==='ok'?'Tudo sincronizado.':'Aguardando conexão.';
 abre('Ajustes',`<p class="mut">${s}</p><label>Mensagem de confirmação<textarea name="conf" id="m1" rows="5" required>${esc(g.conf)}</textarea></label><label>Mensagem de lembrete<textarea name="lemb" id="m2" rows="5" required>${esc(g.lemb)}</textarea></label><p class="mut" style="margin-top:6px">O aplicativo troca {nome}, {procedimento}, {data} e {hora} pelos dados do horário.</p><div class="bts" style="margin-bottom:0"><button type="button" class="b" data-a="copia">Salvar cópia dos dados</button><button type="button" class="b" data-a="volta">Trazer uma cópia</button><input type="file" id="arq" accept=".json,application/json" hidden></div>`,async f=>{await grava('ajustes',{id:'geral',conf:f.conf.trim(),lemb:f.lemb.trim()});fecha();toast('Mensagens salvas')});
 $('arq').onchange=async e=>{try{const j=JSON.parse(await e.target.files[0].text());if(j.app!=='camila')throw 0;let q=0;for(const c of COLS)for(const d of j.dados?.[c]||[])if(/^[\w-]+$/.test(d?.id||'')&&(d.upd||0)>(S[c][d.id]?.upd||0)){await grava(c,d);q++}tudo();fecha();toast(q+' registros trazidos')}catch(x){toast('Este arquivo não é uma cópia do aplicativo')}}}
function pedeSenha(m=''){abre('Entrar',`<p>Digite a senha da clínica para juntar os dados do celular e do computador.</p><label>Senha<input type="password" name="senha" id="sw" required autocomplete="current-password"></label>`,async f=>{let r;try{r=await chama(f.senha,0,[])}catch(e){throw Error('Sem conexão. Confira a internet.')}if(!r.ok)throw Error(r.erro==='senha'?'Senha errada.':'Não consegui entrar: '+r.erro);ls('cc_senha',f.senha);ls('cc_rev','0');fecha();sync()},'Entrar');if(m)$('er').textContent=m}

/* ============ toques ============ */
const A={
 ir(id){V.tela=id;if(id==='clientes')V.q='';$('cab').dataset.t='';tudo();scrollTo(0,0)},dia(id){V.dia=id;tudo()},mes(id){V.mes=id;tudo()},fecha,ajustes:()=>pronto&&vAj(),avisos:vAvisos,
 mais(){({agenda:()=>fAgenda(),clientes:()=>fCli(),fichas:()=>fAt(),precos:()=>fServ()})[V.tela]()},
 vaga(id,b,e){const m=Math.max(0,Math.floor((e.clientY-b.getBoundingClientRect().top)/ALT*2))*30+b.dataset.h*60;if(m>=1440)return;V.dia=id;fAgenda({data:id,hora:p2(Math.floor(m/60))+':'+p2(m%60)})},
 ag:vAgenda,cli:vCli,at:vAt,serv:id=>fServ(pega('servicos',id)),edAg:id=>fAgenda(pega('agenda',id)),edCli:id=>cli(id)?fCli(cli(id)):toast('Cliente apagada do cadastro'),edAt:id=>fAt(pega('atendimentos',id)),marcaC:id=>fAgenda({cli:id}),vendeP:fPac,assina,
 atender(id){const a=pega('agenda',id);fAt({ag:id,cli:a.cli,serv:a.serv,servNome:a.servNome,data:a.data<hoje()?a.data:hoje(),hora:a.hora})},
 async st(id,b){await grava('agenda',{...pega('agenda',id),status:b.dataset.v});tudo();toast(ST[b.dataset.v]);refaz?.()},
 zapou(id){setTimeout(async()=>{await grava('agenda',{...pega('agenda',id),aviso:br(hoje()).slice(0,5)+' às '+agora()});tudo();refaz?.()},400)},
 async pagoA(id){await grava('atendimentos',{...pega('atendimentos',id),pago:true,forma:pega('atendimentos',id).forma||'Pix'});tudo();vAt(id)},
 async pagoP(id){const p=pega('pacotes',id);await grava('pacotes',{...p,pago:true,forma:p.forma||'Pix'});tudo();vCli(p.cli)},
 async delAg(id,b){if(certeza(b)){await apaga('agenda',id);fecha();tudo()}},
 async delSerie(id,b){if(certeza(b)){const a=pega('agenda',id);await encerra(a.serie,dataOc(id));if(pega('agenda',id))await apaga('agenda',id);fecha();tudo()}},
 async delAt(id,b){if(certeza(b)){const g=pega('atendimentos',id).ag;await apaga('atendimentos',id);if(g&&pega('agenda',g))await grava('agenda',{...pega('agenda',g),status:'confirmado'});fecha();tudo()}},
 async delCli(id,b){if(certeza(b)){await apaga('clientes',id);fecha();tudo()}},async delServ(id,b){if(certeza(b)){await apaga('servicos',id);fecha();tudo()}},
 async delP(id,b){if(certeza(b)){const c=pega('pacotes',id).cli;await apaga('pacotes',id);tudo();vCli(c)}},
 imgPreco:vImg,baixa:()=>baixar('tabela-de-precos.png',figura.bl),comp:()=>navigator.share({files:[figura.arq]}).catch(()=>{}),
 async txtPreco(){try{await navigator.clipboard.writeText(tabTxt());toast('Copiado. Cole no WhatsApp')}catch(e){abre('Tabela em texto',`<textarea rows="14" readonly>${esc(tabTxt())}</textarea>`)}},
 copia:()=>baixar('copia-camila-'+hoje()+'.json',new Blob([JSON.stringify({app:'camila',em:hoje(),dados:Object.fromEntries(COLS.map(c=>[c,Object.values(S[c])]))})],{type:'application/json'})),volta:()=>$('arq').click()
};
document.addEventListener('click',async e=>{const b=e.target.closest('[data-a]');if(!b)return;try{await A[b.dataset.a](b.dataset.id,b,e)}catch(x){toast(x.message||'Não consegui concluir')}});
const ini=d=>{if(d&&TELAS[d.tela])Object.assign(V,d);tudo();(NOCLAUDE?abreClaude():abreLocal()).catch(e=>{$('faixa').textContent='Não consegui abrir os dados neste aparelho.';console.error(e)})};
const hot=self.claude?.hot;hot?.snapshot?.(()=>({...V}));hot?.ready?hot.ready(ini):ini();
if(!NOCLAUDE&&'serviceWorker'in navigator&&location.protocol==='https:'||location.hostname==='localhost')navigator.serviceWorker?.register('sw.js').catch(()=>{});
}
