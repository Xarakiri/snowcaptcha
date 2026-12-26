const $=s=>document.querySelector(s), grid=$('#grid'), ink='#142c49', red='#ff5452', gold='#ffda50', white='#fffdf4'
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const path=(d,c='none')=>`<path d="${d}" fill="${c}"/>`
const oval=(x,y,r,h,c,w=3)=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${h}" fill="${c}" stroke-width="${w}"/>`
const dot=(x,y,r,c=ink)=>oval(x,y,r,r,c,0)
const group=(t,s)=>`<g transform="${t}">${s}</g>`
const flake=repeat(6,i=>group('rotate('+60*i+')',path('M0 0V22M-6 12L0 17 6 12')))
$('#flake').innerHTML=flake
function landscape(){
 const w=innerWidth,h=innerHeight
 $('#sky').innerHTML=`<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">`+
 repeat(Math.min(240,Math.ceil(w*h/5300)),i=>{
   const size=1+Math.random()*3
   const duration=(h+40)/(20+size*10)
   const shape=i%10?dot(0,0,size,'white'):`<g stroke="white" opacity=".8" stroke-width="3" transform="scale(.6)">${flake}</g>`
   return group(`translate(${Math.random()*w} 0)`,
     `<g class="snow" style="--start:${Math.random()*h}px;--fall:${duration}s;--delay:${-Math.random()*duration}s">${shape}</g>`)
 })+
 repeat(3,j=>repeat(Math.ceil(w/30)+2,i=>{
 let x=i*30, y=h*(.68+j*.12+.14*Math.sin(x/w*Math.PI)) + Math.random()*35
 return group(`translate(${x} ${y}) scale(${.55+Math.random()*.85})`,path('M0 -110L-24 -55H-14L-36 -16H-23L-46 28H46L23 -16H36L14 -55H24Z',['#a6d9ee','#71b4d8','#397da7'][j])+path('M0 -111L-17 -72L-5 -78L4 -70L8 -80L16 -74Z','#effaff'))
 })+path(`M0 ${h*(.69+j*.12)} q${w/2} ${h*.19} ${w} 0V${h}H0Z`,['#c8ebfa','#e3f7ff','#fff'][j]))+'</svg>'
}
landscape()
window.addEventListener('resize',landscape)

function portrait(animal,hat,sleep,tilt=0){
 const penguin=animal==='penguin', bear=animal==='bear', cat=animal==='cat'
 const fur=penguin?'#233c59':cat?'#ffa551':white
 const ears=bear?oval(26,46,12,12,white)+oval(94,46,12,12,white)+dot(26,46,6,'#ffb3af')+dot(94,46,6,'#ffb3af'):cat?path('M21 62L20 30Q21 26 45 45M75 45Q99 26 100 30L99 62',fur):''
 const eyes=[44,76].map(x=>sleep?path(`M${x-6} 69q6 8 12 0`):oval(x,69,4.4,6,ink,0)+dot(x-1,67,1.4,white)).join('')
 const nose=penguin?path('M50 79Q60 69 70 79L60 86Z',gold):animal==='snowman'?path('M57 74L81 79L57 84Z','#ff8731')+repeat(5,i=>dot(44+i*8,86+5*Math.sin(i*Math.PI/4),2.1)):oval(60,77,6,4,ink,0)+path('M60 81q-5 9 -10 3M60 81q5 9 10 3')
 const hats={
 party:path('M35 42L53 9L75 38Z',gold)+path('M43 28L60 20L65 27L38 38Z',red)+oval(53,10,7,7,red),
 santa:path('M30 43Q30 5 80 20L98 38L76 32L86 46Z',red)+oval(98,39,9,9,white)+path('M25 42Q22 32 53 33T91 39Q97 53 80 49Q57 45 31 51Q24 51 25 42Z',white),
 beanie:oval(60,15,9,9,gold)+path('M29 43Q32 17 60 19Q90 19 91 43Z','#35c3b0')+path('M27 37Q60 32 93 37V49Q60 45 27 49Z','#5ce1c3')+path('M39 38V45M51 37V44M63 37V44M75 38V45'),
 none:''
 }
 return `<svg viewBox="0 0 120 120" stroke="${ink}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">`+
 oval(60,127,39,35,fur)+group(`rotate(${tilt} 60 73)`,
 path('M76 99L99 115L87 128L67 103Z',red)+oval(60,100,35,10,red)+ears+
 oval(60,69,41,33,fur)+(penguin?path('M60 58C27 26 3 100 60 98C117 100 93 26 60 58',white):'')+
 oval(34,79,6,3.8,'#ff9896',0)+oval(86,79,6,3.8,'#ff9896',0)+eyes+nose+
 (cat?path('M30 84L12 82M31 89L16 94M90 84L108 82M89 89L104 94'):'')+hats[hat])+'</svg>'
}
const rounds=[
 ['all the','penguins','Look for dark feathers and yellow beaks.','A scarf alone does not make a penguin.',a=>a==='penguin'],
 ['all the','party hats','Find the yellow cones with a red stripe.','Santa’s hat is strictly business.',(_,h)=>h==='party'],
 ['all the','sleepyheads','Pick everyone with both eyes closed.','Some of us still have 2026 problems.',(_,h,s)=>s]
]
const cast=[
 ['penguin','santa',false],['snowman','party',false],['cat','beanie',true],
 ['bear','santa',true],['penguin','party',false],['snowman','beanie',false],
 ['cat','party',false],['penguin','beanie',true],['bear','party',false]
]
const colors=['#bceaff','#ffd7b4','#d6c6ff','#b4efda','#ffd0df','#bceaff','#ffea9e','#b4efda','#d6c6ff']
let round=0, cards
const feedback=$('#feedback'),verify=$('#verify')
function render(){
 const won=round===rounds.length
 $('#refresh').hidden=$('#help').hidden=won
 $('#step').textContent=won?'✓ HUMAN VERIFIED':`ROUND 0${round+1} / 03`
 const [intro,target]=won?['Happy','New Year!']:rounds[round]
 $('h1').innerHTML=(won?'':'Select ')+intro+'<strong>'+target+'</strong>'
 $('#mascot').innerHTML=portrait('penguin', ['santa','party','beanie','party'][round], round===2)
 feedback.textContent=''
 verify.textContent=won?'Play again':'Verify'
 grid.className=won?'win':''
 if(won){
 grid.innerHTML=portrait('penguin','party',false,-9)+'You’re human! Now go write 2026 on everything for the next three weeks.'
 return
 }
 cards=cast.slice()
 for(let i=8;i>0;i--){
 const j=Math.floor(Math.random()*(i+1))
 ;[cards[i],cards[j]]=[cards[j],cards[i]]
 }
 grid.innerHTML=cards.map(([a,h,s],i)=>`<button class="tile" style="background:${colors[i]}" aria-pressed="false" aria-label="${s?'Sleeping':'Awake'} ${a} wearing a ${h==='beanie'?h:h+' hat'}">${portrait(a,h,s,[-7,4,0,6,-3,-6,3,7,-4][i])}</button>`).join('')
 for(const tile of grid.children)tile.onclick=()=>{
 tile.setAttribute('aria-pressed',tile.getAttribute('aria-pressed')!=='true')
 feedback.textContent=''
 }
}
$('#refresh').onclick=render
$('#help').onclick=()=>feedback.textContent=rounds[round][2]
verify.onclick=()=>{
 if(round===rounds.length)round=0
 else if(cards.every((card,i)=>rounds[round][4](...card)===(grid.children[i].getAttribute('aria-pressed')==='true')))round++
 else{
 feedback.textContent=rounds[round][3]+' Try again!'
 return
 }
 render()
 $('h1').focus()
}
render()

