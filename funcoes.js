// ─────────────────────────────────────────
//  Calculadora Plus — funcoes.js
// ─────────────────────────────────────────

// Elementos do DOM
const displayEl    = document.getElementById('display');
const expressionEl = document.getElementById('expression');
const historicoEl  = document.getElementById('historico');

// Estado
let expressao     = '';   // expressão sendo montada
let acabouCalculo = false; // flag: acabou de calcular?
let listaHistorico = [];  // array de { expr, res }

// ─── ADICIONAR CARACTERE ───────────────────
function adicionar(val) {
  // Se acabou de calcular e digitou número → recomeça
  if (acabouCalculo && (!isNaN(val) || val === '.')) {
    expressao = '';
    acabouCalculo = false;
  }

  // Se acabou de calcular e digitou operador → continua do resultado
  if (acabouCalculo && ['+', '-', '*', '/', '%'].includes(val)) {
    acabouCalculo = false;
  }

  // Previne múltiplos pontos no mesmo número
  if (val === '.') {
    const partes = expressao.split(/[\+\-\*\/]/);
    const ultimo = partes[partes.length - 1];
    if (ultimo.includes('.')) return;
  }

  expressao += val;
  expressionEl.textContent = '';
  atualizarDisplay(formatarParaDisplay(expressao));
}

// ─── NEGAR NÚMERO (±) ─────────────────────
function negarNumero() {
  if (!expressao || expressao === '0') return;

  // Encontra o último número na expressão e o nega
  const match = expressao.match(/([\+\-\*\/]?)(-?\d+\.?\d*)$/);
  if (match) {
    const num = match[2];
    const neg = num.startsWith('-') ? num.slice(1) : '-' + num;
    expressao = expressao.slice(0, expressao.length - num.length) + neg;
    atualizarDisplay(formatarParaDisplay(expressao));
  }
}

// ─── APAGAR ÚLTIMO CARACTERE ──────────────
function apagar() {
  if (acabouCalculo) {
    limpar();
    return;
  }
  expressao = expressao.slice(0, -1);
  atualizarDisplay(formatarParaDisplay(expressao));
  if (!expressao) expressionEl.textContent = '';
}

// ─── LIMPAR TUDO ──────────────────────────
function limpar() {
  expressao     = '';
  acabouCalculo = false;
  displayEl.textContent   = '0';
  displayEl.className     = 'display-main';
  expressionEl.textContent = '';
}

// ─── CALCULAR ─────────────────────────────
function calcular() {
  if (!expressao) return;

  const exprDisplay = formatarParaDisplay(expressao);
  let resultado;

  try {
    // Avalia a expressão de forma segura
    resultado = Function('"use strict"; return (' + expressao + ')')();

    if (!isFinite(resultado)) throw new Error('Divisão por zero');

    // Arredonda imprecisões de ponto flutuante
    resultado = parseFloat(resultado.toPrecision(12));
    resultado = +resultado; // remove zeros à direita
  } catch (e) {
    displayEl.textContent = 'Erro';
    displayEl.className   = 'display-main error';
    expressao     = '';
    acabouCalculo = true;
    return;
  }

  // Registra no histórico
  adicionarHistorico(exprDisplay, resultado);

  // Atualiza display com destaque de resultado
  expressionEl.textContent = exprDisplay + ' =';
  displayEl.textContent    = resultado;
  displayEl.className      = 'display-main result';

  expressao     = String(resultado);
  acabouCalculo = true;
}

