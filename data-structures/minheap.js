/**
 * Custom Min-Heap Implementation
 * Used for Dijkstra's Algorithm
 */
class MinHeap {
    constructor() {
        this.heap = [];
    }

    // Helper: Get parent index
    getParentIndex(i) {
        return Math.floor((i - 1) / 2);
    }

    // Helper: Get left child index
    getLeftChildIndex(i) {
        return 2 * i + 1;
    }

    // Helper: Get right child index
    getRightChildIndex(i) {
        return 2 * i + 2;
    }

    // Helper: Swap two elements
    swap(i1, i2) {
        [this.heap[i1], this.heap[i2]] = [this.heap[i2], this.heap[i1]];
    }

    // Insert a new node (node format: { id, distance })
    insert(node) {
        this.heap.push(node);
        this.heapifyUp();
    }

    heapifyUp() {
        let index = this.heap.length - 1;
        while (
            this.getParentIndex(index) >= 0 &&
            this.heap[this.getParentIndex(index)].distance > this.heap[index].distance
        ) {
            this.swap(this.getParentIndex(index), index);
            index = this.getParentIndex(index);
        }
    }

    // Remove and return the node with the smallest distance
    extractMin() {
        if (this.isEmpty()) return null;
        if (this.heap.length === 1) return this.heap.pop();

        const min = this.heap[0];
        this.heap[0] = this.heap.pop();
        this.heapifyDown();
        return min;
    }

    heapifyDown() {
        let index = 0;
        while (this.getLeftChildIndex(index) < this.heap.length) {
            let smallerChildIndex = this.getLeftChildIndex(index);
            if (
                this.getRightChildIndex(index) < this.heap.length &&
                this.heap[this.getRightChildIndex(index)].distance < this.heap[smallerChildIndex].distance
            ) {
                smallerChildIndex = this.getRightChildIndex(index);
            }

            if (this.heap[index].distance < this.heap[smallerChildIndex].distance) {
                break;
            } else {
                this.swap(index, smallerChildIndex);
                index = smallerChildIndex;
            }
        }
    }

    isEmpty() {
        return this.heap.length === 0;
    }

    // Get state for visualization
    toArray() {
        return [...this.heap];
    }
}
