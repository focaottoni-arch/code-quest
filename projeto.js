const route=document.body.dataset.mission;
const theme=themes[routes.indexOf(route)];
const names=['index.html','css/estilo.css','js/app.js'];
const colors={
  amber:['#fff5df','#78350f','#f59e0b'],
  sky:['#eaf7ff','#164e63','#38bdf8'],
  violet:['#f7efff','#4c1d95','#a78bfa']
};
const [background,ink,accent]=colors[theme.tone];
const groupNames=['Conectar','Tailwind','Alpine','Final'];
const lessons=[
  {group:0, code:`<script src="${tailwind}"></script>`, text:'Conecte o Tailwind CSS para usar classes no botão.', effect:'Tailwind conectado. A cor do botão aparece quando você adicionar a classe bg-* na aba Tailwind.'},
  {group:0, code:`<script defer src="${alpine}"></script>`, text:'Conecte o Alpine.js para fazer o botão responder ao clique.', effect:'Alpine conectado. Com defer, ele espera o HTML ficar pronto antes de iniciar.'},
  {group:1, code:`bg-${theme.tone}-300`, text:'No Tailwind, bg-* define a cor de fundo do botão.', effect:'O botão ganhou cor. Abra a prévia para ver.'},
  {group:1, code:`hover:bg-${theme.tone}-400`, text:'No Tailwind, hover: aplica uma classe enquanto o mouse está sobre o botão.', effect:'Passe o mouse sobre o botão na prévia para ver a cor mudar.'},
  {group:1, code:'transition-colors', text:'A classe transition-colors do Tailwind suaviza a troca de cor.', effect:'Passe o mouse sobre o botão e tire o ponteiro para ver a cor mudar suavemente.'},
  {group:2, code:'x-data="recado()"', text:'No Alpine, x-data guarda o estado do painel.', effect:'O painel começa com aberto igual a false. Esse valor vai controlar se ele aparece.'},
  {group:2, code:'@click="aberto = !aberto"', text:'No Alpine, @click troca o estado quando alguém clica no botão.', effect:'Cada clique alterna aberto entre true e false. O próximo trecho usa isso para mostrar ou esconder o painel.'},
  {group:2, code:'x-show="aberto"', text:'No Alpine, x-show mostra o painel quando aberto é true.', effect:'Na prévia, clique duas vezes no botão. O painel aparece no primeiro clique e some no segundo.'},
  {group:2, code:'x-transition', text:'No Alpine, x-transition anima a entrada e a saída do painel.', effect:'Clique no botão da prévia para ver o painel aparecer e sumir com movimento.'}
];
const key='code-quest-ferramentas:'+route;
let values=lessons.map(()=> '');
try{
  const saved=JSON.parse(localStorage.getItem(key));
  if(Array.isArray(saved)&&saved.length===lessons.length&&saved.every(value=>typeof value==='string'))values=saved;
}catch{}
const tabs=[...document.querySelectorAll('[data-file]')];
const editor=$('editor');
let step=0;
let checked=false;
$('mission-intro').textContent=theme.description;