// ─── FORMATAR EXPRESSÃO PARA EXIBIÇÃO ─────
function formatarParaDisplay(expr) {
  return expr
    .replace(/\*/g, '×')
    .replace(/\//g, '÷')
    .replace(/-/g,  '−')
    || '0';
}

// ─── ATUALIZAR DISPLAY PRINCIPAL ──────────
function atualizarDisplay(valor) {
  displayEl.textContent = valor || '0';
  displayEl.className   = 'display-main';

  // Efeito de piscar ao digitar
  displayEl.classList.add('blink');
  setTimeout(() => displayEl.classList.remove('blink'), 200);
}

// ─── ADICIONAR AO HISTÓRICO ───────────────
function adicionarHistorico(expr, res) {
  listaHistorico.unshift({ expr, res });
  if (listaHistorico.length > 20) listaHistorico.pop();
  renderizarHistorico();
}

// ─── RENDERIZAR HISTÓRICO ─────────────────
function renderizarHistorico() {
  if (listaHistorico.length === 0) {
    historicoEl.innerHTML = '<div class="history-empty" id="empty-msg">Nenhum cálculo ainda</div>';
    return;
  }

  historicoEl.innerHTML = listaHistorico
    .map((item, i) => `
      <div class="history-item" onclick="usarDoHistorico(${i})">
        <div class="expr">${item.expr}</div>
        <div class="res">${item.res}</div>
      </div>
    `)
    .join('');
}

// ─── USAR RESULTADO DO HISTÓRICO ──────────
function usarDoHistorico(i) {
  const item = listaHistorico[i];
  expressao = String(item.res);

  displayEl.textContent    = item.res;
  displayEl.className      = 'display-main';
  expressionEl.textContent = item.expr + ' =';
  acabouCalculo = true;
}

// ─── LIMPAR HISTÓRICO ─────────────────────
function limparHistorico() {
  listaHistorico = [];
  renderizarHistorico();
}

// ─── EFEITO RIPPLE NOS BOTÕES ─────────────
document.querySelectorAll('button').forEach(btn => {
  btn.addEventListener('click', function (e) {
    const ripple = document.createElement('span');
    ripple.className = 'ripple';

    const rect = this.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    ripple.style.width  = ripple.style.height = size + 'px';
    ripple.style.left   = (e.clientX - rect.left - size / 2) + 'px';
    ripple.style.top    = (e.clientY - rect.top  - size / 2) + 'px';

    this.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);
  });
});

// ─── SUPORTE A TECLADO ────────────────────
document.addEventListener('keydown', (e) => {
  if (e.key >= '0' && e.key <= '9')          adicionar(e.key);
  else if (['+', '-', '*', '/', '%'].includes(e.key)) adicionar(e.key);
  else if (e.key === '.')                    adicionar('.');
  else if (e.key === 'Enter' || e.key === '=') calcular();
  else if (e.key === 'Backspace')            apagar();
  else if (e.key === 'Escape')               limpar();
});


// ═══════════════════════════════════════════
//  PALAVRA DE DEUS — Versículos Bíblicos
// ═══════════════════════════════════════════

