// Procedural pixel art. Characters/items are drawn from string arrays (each
// char = a palette color, '.' = transparent); terrain tiles are drawn with
// fillRect patterns. Everything is pre-rendered to offscreen canvases at 1x.
import { PAL, T } from './config.js';

function sheet(rows, palette) {
  const h = rows.length, w = rows[0].length;
  for (const row of rows) {
    if (row.length !== w) throw new Error(`pixel-art row width mismatch: "${row}" (expected ${w})`);
  }
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const ch = rows[y][x];
      if (ch === '.') continue;
      g.fillStyle = palette[ch];
      g.fillRect(x, y, 1, 1);
    }
  }
  return c;
}

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

// ---------------------------------------------------------------- Mario ----
const M_PAL = { R: PAL.marioRed, S: PAL.marioSkin, H: PAL.marioBrown };

const MARIO_SMALL_IDLE = [
  '...RRRRR....',
  '..RRRRRRRRR.',
  '..HHHSSHS...',
  '.HSHSSSHSSS.',
  '.HSHHSSSHSSS',
  '.HHSSSSHHHH.',
  '...SSSSSSS..',
  '..RRHRRR....',
  '.RRRHRRHRRR.',
  'RRRRHHHHRRRR',
  'SSRHSHHSHRSS',
  'SSSHHHHHHSSS',
  'SSHHHHHHHHSS',
  '..HHH..HHH..',
  '.HHHH..HHHH.',
  'HHHH....HHHH',
];
const MARIO_SMALL_WALK1 = [
  '...RRRRR....',
  '..RRRRRRRRR.',
  '..HHHSSHS...',
  '.HSHSSSHSSS.',
  '.HSHHSSSHSSS',
  '.HHSSSSHHHH.',
  '...SSSSSSS..',
  '..RRHRRRS...',
  '.RRRHRRHSS..',
  '.RRRHHHHRR..',
  '.SSHHHHHHS..',
  '..SHHHHHHS..',
  '..SHHHHHH...',
  '..HHH.HHH...',
  '.HHHH..HHH..',
  '.HHH....HHH.',
];
const MARIO_SMALL_WALK2 = [
  '...RRRRR....',
  '..RRRRRRRRR.',
  '..HHHSSHS...',
  '.HSHSSSHSSS.',
  '.HSHHSSSHSSS',
  '.HHSSSSHHHH.',
  '...SSSSSSS..',
  '..RRHRRR....',
  '.SRRHRRHRS..',
  '.SSRHHHHRS..',
  '..SHHHHHS...',
  '..SHHHHHH...',
  '..HHHHHHH...',
  '...HHHHH....',
  '...HHHH.....',
  '..HHHH......',
];
const MARIO_SMALL_WALK3 = [
  '...RRRRR....',
  '..RRRRRRRRR.',
  '..HHHSSHS...',
  '.HSHSSSHSSS.',
  '.HSHHSSSHSSS',
  '.HHSSSSHHHH.',
  '...SSSSSSS..',
  '...RHRRRS...',
  '..RRHRRHSS..',
  '..RRHHHHSS..',
  '..SHHHHHS...',
  '..SHHHHHH...',
  '...HHHHHH...',
  '...HHH.HHH..',
  '..HHHH..HHHH',
  '.HHHH.......',
];
const MARIO_SMALL_JUMP = [
  '..........SS',
  '...RRRRR.SSS',
  '..RRRRRRRRSS',
  '..HHHSSHS.R.',
  '.HSHSSSHSSRR',
  '.HSHHSSSHSSR',
  '.HHSSSSHHHHR',
  '...SSSSSSR..',
  '.SSRRHRRRR..',
  'SSSRRHRRHR..',
  'SSRRRHHHHRR.',
  '.RRHSHHSHRR.',
  '.RHHHHHHHH..',
  '.HHHHHHHH...',
  '..HHH.HHHH..',
  '.HHHH..HHHH.',
];
const MARIO_SMALL_SKID = [
  '...RRRRR....',
  '..RRRRRRRR..',
  '..HHHSSHS.S.',
  '.HSHSSSHSSS.',
  '.HSHHSSSHSSS',
  '.HHSSSSHHHH.',
  '...SSSSSSS..',
  'SS.RRHRRR...',
  'SSRRRHRRHRR.',
  'SSRRRHHHHRR.',
  '.SRHSHHSHRR.',
  '.RHHHHHHHH..',
  '..HHHHHHH...',
  '..HHHHHHH...',
  '..HHH.HHHH..',
  '.HHHH..HHHH.',
];

