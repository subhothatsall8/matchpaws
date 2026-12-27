const {test,expect}=require('@playwright/test')
for (const width of [1280,360,320]) test('3D '+width,async({browser})=>{
 const page=await browser.newPage({viewport:{width,height:800},reducedMotion:'reduce'})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error') console.log(m.text().slice(0,100))})
 await page.goto('http://127.0.0.1:4187')
 await page.waitForTimeout(900)
 await page.screenshot({path:'../view'+width+'.png',fullPage:true})
 expect(errors).toEqual([])
 const canvas=page.locator('.mascot canvas')
 if(width===1280 && await canvas.count()){
  await canvas.screenshot({path:'../render-milo.png'})
  const original=await canvas.screenshot()
  await canvas.hover({position:{x:100,y:150}})
  expect(original.equals(await canvas.screenshot())).toBe(false)
 }
 await expect(canvas).toHaveCount(1)
 if(width<600){
  await page.getByRole('button',{name:'Menu'}).click()
  await page.getByRole('link',{name:'Research',exact:true}).click()
  await expect(page).toHaveURL(/#research$/)
  await expect(page.getByRole('button',{name:'Menu'})).toHaveAttribute('aria-expanded','false')
 }
 await expect(page.locator('.basket svg,.basket canvas').first()).toBeAttached()
 await expect(page.getByText('Reset demo')).toBeVisible()
 await expect(page.locator('#help a')).toHaveAttribute('href','https://www.paws.org.my/donate/')
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
 await page.close()
})
test('single file with WebGL unavailable',async({browser})=>{
 const page=await browser.newPage({offline:true})
 await page.addInitScript(()=>{HTMLCanvasElement.prototype.getContext=()=>null})
 await page.goto(require('node:url').pathToFileURL(process.cwd()+'/MatchPaws.html').href)
 await expect(page.locator('.mascot img')).toBeVisible()
 expect(await page.locator('.mascot img').evaluate(el=>el.naturalWidth)).toBeGreaterThan(300)
 await page.locator('.active button').click()
 await expect(page.locator('footer')).toContainText('Total RM20')
 const [download]=await Promise.all([page.waitForEvent('download'),page.getByText('Download the pilot kit').click()])
 expect(download.suggestedFilename()).toBe('MatchPaws-pilot.zip')
 expect(require('fs').readFileSync(await download.path()).equals(require('fs').readFileSync('public/pilot.zip'))).toBe(true)
})


