import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.ODYSSEY_PLAYWRIGHT_FROM || import.meta.url)('playwright');
import assert from 'node:assert/strict';
const {ISLANDS} = await import('../../lib/journey.ts');
const {composeDivineEncounter} = await import('../../lib/divine.ts');
const {composeLunaEncounter,getLunaTriggerForIslandIndex} = await import('../../lib/luna.ts');
const browser=await chromium.launch({executablePath:process.env.ODYSSEY_CHROME,headless:true});
const url='http://localhost:4178/';
try{
for(const mobile of [false,true]){
 const page=await browser.newPage({viewport: mobile?{width:390,height:844}:{width:1440,height:900}, reducedMotion:'reduce',isMobile:mobile,hasTouch:mobile});
 page.setDefaultTimeout(18000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 let requests=0, firstAttempt=mobile;
 let capturedHarbor=false,trackedAnswer='';
 await page.route('**/api/homer',async route=>{
   assert.equal(new URL(route.request().url()).hostname,'localhost');
   requests++;
   const b=route.request().postDataJSON(); const i=b.islandIndex;
   if(b.phase==='enter')return route.fulfill({json:{narrative:'The city is quiet. At the gates, ash falls slow as snow.',question:'What do you take from Troy?'}});
   if(b.phase==='summary')return route.fulfill({json:{summary:'A test-only voyage came home.'}});
   if(b.phase==='card')return route.fulfill({json:{title:'The Way Home',strength:'Attention',temptation:'Ease',turningPoint:'The harbor',ithaca:'My family',quote:'These words crossed the sea.'}});
   if(firstAttempt){firstAttempt=false;return route.fulfill({status:503,json:{message:'Mock rough sea'}});}
   trackedAnswer=b.playerInput;
   const tag=i===5?(b.playerInput.includes('outside')?'KEEP_ONE_SHIP_FREE':'FOLLOW_THE_FLEET'):i===11&&mobile?'STAY_WITH_CALYPSO':ISLANDS[i].allowedActionTags[0];
   return route.fulfill({json:{action_tag:tag,resolution:i===5?(tag==='KEEP_ONE_SHIP_FREE'?'The cable broke free. Your ship faced the open sea.':'Turning inside the harbor cost time. The opening was already blocked.'):('The crew remembers: '+b.playerInput),next_narrative:'The next shoreline rises out of the water.',next_question:'What do you do on this shore?'}});
 });
 await page.route('**/api/divine',route=>{
   const b=route.request().postDataJSON();
   let encounter=b.triggerId?composeDivineEncounter(b.triggerId,null,[]):composeLunaEncounter(getLunaTriggerForIslandIndex(b.context.currentIslandIndex),null,[]);
   return route.fulfill({json:encounter});
 });
 await page.goto(url,{waitUntil:"networkidle"});await page.locator('#ithaca-goal').fill('My family');
 await page.getByRole('button',{name:'BEGIN THE JOURNEY'}).click();
 await page.getByRole('heading',{name:'Troy',exact:true}).waitFor();
 await page.getByText('Need a place to start?').click();
 const troy=page.locator('.bearing-actions button').first();
 await troy.click(); await page.locator('#answer').fill('I remember the people we lost.');
 assert.equal(await troy.isDisabled(),true);
 await page.reload(); await page.waitForFunction(()=>document.querySelector('#answer')?.value==='I remember the people we lost.');
 await page.getByRole('button',{name:'Ship’s log'}).click();
 assert.equal(await page.locator('.ship-log li').count(),14);
 assert.match(await page.locator('[aria-current=step]').innerText(),/Troy/);
 await page.keyboard.press('Escape');
 const proceed=()=>page.locator('.answer-shore').click();
 await proceed();
 if(mobile){
   await page.getByRole('button',{name:'EDIT MY ANSWER'}).click();
   assert.equal(await page.locator('#answer').inputValue(),'I remember the people we lost.');
   await page.locator('#answer').fill('I remember the people we lost, and carry their names.');
   await proceed();
 }
 for(let i=1;i<(mobile?12:14);i++){
   const heading=page.getByRole('heading',{name:ISLANDS[i].name,exact:true});
   const cont=page.getByRole('button',{name:'CONTINUE TO THE SHORE'});
   await heading.or(cont).first().waitFor();
   if(await cont.isVisible())await cont.click();
   await heading.waitFor();
   const threshold=page.locator('.luna-action');
   if(await threshold.count()){
     await threshold.click();await cont.click();
   }
   if(i===5){
     assert.equal(await page.locator('.harbor-aftermath').count(),0);
     await page.getByText('Look over the harbor before you moor').click();
     await page.getByRole('button',{name:'The opening'}).click();
     assert.match(await page.locator('.clue-note').innerText(),/same narrow opening/);
     assert.equal(await page.locator('.harbor-chart img').evaluate(img=>img.complete&&img.naturalWidth>0),true);
     assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
     const sound = page.getByRole('button',{name:'Mute journey soundscape'});
     const top = await page.locator('.journey-top').boundingBox();
     const audio = await sound.boundingBox();
     assert.ok(top && audio && audio.y >= top.y && audio.y + audio.height <= top.y + top.height,'sound control stays in the shore header');

     if(process.env.ODYSSEY_QA_OUT) await page.locator('.harbor-watch').screenshot({path:process.env.ODYSSEY_QA_OUT+'/harbor-'+(mobile?'mobile':'desktop')+'.png'});
     await page.getByRole('button',{name:mobile?'Follow the fleet':'Moor outside'}).click();
     const draft=await page.locator('#answer').inputValue();
     assert.match(draft,mobile?/follow the fleet/:/outside the headland/);
     await page.locator('#answer').fill(draft+' I choose this deliberately.');
     capturedHarbor=true;
   }else{
     if(i===6){
       await page.getByText('Look back: Homer’s harbor · Book X').click();
       assert.match(await page.locator('.harbor-aftermath').innerText(),/Homer’s telling/);
       assert.match(trackedAnswer,/I choose this deliberately/);
       assert.match(await page.locator('.memory-beat > p').innerText(),mobile?/blocked/:/open sea/);
       await page.getByRole('button',{name:'Ship’s log'}).click();
       assert.match(await page.locator('.ship-log li').nth(5).innerText(),/I choose this deliberately/);
       await page.getByRole('button',{name:'Close'}).click();
     }
     await page.locator('#answer').fill('I stay attentive and act with care at '+ISLANDS[i].name+'.');
   }
   await proceed();
 }
 assert.equal(capturedHarbor,true);
 await page.getByRole('heading',{name:mobile?'The sea goes on without you.':'Ithaca remembers.'}).waitFor();
 await page.getByRole('button',{name:'REVEAL MY JOURNEY'}).click();
 await page.getByText('The Way Home',{exact:true}).waitFor();
 assert.equal(errors.length,0,errors.join('\n'));
 console.log(mobile?'390px mobile / harbor inner / Calypso / crossing error recovery passed':'1440px desktop / harbor outer / all 14 shores / Ithaca passed',requests);
 await page.close();
}
}finally{await browser.close();}
