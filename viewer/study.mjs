export const SKILLS = ['Recall','Implementation','Debugging','Architecture','Influence'];
export const METHODS = ['Independent','With hints','Answer revealed'];
export function taskRoute(t) {
  const m=t.text.match(/\b(guide|exams|stories|lab)\/([\w-]+)\.md\b/);
  if(m) return m[1]+'/'+m[2];
  if(/cards:/i.test(t.text)) return 'cards';
  if(/lab part|lab in shards/i.test(t.text)) return 'lab/README';
  if(/mock/i.test(t.text)) return 'assessment';
  if(/exercises|problems:|unseen problems|hard problem/i.test(t.text)) return 'practice/'+t.id;
  if(/AWS project/i.test(t.text)) return 'guide/10-aws';
  if(/failure triage/i.test(t.text)) return 'guide/14-ai-engineering-and-testing';
  return 'assessment';
}
export function nextSession(plan,state,cards,date){
  const open=plan.stages.filter(s=>s.tasks.some(t=>!state.tasks[t.id]));
  const stage=open.find(s=>!s.track)??open[0];
  const pending=stage?.tasks.filter(t=>!state.tasks[t.id])??[];
  return {stage,next:pending[0],lesson:pending.find(t=>taskRoute(t).startsWith('guide/')),exercise:pending.find(t=>taskRoute(t).startsWith('practice/')||/lab|mock/i.test(t.text)),due:cards.filter(c=>state.cards[c.id]&&state.cards[c.id].due<=date).length,fresh:cards.filter(c=>!state.cards[c.id]).length};
}
export const TRACES={
 '02-javascript-typescript':{title:'Event loop: predict before stepping',prompt:"Predict start, timer, promise and end.",code:"log('start'); setTimeout(() => log('timer'), 0); Promise.resolve().then(() => log('promise')); log('end');",columns:['Running','Task queue','Microtasks','Output','Why'],steps:[
 ['start','timer','promise','start','Synchronous code registers timer and promise handler.'],['end','timer','promise','start → end','The stack finishes.'],['promise','timer','empty','start → end → promise','Microtasks drain.'],['timer','empty','empty','start → end → promise → timer','A later task runs.']]},
 'algo-02-arrays-strings':{title:'Sliding window: follow the invariant',prompt:'Find the longest substring without repeats in ABBC. When do you move the left edge?',columns:['Read so far','Left','Right','Window','Best','Why'],steps:[
 ['A','0','0','A','1','Valid.'],['AB','0','1','AB','2','Valid.'],['ABB','0','2','ABB','2','Duplicate B: shrink.'],['ABB','1','2','BB','2','Still invalid.'],['ABB','2','2','B','2','Now valid.'],['ABBC','2','3','BC','2','Longest remains 2.']]},
 'deep-09-system-design-worked':{title:'Scheduler: follow a lease through failure',prompt:'A worker dies holding the only device, a new worker takes it, then the old worker returns. What happens?',columns:['Worker A','Worker B','Owner','Allowed action','Why'],steps:[
 ['Running','Waiting','A / epoch 1','A may command','Lease granted.'],['Disconnected','Waiting','A / epoch 1','No new commands','Lease may still be valid.'],['Expired','Running','B / epoch 2','B may command','New fencing token.'],['Returns late','Running','B / epoch 2','Reject A epoch 1','Gateway checks ownership before effects.']]}
};
export const DRILLS=[
 {id:'D1',skill:'Debugging',title:'Checkout fails in evening',prompt:'A checkout test fails only from 18:00 to 24:00. Explain impact, competing hypotheses, cheapest discriminating check and what would falsify your diagnosis.',facts:['Times are CI local time.','Other tests pass.','Coupon expires today.'],reveal:'CI is UTC−6 and server UTC. UTC date advances at 18:00. Establish clock semantics and verify both sides of midnight.'},
 {id:'D2',skill:'Debugging',title:'Tail latency regression',prompt:'API p99 increased from 300 ms to 4 s after deployment; p50 unchanged. How do you decide whether to rollback?',facts:['Only 2% of customers affected.','Database CPU increased.','Traces show one slow query.'],reveal:'New query lacks an index for customers with many orders. Check query plan and controlled before/after p99 for affected segment.'},
 {id:'D3',skill:'Debugging',title:'Parallel CI collisions',prompt:'5% of runs report email already exists. Find a discriminating experiment and durable fix.',facts:['More workers were added last week.','Failures involve two tests in the same second.'],reveal:'Fixture uses current second for uniqueness. Use run/test identifiers and prove parallel creation is unique.'},
 {id:'R1',skill:'Recall',title:'Async transfer',prompt:'A, B and C start. B rejects at 10ms, C creates a record at 100ms. When may cleanup safely take inventory? What if a reply is lost?',facts:['Promise.all fails fast, not cancels.'],reveal:'Wait for all attempts to settle; record IDs and tag records with run ID so a lost response does not hide successful creation.'},
 {id:'I1',skill:'Implementation',title:'Unique retry tokens',prompt:'Design and implement a function returning a stable token for one logical attempt while concurrent tests remain isolated. Provide four cases and complexity.',facts:['Separate retry identity from new logical attempt.'],reveal:'Use explicit stable logical ID and unique run/test IDs. Test same-attempt reuse, distinctness, concurrency and malformed input.'},
 {id:'A1',skill:'Architecture',title:'Stale device owner',prompt:'A worker loses the device lease, a new worker is assigned and old worker returns. Design stale-write prevention and verification.',facts:['Timeouts alone do not reject late commands.'],reveal:'Lease renewal plus monotonically increasing fencing token checked at resource gateway. Test stale rejection and successor access.'},
 {id:'S1',skill:'Influence',title:'Three teams, one quality signal',prompt:'Three teams have different test frameworks. Director mandates one platform. You have a month and no authority. What do you standardize?',facts:['Ask which business outcome matters.'],reveal:'Clarify goal, compare shared reporting/ownership with migration, pilot, define outcome and revision triggers, state owners and rollout.'},
 {id:'R2',skill:'Recall',title:'Delayed transfer: ambiguous creation',prompt:'Ten requests launch concurrently. One rejects, two succeed late, another times out without reply. Can you prove no records remain? How?',facts:['Unknown response is not evidence of failure.'],reveal:'Wait for settlement, discover run-scoped records, reconcile ambiguous operations, verify persisted state.'},
 {id:'I2',skill:'Implementation',title:'Delayed transfer: bounded jobs',prompt:'Design a bounded concurrency worker for retryable jobs. Declare when slots release, and output on partial failure. Write acceptance cases.',facts:['Rejected job must not strand a slot.'],reveal:'Use finally for slot release and preserve each outcome. Verify cap, ordering contract, failures and completion with controlled delays.'},
 {id:'A2',skill:'Architecture',title:'Delayed transfer: preview service',prompt:'An expired preview provisioner resumes after another worker created its replacement. Prevent it overwriting the new deployment.',facts:['Resource must enforce generation ownership.'],reveal:'Generation/fencing on writes, reconcile stale work, record attempts, test interleaving and independent access.'},
 {id:'S2',skill:'Influence',title:'Delayed transfer: release gates',prompt:'Leadership wants 100% automated coverage as a release gate. Propose a better measure and rollout plan.',facts:['Separate risk coverage from automated case count.'],reveal:'Agree on risks and evidence, measure false positives and time to decisions, pilot and revise thresholds, make exceptions and ownership explicit.'},
 {id:'D4',skill:'Debugging',title:'Delayed transfer: stale search',prompt:'Old search results appear after A, B, A. Propose a controlled experiment to prove latest request wins.',facts:['First and last requests share query A.'],reveal:'Use request generations. Deliver A3 first, then B2 and A1. Confirm A3 renders and cannot be overwritten.'}
];
