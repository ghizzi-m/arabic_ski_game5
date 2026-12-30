# CONTRACT
1. Metres, seconds. X right, Y up, run goes down -Z. Heading 0 faces -Z, positive turns right.
2. One state S: mode(title,run,crash,pause,quiz,finish), station, clock,pos,vel,dir,edge,slip,air,airT,spin,flip,grab,speed(km/h),alt(height above sea),score,mult,zone,aval,whale,result.
3. One bus: takeoff,land,crash,up,trick,near,slab,zone,crack,breach,finish,station,answer,hit,bonus. S.score = language marks (of 40), S.points = game points.
4. Only js/physics.js, js/avalanche_sim.js, js/game.js write S. They never import Three.js or touch the page.
5. Fixed step 1/120 s; drawing interpolates the last two steps.
6. Other features: createX(ctx) -> {group,update(dt,S),prewarm(),reset()}. A failing module is logged and skipped.
7. URL flags: ?dev timings, ?bot, ?play skip menu, ?hand window.step(n), ?q=low|high|ultra.
Folders: main.js, js/, render/, js/fx/, hud/, assets/.
