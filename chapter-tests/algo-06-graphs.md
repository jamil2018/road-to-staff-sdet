## Finding the graph
? "A lock has four wheels. How many turns are needed at least from 0000 to 4271?" What are the nodes?
+ The codes, such as 0012
- The four wheels
- The digits from 0 to 9
- The single turns
= One turn of one wheel is an edge. Fewest steps: BFS.
? A robot in a grid has a battery that empties with each step and can be charged. What is the state?
+ Cell and remaining battery
- Cell only
- Cell and number of steps so far
- Remaining battery only
= What you may do next depends on the battery. The number of steps only counts the cost.

## BFS, correct
? A developer marks nodes when they are taken out of the queue. What is the effect?
+ Nodes wait in the queue several times, and it gets slow
- The search stops before all of the nodes are reached
- The path that is found is longer than necessary
- Nodes that have only one neighbor are skipped
= The result remains right, but the queue can become very large. Mark when adding.
? 5,000 cells are shops. You need the distance of each cell to its nearest shop. What do you do?
+ One BFS that starts with all shops
- One BFS from each of the shops
- One BFS from each of the cells
- Dijkstra from the shop in the middle
= All sources are in the first level. Each cell is reached first by its nearest shop.
? Each node has 10 neighbors, the goal is 6 steps away. How many nodes does a search from both ends visit, roughly?
+ 2,000
- 1,000,000
- 500,000
- 60
= Twice 10³ instead of 10⁶.

## Cycles
? A → B, A → C, B → D, C → D, all directed. You reach D a second time. Is there a cycle?
+ No, D is already finished
- Yes, D has been visited before
- Yes, D has two incoming edges
- No, a cycle needs at least five nodes
= Only an edge to a node on the current path (gray) is a cycle. Two ways may lead to the same place.

## Topological sort
? Build 5 min, lint 2 min, test 10 min after the build, deploy 3 min after test and lint. Unlimited machines. Total time?
+ 18 minutes
- 20 minutes
- 15 minutes
- 10 minutes
= The longest path: build, test, deploy. Lint runs beside it.
? The sorted foreign words are `wrt`, `wrf`, `er`. What do you know?
+ t comes before f, and w before e
- r comes before t, and t before f
- w comes before r, and r before t
- f comes before t, and e before w
= Compare neighbors, and only the first different letter counts.

## Dijkstra
? A→B costs 4, A→C 1, C→B 2, B→D 1. What does the cheapest way from A to D cost?
+ 4
- 5
- 3
- 2
= A, C, B, D: 1 + 2 + 1.
? "Cheapest flight with at most two stops." Why is simple Dijkstra wrong?
+ It drops a dearer way that has fewer stops
- It works only if all of the flights cost the same
- It cannot find a way that has more than one stop
- It needs the distance to the goal in advance
= Use Bellman-Ford by rounds, or put the number of stops into the state.
? Some edges have negative costs, but there is no negative cycle. What do you use?
+ Bellman-Ford
- Dijkstra with a larger heap
- BFS level by level
- Kruskal
= Relax all edges V − 1 times. One more round reveals a negative cycle.

## Union-find
? Failures arrive one by one, and two with the same stack trace belong together. At any time: how many groups? What fits?
+ Union-find with a counter
- Topological sort
- A new DFS for each request
- Dijkstra with cost 0
= Each successful union lowers the number by one.
? You want to connect all offices with the least cable. What do you do?
+ Take the cheapest edge that joins two groups, again and again
- Search the cheapest way from the head office to each office
- Connect each office with the one that is nearest to it
- Remove the most expensive edge until no cycle is left over
= Kruskal: sort and union-find. The cheapest ways from one point do not give the least total. Nearest neighbors alone can leave separate groups.

## Clone, bipartite, bridges
? Can you put the students into two rooms, so that no two enemies share one? How do you check it?
+ Color in turns, and look for neighbors with one color
- Count the enemies, and check for an even number
- Look for a cycle, since any cycle makes it impossible
- Sort by number of enemies, and split in the middle
= Bipartite. Only cycles of odd length are a problem. Remember separate parts.

## Basics you must be able to explain
? In an undirected graph, half of the nodes are never reached. Which mistake is likely?
+ Each edge was stored only in one direction
- The graph was stored as a list, not as a matrix
- The nodes were marked when they were added
- The queue was replaced by a stack
= Push b to a and a to b.

## In depth: course order, complete
? 10 tasks, but the result contains only 7. What do you tell the user?
+ There is a cycle, and which tasks are part of it
- Seven tasks are enough, the others are optional
- The start task was chosen badly, so try again
- Three tasks have no dependencies at all
= Tasks without dependencies would be taken first. What is left waits for each other, or for the cycle.

## In depth: a state with more than a position
? Grid 100 × 100, you may break at most 3 walls. How many states are there at most?
+ 40,000
- 10,000
- 30,000
- 1,000,000
= Rows × columns × (k + 1), because 0, 1, 2 or 3 breaks can be left.
