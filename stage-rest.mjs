import {chromium} from 'playwright'
const b=await chromium.launch(), p=await b.newPage({viewport:{width:1100,height:720}})
p.on('pageerror',e=>console.log('error',e.message));p.on('console',m=>{if(m.type()==='error')console.log('console',m.text().slice(0,250))})
const ev=s=>p.evaluate(s), wait=n=>p.waitForTimeout(n)
await p.goto('http://localhost:5173')
await p.getByTestId('audio-studio-trigger').click()
await p.getByTestId('load-original-audio-demo-btn').click()
await p.getByTestId('audio-source-switcher').waitFor()
await wait(1400)
await ev(`(async()=>{const url=n=>performance.getEntriesByType('resource').find(e=>e.name.includes('/src/stores/'+n+'.ts')).name;window.P=(await import(url('playerStore'))).usePlayerStore;window.S=P.getState;window.A=(await import(url('audioStore'))).useAudioStore.getState;window.E=S().engine;window.T=E.getTrackTimeline(0);window.log=[];window.sample=()=>{const {position:x,status,playbackSpeed:v,trainer:r}=S(),a=E.externalAudioEl;return [status,v,Math.round(x.currentTick),Math.round(x.currentTimeMs),Math.round(T.timeAt(x.currentTick)),Math.round(a.currentTime*1000),a.playbackRate,a.paused,r.currentBpm,r.completedLevels,r.isResting,a.readyState,a.seeking,a.ended,Math.round((parseFloat(document.querySelector('.stage-progress div')?.style.transform.slice(7))||0)*x.endTick)]};P.subscribe((s,prev)=>{if(s.position!==prev.position)log.push(sample())})})()`)
console.log(await ev('[S().score.title,S().score.tempo,A().audioSourceMode,E.externalAudioEl.duration,S().position,sample()]'))
await p.keyboard.press('s');await wait(600)
for(const mode of ['original']){
await ev(`A().setAudioSourceMode('${mode}')`);await wait(1000)
await ev('A().setSyncOffsetMs(50);S().setLoopRangeTicks({startTick:1920,endTick:3840})');await wait(180)
await ev('S().playPause()')
for(const v of [.25,2]){
await ev('S().setPlaybackSpeed('+v+')')
for(let i=0;i<6;i++){await wait(235);console.log(mode,(await ev('sample()')).join(' '))}
}
await ev('S().playPause()');await wait(250)
await ev('S().configureTrainer({startBpm:84,targetBpm:112,stepBpm:28,repsPerLevel:1,restSeconds:1});S().startTrainer()')
for(let i=0;i<14;i++){await wait(350);console.log(mode,'trainer',(await ev('sample()')).join(' '))}
await ev('S().stopTrainer();S().stop();S().clearLoopRange()');await wait(300)
}
await b.close()
