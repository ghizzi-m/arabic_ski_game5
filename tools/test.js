import {createGame} from '../js/game.js';import {createTerrain} from '../js/terrain.js';
const g=createGame(createTerrain());g.reset();
for(let i=0;i<1200;i++)g.step({});
const bad=Object.values(g.S.pos).concat(Object.values(g.S.vel)).some(v=>!Number.isFinite(v));
if(bad)throw Error('NaN');console.log('10 s OK',g.S.speed.toFixed(0),'km/h');
