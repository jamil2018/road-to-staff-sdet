import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, writeFile, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright';
import { loadQuizzes, loadChapterTests } from '../tools/quiz.mjs';
import { nextSession, taskRoute, DRILLS } from './study.mjs';
import { SIMS } from './sims.mjs';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const plan=JSON.parse(await readFile(path.join(root,'plan/plan.json'),'utf8'));
const cards=JSON.parse(await readFile(path.join(root,'bank/cards.json'),'utf8'));
const quizzes=loadQuizzes(root);
test('all plan tasks resolve to supported routes; new cards separate from due',()=>{
  for(const t of plan.stages.flatMap(s=>s.tasks)) assert.match(taskRoute(t),/^(guide\/|exams\/|stories\/|lab\/|cards$|assessment$|practice\/)/);
  const s=nextSession(plan,{tasks:{},cards:{[cards[0].id]:{due:'2000-01-01'}}},cards,'2026-12-24');
  assert.equal(s.due,1);assert.equal(s.fresh,cards.length-1);assert.equal(s.next.id,'w1-role');
  assert.equal(new Set(DRILLS.map(d=>d.id)).size,DRILLS.length);
});
test('every simulation is well formed and every marker in a lesson exists', async()=>{
  for(const [name,sim] of Object.entries(SIMS)) for(const step of sim.steps){
    assert.equal(step.boxes.length,sim.boxes.length,name);
    for(const line of step.lines) assert.ok(line>=1&&line<=sim.code.split('\n').length,name+' line '+line);
  }
  for(const file of await readdir(path.join(root,'guide'))){
    const text=await readFile(path.join(root,'guide',file),'utf8');
    for(const [,name] of text.matchAll(/<!--\s*sim:\s*([\w-]+)\s*-->/g)) assert.ok(SIMS[name],file+': '+name);
  }
});
test('study workspace end to end with disposable legacy state', {timeout:90000}, async()=>{
  const dir=await mkdtemp(path.join(tmpdir(),'sdet-study-test-'));const statePath=path.join(dir,'state.json');
  const legacy={tasks:{'w1-role':'2026-12-01'},cards:{[cards[0].id]:{box:2,due:'2000-01-01',seen:1,missed:0}},quiz:{[quizzes[0].id]:{right:true,date:'2026-12-01',tries:1}},scores:[{id:'legacy',date:'2026-12-01',score:3,max:4,note:'preserved'}]};
  await writeFile(statePath,JSON.stringify(legacy));
  const port=4198,base='http://127.0.0.1:'+port;
  const child=spawn(process.execPath,[path.join(root,'viewer/server.mjs')],{cwd:root,env:{...process.env,PORT:String(port),PREP_STATE:statePath},windowsHide:true});
  let browser;
  try{
    await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error('server readiness timeout')),10000);child.stdout.on('data',d=>{if(String(d).includes('Study viewer:')){clearTimeout(timer);resolve();}});child.on('exit',code=>{clearTimeout(timer);reject(new Error('server exit '+code));});});
    browser=await chromium.launch({channel:'chrome',headless:true});
    const page=await browser.newPage();page.setDefaultTimeout(10000);
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(base+'/#progress');
    await page.getByRole('heading',{name:'Your next study session'}).waitFor();
    assert.match(await page.locator('main').innerText(),/1 scheduled reviews/);
    await page.getByRole('link',{name:'Open next task'}).click();
    const sim=page.locator('[data-sim="event-loop-basics"]');await sim.waitFor();
    await sim.getByRole('button',{name:'Show first step'}).click();
    assert.match(await sim.innerText(),/runs your file from top to bottom/);
    await sim.getByRole('button',{name:'Next step',exact:true}).click();
    assert.equal(await sim.locator('.sim-code li.now').count(),3);
    await sim.getByRole('button',{name:'Start again',exact:true}).click();
    assert.equal(await sim.locator('.sim-code li.now').count(),0);
    // Dark mode: the button switches, diagrams are redrawn, and the choice survives a reload.
    const theme=()=>page.evaluate(()=>document.documentElement.dataset.theme);
    assert.equal(await theme(),'light');
    await page.locator('main[data-ready]').waitFor();
    const diagramCount=await page.locator('div.mermaid > svg').count();
    await page.getByRole('button',{name:'Dark mode'}).click();
    assert.equal(await theme(),'dark');
    await page.getByRole('button',{name:'Light mode'}).waitFor();
    await page.reload();
    await page.locator('main[data-ready]').waitFor();
    assert.equal(await theme(),'dark');
    assert.equal(await page.locator('div.mermaid > svg').count(),diagramCount);
    // Switching on an open page redraws every diagram with the other palette.
    const firstId=()=>page.locator('div.mermaid > svg').first().getAttribute('id');
    const darkId=await firstId();
    await page.getByRole('button',{name:'Light mode'}).click();
    await page.waitForFunction(([before,count])=>{const svgs=document.querySelectorAll('div.mermaid > svg');return svgs.length===count&&svgs[0].id!==before;},[darkId,diagramCount]);
    // Closed-book mode never reveals intermediate correctness. Complete the test.
    const box=page.locator('.test');await box.locator('select').selectOption('closed');
    await box.getByRole('button',{name:'Start the test'}).click();
    const size=loadChapterTests(root).filter(q=>q.chapter==='02-javascript-typescript').length;
    for(let i=0;i<size;i++){
      await box.locator('.option').first().click();
      assert.match(await box.innerText(),/Answer recorded/);
      assert.equal(await box.locator('.why').count(),0);
      assert.equal(await box.locator('.right,.wrong').count(),0);
      await box.getByRole('button',{name:i===size-1?'See the result':'Next question'}).click();
    }
    await box.getByText('Result saved.',{exact:true}).waitFor();
    await page.goto(base+'/#assessment/D1');
    await page.getByRole('heading',{name:'Checkout fails in evening'}).waitFor();
    assert.ok(await page.getByRole('button',{name:'Compare with model answer'}).isDisabled());
    assert.equal(await page.getByText('CI is UTC−6',{exact:false}).count(),0);
    await page.getByRole('textbox',{name:'Your answer'}).fill('Synthetic diagnosis: examine date boundaries.');
    await page.getByRole('button',{name:'Ask for a fact'}).click();
    await page.getByRole('button',{name:'Commit my answer'}).click();
    await page.getByRole('button',{name:'Compare with model answer'}).click();
    await page.getByLabel('Self-rating (0–4)').fill('2');
    await page.getByLabel('Evidence / answer / artifact path').fill('Synthetic fixture: compare UTC dates before and after midnight.');
    await page.getByRole('button',{name:'Save evidence'}).click();
    await page.getByText('Saved. Return to progress to see the evidence.').waitFor();
    await page.goto(base+'/#progress');
    await page.getByRole('heading',{name:'Readiness evidence'}).waitFor();
    assert.match(await page.locator('main').innerText(),/Latest: With hints/);
    const saved=JSON.parse(await readFile(statePath,'utf8'));
    assert.deepEqual(saved.tasks,legacy.tasks);assert.deepEqual(saved.cards,legacy.cards);assert.deepEqual(saved.quiz,legacy.quiz);assert.deepEqual(saved.scores,legacy.scores);
    assert.equal(saved.attempts[0].method,'With hints');
    assert.equal(saved.attempts[0].committedAnswer,'Synthetic diagnosis: examine date boundaries.');
    assert.equal(saved.tests['02-javascript-typescript'].history[0].mode,'closed');
    assert.deepEqual(errors,[]);
  }finally{await browser?.close();child.kill();await rm(dir,{recursive:true,force:true});}
});