// A music-box waltz. Wrap note tails into the first bar for a seamless loop.
function winterWaltz(ctx){
 const rate=ctx.sampleRate
 const loop=ctx.createBuffer(1,rate*24,rate)
 const samples=loop.getChannelData(0)
 function note(start,pitch,volume,length){
   const frequency=440*2**((pitch-69)/12)
   const offset=Math.round(start*rate)
   for(let i=0;i<length*rate;i++){
     const t=i/rate, phase=2*Math.PI*frequency*t
     const envelope=Math.min(1,t/.012)*Math.exp(-6*t/length)*(1-t/length)
     samples[(offset+i)%samples.length]+=volume*envelope*(
       Math.sin(phase)+.25*Math.sin(2*phase)+.12*Math.sin(3.01*phase))
   }
 }
 const chords=[[48,64,67],[45,60,64],[41,57,60],[43,59,62],
               [40,55,59],[45,60,64],[38,57,65],[43,59,65]]
 const melody=[
   [76,79,84,0,83,79],[81,0,76,0,72,76],[77,81,84,0,81,0],[79,0,74,0,71,74],
   [76,79,83,0,79,76],[81,0,84,0,79,76],[77,0,76,74,72,0],[71,0,74,0,79,0],
   [84,0,79,76,79,0],[81,84,88,0,84,0],[86,84,81,0,77,0],[79,83,86,0,83,79],
   [76,0,79,0,83,0],[84,83,81,0,76,0],[77,81,79,0,71,0],[72,0,0,0,0,0]
 ]
 melody.forEach((bar,i)=>{
   const start=i*1.5
   const [bass,low,high]=chords[i===15?0:i===14?7:i%8]
   note(start,bass,.11,1.3)
   for(const beat of [.5,1]){
     note(start+beat,low,.052,.75)
     note(start+beat,high,.045,.75)
   }
   bar.forEach((pitch,j)=>{if(pitch)note(start+j*.25,pitch,j%2?.085:.13,1.45)})
 })
 return loop
}

const music=$('#music')
let audioContext
music.onclick=async()=>{
 music.disabled=true
 try{
   if(!audioContext){
     const ctx=new AudioContext()
     const player=ctx.createBufferSource()
     player.buffer=winterWaltz(ctx)
     player.loop=true
     player.connect(ctx.destination)
     player.start()
     audioContext=ctx
   }
   if(music.getAttribute('aria-pressed')==='true')await audioContext.suspend()
   else await audioContext.resume()
   const playing=audioContext.state==='running'
   music.setAttribute('aria-pressed',String(playing))
   music.title=playing?'Pause music':'Play music'
 }catch{
   feedback.textContent='Music couldn’t start in this browser.'
 }finally{
   music.disabled=false
 }
}