const MARIO_BIG_IDLE = [
  '.....RRRRRR.....',
  '....RRRRRRRRRR..',
  '....RRRRRRRRRR..',
  '....HHHHSSHS....',
  '...HSSHSSSSHSS..',
  '...HSSHSSSSHSS..',
  '...HSSSSSSHHHH..',
  '....SSSSSSSS....',
  '...RRRRHRRR.....',
  '..RRRRRHRRRR....',
  '.RRRRRHHHHRRRR..',
  '.SSRRHSHHSHRSS..',
  '.SSSRHSHHSHRSSS.',
  '.SSSHHHHHHHHSSS.',
  '..SSHHHHHHHHSS..',
  '....HHHHHHHH....',
  '....RRRRRRRR....',
  '...RRRRRRRRRR...',
  '..HRRRRRRRRRRH..',
  '.HHRRRRRRRRRRHH.',
  '.HHRRRRRRRRRRHH.',
  '.HHRRRRRRRRRRHH.',
  '.SSRRRRRRRRRRSS.',
  '.SSRRRRRRRRRRSS.',
  '..SRRRR..RRRRS..',
  '...RRRR....RRRR.',
  '...RRRR....RRRR.',
  '...RRR......RRR.',
  '...HHH......HHH.',
  '..HHHH......HHHH',
  '..HHHH......HHHH',
  '.HHHHH......HHHH',
];
const MARIO_BIG_WALK1 = [
  '.....RRRRRR.....',
  '....RRRRRRRRRR..',
  '....RRRRRRRRRR..',
  '....HHHHSSHS....',
  '...HSSHSSSSHSS..',
  '...HSSHSSSSHSS..',
  '...HSSSSSSHHHH..',
  '....SSSSSSSS....',
  '...RRRRHRRRS....',
  '..RRRRRHRRRSS...',
  '..RRRRHHHHRRS...',
  '..SRRHSHHSHRS...',
  '..SSRHSHHSHRS...',
  '..SSHHHHHHHHS...',
  '...SHHHHHHHS....',
  '....HHHHHHH.....',
  '....RRRRRRRR....',
  '...RRRRRRRRRR...',
  '..HRRRRRRRRRR...',
  '.HHRRRRRRRRRR...',
  '.HHRRRRRRRRRRH..',
  '.HHRRRRRRRRRRHH.',
  '.SRRRRRRRRRRRSS.',
  '.SSRRRRRRRRRSS..',
  '..SRRRRRRRRSS...',
  '...RRRRRRRRR....',
  '...RRRR.RRRR....',
  '..RRRR...RRRR...',
  '..HHHH....HHH...',
  '.HHHHH....HHHH..',
  '.HHHH......HHHH.',
  'HHHH........HHH.',
];
const MARIO_BIG_WALK2 = [
  '.....RRRRRR.....',
  '....RRRRRRRRRR..',
  '....RRRRRRRRRR..',
  '....HHHHSSHS....',
  '...HSSHSSSSHSS..',
  '...HSSHSSSSHSS..',
  '...HSSSSSSHHHH..',
  '....SSSSSSSS....',
  '...RRRRHRRR.....',
  '..RRRRRHRRRRS...',
  '..RRRRHHHHRRSS..',
  '..SRRHSHHSHRSS..',
  '..SSRHSHHSHRS...',
  '..SSHHHHHHHHS...',
  '...SHHHHHHHHS...',
  '....HHHHHHHH....',
  '....RRRRRRRR....',
  '...RRRRRRRRRR...',
  '..HRRRRRRRRRRH..',
  '.HHRRRRRRRRRRHH.',
  '.HHRRRRRRRRRRHH.',
  '.HHRRRRRRRRRRHH.',
  '.SSRRRRRRRRRRSS.',
  '.SSRRRRRRRRRRSS.',
  '..SRRRRRRRRRRS..',
  '...RRRRRRRRR....',
  '...RRRRRRRR.....',
  '....RRRRRR......',
  '....HHHHH.......',
  '...HHHHHH.......',
  '..HHHHHHH.......',
  '..HHHH..........',
];
const MARIO_BIG_JUMP = [
  '.....RRRRRR..SS.',
  '....RRRRRRRRRSS.',
  '....RRRRRRRRRSS.',
  '....HHHHSSHS.SS.',
  '...HSSHSSSSHSSR.',
  '...HSSHSSSSHSSRR',
  '...HSSSSSSHHHRR.',
  '....SSSSSSSSRR..',
  '..SRRRRHRRRR....',
  '.SSRRRRHRRRR....',
  'SSSRRRHHHHRR....',
  'SSRRRHSHHSHRR...',
  '.RRRHSHHSHRR....',
  '.RRHHHHHHHHR....',
  '..RHHHHHHHH.....',
  '...HHHHHHH......',
  '...RRRRRRRR.....',
  '..RRRRRRRRRR....',
  '.HRRRRRRRRRRR...',
  'HHRRRRRRRRRRR...',
  'HHRRRRRRRRRRR...',
  'HHRRRRRRRRRRRH..',
  'HRRRRRRRRRRRRH..',
  '.RRRRRRRRRRRRH..',
  '.RRRRRRRRRRRH...',
  '..RRRRRRRRRR....',
  '..RRRR..RRRR....',
  '..RRR....RRR....',
  '..HHH....HHH....',
  '.HHHH....HHHH...',
  'HHHHH....HHHHH..',
  'HHHH......HHHH..',
];
const MARIO_BIG_SKID = [
  '.....RRRRRR.....',
  '....RRRRRRRRR...',
  '....RRRRRRRRRR..',
  '....HHHHSSHS....',
  '...HSSHSSSSHSS..',
  '...HSSHSSSSHSS..',
  '...HSSSSSSHHHH..',
  '....SSSSSSSS....',
  'SS.RRRRHRRR.....',
  'SSRRRRRHRRRR....',
  'SSRRRRHHHHRRR...',
  '.SRRRHSHHSHRRS..',
  '..RRRHSHHSHRRS..',
  '..RRHHHHHHHHR...',
  '...HHHHHHHHH....',
  '....HHHHHHH.....',
  '....RRRRRRR.....',
  '...RRRRRRRRR....',
  '..HRRRRRRRRRR...',
  '.HHRRRRRRRRRR...',
  '.HHRRRRRRRRRR...',
  '.HHRRRRRRRRRR...',
  '.SSRRRRRRRRRR...',
  '.SSRRRRRRRRRR...',
  '..SRRRRRRRRRS...',
  '...RRRRRRRRR....',
  '...RRRR.RRRR....',
  '...RRR..RRRR....',
  '...HHH...HHH....',
  '..HHHH...HHHH...',
  '..HHHH...HHHH...',
  '.HHHHH...HHHHH..',
];

