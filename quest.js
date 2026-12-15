const themes = [
  {name:'Cafeteria',icon:'☕',brand:'Grão & Prosa',description:'Crie um cardápio e revele a oferta do dia.',headline:'Seu café, do seu jeito',intro:'Grãos selecionados e aquele cheiro de café passado na hora.',section:'Nosso cardápio',items:['Espresso','Cappuccino','Bolo de cenoura'],action:'Ver oferta do dia',result:'Cappuccino + bolo de cenoura por R$ 18.',tone:'amber',image:'photo-1554118811-1e0d58224f24'},
  {name:'Automotiva',icon:'🔧',brand:'Box 47',description:'Monte uma vitrine de serviços e revele os horários.',headline:'Seu carro em boas mãos',intro:'Manutenção e revisão para voltar à estrada com confiança.',section:'Nossos serviços',items:['Troca de óleo','Alinhamento','Revisão completa'],action:'Ver horários',result:'De segunda a sábado, das 8h às 18h.',tone:'sky',image:'photo-1503376780353-7e6692767b70'},
  {name:'Barbearia',icon:'✂️',brand:'Linha Fina',description:'Apresente os cortes e revele os horários da barbearia.',headline:'Um corte que combina com você',intro:'Cortes clássicos, modernos e cuidado com a barba.',section:'Cortes e serviços',items:['Corte clássico','Degradê','Barba completa'],action:'Ver horários',result:'De terça a sábado, das 10h às 19h.',tone:'violet',image:'photo-1503951914875-452162b0f3f1'}
];
const $ = id => document.getElementById(id);
const tailwind = 'https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4';
const alpine = 'https://cdn.jsdelivr.net/npm/alpinejs@3.14.9/dist/cdn.min.js';
const routes = ['cafeteria.html','automotiva.html','barbearia.html'];
const vote = readSession('code-quest-votes') || [0,0,0];
function readSession(key){
  try {return JSON.parse(sessionStorage.getItem(key));} catch {return null;}
}
function writeSession(key,value){
  try {sessionStorage.setItem(key,JSON.stringify(value));} catch {}
}
function showVotes(){
  const max = Math.max(...vote);
  const leaders = vote.map((count,i)=>count===max ? i : -1).filter(i=>i>=0);
  $('winner').disabled = max === 0 || leaders.length !== 1;
  $('winner').onclick = () => location.assign(routes[leaders[0]]);
  $('vote-status').textContent = max === 0 ? '' : leaders.length > 1 ? 'Empate. Registrem o voto de desempate ou abram um dos temas diretamente.' : 'Na liderança: ' + themes[leaders[0]].name + '.';
}
if ($('worlds')) {
themes.forEach((theme,i) => {
  const card = document.createElement('article');
  card.className='card';
  card.innerHTML = `<div class="cover" style="background-image:linear-gradient(100deg,#16181260,transparent),url(https://images.unsplash.com/${theme.image}?auto=format&fit=crop&w=740&q=80)"><span aria-hidden="true">${theme.icon}</span></div><div class="cardbody"><h3>${theme.name}</h3><p>${theme.description}</p><div class="actions"><button class="btn ghost" data-vote>+ Voto</button><button class="btn ghost" data-remove aria-label="Retirar um voto de ${theme.name}" disabled>−</button><span class="count">0 votos</span><a class="btn" data-open href="${routes[i]}">Jogar →</a></div></div>`;
  const remove = card.querySelector('[data-remove]');
  function update(delta){
    vote[i] += delta;
    writeSession('code-quest-votes',vote);
    card.querySelector('.count').textContent = vote[i] + (vote[i] === 1 ? ' voto' : ' votos');
    remove.disabled = vote[i] === 0;
    showVotes();
  }
  card.querySelector('[data-vote]').onclick=()=>update(1);
  remove.onclick=()=>update(-1);
  update(0);
  $('worlds').append(card);
});
}
const savedClock=readSession('code-quest-clock');
let remaining=savedClock?.remaining ?? 3600000, deadline=savedClock?.deadline ?? null;
function drawClock(){
  const left=deadline===null?remaining:Math.max(0,deadline-Date.now());
  if(left===0){ deadline=null;remaining=0; }
  const seconds=Math.ceil(left/1000);
  $('clock').textContent=(deadline===null?'▶ ':'Ⅱ ')+String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
  $('clock').setAttribute('aria-label',deadline===null?(left?'Iniciar ou retomar cronômetro':'Reiniciar cronômetro'):'Pausar cronômetro');
}
$('clock').onclick=()=>{
  if(deadline===null){ if(!remaining)remaining=3600000;deadline=Date.now()+remaining; }
  else { remaining=Math.max(0,deadline-Date.now());deadline=null; }
  writeSession('code-quest-clock',{remaining,deadline});
  drawClock();
};
drawClock();
setInterval(drawClock,250);
