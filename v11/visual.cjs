const {chromium,expect}=require('@playwright/test')
const {pathToFileURL}=require('node:url')
;(async()=>{
const b=await chromium.launch({executablePath:process.env.TEST_CHROME,args:['--enable-unsafe-swiftshader']})
try{
for(const width of [1440,390,320,980,768]){
const p=await b.newPage({viewport:{width,height:width>900?940:850},offline:true,reducedMotion:'reduce'})
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
await p.goto(pathToFileURL(process.argv[2]||'MatchPaws.html').href,{waitUntil:'domcontentloaded'})
await p.locator('.portrait img').waitFor({timeout:8000})
await p.evaluate(()=>document.fonts.ready)
const shot=async name=>p.screenshot({path:'v11/test/'+width+'-'+name+'.png'})
const test=async lang=>{
await p.locator('.locale').selectOption(lang)
await p.evaluate(()=>window.scrollTo(0,0))
await shot(lang)
console.log(width,lang,await p.evaluate(()=>[document.documentElement.scrollWidth,document.querySelector('.portrait img').naturalWidth,[...document.querySelectorAll('main *')].filter(x=>x.getBoundingClientRect().right>innerWidth+1&&!x.closest('.scroll')&&x.clientWidth>0).slice(0,4).map(x=>x.tagName+'.'+x.className)]))
}
await test('en');await test('ms')
await p.locator('.locale').selectOption('en')
if(width===1440||width===390){
for(const id of ['sponsor','campaign','gift','review','evaluation','animal','benchmark','research']){
await p.locator('#'+id).evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));await shot(id)}
await p.locator('.viewPet').click();await p.waitForTimeout(380);await p.evaluate(()=>window.scrollTo(0,0));await shot('mascot')
await p.locator('.viewPet').click();await expect(p.locator('.portrait img')).toBeVisible()
}
if(width<890){await p.locator('.menu').click();await p.locator('#site-nav a[href="#campaign"]').click();await expect(p.locator('#site-nav')).toBeHidden()}
expect(errors).toEqual([]);await p.close()
}
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