// --------------------------------------------------------------- enemies ---
const GOOMBA_PAL = { B: PAL.goombaBrown, C: PAL.goombaCream, K: PAL.black, W: PAL.white, D: PAL.goombaDark };
const GOOMBA = [
  '......BBBB......',
  '.....BBBBBB.....',
  '....BBBBBBBB....',
  '...BBBBBBBBBB...',
  '..BBWWKBBKWWBB..',
  '..BWWWKBBKWWWB..',
  '.BBKWWKBBKWWKBB.',
  '.BBKKWBBBBWKKBB.',
  'BBBBBBBBBBBBBBBB',
  'BBBBBBBBBBBBBBBB',
  'BBBBBBBBBBBBBBBB',
  '.BBBBBBBBBBBBBB.',
  '..CCCCCCCCCCCC..',
  '.CCCCCC..CCCCCC.',
  '.KKKKK....KKKKK.',
  'KKKKKK....KKKKKK',
];
const GOOMBA2 = [
  '......BBBB......',
  '.....BBBBBB.....',
  '....BBBBBBBB....',
  '...BBBBBBBBBB...',
  '..BBWWKBBKWWBB..',
  '..BWWWKBBKWWWB..',
  '.BBKWWKBBKWWKBB.',
  '.BBKKWBBBBWKKBB.',
  'BBBBBBBBBBBBBBBB',
  'BBBBBBBBBBBBBBBB',
  'BBBBBBBBBBBBBBBB',
  '.BBBBBBBBBBBBBB.',
  '..CCCCCCCCCCCC..',
  '..CCCCC..CCCCC..',
  '..KKKK....KKKK..',
  '.KKKKK....KKKKK.',
];
const GOOMBA_FLAT = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '..BBBBBBBBBBBB..',
  '.BBWWKBBBBKWWBB.',
  'BBBBBBBBBBBBBBBB',
  '.BBBBBBBBBBBBBB.',
  '.KKKKKKKKKKKKKK.',
  '................',
];

