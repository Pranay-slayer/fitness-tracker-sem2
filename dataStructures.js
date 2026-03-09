(function () {
  class LinkedListNode {
    constructor(value) {
      this.value = value;
      this.next = null;
    }
  }

  class LinkedList {
    // Linked list stores nodes sequentially, with each node pointing to the next one.
    constructor() {
      this.head = null;
      this.tail = null;
    }
    append(value) {
      const node = new LinkedListNode(value);
      if (!this.head) {
        this.head = this.tail = node;
        return;
      }
      this.tail.next = node;
      this.tail = node;
    }
    clear() {
      this.head = null;
      this.tail = null;
    }
    toArray() {
      const output = [];
      let current = this.head;
      while (current) {
        output.push(current.value);
        current = current.next;
      }
      return output;
    }
  }

  class Stack {
    // Stack is LIFO: the last pushed item is the first item popped.
    constructor() {
      this.items = [];
    }
    push(item) { this.items.push(item); }
    pop() { return this.items.pop(); }
    size() { return this.items.length; }
  }

  class Queue {
    // Queue is FIFO: the first enqueued item is the first dequeued item.
    constructor() {
      this.items = [];
    }
    enqueue(item) { this.items.push(item); }
    dequeue() { return this.items.shift(); }
    clear() { this.items = []; }
    toArray() { return [...this.items]; }
  }

  class HashTableChaining {
    // Hash function converts a string key to an array index by summing character codes and using modulo table size.
    constructor(size) {
      this.table = Array.from({ length: size }, () => []);
    }
    hash(key) {
      return [...key].reduce((sum, char) => sum + char.charCodeAt(0), 0) % this.table.length;
    }
    set(key, value) {
      const index = this.hash(key);
      this.table[index].push([key, value]);
    }
  }

  class HashTableOpenAddressing {
    // Open addressing resolves collisions by probing forward until an empty slot is found.
    constructor(size) {
      this.table = Array(size).fill(null);
    }
    hash(key) {
      return [...key].reduce((sum, char) => sum + char.charCodeAt(0), 0) % this.table.length;
    }
    set(key, value) {
      let index = this.hash(key);
      while (this.table[index] !== null) index = (index + 1) % this.table.length;
      this.table[index] = [key, value];
    }
  }

  class MaxHeap {
    // Binary heap maintains the largest priority at the root for fast extraction of highest-priority workouts.
    constructor() {
      this.heap = [];
    }
    insert(value, priority) {
      this.heap.push({ value, priority });
      this.bubbleUp();
    }
    bubbleUp() {
      let index = this.heap.length - 1;
      while (index > 0) {
        const parent = Math.floor((index - 1) / 2);
        if (this.heap[parent].priority >= this.heap[index].priority) break;
        [this.heap[parent], this.heap[index]] = [this.heap[index], this.heap[parent]];
        index = parent;
      }
    }
    extractMax() {
      if (!this.heap.length) return null;
      const max = this.heap[0];
      const end = this.heap.pop();
      if (this.heap.length) {
        this.heap[0] = end;
        this.sinkDown(0);
      }
      return max;
    }
    sinkDown(index) {
      const length = this.heap.length;
      while (true) {
        const left = index * 2 + 1;
        const right = index * 2 + 2;
        let largest = index;
        if (left < length && this.heap[left].priority > this.heap[largest].priority) largest = left;
        if (right < length && this.heap[right].priority > this.heap[largest].priority) largest = right;
        if (largest === index) break;
        [this.heap[index], this.heap[largest]] = [this.heap[largest], this.heap[index]];
        index = largest;
      }
    }
    size() { return this.heap.length; }
  }

  window.FitnessStructures = {
    LinkedList,
    Stack,
    Queue,
    HashTableChaining,
    HashTableOpenAddressing,
    MaxHeap
  };
})();
