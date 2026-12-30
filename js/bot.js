import {line} from './terrain.js';
export function bot(S){const d=-S.pos.z,want=Math.atan2(line(d+18)-S.pos.x,18),e=want-S.dir;
 return{steer:S.air?0:Math.max(-1,Math.min(1,e*3)),tuck:Math.abs(e)<.3,brake:S.speed>110}}