const KOOPA_PAL = { G: PAL.koopaGreen, L: PAL.koopaLight, Y: PAL.koopaYellow, W: PAL.white, K: PAL.black };
const KOOPA1 = [
  '....YYY.........',
  '...YYYYY........',
  '..YWKYYYY.......',
  '..YWKYYYY.......',
  '..YYYYYYY.......',
  '...YYYYY........',
  '....YYY.........',
  '..GGGGGG........',
  '.GLLLGGGG.......',
  'GLLGGGLGGG......',
  'GLGGLLGGLGG.....',
  'GGGLLGGLLGG.....',
  'GGGGLLGGLGGG....',
  'GGGLLLGLLGGG....',
  'WGGGLLGGLLGGW...',
  'WWGGLLLLLGGWW...',
  'WWWGGGGGGGWWW...',
  '.WWWWWWWWWWWW...',
  '...YYYY..YYY....',
  '..YYYYY..YYYY...',
  '..YYY.....YYY...',
  '.YYY.......YYY..',
  '.YYY........YYY.',
  'YYYY........YYYY',
];
const KOOPA2 = [
  '....YYY.........',
  '...YYYYY........',
  '..YWKYYYY.......',
  '..YWKYYYY.......',
  '..YYYYYYY.......',
  '...YYYYY........',
  '....YYY.........',
  '..GGGGGG........',
  '.GLLLGGGG.......',
  'GLLGGGLGGG......',
  'GLGGLLGGLGG.....',
  'GGGLLGGLLGG.....',
  'GGGGLLGGLGGG....',
  'GGGLLLGLLGGG....',
  'WGGGLLGGLLGGW...',
  'WWGGLLLLLGGWW...',
  'WWWGGGGGGGWWW...',
  '.WWWWWWWWWWWW...',
  '...YYYY..YYY....',
  '..YYYYY..YYYY...',
  '...YYY....YYY...',
  '...YYY.....YY...',
  '..YYY......YYY..',
  '..YYY.......YY..',
];
const KOOPA_SHELL = [
  '................',
  '................',
  '....GGGGGGGG....',
  '..GGLLLLLLLGGG..',
  '.GLLGGGGGGLLGG..',
  '.GLGGWWWWGGLLG..',
  'GLLGWGGGGWGLLG..',
  'GLGWGGGGGGWGLG..',
  'GLGWGGGGGGWGLG..',
  'GLLGWGGGGWGLLG..',
  '.GLGGWWWWGGLLG..',
  '.GGLLGGGGLLGGG..',
  '..GGGLLLLLGGG...',
  '...WGGGGGGW.....',
  '...WWWWWWWW.....',
  '................',
];

