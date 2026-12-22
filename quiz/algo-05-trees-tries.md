## Orders
? Which order gives sorted values in a BST?
+ In-order
- Pre-order, from the root
- Level order, left to right
= Left, node, right.
? Which order do you use when a node needs the results of its children?
= Post-order: left, right, node.

## Information down: valid BST
? Root 5, right child 8, whose left child is 4. Valid?
+ No
- Yes, because 4 is smaller than 8
= 4 lies in the right half of 5. Pass the allowed range down.

## Information up, answer inside
? What do you return, and what do you record, for the longest path?
= Return the best path down one side. Record left + node + right, which may bend here.

## Lowest common ancestor
? Both sides report a find. What does it mean?
= This node is the lowest common ancestor.
? What if one of the two nodes is not in the tree?
= The simple version gives a wrong answer. Count the hits, and ask about this case first.

## Build and serialize
? Why does pre-order with marks for empty places suffice, but pre-order alone not?
= Values alone fit several shapes. The marks fix the shape.

## BST operations
? How do you delete a node with two children?
= Replace its value with the smallest of the right subtree, and delete that one there.

## Tries
? What does a search in a trie cost?
+ The length of the word
- The log of the number of words
- The number of words with this prefix
= However many words are stored.
? Why does each node need an end mark?
= Otherwise `logi` would count as a word because `login` exists.

## Range questions: segment tree and Fenwick tree
? Values never change, many range sums. What do you use?
+ Prefix sums
- A Fenwick tree
- A segment tree
= O(1) per question. The trees pay off only when values change.

## Basics you must be able to explain
? Why is a plain BST O(n) after inserting 1, 2, 3, 4 in order?
= It becomes a list, so a comparison no longer removes half.
? What is the difference between balanced and complete?
= Balanced: heights differ by at most one at every node. Complete: all levels full, the last filled from the left.

## In depth: maxPathSum, from idea to code
? Which mistake shows only with a tree of negative values?
+ Starting `best` at 0
- Returning both sides to the parent
- Visiting the right child before the left
= The true answer is negative. Start at −Infinity.

## In depth: iterative, when the recursion is too deep
? BFS or DFS: which needs less memory?
= It depends on the shape. Full tree: BFS O(n), DFS O(log n). A tree like a list: BFS 1, DFS n.

## Under fire: follow-ups with spoken answers
? When does a trie beat a hash map?
+ For prefixes
- For exact lookups
- When memory is short
= Autocomplete, or stopping early in a word search. For exact lookups the map is simpler and faster.
? Why do databases use B-trees?
= Reading a page is expensive. Hundreds of keys per page need about four reads for a billion keys, instead of about 30.

## Ladder: recursion on trees
? A tree is one line of a million nodes. What happens to your recursion?
= Stack overflow. Use your own stack or BFS.
