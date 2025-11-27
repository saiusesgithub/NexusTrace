/**
 * Time-Travel Debugger Engine
 * Manages playback, stepping, and UI updates based on snapshots.
 */
class Debugger {
    constructor(graph, updateUI) {
        this.graph = graph;
        this.updateUI = updateUI; // Callback to update DOM elements (pseudocode, DS view)
        this.snapshots = [];
        this.currentStep = 0;
        this.isPlaying = false;
        this.playbackSpeed = 500; // ms
        this.timer = null;
    }

    loadReplay(snapshots) {
        this.snapshots = snapshots;
        this.currentStep = 0;
        this.pause();
        this.applySnapshot(0);
    }

    applySnapshot(index) {
        if (index < 0 || index >= this.snapshots.length) return;

        this.currentStep = index;
        const snapshot = this.snapshots[index];

        // Update Graph Visuals
        this.graph.draw(snapshot);

        // Update UI Panels (Pseudocode, DS, Stats)
        this.updateUI(snapshot, this.snapshots.length);
    }

    stepForward() {
        if (this.currentStep < this.snapshots.length - 1) {
            this.applySnapshot(this.currentStep + 1);
        } else {
            this.pause(); // Stop if at end
        }
    }

    stepBackward() {
        if (this.currentStep > 0) {
            this.applySnapshot(this.currentStep - 1);
        }
    }

    goToStep(index) {
        this.applySnapshot(index);
    }

    play() {
        if (this.isPlaying) return;
        this.isPlaying = true;
        this.loop();
    }

    pause() {
        this.isPlaying = false;
        clearTimeout(this.timer);
    }

    loop() {
        if (!this.isPlaying) return;

        if (this.currentStep < this.snapshots.length - 1) {
            this.stepForward();
            this.timer = setTimeout(() => this.loop(), this.playbackSpeed);
        } else {
            this.pause();
        }
    }

    setSpeed(ms) {
        this.playbackSpeed = ms;
    }
}
