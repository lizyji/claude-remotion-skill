const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});await p.goto('file://'+__dirname+'/portada.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(400);
console.log(JSON.stringify(await p.$$eval('.c,.tag,.st',e=>e.map(x=>{const r=x.getBoundingClientRect();return [x.textContent.trim().slice(0,15),r.left|0,r.top|0,r.right|0,r.bottom|0]}))));
await p.screenshot({path:process.argv[2]});await b.close()})()
