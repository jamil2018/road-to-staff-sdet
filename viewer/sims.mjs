// Step-through simulations. A lesson places one with: <!-- sim: name -->
// Each step: `lines` = code lines that are running (1-based), `note` = what happens in plain words,
// `boxes` = the content of each box after the step, in the order of `boxes` above.
export const SIMS = {
  'event-loop-basics': {
    title: 'Simulation 1: synchronous code, a promise and a timer',
    prompt: 'Read the code. Write down the four lines you expect in the output, then step through it.',
    code: `console.log('A: start');

setTimeout(() => {
  console.log('B: timer');
}, 0);

Promise.resolve().then(() => {
  console.log('C: promise');
});

console.log('D: end');`,
    boxes: ['Call stack (running now)', 'Promise queue', 'Timer queue', 'Printed so far'],
    steps: [
      { lines: [1], note: 'Node runs your file from top to bottom. This line is ordinary synchronous code, so it prints at once.', boxes: [['main script'], [], [], ['A: start']] },
      { lines: [3, 4, 5], note: 'setTimeout does not run the function. It hands the function to Node with a delay and returns immediately.', boxes: [['main script'], [], ['print B'], ['A: start']] },
      { lines: [7, 8, 9], note: 'The promise is already resolved, so its .then function goes straight into the promise queue. It still has to wait.', boxes: [['main script'], ['print C'], ['print B'], ['A: start']] },
      { lines: [11], note: 'Still synchronous code. It runs before anything that is waiting in a queue.', boxes: [['main script'], ['print C'], ['print B'], ['A: start', 'D: end']] },
      { lines: [8], note: 'The script is finished, so the stack is empty. Now the promise queue is emptied first.', boxes: [['promise callback'], [], ['print B'], ['A: start', 'D: end', 'C: promise']] },
      { lines: [4], note: 'The promise queue is empty, so the event loop moves to the timers. The delay has passed, so this callback runs.', boxes: [['timer callback'], [], [], ['A: start', 'D: end', 'C: promise', 'B: timer']] },
    ],
  },
  'event-loop-await': {
    title: 'Simulation 2: what await really does',
    prompt: 'Predict the output. The key question: what runs while the function is paused?',
    code: `async function createUser() {
  console.log('2: request sent');
  await null;
  console.log('4: reply handled');
}

console.log('1: before call');
createUser();
console.log('3: after call');`,
    boxes: ['Call stack (running now)', 'Promise queue', 'Printed so far'],
    steps: [
      { lines: [7], note: 'The script starts. The function above is only defined, not run.', boxes: [['main script'], [], ['1: before call']] },
      { lines: [8, 2], note: 'Calling an async function runs it straight away, like any function, up to the first await.', boxes: [['main script', 'createUser'], [], ['1: before call', '2: request sent']] },
      { lines: [3], note: 'await pauses createUser only. The rest of the function is queued, and control goes back to the caller.', boxes: [['main script'], ['rest of createUser'], ['1: before call', '2: request sent']] },
      { lines: [9], note: 'The caller did not await createUser(), so it simply continues.', boxes: [['main script'], ['rest of createUser'], ['1: before call', '2: request sent', '3: after call']] },
      { lines: [4], note: 'The stack is empty, so the promise queue runs. createUser continues from where it paused.', boxes: [['createUser'], [], ['1: before call', '2: request sent', '3: after call', '4: reply handled']] },
    ],
  },
  'event-loop-phases': {
    title: 'Simulation 3: inside an I/O callback',
    prompt: 'This code runs after Node has read a file. Predict the order of the four callbacks.',
    code: `const fs = require('node:fs');

fs.readFile(__filename, () => {
  setTimeout(() => console.log('timeout'), 0);
  setImmediate(() => console.log('immediate'));
  Promise.resolve().then(() => console.log('promise'));
  process.nextTick(() => console.log('nextTick'));
});`,
    boxes: ['Where the loop is', 'nextTick queue', 'Promise queue', 'Check queue (setImmediate)', 'Timer queue', 'Printed so far'],
    steps: [
      { lines: [3], note: 'The script only asks for the file and ends. Node stays alive because the read is still pending.', boxes: [['main script'], [], [], [], [], []] },
      { lines: [4], note: 'The file is ready, so its callback runs in the poll phase. It registers a timer.', boxes: [['poll phase'], [], [], [], ['timeout'], []] },
      { lines: [5], note: 'setImmediate goes into the queue of the check phase, the phase right after poll.', boxes: [['poll phase'], [], [], ['immediate'], ['timeout'], []] },
      { lines: [6, 7], note: 'One promise callback and one nextTick callback are queued. The file callback is now finished.', boxes: [['poll phase'], ['nextTick'], ['promise'], ['immediate'], ['timeout'], []] },
      { lines: [7], note: 'Before the loop moves on, Node empties the nextTick queue first.', boxes: [['between callbacks'], [], ['promise'], ['immediate'], ['timeout'], ['nextTick']] },
      { lines: [6], note: 'Then it empties the promise queue.', boxes: [['between callbacks'], [], [], ['immediate'], ['timeout'], ['nextTick', 'promise']] },
      { lines: [5], note: 'The next phase after poll is check, so setImmediate runs now.', boxes: [['check phase'], [], [], [], ['timeout'], ['nextTick', 'promise', 'immediate']] },
      { lines: [4], note: 'The loop goes round and reaches the timers phase. The timer runs last.', boxes: [['timers phase'], [], [], [], [], ['nextTick', 'promise', 'immediate', 'timeout']] },
    ],
  },
  'sliding-window': {
    title: 'Simulation: a sliding window over "ABBC"',
    prompt: 'Find the longest part without a repeated letter. When must the left edge move?',
    code: `function longestUnique(text) {
  const seen = new Set();
  let left = 0;
  let best = 0;
  for (let right = 0; right < text.length; right++) {
    while (seen.has(text[right])) {
      seen.delete(text[left]);
      left++;
    }
    seen.add(text[right]);
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
    boxes: ['right (letter)', 'left', 'Window', 'best'],
    steps: [
      { lines: [2, 3, 4], note: 'Start with an empty window.', boxes: [[], ['0'], [], ['0']] },
      { lines: [10, 11], note: 'A is new, so it joins the window.', boxes: [['0 (A)'], ['0'], ['A'], ['1']] },
      { lines: [10, 11], note: 'B is new, so the window grows.', boxes: [['1 (B)'], ['0'], ['A', 'B'], ['2']] },
      { lines: [6, 7, 8], note: 'The next B is already inside. Remove from the left: first A.', boxes: [['2 (B)'], ['1'], ['B'], ['2']] },
      { lines: [6, 7, 8], note: 'B is still inside, so remove once more.', boxes: [['2 (B)'], ['2'], [], ['2']] },
      { lines: [10, 11], note: 'Now the new B can join. The window holds only this B.', boxes: [['2 (B)'], ['2'], ['B'], ['2']] },
      { lines: [10, 11], note: 'C is new. The window is BC, length 2, so best stays 2.', boxes: [['3 (C)'], ['2'], ['B', 'C'], ['2']] },
      { lines: [13], note: 'Each letter entered once and left at most once, so the work grows in a straight line: O(n).', boxes: [[], ['2'], ['B', 'C'], ['2']] },
    ],
  },
  'device-lease': {
    title: 'Simulation: a lease that survives a lost worker',
    prompt: 'Worker A holds the only device and disappears. Worker B takes over. Then A comes back. What must happen?',
    code: `function sendCommand(device, command, token) {
  if (token < device.newestToken) {
    throw new Error('stale lease');
  }
  device.newestToken = token;
  device.run(command);
}`,
    boxes: ['Worker A', 'Worker B', 'Newest token at the device', 'Who may act'],
    steps: [
      { lines: [5, 6], note: 'A gets the lease with token 1 and sends commands.', boxes: [['running, token 1'], ['waiting'], ['1'], ['A']] },
      { lines: [], note: 'A loses the network. The lease has not expired yet, so nobody else may act.', boxes: [['disconnected, token 1'], ['waiting'], ['1'], ['nobody']] },
      { lines: [5, 6], note: 'The lease expires. B gets a new lease with a higher token and sends its first command.', boxes: [['disconnected, token 1'], ['running, token 2'], ['2'], ['B']] },
      { lines: [2, 3], note: 'A comes back and still believes it owns the device. Its token 1 is older than 2, so the device rejects it.', boxes: [['rejected: stale lease'], ['running, token 2'], ['2'], ['B']] },
    ],
  },
  'binary-search': {
    title: 'Simulation: find 23 in a sorted list',
    prompt: 'The list is sorted. How many looks do you need?',
    code: `const list = [3, 8, 12, 17, 23, 31, 44];
let low = 0;
let high = list.length - 1;
while (low <= high) {
  const mid = Math.floor((low + high) / 2);
  if (list[mid] === 23) return mid;
  if (list[mid] < 23) low = mid + 1;
  else high = mid - 1;
}`,
    boxes: ['low', 'high', 'mid and its value', 'Still possible'],
    steps: [
      { lines: [2, 3], note: 'At the start, every position is possible.', boxes: [['0'], ['6'], [], ['3 8 12 17 23 31 44']] },
      { lines: [5, 7], note: '17 is smaller than 23, so 17 and everything left of it cannot be the answer.', boxes: [['4'], ['6'], ['3 → 17'], ['23 31 44']] },
      { lines: [5, 8], note: '31 is too big, so 31 and everything right of it goes.', boxes: [['4'], ['4'], ['5 → 31'], ['23']] },
      { lines: [5, 6], note: 'Found it at position 4 after three looks. Doubling the list would add only one look.', boxes: [['4'], ['4'], ['4 → 23'], ['found']] },
    ],
  },
  'queue-redelivery': {
    title: 'Simulation: a worker crashes before it deletes the message',
    prompt: 'One message says "charge order 7". The first worker charges, then dies. What happens to the customer?',
    code: `const message = await queue.receive();   // hidden from others for 30 s
if (!(await alreadyCharged(message.orderId))) {
  await charge(message.orderId);
}
await queue.delete(message);`,
    boxes: ['Queue', 'Worker 1', 'Worker 2', 'Charges for order 7'],
    steps: [
      { lines: [1], note: 'Worker 1 receives the message. It is not deleted, only hidden for a while.', boxes: [['charge 7 (hidden)'], ['holds it'], ['idle'], ['0']] },
      { lines: [2, 3], note: 'Worker 1 checks, finds no charge and charges the customer.', boxes: [['charge 7 (hidden)'], ['charging'], ['idle'], ['1']] },
      { lines: [], note: 'Worker 1 crashes before the delete on line 5.', boxes: [['charge 7 (hidden)'], ['dead'], ['idle'], ['1']] },
      { lines: [1], note: 'The hiding time ends. The message is visible again and worker 2 receives it.', boxes: [['charge 7 (hidden)'], ['dead'], ['holds it'], ['1']] },
      { lines: [2], note: 'The check finds the earlier charge, so worker 2 skips it. Without line 2 the customer would pay twice. A real system makes the check and the charge one atomic step.', boxes: [['charge 7 (hidden)'], ['dead'], ['skips charge'], ['1']] },
      { lines: [5], note: 'Worker 2 deletes the message. Now it is gone for good.', boxes: [[], ['dead'], ['done'], ['1']] },
    ],
  },
  'recursion-stack': {
    title: 'Simulation: the call stack during sum([4, 7])',
    prompt: 'Which call finishes first?',
    code: `function sum(list, i = 0) {
  if (i === list.length) return 0;
  return list[i] + sum(list, i + 1);
}
sum([4, 7]);`,
    boxes: ['Call stack (newest on top)', 'Returned values'],
    steps: [
      { lines: [5], note: 'The first call starts.', boxes: [['sum i=0'], []] },
      { lines: [3], note: 'It needs the rest first, so it waits and calls again.', boxes: [['sum i=1', 'sum i=0 (waits)'], []] },
      { lines: [3], note: 'The same again.', boxes: [['sum i=2', 'sum i=1 (waits)', 'sum i=0 (waits)'], []] },
      { lines: [2], note: 'Base case: nothing is left, so return 0.', boxes: [['sum i=1', 'sum i=0 (waits)'], ['i=2 gives 0']] },
      { lines: [3], note: 'The waiting call can now finish: 7 + 0.', boxes: [['sum i=0'], ['i=2 gives 0', 'i=1 gives 7']] },
      { lines: [3], note: '4 + 7. The newest call finished first, the oldest last.', boxes: [[], ['i=2 gives 0', 'i=1 gives 7', 'i=0 gives 11']] },
    ],
  },
  'reverse-list': {
    title: 'Simulation: reverse 1 → 2 → 3',
    prompt: 'What must you remember before you turn an arrow?',
    code: `let previous = null;
let current = head;
while (current) {
  const next = current.next;
  current.next = previous;
  previous = current;
  current = next;
}
return previous;`,
    boxes: ['previous (reversed part)', 'current', 'not yet visited'],
    steps: [
      { lines: [1, 2], note: 'Nothing is reversed yet.', boxes: [['null'], ['1'], ['2 → 3']] },
      { lines: [4, 5, 6, 7], note: 'Save 2, point 1 back to nothing, then move on.', boxes: [['1 → null'], ['2'], ['3']] },
      { lines: [4, 5, 6, 7], note: 'Save 3, point 2 back to 1.', boxes: [['2 → 1 → null'], ['3'], []] },
      { lines: [4, 5, 6, 7], note: 'Point 3 back to 2. current is now null, so the loop ends.', boxes: [['3 → 2 → 1 → null'], ['null'], []] },
      { lines: [9], note: 'previous is the new head.', boxes: [['3 → 2 → 1 → null'], ['null'], []] },
    ],
  },
  'bfs': {
    title: 'Simulation: breadth-first search from A',
    prompt: 'Edges: A to B and C, B to D, C to D. In which order are the nodes visited?',
    code: `const queue = ['A'];
const seen = new Set(['A']);
for (let head = 0; head < queue.length; head++) {
  const node = queue[head];
  for (const next of graph.get(node)) {
    if (seen.has(next)) continue;
    seen.add(next);
    queue.push(next);
  }
}`,
    boxes: ['Visiting', 'Waiting in queue', 'Seen', 'Visit order'],
    steps: [
      { lines: [1, 2], note: 'Start: A is claimed and waiting.', boxes: [[], ['A'], ['A'], []] },
      { lines: [4, 7, 8], note: 'Visit A. Its neighbours B and C are new.', boxes: [['A'], ['B', 'C'], ['A', 'B', 'C'], ['A']] },
      { lines: [4, 7, 8], note: 'Visit B, which was added first. D is new.', boxes: [['B'], ['C', 'D'], ['A', 'B', 'C', 'D'], ['A', 'B']] },
      { lines: [6], note: 'Visit C. D is already claimed, so it is not added twice.', boxes: [['C'], ['D'], ['A', 'B', 'C', 'D'], ['A', 'B', 'C']] },
      { lines: [4], note: 'Visit D. The queue is used up. Nodes came out in order of distance from A.', boxes: [['D'], [], ['A', 'B', 'C', 'D'], ['A', 'B', 'C', 'D']] },
    ],
  },
  'coin-change': {
    title: 'Simulation: fewest coins to make 6 from 1, 3 and 4',
    prompt: 'Greedy takes 4 first. Is that the best?',
    code: `const best = [0];
for (let amount = 1; amount <= 6; amount++) {
  best[amount] = Infinity;
  for (const coin of [1, 3, 4]) {
    if (coin <= amount) best[amount] = Math.min(best[amount], best[amount - coin] + 1);
  }
}`,
    boxes: ['amount', 'Choices: previous best + 1', 'best[0..amount]'],
    steps: [
      { lines: [1], note: 'Zero needs zero coins.', boxes: [['0'], [], ['0']] },
      { lines: [5], note: 'Only coin 1 fits.', boxes: [['1'], ['coin 1: 1'], ['0 1']] },
      { lines: [5], note: 'Only coin 1 fits again.', boxes: [['2'], ['coin 1: 2'], ['0 1 2']] },
      { lines: [5], note: 'Coin 3 alone beats three ones.', boxes: [['3'], ['coin 1: 3', 'coin 3: 1'], ['0 1 2 1']] },
      { lines: [5], note: 'Coin 4 alone.', boxes: [['4'], ['coin 1: 2', 'coin 3: 2', 'coin 4: 1'], ['0 1 2 1 1']] },
      { lines: [5], note: '1 + 4.', boxes: [['5'], ['coin 1: 2', 'coin 3: 3', 'coin 4: 2'], ['0 1 2 1 1 2']] },
      { lines: [5], note: 'Coin 3 wins: 3 + 3 uses two coins. Greedy would have used three (4 + 1 + 1).', boxes: [['6'], ['coin 1: 3', 'coin 3: 2', 'coin 4: 3'], ['0 1 2 1 1 2 2']] },
    ],
  },
};
