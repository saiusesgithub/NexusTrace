/**
 * Custom Stack Implementation
 * Used for Depth-First Search (DFS)
 */
class Stack {
    constructor() {
        this.items = [];
    }

    // Push element onto stack
    push(element) {
        this.items.push(element);
    }

    // Pop element from stack
    pop() {
        if (this.isEmpty()) return "Underflow";
        return this.items.pop();
    }

    // View top element
    peek() {
        if (this.isEmpty()) return "No elements in Stack";
        return this.items[this.items.length - 1];
    }

    // Check if empty
    isEmpty() {
        return this.items.length === 0;
    }

    // Get all items (for visualization)
    toArray() {
        return [...this.items]; // Return copy
    }

    // Clear stack
    clear() {
        this.items = [];
    }
}