const versiculos = [
  { ref: "João 3:16",           verso: "Porque Deus amou o mundo de tal maneira que deu o seu Filho unigênito, para que todo aquele que nele crê não pereça, mas tenha a vida eterna." },
  { ref: "Salmos 23:1",         verso: "O Senhor é o meu pastor; nada me faltará." },
  { ref: "Filipenses 4:13",     verso: "Tudo posso naquele que me fortalece." },
  { ref: "Jeremias 29:11",      verso: "Porque eu bem sei os planos que tenho a vosso respeito, diz o Senhor; planos de paz e não de mal, para vos dar um futuro e uma esperança." },
  { ref: "Salmos 46:1",         verso: "Deus é o nosso refúgio e fortaleza, socorro bem presente nas tribulações." },
  { ref: "Romanos 8:28",        verso: "Sabemos que todas as coisas cooperam para o bem daqueles que amam a Deus, daqueles que são chamados segundo o seu propósito." },
  { ref: "Isaías 40:31",        verso: "Os que esperam no Senhor renovam as suas forças, sobem com asas como águias, correm e não se cansam, caminham e não se fatigam." },
  { ref: "Salmos 91:1",         verso: "Aquele que habita no esconderijo do Altíssimo, à sombra do Onipotente descansará." },
  { ref: "Provérbios 3:5-6",    verso: "Confia no Senhor de todo o teu coração e não te estribes no teu próprio entendimento. Reconhece-o em todos os teus caminhos, e ele endireitará as tuas veredas." },
  { ref: "Mateus 6:33",         verso: "Buscai, pois, em primeiro lugar, o seu reino e a sua justiça, e todas essas coisas vos serão acrescentadas." },
  { ref: "Salmos 37:4",         verso: "Deleita-te também no Senhor, e ele te concederá o que deseja o teu coração." },
  { ref: "Josué 1:9",           verso: "Não to mandei eu? Sê forte e corajoso; não temas, nem te espantes, porque o Senhor, teu Deus, é contigo por onde quer que andares." },
  { ref: "Romanos 8:38-39",     verso: "Estou convicto de que nem a morte, nem a vida, nem os anjos, nem os principados, nem as potestades, nem o presente, nem o porvir, nem a altura, nem a profundeza, nem qualquer outra criatura nos poderá separar do amor de Deus." },
  { ref: "Isaías 41:10",        verso: "Não temas, porque eu sou contigo; não te assombres, porque eu sou o teu Deus; eu te fortaleço, e te ajudo, e te sustento com a minha destra fiel." },
  { ref: "Salmos 121:2",        verso: "O meu socorro vem do Senhor, que fez o céu e a terra." },
  { ref: "Mateus 11:28",        verso: "Vinde a mim, todos os que estais cansados e oprimidos, e eu vos aliviarei." },
  { ref: "Gálatas 5:22-23",     verso: "O fruto do Espírito é: amor, gozo, paz, longanimidade, benignidade, bondade, fidelidade, mansidão, temperança." },
  { ref: "1 Coríntios 13:4-5",  verso: "O amor é sofredor, é benigno; o amor não é invejoso; o amor não trata com leviandade, não se ensoberbece. Não se porta com indecência, não busca os seus interesses, não se irrita, não suspeita mal." },
  { ref: "Salmos 119:105",      verso: "Lâmpada para os meus pés é a tua palavra, e luz para o meu caminho." },
  { ref: "João 14:6",           verso: "Eu sou o caminho, e a verdade, e a vida. Ninguém vem ao Pai senão por mim." },
  { ref: "Efésios 2:8",         verso: "Porque pela graça sois salvos, por meio da fé; e isso não vem de vós; é dom de Deus." },
  { ref: "2 Timóteo 1:7",       verso: "Porque Deus não nos deu o espírito de temor, mas de poder, de amor e de moderação." },
  { ref: "Salmos 34:18",        verso: "Perto está o Senhor dos que têm o coração quebrantado, e salva os de espírito contrito." },
  { ref: "Lamentações 3:22-23", verso: "As misericórdias do Senhor são a causa de não sermos consumidos, porque as suas misericórdias não têm fim. Renovam-se cada manhã; grande é a tua fidelidade." },
  { ref: "João 16:33",          verso: "Disse-vos estas coisas para que em mim tenhais paz. No mundo tereis aflições, mas tende bom ânimo; eu venci o mundo." },
  { ref: "Salmos 27:1",         verso: "O Senhor é a minha luz e a minha salvação; a quem temerei? O Senhor é a força da minha vida; de quem me recearei?" },
  { ref: "Romanos 5:8",         verso: "Mas Deus prova o seu amor para conosco em que Cristo morreu por nós, sendo nós ainda pecadores." },
  { ref: "Mateus 5:9",          verso: "Bem-aventurados os pacificadores, porque eles serão chamados filhos de Deus." },
  { ref: "Salmos 139:14",       verso: "Graças te dou, porque de um modo assombroso e maravilhoso me formaste; as tuas obras são admiráveis, e a minha alma o sabe muito bem." },
  { ref: "Isaías 43:2",         verso: "Quando passares pelas águas, eu serei contigo; quando pelos rios, eles não te submergirão; quando andares pelo fogo, não te queimarás, nem a chama arderá em ti." },
  { ref: "Provérbios 16:3",     verso: "Confia ao Senhor as tuas obras, e os teus pensamentos serão estabelecidos." },
  { ref: "Mateus 7:7",          verso: "Pedi, e dar-se-vos-á; buscai e achareis; batei, e abrir-se-vos-á." },
  { ref: "Salmos 55:22",        verso: "Lança sobre o Senhor o teu peso, e ele te susterá; jamais permitirá que o justo seja abalado." },
  { ref: "João 8:32",           verso: "E conhecereis a verdade, e a verdade vos libertará." },
  { ref: "Efésios 3:20",        verso: "Ora, àquele que é poderoso para fazer tudo muito mais abundantemente além daquilo que pedimos ou pensamos, segundo o poder que em nós opera." },
  { ref: "Salmos 16:8",         verso: "Tenho posto o Senhor continuamente diante de mim; porque ele está à minha mão direita, não serei abalado." },
  { ref: "1 João 4:18",         verso: "No amor não existe medo; antes o perfeito amor lança fora o medo." },
  { ref: "Romanos 12:12",       verso: "Alegrai-vos na esperança, sede pacientes na tribulação, perseverai na oração." },
  { ref: "Mateus 5:3",          verso: "Bem-aventurados os pobres de espírito, porque deles é o reino dos céus." },
  { ref: "Salmos 100:5",        verso: "Porque o Senhor é bom, e a sua benignidade dura para sempre; e a sua fidelidade, de geração em geração." },
  { ref: "Êxodo 14:14",         verso: "O Senhor pelejará por vós, e vós vos calareis." },
  { ref: "Marcos 11:24",        verso: "Por isso vos digo que tudo o que pedirdes, orando, crede que o recebereis, e tê-lo-eis." },
  { ref: "Salmos 31:24",        verso: "Sede fortes, e ele corroborará o vosso coração, vós todos que esperais no Senhor." },
  { ref: "Hebreus 11:1",        verso: "Ora, a fé é a certeza de coisas que se esperam, a convicção de fatos que não se veem." },
  { ref: "1 Pedro 5:7",         verso: "Lançando sobre ele toda a vossa ansiedade, porque ele tem cuidado de vós." },
  { ref: "Mateus 5:8",          verso: "Bem-aventurados os puros de coração, porque eles verão a Deus." },
  { ref: "Salmos 73:26",        verso: "A minha carne e o meu coração desfalecem; mas Deus é a força do meu coração e a minha porção para sempre." },
  { ref: "Isaías 26:3",         verso: "Tu conservarás em perfeita paz aquele cujo propósito está firme em ti, porque ele confia em ti." },
  { ref: "Romanos 15:13",       verso: "Ora, o Deus de esperança vos encha de todo o gozo e paz no crer, para que abundeis em esperança pelo poder do Espírito Santo." },
  { ref: "João 1:5",            verso: "A luz resplandece nas trevas, e as trevas não a compreenderam." },
  { ref: "Colossenses 3:2",     verso: "Pensai nas coisas que são de cima, e não nas que são da terra." },
  { ref: "Salmos 145:18",       verso: "Perto está o Senhor de todos os que o invocam, de todos os que o invocam em verdade." },
  { ref: "Marcos 10:27",        verso: "Para os homens é impossível, mas não para Deus; porque para Deus todas as coisas são possíveis." },
  { ref: "Zacarias 4:6",        verso: "Não por força nem por poder, mas pelo meu Espírito, diz o Senhor dos Exércitos." },
  { ref: "Provérbios 18:10",    verso: "O nome do Senhor é uma torre forte; o justo corre para ela e está em segurança." },
  { ref: "Salmos 29:11",        verso: "O Senhor dará força ao seu povo; o Senhor abençoará o seu povo com paz." },
  { ref: "Isaías 40:29",        verso: "Ele dá força ao cansado, e multiplica as forças ao que não tem nenhum vigor." },
  { ref: "João 15:13",          verso: "Ninguém tem maior amor do que este: de dar alguém a sua vida pelos seus amigos." },
  { ref: "Salmos 5:3",          verso: "Senhor, pela manhã ouvirás a minha voz; pela manhã me apresentarei a ti e esperarei." },
  { ref: "Mateus 19:26",        verso: "Para os homens isso é impossível, mas para Deus tudo é possível." },
  { ref: "Apocalipse 21:4",     verso: "E enxugará dos seus olhos toda lágrima; e não haverá mais morte, nem pranto, nem clamor, nem dor." },
  { ref: "Salmos 40:1-2",       verso: "Esperando, esperei no Senhor, e ele se inclinou para mim, e ouviu o meu clamor. E tirou-me dum poço de destruição, dum charco de lama, e fixou os meus pés sobre uma rocha." },
  { ref: "Lucas 1:37",          verso: "Porque nenhuma palavra de Deus ficará sem efeito." },
  { ref: "Deuteronômio 31:6",   verso: "Sede fortes e corajosos; não temais, nem vos aterrorizeis diante deles; porque o Senhor teu Deus é quem vai contigo; não te deixará, nem te abandonará." },
  { ref: "Salmos 84:11",        verso: "O Senhor Deus é sol e escudo; o Senhor dará graça e glória; não retirará o bem aos que andam em integridade." },
  { ref: "Efésios 6:10",        verso: "Quanto ao mais, fortalecei-vos no Senhor e na força do seu poder." },
  { ref: "Atos 1:8",            verso: "Mas recebereis a virtude do Espírito Santo, que há de vir sobre vós; e ser-me-eis testemunhas tanto em Jerusalém como em toda a Judeia e Samaria e até aos confins da terra." },
  { ref: "Provérbios 31:25",    verso: "Força e honra são o seu vestido, e se rirá do dia futuro." },
  { ref: "Salmos 103:2-3",      verso: "Bendize, ó minha alma, ao Senhor, e não te esqueças de nenhum de seus benefícios. Ele é quem perdoa todas as tuas iniquidades, quem sara todas as tuas enfermidades." },
  { ref: "João 10:10",          verso: "Eu vim para que tenham vida e a tenham em abundância." },
  { ref: "Isaías 53:5",         verso: "Mas ele foi ferido por causa das nossas transgressões, e moído por causa das nossas iniquidades; o castigo que nos traz a paz estava sobre ele, e pelas suas pisaduras fomos sarados." },
  { ref: "Salmos 18:2",         verso: "O Senhor é a minha rocha, e a minha fortaleza, e o meu libertador; o meu Deus, o meu rochedo, em quem me refugio; o meu escudo, e a força da minha salvação, o meu alto refúgio." },
  { ref: "Mateus 5:14",         verso: "Vós sois a luz do mundo; não se pode esconder uma cidade edificada sobre um monte." },
  { ref: "1 Coríntios 10:13",   verso: "Não viestes tentação alguma, senão humana; mas fiel é Deus, que não vos deixará ser tentados acima do que podeis suportar." },
  { ref: "Tiago 1:5",           verso: "Se algum de vós tem falta de sabedoria, peça-a a Deus, que a todos dá liberalmente, sem reprovar, e ser-lhe-á dada." },
  { ref: "Salmos 9:9",          verso: "O Senhor também será um alto refúgio para o oprimido, um alto refúgio nos tempos de angústia." },
  { ref: "Hebreus 13:8",        verso: "Jesus Cristo é o mesmo ontem, e hoje, e eternamente." },
  { ref: "Apocalipse 3:20",     verso: "Eis que estou à porta e bato; se alguém ouvir a minha voz e abrir a porta, entrarei em sua casa e cearei com ele, e ele comigo." },
  { ref: "Salmos 32:8",         verso: "Eu te instruirei e te ensinarei o caminho que deves seguir; sobre ti fixarei os meus olhos." },
  { ref: "Filipenses 4:6-7",    verso: "Não vos inquieteis com coisa alguma; antes em tudo fazei os vossos pedidos chegar ao conhecimento de Deus pela oração e súplica com ação de graças. E a paz de Deus, que excede todo o entendimento, guardará os vossos corações e os vossos pensamentos em Cristo Jesus." },
  { ref: "Mateus 28:20",        verso: "E eis que estou convosco todos os dias, até a consumação dos séculos." },
  { ref: "Salmos 107:1",        verso: "Louvai ao Senhor, porque ele é bom, porque a sua benignidade dura para sempre." },
  { ref: "1 Coríntios 2:9",     verso: "O que o olho não viu, nem o ouvido ouviu, nem subiu ao coração do homem, são as coisas que Deus preparou para os que o amam." },
  { ref: "Salmos 23:4",         verso: "Ainda que eu andasse pelo vale da sombra da morte, não temeria mal nenhum, porque tu és comigo; o teu bordão e o teu cajado me consolam." },
];

let ultimoVersiculo = -1;

function abrirVersiculo() {
  mostrarVersiculo();
  document.getElementById('modalOverlay').classList.add('ativo');
}

function mostrarVersiculo() {
  let idx;
  do {
    idx = Math.floor(Math.random() * versiculos.length);
  } while (idx === ultimoVersiculo && versiculos.length > 1);
  ultimoVersiculo = idx;

  const v = versiculos[idx];
  document.getElementById('modalRef').textContent  = v.ref;
  document.getElementById('modalVerso').textContent = v.verso;
}

function novoVersiculo() {
  const ref   = document.getElementById('modalRef');
  const verso = document.getElementById('modalVerso');

  // Fade out
  ref.style.animation   = '';
  verso.style.animation = '';
  void ref.offsetWidth; // reflow

  mostrarVersiculo();

  // Fade in
  ref.style.animation   = 'fadeSlide 0.5s ease';
  verso.style.animation = 'fadeSlide 0.5s ease';
}

function fecharModal(event) {
  // Fecha só se clicar fora do modal-box
  if (event.target === document.getElementById('modalOverlay')) {
    fecharModalDireto();
  }
}

function fecharModalDireto() {
  document.getElementById('modalOverlay').classList.remove('ativo');
}