function saveValues(){
  try{localStorage.setItem(key,JSON.stringify(values));}catch{}
}
function normalized(value){
  return value.trim().replace(/'/g,'"').replace(/\s*=\s*/g,'=').replace(/\s+/g,' ').replace('x-on:click','@click');
}
function correct(index){
  return normalized(values[index])===normalized(lessons[index].code);
}
function speakProject(text,mood){
  $('phase-task').textContent=text;
  const capy=$('capy');
  const src='capivara/'+mood+'.svg';
  if(capy.getAttribute('src')!==src)capy.src=src;
}
function highlightCode(target,source){
  const tokens=/("[^"]*"|'[^']*'|https?:\/\/[^\s]+|<\/?[\w-]+|[\w:@-]+(?=\s*=)|[\w-]+:[\w-]+|(?:bg-|transition-|x-)[\w-]+|[<>=/!])/g;
  const result=document.createDocumentFragment();
  let cursor=0;
  for(const match of source.matchAll(tokens)){
    result.append(source.slice(cursor,match.index));
    const span=document.createElement('span');
    const word=match[0];
    span.className=word.startsWith('"')||word.startsWith("'")?'syntax-string':word.startsWith('<')?'syntax-tag':'syntax-attribute';
    span.textContent=word;
    result.append(span);
    cursor=match.index+word.length;
  }
  result.append(source.slice(cursor)+'\n');
  target.replaceChildren(result);
}
const buttonClasses='botao rounded-lg px-4 py-2 font-bold';
function codeAtStep(index,withChange){
  const applied=index+(withChange?1:0);
  const classList=[buttonClasses,...lessons.slice(2,Math.min(applied,5)).map(lesson=>lesson.code)].join(' ');
  if(index<2)return (withChange?'  '+lessons[index].code+'\n':'')+'</head>';
  if(index<=4)return '<button class="'+classList+'">';
  if(index===5)return '<div class="mt-5"'+(withChange?' '+lessons[5].code:'')+'>';
  if(index===6)return '<button class="'+classList+'"'+(withChange?' '+lessons[6].code:'')+'>';
  const visibility=applied>=8?' x-cloak '+lessons[7].code:'';
  const transition=applied>=9?' '+lessons[8].code:'';
  return '<p class="painel"'+visibility+transition+'>';
}
function showGroup(index,target){
  checked=false;
  $('next').textContent='Conferir';
  $('code-location').open=false;
  const final=index===3;
  tabs.forEach((tab,i)=>tab.setAttribute('aria-pressed',String(i===index)));
  $('practice').hidden=final;
  $('finish').hidden=!final;
  if(final){
    $('coach-label').textContent='Professora Capivara · Final';
    speakProject('Desafio concluído! Baixe o ZIP, extraia os arquivos e abra index.html.', 'win');
    return;
  }
  step=target??lessons.findIndex((lesson,i)=>lesson.group===index&&!correct(i));
  if(step<0)step=lessons.findIndex(lesson=>lesson.group===index);
  const lesson=lessons[step];
  const items=lessons.filter(item=>item.group===index);
  $('coach-label').textContent='Capivara · '+groupNames[index]+' '+(items.indexOf(lesson)+1)+'/'+items.length;
  $('back').hidden=step===0;
  editor.value=values[step];
  highlightCode($('before-code'),codeAtStep(step,false));
  highlightCode($('after-code'),codeAtStep(step,true));
  highlightCode($('guide-snippet'),lesson.code);
  highlightCode($('highlight'),editor.value);
  speakProject(lesson.text,['hello','focus','think'][index]);
}
tabs.forEach((tab,index)=>tab.onclick=()=>{
  const uncompleted=lessons.findIndex((lesson,i)=>lesson.group<index&&!correct(i));
  if(uncompleted>=0){
    showGroup(lessons[uncompleted].group,uncompleted);
    speakProject('Conclua este trecho antes de abrir a próxima aba. '+lessons[uncompleted].text,'oops');
    return;
  }
  showGroup(index);
});
editor.oninput=()=>{
  if(checked){
    checked=false;
    $('next').textContent='Conferir';
    speakProject(lessons[step].text,['hello','focus','think'][lessons[step].group]);
  }
  values[step]=editor.value;
  saveValues();
  highlightCode($('highlight'),editor.value);
};
editor.onscroll=()=>{$('highlight').scrollTop=editor.scrollTop;};
$('back').onclick=()=>showGroup(lessons[step-1].group,step-1);
$('next').onclick=()=>{
  if(!correct(step)){
    speakProject('Confira o trecho colorido e tente de novo.','oops');
    return;
  }
  if(!checked){
    checked=true;
    speakProject(lessons[step].effect,'win');
    $('next').textContent=step===lessons.length-1?'Concluir →':'Avançar →';
    if(!$('preview-pane').hidden)runPreview();
    return;
  }
  const next=step+1;
  showGroup(lessons[next]?.group??3,next);
  if(next===lessons.length){
    $('capy').classList.remove('celebrate');
    requestAnimationFrame(()=>$('capy').classList.add('celebrate'));
  }
};

function buildFiles(){
  const used=lessons.map((lesson,i)=>correct(i)?lesson.code:'');
  const classes=used.slice(2,5).filter(Boolean).join(' ');
  return [
`<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${theme.brand}</title>
  <link rel="stylesheet" href="css/estilo.css">
  ${used[0]}
  ${used[1]}
  <script src="js/app.js"></script>
</head>
<body>
  <main class="mx-auto max-w-xl p-6">
    <header class="mb-5">
      <p class="font-bold">${theme.brand}</p>
      <h1 class="text-3xl font-bold">${theme.headline}</h1>
    </header>
    <section class="grid gap-3 sm:grid-cols-3">
${theme.items.map(item=>`      <article class="rounded-xl bg-white p-4 shadow-sm">${item}</article>`).join('\n')}
    </section>
    <div class="mt-5" ${used[5]}>
      <button class="${buttonClasses}${classes?' '+classes:''}" ${used[5]?used[6]:''}>${theme.action}</button>
      <p class="painel" ${used[5]&&used[7]?'x-cloak '+used[7]+' '+used[8]:''}>${theme.result}</p>
    </div>
  </main>
</body>
</html>`,
`body {
  margin: 0;
  padding: 16px;
  background: ${background};
  color: ${ink};
  font-family: system-ui, sans-serif;
  border-top: 6px solid ${accent};
}
.botao { cursor: pointer; border: 1px solid currentColor; }
.painel { margin-top: 12px; padding: 14px; border-radius: 12px; background: white; }
[x-cloak] { display: none !important; }
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { transition-duration: 0ms !important; animation-duration: 0ms !important; }
}`,
`function recado() {
  return { aberto: false };
}`
  ];
}
function runPreview(){
  const files=buildFiles();
  const doc=new DOMParser().parseFromString(files[0],'text/html');
  const style=doc.createElement('style');
  style.textContent=files[1];
  doc.querySelector('link[href="css/estilo.css"]').replaceWith(style);
  const script=doc.createElement('script');
  script.textContent=files[2];
  doc.querySelector('script[src="js/app.js"]').replaceWith(script);
  $('preview').srcdoc='<!doctype html>'+doc.documentElement.outerHTML;
}
$('run').onclick=()=>{
  const pane=$('preview-pane');
  pane.hidden=!pane.hidden;
  $('run').setAttribute('aria-expanded',String(!pane.hidden));
  $('run').textContent=pane.hidden?'Ver prévia':'Fechar prévia';
  if(!pane.hidden)runPreview();
};
function crc32(bytes){
  let crc=0xffffffff;
  for(const byte of bytes){
    crc^=byte;
    for(let bit=0;bit<8;bit++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);
  }
  return (crc^0xffffffff)>>>0;
}
function zipProject(files){
  const encoder=new TextEncoder();
  const content=[],directory=[];
  let offset=0,totalDirectory=0;
  names.forEach((name,i)=>{
    const path=encoder.encode(name);
    const data=encoder.encode(files[i]);
    const crc=crc32(data);
    const local=new DataView(new ArrayBuffer(30));
    local.setUint32(0,0x04034b50,true);
    local.setUint16(4,20,true);
    local.setUint16(12,33,true);
    local.setUint32(14,crc,true);
    local.setUint32(18,data.length,true);
    local.setUint32(22,data.length,true);
    local.setUint16(26,path.length,true);
    const central=new DataView(new ArrayBuffer(46));
    central.setUint32(0,0x02014b50,true);
    central.setUint16(4,20,true);
    central.setUint16(6,20,true);
    central.setUint16(14,33,true);
    central.setUint32(16,crc,true);
    central.setUint32(20,data.length,true);
    central.setUint32(24,data.length,true);
    central.setUint16(28,path.length,true);
    central.setUint32(42,offset,true);
    content.push(local.buffer,path,data);
    directory.push(central.buffer,path);
    offset+=local.byteLength+path.length+data.length;
    totalDirectory+=central.byteLength+path.length;
  });
  const end=new DataView(new ArrayBuffer(22));
  end.setUint32(0,0x06054b50,true);
  end.setUint16(8,names.length,true);
  end.setUint16(10,names.length,true);
  end.setUint32(12,totalDirectory,true);
  end.setUint32(16,offset,true);
  return new Blob([...content,...directory,end.buffer],{type:'application/zip'});
}
$('download').onclick=()=>{
  const link=document.createElement('a');
  link.href=URL.createObjectURL(zipProject(buildFiles()));
  link.download=route.replace('.html','-projeto.zip');
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),1000);
};
showGroup(0);
