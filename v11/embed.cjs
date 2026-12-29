const {chromium,expect}=require('@playwright/test'),{pathToFileURL}=require('node:url')
;(async()=>{
const b=await chromium.launch({executablePath:process.env.TEST_CHROME,args:['--disable-webgl']})
try{
for(const width of [320,1280]){
const p=await b.newPage({offline:true,viewport:{width,height:950}})
p.setDefaultTimeout(4500)
await p.goto(pathToFileURL((process.argv[2]||'')+'MatchPaws.html').href)
await p.locator('.viewPet').click()
await p.getByRole('button',{name:'Judge mode'}).click()
await expect(p.locator('#proof10')).toContainText('RM23.99')
await p.goto(pathToFileURL((process.argv[2]||'')+'Widget.html').href)
await p.evaluate(()=>{document.body.innerHTML='<h2>Luna · 48 months</h2><iframe title="Trial" sandbox="allow-scripts" src="Widget.html" style="border:0;width:100%;height:820px"></iframe>'})
const f=p.frameLocator('iframe')
await expect(f.locator('output')).toContainText('qualifies')
await f.getByLabel('Gifts with matching').fill('2')
await expect(f.locator('output')).toContainText('Pause')
await f.locator('select').first().selectOption('ms')
await expect(f.locator('output')).toContainText('Tangguhkan')
await p.screenshot({path:'v11/test/'+width+'-embed.png'})
console.log('PASS without WebGL, isolated listing embed and response',width)
await p.close()
}
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

