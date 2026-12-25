## Orders
? Pre-order is `3 9 20 15 7`, in-order is `9 3 15 20 7`. What is the left subtree of the root?
+ Only 9
- 9 and 15
- 9, 20 and 15
- Only 20
= Pre-order gives the root 3. In-order shows that only 9 stands left of it.
? You must delete a folder tree, and a folder can only be deleted when it is empty. Which order?
+ Post-order
- Pre-order
- In-order
- Level order from the top
= Children first, then the node itself.

## Information down: valid BST
? Root 10, left child 5, whose right child is 12. What does a check of only parent and child say, and what is true?
+ It says valid, but the tree is invalid
- It says invalid, but the tree is valid
- It says valid, and the tree is valid
- It says invalid, and the tree is invalid
= 12 is larger than 5, but it lies in the left half of 10. The allowed range there is (5, 10).

## Information up, answer inside
? A node has the value 10. The best path down from its left child is 6, from the right 8. What do you return, what do you record?
+ Return 18, record 24
- Return 24, record 24
- Return 24, record 18
- Return 18, record 18
= The parent can only continue one side: 10 + 8. The path that bends here is 6 + 10 + 8.
? "Is the tree balanced?" in one pass. What does the function return for each node?
+ Its height, while a violation is recorded
- Only true or false for its subtree
- The number of nodes in its subtree
- The depth, counted from the root
= The parent needs the heights to compare them. True or false alone is not enough.

## Lowest common ancestor
? BST with the root 4, children 2 and 6, below them 1, 3, 5, 7. Where do you stop when searching the common ancestor of 5 and 7?
+ At 6, since they lie on different sides
- At 4, since both are in the same tree
- At 5, since it is the smaller of the two
- At 7, since it is found last
= At 4 both are larger, so go right. At 6 they part.
? A node can be its own ancestor. The search for a = 2 and b = 3 (below 2) reports only 2. Is this right?
+ Yes, if you know that 3 is in the tree
- No, the parent of 2 has to be reported
- No, the answer is always a third node
- Yes, even if 3 is not in the tree at all
= The simple version stops at 2 and never looks below. Ask first whether both exist.

## Build and serialize
? Which property test is best for `serialize` and `deserialize`?
+ Reading back gives the same tree, for random trees
- The text has the expected length, for random trees
- The text is the same as in a saved example file
- Reading back throws no error, for random trees
= Include one-sided, empty and very deep trees, and negative values.

## BST operations
? In the full BST 1 to 7 (root 4) you delete the 4. Which value takes its place, by the usual method?
+ 5
- 6
- 2
- 7
= The smallest one of the right subtree. (3, the largest of the left one, would also be correct.)
? The k-th smallest value is requested thousands of times, and the tree changes. What do you add?
+ The size of the subtree at each node
- The depth of each node from the root
- A sorted copy that is rebuilt for each request
- A link from each node to its parent
= Then you know at each node whether to go left or right: O(h).

## Tries
? A trie contains only `login`. A search for `log` says "found". What is missing?
+ The mark for the end of a word
- The number of children per node
- The link back to the root
- The sorting of the children
= `log` is only a beginning here.
? You look for 10,000 words in a letter grid. Why use a trie instead of one search per word?
+ You stop as soon as no word begins this way
- The grid then needs less memory than before
- Each word is found in constant time
- The words are then sorted by length
= Grid and trie are walked together, so all words share one search.

## Range questions: segment tree and Fenwick tree
? The values change all the time, and range sums are requested all the time. What is right?
+ A Fenwick tree, O(log n) for both
- Prefix sums, O(1) for both
- A plain array, O(1) for both
- A heap, O(log n) for both
= Prefix sums cost O(n) per change, a plain array O(n) per sum.

## Basics you must be able to explain
? A balanced BST contains about a billion values. How many comparisons does a search need at most, roughly?
+ 30
- 100
- 1,000
- 30,000
= 2³⁰ is about a billion.

## In depth: maxPathSum, from idea to code
? A tree has only the nodes −3 (root) and −1. What does the correct function return?
+ −1
- 0
- −4
- −3
= A path needs at least one node. Starting `best` at 0 would wrongly give 0.

## In depth: iterative, when the recursion is too deep
? A full tree with a million nodes. How many nodes does BFS hold at the widest point?
+ About 500,000
- About 20
- About 1,000,000
- About 1,000
= The last level contains half of all nodes. DFS would hold only about 20.

## Under fire: follow-ups with spoken answers
? Your dictionary is fixed, memory is short, and you need all words with a prefix. What is the best suggestion?
+ A sorted array with binary search
- A trie with one map per letter
- A hash map with each word as a key
- A linked list in alphabetical order
= Words with a common prefix stand side by side. A trie costs far more memory.
