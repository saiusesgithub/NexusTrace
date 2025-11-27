/**
 * Graph Data Structure & Visualization Logic
 * Manages nodes, edges, and canvas drawing interactions.
 */
class Graph {
    constructor(canvasId) {
        this.nodes = [];
        this.edges = [];
        this.isDirected = false; // Default undirected for BFS/DFS, can be toggled
        this.nodeIdCounter = 0;

        // Canvas Setup
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());

        // Interaction State
        this.selectedNode = null;
        this.draggingNode = null;
        this.hoverNode = null;
    }

    resizeCanvas() {
        const parent = this.canvas.parentElement;
        this.canvas.width = parent.clientWidth;
        this.canvas.height = parent.clientHeight;
        this.draw();
    }

    // --- Graph Operations ---

    addNode(x, y) {
        const id = this.nodeIdCounter++;
        // Label can be A, B, C... or 0, 1, 2...
        const label = String.fromCharCode(65 + (id % 26)) + (id >= 26 ? Math.floor(id / 26) : '');
        this.nodes.push({ id, x, y, label });
        this.draw();
        return id;
    }

    deleteNode(id) {
        this.nodes = this.nodes.filter(n => n.id !== id);
        this.edges = this.edges.filter(e => e.source !== id && e.target !== id);
        this.draw();
    }

    addEdge(sourceId, targetId, weight = 1) {
        // Prevent duplicate edges
        const exists = this.edges.some(e =>
            (e.source === sourceId && e.target === targetId) ||
            (!this.isDirected && e.source === targetId && e.target === sourceId)
        );
        if (!exists && sourceId !== targetId) {
            this.edges.push({ source: sourceId, target: targetId, weight });
        }
        this.draw();
    }

    clear() {
        this.nodes = [];
        this.edges = [];
        this.nodeIdCounter = 0;
        this.draw();
    }

    getAdjacencyList() {
        const adj = {};
        this.nodes.forEach(n => adj[n.id] = []);
        this.edges.forEach(e => {
            adj[e.source].push({ node: e.target, weight: e.weight });
            if (!this.isDirected) {
                adj[e.target].push({ node: e.source, weight: e.weight });
            }
        });
        return adj;
    }

    getNode(id) {
        return this.nodes.find(n => n.id === id);
    }

    // --- Visualization ---

    draw(snapshot = null) {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw Edges
        this.edges.forEach(edge => {
            const source = this.getNode(edge.source);
            const target = this.getNode(edge.target);
            if (source && target) {
                this.drawEdge(source, target, edge.weight, snapshot);
            }
        });

        // Draw Nodes
        this.nodes.forEach(node => {
            this.drawNode(node, snapshot);
        });
    }

    drawEdge(source, target, weight, snapshot) {
        this.ctx.beginPath();
        this.ctx.moveTo(source.x, source.y);
        this.ctx.lineTo(target.x, target.y);

        // Style based on snapshot
        let color = '#555'; // Default edge color
        let lineWidth = 2;

        if (snapshot) {
            // Highlight path
            if (snapshot.pathEdges && snapshot.pathEdges.some(e =>
                (e.source === source.id && e.target === target.id) ||
                (!this.isDirected && e.source === target.id && e.target === source.id)
            )) {
                color = '#FFD700'; // Gold for final path
                lineWidth = 4;
            }
        }

        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = lineWidth;
        this.ctx.stroke();

        // Draw Weight (if needed for Dijkstra)
        // Midpoint
        const midX = (source.x + target.x) / 2;
        const midY = (source.y + target.y) / 2;

        // Draw background for weight
        this.ctx.fillStyle = '#1e1e1e';
        this.ctx.beginPath();
        this.ctx.arc(midX, midY, 8, 0, 2 * Math.PI);
        this.ctx.fill();

        this.ctx.fillStyle = '#aaa';
        this.ctx.font = '10px Inter';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(weight, midX, midY);
    }

    drawNode(node, snapshot) {
        this.ctx.beginPath();
        this.ctx.arc(node.x, node.y, 20, 0, 2 * Math.PI);

        // Default Style
        let fillStyle = '#2a2a2a';
        let strokeStyle = '#00d4ff'; // Neon Blue
        let lineWidth = 2;

        // Snapshot Logic
        if (snapshot) {
            if (snapshot.currentNode === node.id) {
                fillStyle = '#FFFF00'; // Yellow current
                strokeStyle = '#FFA500';
            } else if (snapshot.path && snapshot.path.includes(node.id)) {
                fillStyle = '#FFD700'; // Gold final path
            } else if (snapshot.visited.includes(node.id)) {
                fillStyle = '#0000FF'; // Visited Blue
            } else if (snapshot.frontier && snapshot.frontier.some(f => f === node.id || f.id === node.id)) {
                fillStyle = '#FF00FF'; // Frontier Magenta
            }
        }

        // Special Nodes Override
        if (window.startNodeId === node.id) {
            strokeStyle = '#00FF00'; // Green Start
            lineWidth = 4;
        } else if (window.targetNodeId === node.id) {
            strokeStyle = '#FF0000'; // Red Target
            lineWidth = 4;
        }

        this.ctx.fillStyle = fillStyle;
        this.ctx.fill();
        this.ctx.strokeStyle = strokeStyle;
        this.ctx.lineWidth = lineWidth;
        this.ctx.stroke();

        // Label
        this.ctx.fillStyle = '#fff';
        this.ctx.font = 'bold 14px Inter';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(node.label, node.x, node.y);

        // Distance Label (for Dijkstra)
        if (snapshot && snapshot.distances && snapshot.distances[node.id] !== Infinity && snapshot.distances[node.id] !== undefined) {
            this.ctx.fillStyle = '#00FF00';
            this.ctx.font = '10px monospace';
            this.ctx.fillText(`d:${snapshot.distances[node.id]}`, node.x, node.y - 28);
        }
    }

    // --- Interaction Helpers ---
    getNodeAt(x, y) {
        return this.nodes.find(n => {
            const dx = n.x - x;
            const dy = n.y - y;
            return Math.sqrt(dx * dx + dy * dy) < 25; // Hit radius
        });
    }
}
