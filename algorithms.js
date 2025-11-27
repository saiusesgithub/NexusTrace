/**
 * Algorithm Implementations with Snapshot Recording
 * Returns a list of snapshots for the Time-Travel Debugger.
 */

class Algorithms {

    // --- Helper to create a snapshot ---
    static createSnapshot(stepId, visited, frontier, currentNode, distances, parents, line, description, path = [], pathEdges = []) {
        // Deep copy complex objects to avoid reference issues in history
        return {
            stepId,
            visited: [...visited],
            frontier: JSON.parse(JSON.stringify(frontier)), // Deep copy array/objects
            currentNode,
            distances: { ...distances },
            parents: { ...parents },
            highlightedLine: line,
            description,
            path: [...path],
            pathEdges: [...pathEdges]
        };
    }

    static bfs(graph, startId, targetId) {
        const snapshots = [];
        const adj = graph.getAdjacencyList();
        const queue = new Queue();
        const visited = [];
        const parents = {};
        const distances = {}; // Not strictly needed for BFS but good for consistency

        // Initialize
        graph.nodes.forEach(n => distances[n.id] = Infinity);
        distances[startId] = 0;

        queue.enqueue(startId);
        visited.push(startId);

        let step = 0;
        snapshots.push(this.createSnapshot(step++, visited, queue.toArray(), null, distances, parents, 1, "Initialize Queue with Start Node"));

        while (!queue.isEmpty()) {
            const current = queue.dequeue();

            snapshots.push(this.createSnapshot(step++, visited, queue.toArray(), current, distances, parents, 2, `Dequeued Node ${current}`));

            if (current === targetId) {
                snapshots.push(this.createSnapshot(step++, visited, queue.toArray(), current, distances, parents, 3, "Target Found!", this.reconstructPath(parents, startId, targetId)));
                break;
            }

            const neighbors = adj[current] || [];
            for (let neighborObj of neighbors) {
                const neighbor = neighborObj.node;
                if (!visited.includes(neighbor)) {
                    visited.push(neighbor);
                    parents[neighbor] = current;
                    distances[neighbor] = distances[current] + 1;
                    queue.enqueue(neighbor);
                    snapshots.push(this.createSnapshot(step++, visited, queue.toArray(), current, distances, parents, 4, `Visiting Neighbor ${neighbor}, Enqueueing`));
                }
            }
        }

        // Final Path Reconstruction
        const path = this.reconstructPath(parents, startId, targetId);
        snapshots.push(this.createSnapshot(step++, visited, queue.toArray(), null, distances, parents, 5, "Algorithm Complete", path));

        return snapshots;
    }

    static dfs(graph, startId, targetId) {
        const snapshots = [];
        const adj = graph.getAdjacencyList();
        const stack = new Stack();
        const visited = [];
        const parents = {};

        stack.push(startId);

        let step = 0;
        snapshots.push(this.createSnapshot(step++, visited, stack.toArray(), null, {}, parents, 1, "Initialize Stack with Start Node"));

        while (!stack.isEmpty()) {
            const current = stack.pop();

            if (!visited.includes(current)) {
                visited.push(current);
                snapshots.push(this.createSnapshot(step++, visited, stack.toArray(), current, {}, parents, 2, `Popped & Visiting Node ${current}`));

                if (current === targetId) {
                    snapshots.push(this.createSnapshot(step++, visited, stack.toArray(), current, {}, parents, 3, "Target Found!", this.reconstructPath(parents, startId, targetId)));
                    break;
                }

                const neighbors = adj[current] || [];
                // Reverse to process in natural order if pushed to stack
                // or keep as is. Let's reverse to visit 'left' first if drawn that way.
                // Actually, standard DFS pushes all, so last pushed is first visited.
                for (let i = neighbors.length - 1; i >= 0; i--) {
                    const neighbor = neighbors[i].node;
                    if (!visited.includes(neighbor)) {
                        parents[neighbor] = current; // Note: Parent in DFS is discovery path, but can be overwritten if not careful. 
                        // For simple pathfinding visualization, we only set parent if not visited.
                        stack.push(neighbor);
                        snapshots.push(this.createSnapshot(step++, visited, stack.toArray(), current, {}, parents, 4, `Pushing Neighbor ${neighbor} to Stack`));
                    }
                }
            } else {
                snapshots.push(this.createSnapshot(step++, visited, stack.toArray(), current, {}, parents, 2, `Node ${current} already visited, skipping`));
            }
        }

        const path = this.reconstructPath(parents, startId, targetId);
        snapshots.push(this.createSnapshot(step++, visited, stack.toArray(), null, {}, parents, 5, "Algorithm Complete", path));
        return snapshots;
    }

    static dijkstra(graph, startId, targetId) {
        const snapshots = [];
        const adj = graph.getAdjacencyList();
        const pq = new MinHeap();
        const distances = {};
        const parents = {};
        const visited = []; // For visualization of 'processed' nodes

        graph.nodes.forEach(n => distances[n.id] = Infinity);
        distances[startId] = 0;

        pq.insert({ id: startId, distance: 0 });

        let step = 0;
        snapshots.push(this.createSnapshot(step++, visited, pq.toArray(), null, distances, parents, 1, "Initialize PQ with Start Node"));

        while (!pq.isEmpty()) {
            const { id: current, distance: currentDist } = pq.extractMin();

            // If we found a shorter path already processed? No, Dijkstra guarantees min.
            // But we might have stale entries in PQ.
            if (currentDist > distances[current]) continue;

            visited.push(current);
            snapshots.push(this.createSnapshot(step++, visited, pq.toArray(), current, distances, parents, 2, `Extracted Min: Node ${current} (dist: ${currentDist})`));

            if (current === targetId) {
                snapshots.push(this.createSnapshot(step++, visited, pq.toArray(), current, distances, parents, 3, "Target Found!", this.reconstructPath(parents, startId, targetId)));
                break;
            }

            const neighbors = adj[current] || [];
            for (let neighborObj of neighbors) {
                const neighbor = neighborObj.node;
                const weight = neighborObj.weight;
                const newDist = currentDist + weight;

                if (newDist < distances[neighbor]) {
                    distances[neighbor] = newDist;
                    parents[neighbor] = current;
                    pq.insert({ id: neighbor, distance: newDist });
                    snapshots.push(this.createSnapshot(step++, visited, pq.toArray(), current, distances, parents, 4, `Relaxing ${neighbor}: New Dist ${newDist}`));
                }
            }
        }

        const path = this.reconstructPath(parents, startId, targetId);
        snapshots.push(this.createSnapshot(step++, visited, pq.toArray(), null, distances, parents, 5, "Algorithm Complete", path));
        return snapshots;
    }

    static reconstructPath(parents, start, target) {
        if (!parents[target] && start !== target) return []; // No path
        const path = [target];
        let curr = target;
        while (curr !== start && parents[curr] !== undefined) {
            curr = parents[curr];
            path.unshift(curr);
        }
        if (path[0] !== start) return [];
        return path;
    }
}
