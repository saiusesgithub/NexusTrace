# 🚀 NexusTrace: Time-Travel Algorithm Debugger

**NexusTrace** is a premium, interactive web-based tool designed to visualize and debug graph algorithms (BFS, DFS, Dijkstra) with a unique "Time-Travel" capability. It allows users to step through algorithm execution, rewind time, and inspect internal data structures in real-time.

## 🌟 Features

- **Interactive Graph Builder**: Draw nodes, edges, and set start/target points.
- **Time-Travel Debugging**: Record every step of the algorithm and replay it with a timeline slider.
- **Real-Time Visualization**: Watch the Queue, Stack, or Priority Queue update live.
- **Pseudocode Highlighting**: See exactly which line of code is executing.
- **Premium UI**: Modern dark theme with smooth animations and neon accents.
- **Algorithms Supported**:
  - Breadth-First Search (BFS)
  - Depth-First Search (DFS)
  - Dijkstra's Shortest Path

## 🛠 Tech Stack

- **Frontend**: HTML5, CSS3 (Flexbox/Grid), Vanilla JavaScript (ES6+)
- **Visualization**: HTML5 Canvas API
- **Data Structures**: Custom implementations of Queue, Stack, and Min-Heap.

## 📂 Project Structure

```
/nexustrace
   ├── index.html          # Main entry point
   ├── style.css           # Premium styling
   ├── script.js           # Main application logic
   ├── graph.js            # Graph data structure & rendering
   ├── algorithms.js       # BFS, DFS, Dijkstra logic with snapshots
   ├── debugger.js         # Time-travel engine
   └── data-structures/
         ├── queue.js      # Queue for BFS
         ├── stack.js      # Stack for DFS
         ├── minheap.js    # Min-Heap for Dijkstra
```

## 🚀 How to Use

1. **Open `index.html`** in any modern web browser.
2. **Draw a Graph**:
   - Click **Node** to place nodes.
   - Click **Edge** then click two nodes to connect them.
   - Click **Start** and select a starting node (Green).
   - Click **Target** and select a destination node (Red).
3. **Select Algorithm**: Choose BFS, DFS, or Dijkstra from the dropdown.
4. **Run**: Click "RUN ALGORITHM".
5. **Time-Travel**:
   - Use the **Slider** to scrub through time.
   - Use **Play/Pause** to watch the replay.
   - Adjust **Speed** to slow down or speed up the animation.

## 🧠 Data Structures Used

| Algorithm | Data Structure | Purpose |
|-----------|---------------|---------|
| **BFS** | Queue | Explores neighbors layer by layer. |
| **DFS** | Stack | Explores as deep as possible before backtracking. |
| **Dijkstra** | Min-Heap (Priority Queue) | Efficiently retrieves the node with the smallest tentative distance. |

## 📜 Viva Questions (Q&A)

1. **Why do we use an Adjacency List instead of a Matrix?**
   *Answer*: Adjacency lists are more memory efficient for sparse graphs (O(V+E)) compared to matrices (O(V^2)).

2. **Why does BFS use a Queue?**
   *Answer*: A Queue (FIFO) ensures that we explore nodes in the order they were discovered, guaranteeing level-by-level traversal.

3. **How does Dijkstra's Algorithm use a Min-Heap?**
   *Answer*: It uses a Min-Heap to efficiently extract the unvisited node with the smallest known distance (O(log V)) at every step.

4. **What is Time-Travel Debugging?**
   *Answer*: It's a technique where the state of the program is recorded at each step, allowing developers to move backwards and forwards to inspect the state at any point in time.

5. **What is the time complexity of Dijkstra's Algorithm?**
   *Answer*: O((V + E) log V) using a binary heap.

6. **What is the difference between BFS and DFS?**
   *Answer*: BFS explores neighbors first (wide), while DFS explores children first (deep). BFS finds the shortest path in unweighted graphs; DFS does not.

7. **What happens if the graph has a cycle?**
   *Answer*: We use a `visited` array/set to keep track of visited nodes and prevent infinite loops.

8. **Can Dijkstra handle negative weights?**
   *Answer*: No, Dijkstra assumes non-negative weights. Bellman-Ford is needed for negative weights.

9. **What is a "Snapshot" in this project?**
   *Answer*: A snapshot is an object containing the deep-copied state of the graph, data structures, and variables at a specific step.

10. **Why is the "Frontier" important?**
    *Answer*: The frontier represents the set of nodes that have been discovered but not yet fully processed.

11. **How do we reconstruct the path?**
    *Answer*: We store `parent` pointers during traversal. Backtracking from Target to Start using these pointers gives the path.

12. **What is Relaxation in Dijkstra?**
    *Answer*: It's the process of checking if a path through the current node to a neighbor is shorter than the previously known distance.

13. **Why use Canvas over DOM elements for the graph?**
    *Answer*: Canvas is more performant for rendering many objects and handling complex drawing operations like lines (edges) between moving points.

14. **What is the space complexity of BFS?**
    *Answer*: O(V) to store the queue and visited set.

15. **How does the Time-Travel slider work?**
    *Answer*: It maps the slider value to an index in the `snapshots` array and re-renders the application state based on that snapshot.

## 🧪 Test Cases

- **No Path**: Place Start and Target in disconnected components. Result: Algorithm finishes, no path highlighted.
- **Cycles**: Create a loop (A->B->C->A). Result: Algorithm should not get stuck.
- **Weighted Graph**: Assign weights to edges. Result: Dijkstra should choose the path with the lowest total weight, not necessarily the fewest edges.

## 🔮 Future Improvements

- **Weighted Edge UI**: Better UI for inputting edge weights.
- **Maze Generation**: Auto-generate grid mazes.
- **Code Editor**: Allow users to write their own algorithms.

---
*Generated by NexusTrace AI*
