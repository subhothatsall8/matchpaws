const {chromium,expect}=require('@playwright/test'),{pathToFileURL}=require('node:url'),fs=require('node:fs'),zlib=require('node:zlib')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.TEST_CHROME,args:['--disable-webgl']})
 try{for(const file of ['MatchPaws.html','Widget.html']){
 const full=(process.argv[2]||'')+file
 const p=await b.newPage({offline:true,viewport:{width:390,height:850}})
 const client=await p.context().newCDPSession(p)
 await client.send('Emulation.setCPUThrottlingRate',{rate:4})
 await p.goto(pathToFileURL(full).href)
 const app=file.startsWith('Match')
 await p.locator(app?'#fund11':'output').waitFor()
 const ready=await p.evaluate(()=>performance.now()),heap=await client.send('Runtime.getHeapUsage')
 const data=fs.readFileSync(full)
 console.log(file,'4x CPU throttle. One cold tab. ms to observed ready',ready.toFixed(1),'used JS heap bytes',heap.usedSize,'raw',data.length,'gzip',zlib.gzipSync(data).length)
 if(app){
 await p.locator('#fund11').getByRole('button',{name:'Results',exact:true}).click()
 await expect(p.locator('#fund11')).toContainText('RM25.15')
 const issues=await p.locator('#fund11').evaluate(f=>[...f.querySelectorAll('button,select,input')].filter(x=>!x.closest('label')&&!x.getAttribute('aria-label')&&!x.textContent.trim()).length)
 expect(issues).toBe(0)
 }
 await p.close()
 }}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