// ------------------------------------------------------------------ items ---
const MUSHROOM_PAL = { R: '#d82800', W: PAL.white, C: PAL.goombaCream, K: PAL.black };
const MUSHROOM = [
  '.....RRRRRR.....',
  '...RRRRWWRRRR...',
  '..RRWWRRWWRRRR..',
  '.RRWWRRRRRRWWRR.',
  '.RWWRRRRRRRWWRR.',
  'RRWWRRRRRRRWWRRR',
  'RRRRRWWWWRRRRRRR',
  'RRRRWWWWWWRRRRRR',
  'RRRRRWWWWRRRRRRR',
  '.RRRRRRRRRRRRRR.',
  '..CCCCCCCCCCCC..',
  '..CCKCCCCKCCCC..',
  '..CCKCCCCKCCCC..',
  '..CCKCCCCKCCCC..',
  '...CCCCCCCCCC...',
  '....CCCCCCCC....',
];
const ONEUP_PAL = { R: '#00a800', W: PAL.white, C: PAL.goombaCream, K: PAL.black };

const COIN_PAL = { Y: PAL.coin, L: PAL.coinLight, D: PAL.coinDark };
const COIN1 = [
  '................',
  '.....YYYYYY.....',
  '....YYYYYYYY....',
  '...YYLLYYYYDY...',
  '..YYLLYYYYYYDY..',
  '..YLLYYYYYYYDY..',
  '..YLLYYYYYYYDY..',
  '..YLLYYYYYYYDY..',
  '..YLLYYYYYYYDY..',
  '..YLLYYYYYYYDY..',
  '..YLLYYYYYYYDY..',
  '..YYLLYYYYYYDY..',
  '...YYLLYYYYDY...',
  '....YYYYYYYY....',
  '.....YYYYYY.....',
  '................',
];
const COIN2 = [
  '................',
  '......YYYY......',
  '.....YLLLY......',
  '.....YLLYYD.....',
  '.....YLLYYD.....',
  '.....YLLYYD.....',
  '.....YLLYYD.....',
  '.....YLLYYD.....',
  '.....YLLYYD.....',
  '.....YLLYYD.....',
  '.....YLLYYD.....',
  '.....YLLYYD.....',
  '.....YLLYYD.....',
  '.....YLLLY......',
  '......YYYY......',
  '................',
];
const COIN3 = [
  '................',
  '.......YY.......',
  '.......YL.......',
  '.......YY.......',
  '.......YY.......',
  '.......YY.......',
  '.......YY.......',
  '.......YY.......',
  '.......YY.......',
  '.......YY.......',
  '.......YY.......',
  '.......YY.......',
  '.......YY.......',
  '.......YL.......',
  '.......YY.......',
  '................',
];

// ------------------------------------------------------------------ tiles ---
function makeBrick() {
  const c = canvas(16, 16), g = c.getContext('2d');
  g.fillStyle = PAL.brick; g.fillRect(0, 0, 16, 16);
  g.fillStyle = PAL.brickLight; g.fillRect(0, 0, 16, 1);
  g.fillStyle = PAL.brickDark;
  for (const row of [3, 7, 11, 15]) g.fillRect(0, row, 16, 1);   // horizontal mortar
  g.fillRect(7, 0, 1, 3); g.fillRect(3, 4, 1, 3); g.fillRect(11, 4, 1, 3); // vertical joints
  g.fillRect(7, 8, 1, 3); g.fillRect(3, 12, 1, 3); g.fillRect(11, 12, 1, 3);
  g.fillRect(15, 8, 1, 3); g.fillRect(0, 4, 1, 0);
  return c;
}

