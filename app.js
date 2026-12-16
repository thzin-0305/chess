import {Chess} from './vendor/chess.js';
const $=id=>document.getElementById(id), $$=s=>Array.from(document.querySelectorAll(s));
const START=new Chess().fen(), GLYPH={p:'♟',n:'♞',b:'♝',r:'♜',q:'♛',k:'♚'}, PIECE={p:'peão',n:'cavalo',b:'bispo',r:'torre',q:'dama',k:'rei'}, VALUES={p:1,n:3,b:3.3,r:5,q:9,k:0};
const bots=[
{id:'pingo',name:'Pingo',rating:100,cat:'entity',icon:'✿',style:'curious',desc:'Um aventureiro iniciante. Faz muitos lances aleatórios e deixa peças sem defesa.'},
{id:'pixel',name:'Pixel',rating:250,cat:'machine',icon:'Px',style:'balanced',desc:'Uma IA em aprendizado: reconhece algumas capturas, mas ainda comete muitos erros.'},
{id:'duende',name:'Duende',rating:400,cat:'entity',icon:'☘',style:'attack',desc:'Gosta de atacar cedo, mesmo quando não é uma boa ideia.'},
{id:'astro',name:'Astro',rating:600,cat:'machine',icon:'A1',style:'balanced',desc:'Busca material e evita alguns erros simples.'},
{id:'guardiao',name:'Guardião',rating:800,cat:'entity',icon:'♜',style:'defense',desc:'Procura desenvolver peças e defender o rei; ainda perde oportunidades.'},
{id:'nova',name:'Nova',rating:1000,cat:'machine',icon:'N',style:'balanced',desc:'Calcula pequenas combinações e ocasionalmente deixa peças penduradas.'},
{id:'oraculo',name:'Oráculo',rating:1200,cat:'entity',icon:'✦',style:'defense',desc:'Um adversário intermediário com visão tática crescente.'},
{id:'helios',name:'Hélios',rating:1400,cat:'machine',icon:'H',style:'balanced',desc:'Calcula e disputa o centro com consistência.'},
{id:'morphy',name:'Paul Morphy',rating:1550,cat:'person',icon:'PM',style:'attack',desc:'Simulação inspirada no jogo aberto e no desenvolvimento rápido.'},
{id:'judit',name:'Judit Polgár',rating:1700,cat:'person',icon:'JP',style:'attack',desc:'Simulação inspirada em posições ativas e desafios táticos.'},
{id:'espectro',name:'Espectro',rating:1850,cat:'entity',icon:'◈',style:'attack',desc:'Entidade tática, pronta para explorar erros e criar ameaças.'},
{id:'capablanca',name:'José Capablanca',rating:2000,cat:'person',icon:'JC',style:'defense',desc:'Simulação com preferência por abertura calma e posições sólidas.'},
{id:'tal',name:'Mikhail Tal',rating:2150,cat:'person',icon:'MT',style:'attack',desc:'Simulação que procura aberturas abertas e jogo ativo.'},
{id:'atlas',name:'Atlas IA',rating:2300,cat:'machine',icon:'A2',style:'balanced',desc:'Motor de alta precisão, com cálculo mais consistente.'},
{id:'fischer',name:'Bobby Fischer',rating:2500,cat:'person',icon:'BF',style:'attack',desc:'Simulação de nível avançado, com preferência por desenvolvimento ativo.'},
{id:'kasparov',name:'Garry Kasparov',rating:2600,cat:'person',icon:'GK',style:'attack',desc:'Simulação de grande mestre, com perfil de abertura combativo.'},
{id:'magnus',name:'Magnus Carlsen',rating:2700,cat:'person',icon:'MC',style:'defense',desc:'Simulação de nível 2700, com preferência por posições sólidas. Não reproduz fielmente o jogador real.'},
{id:'nucleo',name:'Núcleo Ω',rating:3000,cat:'machine',icon:'Ω',style:'balanced',desc:'A IA mais forte desta seleção, com maior tempo de cálculo.'}
];
const colorFor={person:'#7f6754',entity:'#41655e',machine:'#455b78'};
const classes={
brilliant:{label:'Brilhante',symbol:'!!',color:'#63d7df'},
great:{label:'Ótimo',symbol:'!',color:'#84b6ec'},
best:{label:'Melhor',symbol:'★',color:'#9dd2a2'},
excellent:{label:'Excelente',symbol:'✓',color:'#aad0a6'},
good:{label:'Bom',symbol:'✓',color:'#c1cf9c'},
book:{label:'De livro',symbol:'♜',color:'#c8a57e'},
inaccuracy:{label:'Imprecisão',symbol:'?!',color:'#e8c36c'},
mistake:{label:'Erro',symbol:'?',color:'#e99b68'},
blunder:{label:'Erro grave',symbol:'??',color:'#e78075'}
};
const OPENINGS=[
'e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5a4 g8f6 e1g1',
'e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 c2c3 g8f6 d2d4',
'e2e4 e7e5 g1f3 g8f6 f3e5 d7d6 e5f3',
'e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6 b1c3',
'e2e4 c7c5 g1f3 b8c6 d2d4 c5d4 f3d4',
'e2e4 e7e6 d2d4 d7d5 b1c3 g8f6',
'e2e4 c7c6 d2d4 d7d5 b1c3 d5e4 c3e4',
'd2d4 d7d5 c2c4 e7e6 b1c3 g8f6',
'd2d4 d7d5 c2c4 d5c4 g1f3',
'd2d4 g8f6 c2c4 e7e6 b1c3 f8b4',
'd2d4 g8f6 c2c4 g7g6 b1c3 f8g7 e2e4 d7d6',
'c2c4 e7e5 b1c3 g8f6',
'g1f3 d7d5 d2d4 g8f6',
'd2d4 d7d5 g1f3 g8f6 c1f4',
'e2e4 e7e5 f2f4 e5f4 g1f3'
].map(s=>s.split(' '));
const stars=r=>r<=500?1:r<=1100?2:r<=1750?3:r<=2350?4:5;
const uc=m=>m.from+m.to+(m.promotion||'');
const sleep=t=>new Promise(r=>setTimeout(r,t));
function setEngineStatus(label,cls=''){$('engine-label').textContent=label;$('engine-dot').className='dot '+cls;}
class Engine{
  constructor(){
    this.worker=null;this.queue=Promise.resolve();this.ready=null;this.active=null;
  }
  init(){
    if(this.ready)return this.ready;
    this.ready=new Promise((resolve,reject)=>{
      if(location.protocol==='file:'){reject(new Error('Abra por um servidor HTTP local ou GitHub Pages.'));return;}
      try{this.worker=new Worker(new URL('./engine/stockfish-17.1-lite-single-03e3232.js',import.meta.url));}catch(e){reject(e);return;}
      let initTimer=setTimeout(()=>reject(new Error('Tempo de inicialização excedido.')),30000);
      this.worker.onmessage=e=>{
        for(const line of String(e.data).split('\n')){
          if(line==='uciok'){this.worker.postMessage('setoption name Hash value 32');this.worker.postMessage('isready');}
          if(line==='readyok'&&initTimer){clearTimeout(initTimer);initTimer=null;setEngineStatus('Stockfish pronto','ready');resolve();}
          if(this.active)this.active.handler(line);
        }
      };
      this.worker.onerror=e=>{clearTimeout(initTimer);setEngineStatus('Motor indisponível','error');if(this.active)this.active.fail(new Error('Falha no motor.'));reject(new Error(e.message||'Falha ao carregar Stockfish.'));};
      this.worker.postMessage('uci');
    }).catch(e=>{setEngineStatus('Motor indisponível','error');throw e;});
    return this.ready;
  }
  send(s){this.worker.postMessage(s);}
  search(fen,options={}){
    const call=()=>this.run(fen,options);
    const res=this.queue.then(call,call);
    this.queue=res.catch(()=>{});
    return res;
  }
  async run(fen,{depth=12,ms=450,multi=1,skill=20,elo=null}={}){
    const pos=new Chess(fen);
    if(pos.isGameOver())return {score:pos.isCheckmate()?-100000:0,best:null,pv:[],lines:[]};
    await this.init();
    return new Promise((resolve,reject)=>{
      let lines=new Map(), started=false;
      let timer=setTimeout(()=>{this.send('stop');finish(new Error('O motor demorou demais.'));},Math.max(12000,ms*6));
      const finish=(err,result)=>{
        clearTimeout(timer);this.active=null;
        if(err)reject(err);else resolve(result);
      };
      this.active={fail:e=>finish(e),handler:line=>{
        if(line==='readyok'&&!started){started=true;this.send('position fen '+fen);this.send('go depth '+depth+' movetime '+ms);return;}
        if(line.startsWith('info ')&&line.includes(' score ')&&line.includes(' pv ')){
          const match=line.match(/score (cp|mate) (-?\d+)/), p=line.match(/\bpv (.+)$/), d=line.match(/\bdepth (\d+)/), m=line.match(/\bmultipv (\d+)/);
          if(!match||!p)return;const v=+match[2], n=m?+m[1]:1, dp=d?+d[1]:0;
          if(lines.get(n)?.depth>dp)return;
          lines.set(n,{score:match[1]==='mate'?(v>0?100000-v*100:v<0?-100000-v*100:-100000):v,mate:match[1]==='mate'?v:null,depth:dp,pv:p[1].trim().split(/\s+/)});
        }
        if(line.startsWith('bestmove ')){
          const best=line.split(/\s+/)[1], all=[...lines.entries()].sort((a,b)=>a[0]-b[0]).map(x=>x[1]);const top=all[0];
          if(!top&&best!=='(none)'&&best!=='0000'){finish(new Error('O motor não devolveu a avaliação.'));return;}
          finish(null,{score:top?.score??0,mate:top?.mate??null,best:best==='(none)'||best==='0000'?null:best,pv:top?.pv||[],lines:all,depth:top?.depth??0});
        }
      }};
      this.send('setoption name MultiPV value '+multi);
      this.send('setoption name Skill Level value '+skill);
      this.send('setoption name UCI_LimitStrength value '+(elo!==null?'true':'false'));
      if(elo!==null)this.send('setoption name UCI_Elo value '+elo);
      this.send('isready');
    });
  }
}
const engine=new Engine();
engine.init().catch(()=>{});
let game=new Chess(), selectedBot=bots[0], activeBot=null, human='w', flipped=false, currentTab='play', started=false, ended=false, imported=false, training=false, view=0, selection=null, possible=[], hintMove=null, resultLabel='', gameToken=0, botThinking=false, reviewToken=0, reviewing=false, evaluations=[], reviewRows=[], filter='all', difficulty=0, soundOn=true, clockEnabled=true, timeLeft={w:600000,b:600000}, lastTick=performance.now(), coachBusy=false;
let themeIndex=0;try{themeIndex=+(localStorage.getItem('casa64Theme')||0)%3;}catch{}
const themes=[['#e6d9bd','#648779'],['#eddfd4','#9a6e57'],['#d7e2e7','#74889f']];
function applyTheme(){const t=themes[themeIndex];document.documentElement.style.setProperty('--light',t[0]);document.documentElement.style.setProperty('--dark',t[1]);try{localStorage.setItem('casa64Theme',themeIndex)}catch{}}
applyTheme();
const hist=()=>game.history({verbose:true});
const nowPos=()=>{const h=hist();return view===h.length?new Chess(game.fen()):new Chess(view===0?(h[0]?.before||game.fen()):h[view-1].after);};
const live=()=>view===hist().length;
const toast=(s)=>{$('toast').textContent=s;$('toast').hidden=false;clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('toast').hidden=true,3300);};
function setAvatar(el,bot){el.textContent=bot?.icon||'AI';el.style.background=bot?colorFor[bot.cat]:'#374a47';}
function renderBots(){
  const list=$('bot-list');list.replaceChildren();
  const visible=bots.filter(b=>(filter==='all'||b.cat===filter)&&(!difficulty||stars(b.rating)===difficulty));
  $('bot-count').textContent=visible.length+' bots';
  for(const bot of visible){
    const b=document.createElement('button');b.className='bot-card'+(selectedBot.id===bot.id?' selected':'');b.dataset.bot=bot.id;b.setAttribute('aria-pressed',String(selectedBot.id===bot.id));
    b.innerHTML='<div class="avatar"></div><div class="bot-info"><strong></strong><small></small><span class="stars"></span></div>';
    setAvatar(b.querySelector('.avatar'),bot);b.querySelector('strong').textContent=bot.name;b.querySelector('small').textContent=bot.rating+' rating';b.querySelector('.stars').textContent='★'.repeat(stars(bot.rating))+'☆'.repeat(5-stars(bot.rating));b.querySelector('.stars').title=stars(bot.rating)+' de 5 estrelas';
    b.onclick=()=>{const scroll=$('bot-list').scrollTop;selectedBot=bot;renderBots();$('bot-list').scrollTop=scroll;};list.append(b);
  }
  if(!visible.length){const empty=document.createElement('p');empty.className='muted';empty.textContent='Nenhum bot nessa categoria e dificuldade.';list.append(empty);}
  setAvatar($('selected-avatar'),selectedBot);$('selected-name').textContent=selectedBot.name;$('selected-rating').textContent=selectedBot.rating+' rating estimado · '+stars(selectedBot.rating)+' de 5 estrelas';$('selected-desc').textContent=selectedBot.desc;$('start-bot').textContent=selectedBot.name;
}
function drawBoard(){
  const pos=nowPos(), board=$('board'), h=hist(), last=view?h[view-1]:null;
  board.replaceChildren();
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){
    const f=flipped?7-c:c, rank=flipped?r+1:8-r, square='abcdefgh'[f]+rank;
    const p=pos.get(square), light=(f+rank)%2===0;
    const el=document.createElement('button');el.type='button';el.className='square '+(light?'light':'dark');el.dataset.sq=square;el.setAttribute('aria-label',square+(p?' '+PIECE[p.type]+' '+(p.color==='w'?'branco':'preto'):''));
    if(last&&(last.from===square||last.to===square))el.classList.add('last');
    if(selection===square)el.classList.add('selected');
    if(possible.some(m=>m.to===square)){el.classList.add('legal');if(p)el.classList.add('capture');}
    if(hintMove?.slice(0,2)===square)el.classList.add('hint-from');if(hintMove?.slice(2,4)===square)el.classList.add('hint-to');
    if(p?.type==='k'&&p.color===pos.turn()&&pos.isCheck())el.classList.add('check');
    if(p){
      const span=document.createElement('span');span.className='piece '+(p.color==='w'?'white':'black');span.textContent=GLYPH[p.type];span.draggable=canPlay()&&p.color===human;
      span.addEventListener('dragstart',e=>{if(!canPlay()||p.color!==human){e.preventDefault();return;}selection=square;possible=game.moves({square,verbose:true});e.dataTransfer.setData('text/plain',square);e.dataTransfer.effectAllowed='move';for(const btn of board.children){if(btn.dataset.sq===square)btn.classList.add('selected');if(possible.some(m=>m.to===btn.dataset.sq)){btn.classList.add('legal');if(pos.get(btn.dataset.sq))btn.classList.add('capture');}}});
      span.addEventListener('dragend',()=>{selection=null;possible=[];drawBoard();});
      el.append(span);
    }
    if(c===0){const rankLabel=document.createElement('span');rankLabel.className='coord rank';rankLabel.textContent=rank;el.append(rankLabel);}
    if(r===7){const file=document.createElement('span');file.className='coord file';file.textContent='abcdefgh'[f];el.append(file);}
    el.onclick=()=>squareClick(square);el.ondragover=e=>{if(canPlay())e.preventDefault();};el.ondrop=e=>{e.preventDefault();if(canPlay()){const from=e.dataTransfer.getData('text/plain');doneMove(from,square);}};
    board.append(el);
  }
}
function canPlay(){return started&&!ended&&!imported&&currentTab!=='review'&&live()&&game.turn()===human&&!botThinking;}
function squareClick(square){
  if(!canPlay())return;
  const p=game.get(square);
  if(selection&&possible.some(m=>m.to===square)){doneMove(selection,square);return;}
  if(p?.color===human&&selection!==square){selection=square;possible=game.moves({square,verbose:true});}else{selection=null;possible=[];}drawBoard();
}
function doneMove(from,to){
  if(!canPlay())return;
  const choices=game.moves({square:from,verbose:true}).filter(m=>m.to===to);if(!choices.length){selection=null;possible=[];drawBoard();return;}
  if(choices.some(m=>m.promotion)){const token=gameToken;$('promotion-options').replaceChildren();
    for(const key of ['q','r','b','n']){const b=document.createElement('button');b.textContent=GLYPH[key];b.title=PIECE[key];b.setAttribute('aria-label',PIECE[key]);b.onclick=()=>{$('promotion').close();if(token===gameToken&&canPlay())applyHuman({from,to,promotion:key});};$('promotion-options').append(b);}
    $('promotion').showModal();return;
  }
  applyHuman({from,to});
}
function applyHuman(move){try{game.move(move);playSound();afterMove();if(training)coachPostMove();scheduleBot();}catch(e){toast('Lance inválido.');}}
function afterMove(){selection=null;possible=[];hintMove=null;view=hist().length;invalidateReview();checkEnd();renderAll();}
function checkEnd(){
  if(!game.isGameOver())return;
  ended=true;started=false;botThinking=false;
  if(game.isCheckmate())resultLabel=game.turn()===human?'Xeque-mate. Vitória de '+(activeBot?.name||'pretas')+'!':'Xeque-mate. Você venceu!';
  else if(game.isStalemate())resultLabel='Empate por afogamento.';
  else if(game.isThreefoldRepetition())resultLabel='Empate por repetição de posição.';
  else if(game.isInsufficientMaterial())resultLabel='Empate por material insuficiente.';
  else resultLabel='Partida empatada.';
}
function renderMoves(){
  const h=hist(), el=$('moves'), old=el.scrollTop;el.replaceChildren();$('move-count').textContent=h.length+' '+(h.length===1?'meio-lance':'meios-lances');
  if(!h.length){const empty=document.createElement('div');empty.className='empty-moves';empty.textContent='Os lances da partida aparecem aqui.';el.append(empty);}
  let row=null;
  h.forEach((m,i)=>{
    if(m.color==='w'||!row){row=document.createElement('div');row.className='move-row';const n=document.createElement('span');n.className='move-number';n.textContent=m.before.split(' ')[5]+'.';row.append(n);el.append(row);if(m.color==='b')row.append(document.createElement('span'));}
    const b=document.createElement('button');b.className='move-button'+(view===i+1?' active':'');b.textContent=m.san;b.title='Lance '+(i+1);b.onclick=()=>goTo(i+1);
    const tag=reviewRows[i]?.kind&&classes[reviewRows[i].kind];
    if(tag){const t=document.createElement('span');t.className='move-tag';t.style.background=tag.color;t.textContent=tag.symbol;t.title=tag.label;b.append(t);}
    row.append(b);
  });
  if(view===h.length)el.scrollTop=el.scrollHeight;else el.scrollTop=old;
  $('first').disabled=$('prev').disabled=view===0;$('next').disabled=$('last').disabled=view===h.length;
}
function renderStatus(){
  setAvatar($('opponent-avatar'),activeBot);
  $('opponent-name').textContent=imported?'Partida importada':(activeBot?.name||'Escolha um bot');
  $('opponent-detail').textContent=imported?'Análise de PGN':activeBot?activeBot.rating+' · '+(human==='w'?'Pretas':'Brancas'):'Adversário · Pretas';
  $('player-detail').textContent=imported?'Revisão de partida':human==='w'?'Brancas':'Pretas';
  let message= currentTab==='review'?'Revise a posição ou analise a partida.': imported?'Partida importada · abra a revisão.': ended?resultLabel:!started?'Escolha um adversário para começar.':!live()?'Vendo um lance anterior.':botThinking?activeBot.name+' está pensando…':game.turn()===human?'Sua vez de jogar'+(game.isCheck()?' · Xeque!':'.'):'Vez do adversário.';
  $('game-status').textContent=message;
  $('undo').disabled=!started||imported||currentTab==='review'||!hist().length;
  $('resign').disabled=!started||ended||imported||currentTab==='review';
  $('export').disabled=!hist().length;
  $('sound').style.opacity=soundOn?'1':'.5';
  $('hint').disabled=coachBusy||reviewing||botThinking||ended;
  updateClocks();
}
function renderAll(){drawBoard();renderMoves();renderStatus();renderReview();}
function goTo(i){view=Math.min(Math.max(i,0),hist().length);selection=null;possible=[];hintMove=null;renderAll();}
function setTab(tab){
  if(currentTab==='review'&&tab!=='review'&&reviewing)cancelReview();
  currentTab=tab;selection=null;possible=[];hintMove=null;
  $$('[data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));
  $('play-panel').hidden=tab!=='play';$('review-panel').hidden=tab!=='review';$('coach-panel').hidden=tab!=='coach';
  $('section-label').textContent={play:'JOGAR',review:'REVISÃO',coach:'TREINADOR'}[tab];
  $('page-title').textContent={play:'Sua próxima partida.',review:'Entenda cada lance.',coach:'Aprenda jogando.'}[tab];
  lastTick=performance.now();
  if(tab!=='review'&&started&&!ended){view=hist().length;scheduleBot();}
  renderAll();
}
function invalidateReview(){if(reviewing)cancelReview();evaluations=[];reviewRows=[];reviewToken++;updateEval(null);}
function startGame(coach=false){
  gameToken++;botThinking=false;coachBusy=false;invalidateReview();
  game=new Chess();activeBot=selectedBot;human=$('color-select').value==='random'?(Math.random()<.5?'w':'b'):$('color-select').value;
  flipped=human==='b';training=coach;started=true;ended=false;imported=false;resultLabel='';view=0;selection=null;possible=[];hintMove=null;
  clockEnabled=+$('time-select').value>0;timeLeft={w:+$('time-select').value*1000,b:+$('time-select').value*1000};lastTick=performance.now();
  $('coach-message').textContent='Vamos jogar contra '+activeBot.name+'. Tente controlar o centro e desenvolver seus cavalos e bispos. Peça uma dica quando quiser.';$('coach-line').textContent='';
  setTab(coach?'coach':'play');renderAll();scheduleBot();
}
function openingChoice(bot){
  if(hist().length>6||bot.cat!=='person')return null;
  const h=hist().map(uc), lines=OPENINGS.filter(l=>h.every((m,i)=>l[i]===m)&&l[h.length]);
  if(!lines.length)return null;
  let preferred=lines;
  if(h.length===0){preferred=lines.filter(l=>bot.style==='attack'?l[0]==='e2e4':l[0]==='d2d4');}
  if(h.length===1&&h[0]==='e2e4'&&bot.style==='attack'){const a=lines.filter(l=>l[1]==='c7c5'||l[1]==='e7e5');if(a.length)preferred=a;}
  return (preferred.length?preferred:lines)[Math.floor(Math.random()*(preferred.length||lines.length))]?.[h.length]||null;
}
function shallowWeakMove(pos,bot){
  const moves=pos.moves({verbose:true});if(!moves.length)return null;
  const r=bot.rating;
  if(Math.random()<Math.max(.05,.94-r/1400))return uc(moves[Math.floor(Math.random()*moves.length)]);
  const scored=moves.map(m=>{
    let score=(VALUES[m.captured]||0)*1.5+(m.promotion?7:0)+(m.san.includes('#')?100:0)+(m.san.includes('+')?.5:0);
    if(m.piece==='n'||m.piece==='b'){if(m.from[1]==='1'||m.from[1]==='8')score+=.45;}
    if(['d4','e4','d5','e5'].includes(m.to))score+=.45;
    if(m.flags.includes('k')||m.flags.includes('q'))score+=1;
    pos.move(m);const replies=pos.moves({verbose:true});let danger=0;
    for(const reply of replies)if(reply.captured&&reply.to===m.to)danger=Math.max(danger,(VALUES[reply.captured]||0));pos.undo();
    score-=danger*(r/850);if(bot.style==='attack')score+=m.captured?.6:0;score+=Math.random()*(2.4-r/650);return {m,score};
  }).sort((a,b)=>b.score-a.score);
  return uc(scored[0].m);
}
async function botMove(fen,bot){
  const pos=new Chess(fen);
  if(bot.rating<1320){
    const chanceEngine=Math.max(0,Math.min(.9,(bot.rating-350)/1000));
    if(Math.random()<chanceEngine){try{const r=await engine.search(fen,{depth:Math.min(8,Math.round(2+bot.rating/250)),ms:120+bot.rating/5,skill:Math.max(0,Math.floor((bot.rating-850)/120))});if(r.best)return r.best;}catch{}}
    return shallowWeakMove(pos,bot);
  }
  const book=openingChoice(bot);if(book&&Math.random()<.8)return book;
  // Stockfish's strength-limiting options deliberately vary actual engine strength.
  const elo=Math.max(1320,Math.min(3000,bot.rating));
  const r=await engine.search(fen,{depth:bot.rating>=2600?18:bot.rating>=2000?15:13,ms:bot.rating>=2600?1100:bot.rating>=2000?700:450,elo,skill:20});
  return r.best;
}
async function scheduleBot(){
  if(!started||ended||imported||game.turn()===human||botThinking||currentTab==='review')return;
  const token=gameToken, fen=game.fen(), bot=activeBot;botThinking=true;renderStatus();
  try{await sleep(260);if(token!==gameToken)return;
    const move=await botMove(fen,bot);
    if(token!==gameToken||game.fen()!==fen||ended||!started)return;
    if(currentTab==='review')return;
    if(!move)throw Error('Sem lance disponível.');
    game.move({from:move.slice(0,2),to:move.slice(2,4),promotion:move.slice(4)||undefined});playSound();afterMove();
  }catch(e){if(token===gameToken){toast('Não foi possível calcular o lance do bot. '+e.message);resultLabel='Motor indisponível. Inicie outra partida.';ended=true;started=false;}}
  finally{if(token===gameToken){botThinking=false;renderAll();if(started&&game.turn()!==human&&currentTab!=='review')scheduleBot();}}
}
function fmtClock(ms){if(!clockEnabled)return '∞';const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');}
function updateClocks(){
  const clocks=[['player-clock',human],['opponent-clock',human==='w'?'b':'w']];
  for(const [id,c] of clocks){const el=$(id);el.textContent=fmtClock(timeLeft[c]);el.classList.toggle('active',started&&!ended&&currentTab!=='review'&&game.turn()===c);el.classList.toggle('low',clockEnabled&&timeLeft[c]<20000);}
}
setInterval(()=>{
  const t=performance.now(),dt=t-lastTick;lastTick=t;
  if(started&&!ended&&clockEnabled&&currentTab!=='review'&&!imported){
    const c=game.turn();timeLeft[c]=Math.max(0,timeLeft[c]-dt);
    if(timeLeft[c]===0){gameToken++;botThinking=false;ended=true;started=false;game.setHeader('Result',c==='w'?'0-1':'1-0');resultLabel=c===human?'Seu tempo acabou. Vitória de '+activeBot.name+'.':'O adversário ficou sem tempo. Você venceu!';renderAll();}
    updateClocks();
  }
},150);
let audioCtx=null;
function playSound(){if(!soundOn)return;try{audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==='suspended')return;const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type='sine';o.frequency.value=320;g.gain.setValueAtTime(.06,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+.09);o.connect(g).connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+.10);}catch{}}
function unlockAudio(){if(!soundOn)return;try{audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();audioCtx.resume();}catch{}}
document.addEventListener('pointerdown',unlockAudio,{once:true});
function whiteScore(result,fen){return result.score*(fen.split(' ')[1]==='w'?1:-1);}
const winning=cp=>1/(1+Math.exp(-Math.max(-2000,Math.min(2000,cp))/260));
function notation(fen,uci){if(!uci)return '—';try{const c=new Chess(fen);return c.move({from:uci.slice(0,2),to:uci.slice(2,4),promotion:uci[4]||undefined}).san;}catch{return uci;}}
function variation(fen,line,max=5){try{const c=new Chess(fen), out=[];for(const u of line.slice(0,max)){const m=c.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||undefined});out.push(m.san);}return out.join(' ');}catch{return '';}}
function isBook(moves,i){if(moves[0]?.before!==START)return false;const segment=moves.slice(0,i+1).map(uc);return OPENINGS.some(l=>segment.length<=l.length&&segment.every((u,k)=>l[k]===u));}
function classify(moves,i,before,after){
  const m=moves[i], own=m.color==='w'?1:-1, old=whiteScore(before,m.before)*own, cur=whiteScore(after,m.after)*own;
  const drop=Math.max(0,winning(old)-winning(cur)), cpLoss=Math.max(0,old-cur);
  const exact=before.best===uc(m);let kind, offered=false;
  if(isBook(moves,i))kind='book';
  else{
    if(exact&&drop<.045&&VALUES[m.piece]>=3&&m.piece!=='k'&&(VALUES[m.captured]||0)<VALUES[m.piece]-1&&after.best?.slice(2,4)===m.to&&cur>-180){
      try{const response=new Chess(m.after).move({from:after.best.slice(0,2),to:after.best.slice(2,4),promotion:after.best[4]||undefined});offered=!!response?.captured;}catch{}
    }
    const unique=before.lines[1]&&winning(before.score)-winning(before.lines[1].score)>.12;
    if(offered)kind='brilliant';
    else if(exact&&unique)kind='great';
    else if(exact||drop<.008)kind='best';
    else if(drop<.03)kind='excellent';
    else if(drop<.075)kind='good';
    else if(drop<.15)kind='inaccuracy';
    else if(drop<.26)kind='mistake';
    else kind='blunder';
  }
  const accuracy=100*Math.exp(-drop*4.2);
  const messages={
    brilliant:'O motor aprova este lance mesmo oferecendo uma peça. É uma possível ideia de sacrifício; confirme a continuação sugerida.',
    great:'Um lance muito forte: a melhor opção se destacou das demais na análise.',
    best:'O lance coincide com a escolha do motor ou preserva praticamente toda a vantagem.',
    excellent:'Excelente escolha. A avaliação ficou muito próxima da melhor possibilidade.',
    good:'Um bom lance que mantém uma posição aceitável, embora haja uma opção mais precisa.',
    book:'Este lance faz parte de uma das sequências de abertura conhecidas pelo repertório simplificado do site.',
    inaccuracy:'Uma pequena perda de qualidade da posição. Compare com a alternativa do motor.',
    mistake:'Este lance permitiu uma resposta importante do adversário. Veja a melhor alternativa.',
    blunder:'A avaliação se deteriorou bastante. Repare nas ameaças e nas peças que podem ser capturadas.'
  };
  return {kind,drop,cpLoss,accuracy,best:before.best,bestSan:notation(m.before,before.best),message:messages[kind],score:whiteScore(after,m.after),pv:variation(m.before,before.pv)};
}
function updateEval(score){
  const pct=score==null?50:100*winning(score);
  $('eval-fill').style.height=Math.max(2,Math.min(98,pct))+'%';
  $('eval-fill').style.bottom=flipped?'auto':'0';$('eval-fill').style.top=flipped?'0':'auto';
  $('eval-text').textContent=score==null?'—':Math.abs(score)>90000?(score>0?'M+':'M−'):(score>=0?'+':'')+(score/100).toFixed(1);
}
function drawChart(){
  const canvas=$('chart'), ctx=canvas.getContext('2d'), w=canvas.width,h=canvas.height;
  ctx.clearRect(0,0,w,h);ctx.fillStyle='#132022';ctx.fillRect(0,0,w,h);
  ctx.strokeStyle='#41534f';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,h/2);ctx.lineTo(w,h/2);ctx.stroke();
  if(evaluations.length<2){ctx.fillStyle='#9fada9';ctx.font='12px sans-serif';ctx.textAlign='center';ctx.fillText('O gráfico aparecerá após a análise.',w/2,h/2-8);return;}
  const points=evaluations.map(e=>h*(1-winning(e.white)));
  ctx.fillStyle='#9dc3ad26';ctx.beginPath();ctx.moveTo(0,h/2);
  points.forEach((y,i)=>ctx.lineTo(i*w/Math.max(1,hist().length),y));ctx.lineTo((points.length-1)*w/Math.max(1,hist().length),h/2);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#e7b879';ctx.lineWidth=2;ctx.beginPath();points.forEach((y,i)=>{const x=i*w/Math.max(1,hist().length);if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);});ctx.stroke();
  if(view<points.length){const x=view*w/Math.max(1,hist().length);ctx.strokeStyle='#cddece';ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();}
}
function renderReview(){
  const count=$('class-counts'), h=hist();
  count.replaceChildren();
  for(const [key,cl] of Object.entries(classes)){const item=document.createElement('div');item.className='class-row';item.innerHTML='<span class="move-tag"></span><span></span><b></b>';item.children[0].style.background=cl.color;item.children[0].textContent=cl.symbol;item.children[1].textContent=cl.label;item.children[2].textContent=reviewRows.filter(x=>x.kind===key).length;count.append(item);}
  for(const [c,id] of [['w','acc-w'],['b','acc-b']]){const rows=reviewRows.filter((r,i)=>h[i]?.color===c);$(id).textContent=rows.length?(rows.reduce((sum,r)=>sum+r.accuracy,0)/rows.length).toFixed(1)+'%':'—';}
  const row=view>0?reviewRows[view-1]:null, e=evaluations[view];if(currentTab==='review')updateEval(e?.white??null);
  const badge=$('class-badge');badge.style.color='#152520';badge.style.background=row?classes[row.kind].color:'#4a5d56';badge.textContent=row?classes[row.kind].symbol:'—';
  $('review-move').textContent=row?(h[view-1]?.san+' · '+classes[row.kind].label):(view===0?'Posição inicial':'Lance ainda não analisado');
  $('review-comment').textContent=row?row.message:(view===0&&evaluations.length?'Use as setas para navegar pelos lances e descobrir os melhores momentos.':'Jogue uma partida ou importe um PGN para revisar cada lance.');
  $('review-best').textContent=row?'Alternativa do motor: '+row.bestSan+(row.pv?' · '+row.pv:''):'';
  $('show-best').disabled=!row?.best;
  $('analyze').disabled=!h.length||reviewing;
  drawChart();
}
async function analyze(){
  if(reviewing||!hist().length)return;
  currentTab==='review'||setTab('review');const h=hist(), token=++reviewToken;reviewing=true;evaluations=[];reviewRows=[];hintMove=null;
  const depth=+$('depth').value, ms=depth===10?220:depth===13?450:850;
  $('review-progress').hidden=false;$('progress').max=h.length+1;$('progress').value=0;$('analyze').disabled=true;
  try{
    await engine.init();
    const fens=[h[0].before,...h.map(m=>m.after)];
    for(let i=0;i<fens.length;i++){
      if(token!==reviewToken)return;
      $('progress-label').textContent='Posição '+(i+1)+' de '+fens.length;
      const r=await engine.search(fens[i],{depth,ms,multi:2});
      if(token!==reviewToken)return;
      evaluations.push({ ...r,white:whiteScore(r,fens[i])});
      if(i)reviewRows.push(classify(h,i-1,evaluations[i-1],r));
      $('progress').value=i+1;renderMoves();renderReview();
      await sleep(0);
    }
    $('progress-label').textContent='Análise concluída';toast('Revisão completa! Navegue pelos lances.');
  }catch(e){if(token===reviewToken){toast('Falha na análise: '+e.message);$('progress-label').textContent='Análise interrompida';}}
  finally{if(token===reviewToken){reviewing=false;$('review-progress').hidden=true;renderAll();}}
}
function cancelReview(){reviewToken++;reviewing=false;$('review-progress').hidden=true;renderReview();}
function speak(msg){if(!$('speak').checked||!('speechSynthesis'in window))return;try{const u=new SpeechSynthesisUtterance(msg);u.lang='pt-BR';const v=speechSynthesis.getVoices().find(x=>x.lang.toLowerCase()==='pt-br')||speechSynthesis.getVoices().find(x=>x.lang.startsWith('pt'));if(v)u.voice=v;speechSynthesis.cancel();speechSynthesis.speak(u);}catch{}}
function setCoachMessage(m,line=''){$('coach-message').textContent=m;$('coach-line').textContent=line;speak(m);}
function coachPostMove(){
  const last=hist().at(-1);if(!last)return;
  let msg='Observe a resposta do adversário. Antes do próximo lance, procure xeques, capturas e ameaças.';
  if(last.san.includes('#'))msg='Parabéns pelo xeque-mate! Revise a partida para ver os momentos decisivos.';
  else if(last.san.includes('+'))msg='Você deu xeque. Veja quais respostas são possíveis e se suas peças continuam protegidas.';
  else if(last.flags.includes('k')||last.flags.includes('q'))msg='Você fez o roque. Procure manter o rei protegido e conectar as torres.';
  else if(last.captured)msg='Você capturou uma peça. Confira se existe uma recaptura e se a troca vale a pena.';
  else if(last.piece==='p'&&['d4','e4','d5','e5'].includes(last.to))msg='Você está disputando o centro. Desenvolva as outras peças antes de buscar ataques.';
  setCoachMessage(msg);
}
async function coachHint(){
  if(coachBusy||reviewing||botThinking||ended)return;
  if(started&&live()&&game.turn()!==human){setCoachMessage('Espere o adversário jogar para pedir uma dica para o seu turno.');return;}
  const token=gameToken, fen=nowPos().fen();coachBusy=true;$('hint').disabled=true;setCoachMessage('Estou considerando os lances possíveis…');
  try{const r=await engine.search(fen,{depth:14,ms:650,multi:2});
    if(token!==gameToken||nowPos().fen()!==fen||currentTab!=='coach')return;
    if(!r.best){setCoachMessage('A posição terminou. Podemos revisar os lances anteriores.');return;}
    const p=new Chess(fen), m=p.move({from:r.best.slice(0,2),to:r.best.slice(2,4),promotion:r.best[4]||undefined});
    let reason='esse lance preserva bem a posição segundo a avaliação do motor. Observe como a próxima resposta pode mudar o jogo.';
    if(m.san.includes('#'))reason='é um xeque-mate imediato.';
    else if(m.san.includes('+'))reason='dá xeque e força o adversário a responder à ameaça.';
    else if(m.captured)reason='captura '+(PIECE[m.captured]||'uma peça')+'. Compare a sequência para verificar se a troca é favorável.';
    else if(m.flags.includes('k')||m.flags.includes('q'))reason='protege seu rei e ajuda a torre a entrar no jogo.';
    else if(['e4','d4','e5','d5'].includes(m.to))reason='ajuda a controlar o centro do tabuleiro.';
    else if(['n','b'].includes(m.piece)&&['1','8'].includes(m.from[1]))reason='desenvolve uma peça que estava na posição inicial.';
    setCoachMessage('Minha sugestão é '+m.san+' ('+m.from+' para '+m.to+'): '+reason,'Linha sugerida: '+variation(fen,r.pv));hintMove=r.best;updateEval(whiteScore(r,fen));drawBoard();
  }catch(e){if(token===gameToken)setCoachMessage('Não consegui consultar o motor. Tente novamente quando o Stockfish estiver pronto.');}
  finally{if(token===gameToken){coachBusy=false;renderStatus();}}
}
function importPgn(){
  const input=$('pgn-input').value.trim();if(!input){$('pgn-error').textContent='Cole ou selecione um PGN antes de continuar.';return;}
  let g=new Chess();try{g.loadPgn(input,{strict:false});if(!g.history().length)throw Error('O arquivo não contém lances.');}catch(e){$('pgn-error').textContent='PGN inválido. Confira a notação e tente novamente.';return;}
  gameToken++;botThinking=false;coachBusy=false;started=false;ended=false;imported=true;training=false;activeBot=null;human='w';flipped=false;game=g;view=g.history().length;clockEnabled=false;selection=null;possible=[];hintMove=null;invalidateReview();$('pgn-dialog').close();setTab('review');toast('Partida importada.');
}
function exportPgn(){
  if(!hist().length)return;
  if(!imported){game.setHeader('Event','Casa 64 — Partida local');game.setHeader('White',human==='w'?'Você':activeBot?.name||'Bot');game.setHeader('Black',human==='b'?'Você':activeBot?.name||'Bot');game.setHeader('Date',new Date().toISOString().slice(0,10).replace(/-/g,'.'));if(game.isCheckmate())game.setHeader('Result',game.turn()==='w'?'0-1':'1-0');else if(game.isDraw())game.setHeader('Result','1/2-1/2');else if(!ended||!game.getHeaders().Result)game.setHeader('Result','*');}
  const a=document.createElement('a');const url=URL.createObjectURL(new Blob([game.pgn({maxWidth:80,newline:'\n'})],{type:'application/x-chess-pgn'}));a.href=url;a.download='casa64-partida.pgn';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
$$('[data-tab]').forEach(b=>b.onclick=()=>setTab(b.dataset.tab));
$('difficulty').onchange=e=>{difficulty=+e.target.value;renderBots();$('bot-list').scrollTop=0;};
$$('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;$$('[data-filter]').forEach(x=>x.classList.toggle('selected',x===b));renderBots();$('bot-list').scrollTop=0;});
$('new-game').onclick=()=>startGame(false);$('coach-new').onclick=()=>startGame(true);$('coach-review').onclick=()=>setTab('review');
$('first').onclick=()=>goTo(0);$('prev').onclick=()=>goTo(view-1);$('next').onclick=()=>goTo(view+1);$('last').onclick=()=>goTo(hist().length);
$('flip').onclick=()=>{flipped=!flipped;drawBoard();if(currentTab==='review')renderReview();};
$('theme').onclick=()=>{themeIndex=(themeIndex+1)%themes.length;applyTheme();};
$('sound').onclick=()=>{soundOn=!soundOn;if(soundOn)unlockAudio();renderStatus();toast(soundOn?'Som ativado':'Som desativado');};
$('undo').onclick=()=>{
  if(!started||imported||!hist().length)return;gameToken++;botThinking=false;coachBusy=false;game.undo();if(game.turn()!==human&&hist().length)game.undo();view=hist().length;selection=null;possible=[];hintMove=null;invalidateReview();renderAll();scheduleBot();
};
$('resign').onclick=()=>{if(started&&confirm('Desistir desta partida?')){gameToken++;started=false;ended=true;botThinking=false;game.setHeader('Result',human==='w'?'0-1':'1-0');resultLabel='Você desistiu. Vitória de '+activeBot.name+'.';renderAll();}};
$('analyze').onclick=analyze;$('cancel-analysis').onclick=cancelReview;
$('show-best').onclick=()=>{const row=reviewRows[view-1];if(!row?.best)return;const i=view-1;goTo(i);hintMove=row.best;drawBoard();toast('Melhor lance: '+row.bestSan);};
$('chart').onclick=e=>{if(evaluations.length>1){const r=e.currentTarget.getBoundingClientRect();goTo(Math.min(evaluations.length-1,Math.round((e.clientX-r.left)/r.width*hist().length)));}};
$('hint').onclick=coachHint;
$('import-top').onclick=()=>{$('pgn-error').textContent='';$('pgn-dialog').showModal();};
$('close-pgn').onclick=()=>$('pgn-dialog').close();$('pgn-file').onchange=async e=>{const file=e.target.files?.[0];if(file)$('pgn-input').value=await file.text();};$('import-pgn').onclick=importPgn;$('export').onclick=exportPgn;
document.addEventListener('keydown',e=>{if(['TEXTAREA','INPUT','SELECT'].includes(e.target.tagName)||document.querySelector('dialog[open]'))return;if(e.key==='ArrowLeft'){e.preventDefault();goTo(view-1);}if(e.key==='ArrowRight'){e.preventDefault();goTo(view+1);}});
renderBots();renderAll();
