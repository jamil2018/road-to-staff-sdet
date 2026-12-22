## Finding the graph
? Which two questions turn a problem into a graph?
= What is a node, and what is one step?
? Grid with keys and doors: what is a node?
+ The cell and the keys collected so far
- The cell, with a counter for how often it was visited
- Each key, connected to the door that it opens
= The state holds everything that changes what you may do next.

## BFS, correct
? When do you mark a node as seen?
+ When adding it to the queue
- When taking it out of the queue
- When all its neighbors are finished
= Otherwise it can wait in the queue many times.
? "Distance of every cell to its nearest exit." How many searches?
= One: put all exits into the first level.

## Cycles
? In a directed graph you meet a black (finished) node. A cycle?
+ No
- Yes
= Two paths may lead to the same place. Only an edge to a gray node is a cycle.

## Topological sort
? How do you notice a cycle?
= Something is left that never becomes free: fewer nodes in the result than in the graph.
? Unlimited machines: how long does a pipeline take?
= As long as its longest path: duration + max(finish of the dependencies).

## Dijkstra
? Why may Dijkstra finish the nearest open node?
= Every other way to it leads over a node that is already farther away, and costs are not negative.
? Edges cost only 0 or 1. What is enough?
+ A double-ended queue
- Plain BFS over all of the edges
- Floyd-Warshall with three loops
= 0 to the front, 1 to the back: O(V + E).

## Union-find
? What can union-find not do?
+ Remove a connection
- Say whether two items are together
- Handle connections that arrive over time
= A trick is to process events backwards.

## Clone, bipartite, bridges
? Cloning a graph never ends. What is wrong?
= The copy was put into the map after visiting the neighbors. It must be before.

## Basics you must be able to explain
? 100,000 nodes with 5 connections each. List or matrix?
+ Adjacency list
- Matrix, since lookups are at once
= The matrix would have 10 billion entries.
? Why is BFS over a graph O(V + E) and not O(V × E)?
= The inner loop runs only over the neighbors of this node, so each edge is looked at once or twice in total.

## In depth: course order, complete
? `[a, b]` means "a needs b". Which way does the arrow go?
+ From b to a
- From a to b
= When b is finished, a gets closer. Say it aloud before you write it.

## In depth: a state with more than a position
? How do you test whether a state is complete?
= Ask: if two situations have the same state, are my future possibilities the same?

## Under fire: follow-ups with spoken answers
? Can you repair negative edges by adding a constant to all?
+ No, it punishes paths with more edges
- Yes, if the constant is larger than the most negative edge
- Yes, but only when the graph has no cycles at all
= Use Bellman-Ford.
? How do you find the tests that a change affects, and what is the risk?
= Turn the import edges around and search from the changed packages. The risk is missing edges, such as config files or things loaded at runtime.

## Ladder: shortest path
? You may break through one wall. How does the state change?
= (cell, wall used or not): two layers of the same grid.