function makeGround() {
  const c = canvas(16, 16), g = c.getContext('2d');
  g.fillStyle = PAL.ground; g.fillRect(0, 0, 16, 16);
  g.fillStyle = PAL.groundLight;
  g.fillRect(0, 0, 16, 1); g.fillRect(0, 0, 1, 16);      // top/left highlight
  g.fillStyle = PAL.brickDark;
  g.fillRect(15, 1, 1, 15); g.fillRect(1, 15, 15, 1);    // bottom/right shadow
  g.fillRect(7, 1, 1, 7); g.fillRect(8, 8, 1, 7);        // inner joints
  g.fillRect(1, 8, 6, 1); g.fillRect(9, 8, 6, 1);
  g.fillRect(1, 1, 1, 1); g.fillRect(3, 3, 2, 1); g.fillRect(10, 3, 2, 1);
  g.fillRect(3, 11, 2, 1); g.fillRect(10, 11, 2, 1);
  return c;
}

function makeBlock() {
  const c = canvas(16, 16), g = c.getContext('2d');
  g.fillStyle = PAL.brick; g.fillRect(0, 0, 16, 16);
  g.fillStyle = PAL.brickLight;
  g.fillRect(1, 1, 14, 1); g.fillRect(1, 1, 1, 14);
  g.fillStyle = PAL.brickDark;
  g.fillRect(14, 2, 1, 13); g.fillRect(2, 14, 13, 1);
  g.fillRect(0, 0, 16, 1); g.fillRect(0, 15, 16, 1);
  g.fillRect(0, 0, 1, 16); g.fillRect(15, 0, 1, 16);
  for (const [x, y] of [[3, 3], [12, 3], [3, 12], [12, 12]]) g.fillRect(x, y, 1, 1);
  return c;
}

function makeQBlock(used) {
  const c = canvas(16, 16), g = c.getContext('2d');
  g.fillStyle = PAL.black; g.fillRect(0, 0, 16, 16);
  g.fillStyle = used ? '#803000' : PAL.qblock; g.fillRect(1, 1, 14, 14);
  g.fillStyle = PAL.black;
  for (const [x, y] of [[2, 2], [13, 2], [2, 13], [13, 13]]) g.fillRect(x, y, 1, 1);
  if (!used) {
    // '?' glyph with shadow
    const q = [
      '.WWWW.',
      'WW..WW',
      'WW..WW',
      '...WW.',
      '..WW..',
      '..WW..',
      '......',
      '..WW..',
    ];
    const bx = 5, by = 4;
    g.fillStyle = PAL.qshadow;
    for (let y = 0; y < q.length; y++) for (let x = 0; x < 6; x++)
      if (q[y][x] === 'W') g.fillRect(bx + x + 1, by + y + 1, 1, 1);
    g.fillStyle = PAL.white;
    for (let y = 0; y < q.length; y++) for (let x = 0; x < 6; x++)
      if (q[y][x] === 'W') g.fillRect(bx + x, by + y, 1, 1);
  } else {
    g.fillStyle = '#502000';
    g.fillRect(6, 6, 4, 5);
  }
  return c;
}

function makePipeTile(kind) {
  const c = canvas(16, 16), g = c.getContext('2d');
  const { pipe, pipeLight, pipeDark, black } = PAL;
  if (kind === 'tl' || kind === 'tr') {
    // lip: full 16px wide with outline
    g.fillStyle = black; g.fillRect(0, 0, 16, 16);
    g.fillStyle = pipe; g.fillRect(1, 1, 14, 14);
    g.fillStyle = pipeLight;
    g.fillRect(2, 2, 3, 13); g.fillRect(6, 2, 2, 13);
    if (kind === 'tl') { g.fillStyle = black; g.fillRect(0, 0, 1, 16); }
    else { g.fillStyle = black; g.fillRect(15, 0, 1, 16); g.fillStyle = pipeDark; g.fillRect(12, 2, 3, 13); }
  } else {
    // body: inset 2px from the lip sides
    g.fillStyle = black;
    if (kind === 'l') { g.fillRect(2, 0, 1, 16); g.fillRect(0, 0, 2, 0); }
    else { g.fillRect(13, 0, 1, 16); }
    g.fillStyle = pipe;
    g.fillRect(kind === 'l' ? 3 : 8, 0, 7, 16);
    g.fillStyle = pipeLight;
    g.fillRect(kind === 'l' ? 4 : 8, 0, 2, 16);
    if (kind === 'l') { g.fillRect(4, 0, 1, 16); }
    else { g.fillStyle = pipeDark; g.fillRect(12, 0, 1, 16); }
    if (kind === 'l') { g.fillStyle = black; g.fillRect(2, 0, 1, 16); }
    else { g.fillStyle = black; g.fillRect(15, 0, 1, 16); }
  }
  return c;
}

