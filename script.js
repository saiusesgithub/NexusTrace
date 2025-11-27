/**
 * Main Application Logic
 */

document.addEventListener('DOMContentLoaded', () => {
    // --- Initialization ---
    const graph = new Graph('graph-canvas');
    const debuggerEngine = new Debugger(graph, updateDebuggerUI);

    // Global State
    window.startNodeId = null;
    window.targetNodeId = null;
    let currentTool = 'node'; // node, edge, start, target, delete
    let edgeSource = null;

    // --- DOM Elements ---
    const btnRun = document.getElementById('btn-run');
    const btnReset = document.getElementById('btn-reset');
    const btnClear = document.getElementById('btn-clear');
    const algoSelect = document.getElementById('algorithm-select');
    const statusBar = document.getElementById('status-bar');

    // Tools
    const tools = {
        'btn-draw-node': 'node',
        'btn-draw-edge': 'edge',
        'btn-set-start': 'start',
        'btn-set-target': 'target',
        'btn-delete': 'delete'
    };

    // Playback
    const slider = document.getElementById('timeline-slider');
    const btnPrev = document.getElementById('btn-prev');
    const btnNext = document.getElementById('btn-next');
    const btnPlay = document.getElementById('btn-play');
    const speedSlider = document.getElementById('speed-slider');
    const speedVal = document.getElementById('speed-val');
    const stepLabel = document.getElementById('current-step-label');
    const totalLabel = document.getElementById('total-steps-label');

    // Debugger UI
    const snapshotDesc = document.getElementById('snapshot-desc');
    const dsFrontier = document.getElementById('ds-frontier');
    const dsVisited = document.getElementById('ds-visited');
    const pseudocodeDisplay = document.getElementById('pseudocode-display');

    // --- Event Listeners: Tools ---
    Object.keys(tools).forEach(id => {
        document.getElementById(id).addEventListener('click', (e) => {
            // Reset active class
            Object.keys(tools).forEach(k => document.getElementById(k).classList.remove('active'));
            e.target.classList.add('active');
            currentTool = tools[id];
            edgeSource = null; // Reset edge drawing
            statusBar.textContent = `Tool: ${currentTool.toUpperCase()}`;
        });
    });

    // --- Event Listeners: Canvas Interaction ---
    const canvas = document.getElementById('graph-canvas');
    let isDragging = false;
    let dragNode = null;

    canvas.addEventListener('mousedown', (e) => {
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const clickedNode = graph.getNodeAt(x, y);

        if (currentTool === 'node' && !clickedNode) {
            graph.addNode(x, y);
        } else if (clickedNode) {
            if (currentTool === 'delete') {
                graph.deleteNode(clickedNode.id);
                if (window.startNodeId === clickedNode.id) window.startNodeId = null;
                if (window.targetNodeId === clickedNode.id) window.targetNodeId = null;
            } else if (currentTool === 'start') {
                window.startNodeId = clickedNode.id;
                graph.draw();
            } else if (currentTool === 'target') {
                window.targetNodeId = clickedNode.id;
                graph.draw();
            } else if (currentTool === 'edge') {
                if (!edgeSource) {
                    edgeSource = clickedNode;
                    statusBar.textContent = `Select target node...`;
                } else {
                    // Ask for weight if Dijkstra
                    let weight = 1;
                    if (algoSelect.value === 'dijkstra') {
                        const w = prompt("Enter edge weight:", "1");
                        weight = parseInt(w) || 1;
                    }
                    graph.addEdge(edgeSource.id, clickedNode.id, weight);
                    edgeSource = null;
                    statusBar.textContent = `Tool: EDGE`;
                }
            } else {
                // Default: Drag
                isDragging = true;
                dragNode = clickedNode;
            }
        }
    });

    canvas.addEventListener('mousemove', (e) => {
        if (isDragging && dragNode) {
            const rect = canvas.getBoundingClientRect();
            dragNode.x = e.clientX - rect.left;
            dragNode.y = e.clientY - rect.top;
            graph.draw();
        }
    });

    canvas.addEventListener('mouseup', () => {
        isDragging = false;
        dragNode = null;
    });

    // --- Event Listeners: Controls ---
    btnClear.addEventListener('click', () => {
        graph.clear();
        window.startNodeId = null;
        window.targetNodeId = null;
        debuggerEngine.snapshots = [];
        updateDebuggerUI(null);
    });

    btnRun.addEventListener('click', () => {
        if (window.startNodeId === null) {
            alert("Please set a START node.");
            return;
        }

        // For BFS/DFS target is optional but good to have.
        // For Dijkstra target is optional (calculates all).

        const algo = algoSelect.value;
        let snapshots = [];

        // Set Pseudocode
        setPseudocode(algo);

        if (algo === 'bfs') {
            snapshots = Algorithms.bfs(graph, window.startNodeId, window.targetNodeId);
        } else if (algo === 'dfs') {
            snapshots = Algorithms.dfs(graph, window.startNodeId, window.targetNodeId);
        } else if (algo === 'dijkstra') {
            snapshots = Algorithms.dijkstra(graph, window.startNodeId, window.targetNodeId);
        }

        if (snapshots.length > 0) {
            debuggerEngine.loadReplay(snapshots);
            slider.max = snapshots.length - 1;
            slider.disabled = false;
            totalLabel.textContent = `/ ${snapshots.length - 1}`;
            statusBar.textContent = "Algorithm Finished. Use controls to replay.";
            debuggerEngine.play(); // Auto-play
        }
    });

    btnReset.addEventListener('click', () => {
        debuggerEngine.pause();
        debuggerEngine.goToStep(0);
    });

    // --- Playback Controls ---
    btnPlay.addEventListener('click', () => {
        if (debuggerEngine.isPlaying) {
            debuggerEngine.pause();
            btnPlay.textContent = "⏯";
        } else {
            debuggerEngine.play();
            btnPlay.textContent = "⏸"; // Pause icon
        }
    });

    btnNext.addEventListener('click', () => debuggerEngine.stepForward());
    btnPrev.addEventListener('click', () => debuggerEngine.stepBackward());

    slider.addEventListener('input', (e) => {
        debuggerEngine.pause();
        debuggerEngine.goToStep(parseInt(e.target.value));
    });

    speedSlider.addEventListener('input', (e) => {
        const val = e.target.value;
        speedVal.textContent = `${val}ms`;
        debuggerEngine.setSpeed(parseInt(val));
    });

    // --- UI Update Callback ---
    function updateDebuggerUI(snapshot, totalSteps) {
        if (!snapshot) {
            snapshotDesc.textContent = "Ready...";
            dsFrontier.textContent = "[]";
            dsVisited.textContent = "[]";
            slider.value = 0;
            stepLabel.textContent = "Step 0";
            return;
        }

        // Update Text Info
        snapshotDesc.textContent = snapshot.description;
        stepLabel.textContent = `Step ${snapshot.stepId}`;
        slider.value = snapshot.stepId;

        // Update DS Views
        // Frontier
        let frontierStr = "[";
        if (snapshot.frontier.length > 0) {
            // Handle different object types in frontier
            frontierStr += snapshot.frontier.map(item => {
                if (typeof item === 'object') return item.id !== undefined ? item.id : JSON.stringify(item);
                return item;
            }).join(", ");
        }
        frontierStr += "]";
        dsFrontier.textContent = frontierStr;

        // Visited
        dsVisited.textContent = `[${snapshot.visited.join(", ")}]`;

        // Highlight Pseudocode
        const lines = document.querySelectorAll('.code-line');
        lines.forEach(l => l.classList.remove('active'));
        const activeLine = document.getElementById(`line-${snapshot.highlightedLine}`);
        if (activeLine) activeLine.classList.add('active');
    }

    // --- Pseudocode Definitions ---
    const pseudocode = {
        bfs: [
            "1. Initialize Queue with Start Node",
            "2. Dequeue Node -> Current",
            "3. If Current == Target: Stop",
            "4. For each unvisited neighbor: Enqueue & Mark Visited",
            "5. Repeat"
        ],
        dfs: [
            "1. Initialize Stack with Start Node",
            "2. Pop Node -> Current. Mark Visited.",
            "3. If Current == Target: Stop",
            "4. Push unvisited neighbors to Stack",
            "5. Repeat"
        ],
        dijkstra: [
            "1. Initialize PQ with (Start, 0)",
            "2. Extract Min -> Current",
            "3. If Current == Target: Stop",
            "4. For each neighbor: Relax Edge (Update Dist)",
            "5. Repeat"
        ]
    };

    function setPseudocode(algo) {
        const lines = pseudocode[algo];
        pseudocodeDisplay.innerHTML = lines.map((text, index) =>
            `<div id="line-${index + 1}" class="code-line">${text}</div>`
        ).join('');
    }

    // Initial Setup
    setPseudocode('bfs');
});
