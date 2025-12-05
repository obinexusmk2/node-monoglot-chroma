import { Node } from "../nodes/Node";

/**
 * Priority Queue implementation inspired by the Huffman Queue in Chroma library
 * 
 * Implements a min-heap priority queue where items with lower priority values
 * have higher priority.
 */
export class PriorityQueue<T> {
  private nodes: Node<T>[];
  private size: number;
  private capacity: number;

  constructor(initialCapacity: number = 10) {
    this.nodes = new Array(initialCapacity);
    this.size = 0;
    this.capacity = initialCapacity;
  }

  /**
   * Helper function to swap two nodes in the heap
   */
  private swap(i: number, j: number): void {
    const temp = this.nodes[i];
    this.nodes[i] = this.nodes[j];
    this.nodes[j] = temp;
  }

  /**
   * Heapify up to maintain heap property after insertion
   */
  private heapifyUp(index: number): void {
    let current = index;
    let parent = Math.floor((current - 1) / 2);

    while (current > 0 && this.nodes[current].key < this.nodes[parent].key) {
      this.swap(current, parent);
      current = parent;
      parent = Math.floor((current - 1) / 2);
    }
  }

  /**
   * Heapify down to maintain heap property after removal
   */
  private heapifyDown(index: number): void {
    let smallest = index;
    const left = 2 * index + 1;
    const right = 2 * index + 2;

    if (left < this.size && this.nodes[left].key < this.nodes[smallest].key) {
      smallest = left;
    }

    if (right < this.size && this.nodes[right].key < this.nodes[smallest].key) {
      smallest = right;
    }

    if (smallest !== index) {
      this.swap(index, smallest);
      this.heapifyDown(smallest);
    }
  }

  /**
   * Push a new node into the priority queue
   */
  push(key: number, value: T): boolean {
    // Resize if needed
    if (this.size === this.capacity) {
      const newCapacity = this.capacity * 2;
      const newNodes = new Array(newCapacity);
      
      for (let i = 0; i < this.size; i++) {
        newNodes[i] = this.nodes[i];
      }
      
      this.nodes = newNodes;
      this.capacity = newCapacity;
    }

    // Add the new node and maintain heap property
    const node = new Node(key, value);
    this.nodes[this.size] = node;
    this.heapifyUp(this.size);
    this.size++;

    return true;
  }

  /**
   * Pop the highest priority node from the queue
   */
  pop(): T | null {
    if (this.size === 0) {
      return null;
    }

    const top = this.nodes[0];
    this.nodes[0] = this.nodes[this.size - 1];
    this.size--;
    this.heapifyDown(0);

    return top.value;
  }

  /**
   * Get the size of the queue
   */
  getSize(): number {
    return this.size;
  }

  /**
   * Check if the queue is empty
   */
  isEmpty(): boolean {
    return this.size === 0;
  }

  /**
   * Peek at the highest priority item without removing it
   */
  peek(): T | null {
    return this.size > 0 ? this.nodes[0].value : null;
  }
}

export default PriorityQueue;