function makeFlag() {
  const c = canvas(16, 16), g = c.getContext('2d');
  g.fillStyle = PAL.white;
  for (let y = 0; y < 14; y++) g.fillRect(Math.floor(y / 2), y + 1, 14 - Math.floor(y / 2) * 2 < 0 ? 0 : 15 - Math.floor(y / 2), 1);
  g.fillStyle = PAL.flagGreen;
  for (let y = 2; y < 14; y++) g.fillRect(Math.floor(y / 2) + 2, y, 13 - Math.floor(y / 2) * 2, 1);
  return c;
}

function makeShard() {
  const c = canvas(8, 8), g = c.getContext('2d');
  g.fillStyle = PAL.brick; g.fillRect(0, 0, 8, 8);
  g.fillStyle = PAL.brickLight; g.fillRect(0, 0, 8, 2);
  g.fillStyle = PAL.brickDark; g.fillRect(0, 7, 8, 1); g.fillRect(6, 2, 2, 5);
  return c;
}

// Build everything once (browser only).
export function buildSprites() {
  const S = {
    marioSmall: {
      idle: sheet(MARIO_SMALL_IDLE, M_PAL),
      walk: [sheet(MARIO_SMALL_WALK1, M_PAL), sheet(MARIO_SMALL_WALK2, M_PAL), sheet(MARIO_SMALL_WALK3, M_PAL)],
      jump: sheet(MARIO_SMALL_JUMP, M_PAL),
      skid: sheet(MARIO_SMALL_SKID, M_PAL),
    },
    marioBig: {
      idle: sheet(MARIO_BIG_IDLE, M_PAL),
      walk: [sheet(MARIO_BIG_WALK1, M_PAL), sheet(MARIO_BIG_WALK2, M_PAL), sheet(MARIO_BIG_WALK1, M_PAL)],
      jump: sheet(MARIO_BIG_JUMP, M_PAL),
      skid: sheet(MARIO_BIG_SKID, M_PAL),
    },
    goomba: [sheet(GOOMBA, GOOMBA_PAL), sheet(GOOMBA2, GOOMBA_PAL)],
    goombaFlat: sheet(GOOMBA_FLAT, GOOMBA_PAL),
    koopa: [sheet(KOOPA1, KOOPA_PAL), sheet(KOOPA2, KOOPA_PAL)],
    shell: sheet(KOOPA_SHELL, KOOPA_PAL),
    mushroom: sheet(MUSHROOM, MUSHROOM_PAL),
    oneup: sheet(MUSHROOM, ONEUP_PAL),
    coin: [sheet(COIN1, COIN_PAL), sheet(COIN2, COIN_PAL), sheet(COIN3, COIN_PAL), sheet(COIN2, COIN_PAL)],
    brick: makeBrick(),
    ground: makeGround(),
    block: makeBlock(),
    qblock: makeQBlock(false),
    used: makeQBlock(true),
    pipeTL: makePipeTile('tl'), pipeTR: makePipeTile('tr'),
    pipeL: makePipeTile('l'), pipeR: makePipeTile('r'),
    flag: makeFlag(),
    shard: makeShard(),
  };
  return S;
}
