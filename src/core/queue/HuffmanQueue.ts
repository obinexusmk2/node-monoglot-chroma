import { HuffmanNode, NodeFunctions } from '../nodes/HuffmanNode';

/**
 * A priority queue implementation for Huffman encoding.
 * Implements a min-heap where nodes with lower frequencies have higher priority.
 */
export class HuffmanQueue {
  /** Array of node pointers forming the heap */
  public nodes: HuffmanNode[] = [];
  
  /** Maximum capacity of the queue */
  public _capacity: number;
  
  /**
   * Creates a new priority queue with specified initial capacity.
   * 
   * @param initialCapacity Starting size of the queue
   */
  constructor(initialCapacity: number) {
    this._capacity = initialCapacity;
  }

  /**
   * Gets the current number of nodes in the queue.
   */
  public get size(): number {
    return this.nodes.length;
  }

  /**
   * Gets the maximum capacity of the queue.
   */
  public get capacity(): number {
    return this._capacity;
  }

  /**
   * Sets the maximum capacity of the queue.
   */
  public set capacity(value: number) {
    this._capacity = value;
  }

  /**
   * Checks if the queue is empty.
   * 
   * @returns True if the queue is empty, false otherwise
   */
  public isEmpty(): boolean {
    return this.nodes.length === 0;
  }

  /**
   * Swaps two nodes in the heap.
   * 
   * @param i Index of first node
   * @param j Index of second node
   */
  public swap(i: number, j: number): void {
    const temp = this.nodes[i];
    this.nodes[i] = this.nodes[j];
    this.nodes[j] = temp;
  }

  /**
   * Maintains the min-heap property by bubbling a node up.
   * 
   * @param index Index of the node to bubble up
   */
  public heapifyUp(index: number): void {
    let current = index;
    let parent = Math.floor((current - 1) / 2);
    
    while (current > 0 && this.nodes[current].frequency < this.nodes[parent].frequency) {
      this.swap(current, parent);
      current = parent;
      parent = Math.floor((current - 1) / 2);
    }
  }

  /**
   * Maintains the min-heap property by sinking a node down.
   * 
   * @param index Index of the node to sink down
   */
  public heapifyDown(index: number): void {
    let smallest = index;
    const left = 2 * index + 1;
    const right = 2 * index + 2;
    const size = this.nodes.length;

    if (left < size && this.nodes[left].frequency < this.nodes[smallest].frequency) {
      smallest = left;
    }

    if (right < size && this.nodes[right].frequency < this.nodes[smallest].frequency) {
      smallest = right;
    }

    if (smallest !== index) {
      this.swap(index, smallest);
      this.heapifyDown(smallest);
    }
  }

  /**
   * Inserts a node into the priority queue.
   * 
   * @param node The node to insert
   * @returns True if insertion was successful, false otherwise
   */
  public push(node: HuffmanNode): boolean {
    if (this.nodes.length === this._capacity) {
      // Double capacity if full
      this._capacity *= 2;
    }

    // Add the node to the end of the heap
    this.nodes.push(node);
    
    // Restore the heap property
    this.heapifyUp(this.nodes.length - 1);
    
    return true;
  }

  /**
   * Removes and returns the highest priority (lowest frequency) node.
   * 
   * @returns The highest priority node, or null if queue is empty
   */
  public pop(): HuffmanNode | null {
    if (this.isEmpty()) {
      return null;
    }

    const top = this.nodes[0];
    const last = this.nodes.pop()!;
    
    if (this.nodes.length > 0) {
      this.nodes[0] = last;
      this.heapifyDown(0);
    }

    return top;
  }

  /**
   * Peeks at the highest priority node without removing it.
   * 
   * @returns The highest priority node, or null if queue is empty
   */
  public peek(): HuffmanNode | null {
    return this.isEmpty() ? null : this.nodes[0];
  }

  /**
   * Clears all nodes from the queue.
   */
  public clear(): void {
    this.nodes = [];
  }
}

/**
 * Functions for operating on Huffman queues.
 */
export class QueueFunctions {
  /**
   * Creates a new Huffman priority queue.
   * 
   * @param initialCapacity Starting size of the queue
   * @returns A new HuffmanQueue instance
   */
  public static create(initialCapacity: number): HuffmanQueue {
    return new HuffmanQueue(initialCapacity);
  }

  /**
   * Inserts a node into the queue.
   * 
   * @param queue The queue to insert into
   * @param node The node to insert
   * @returns True if insertion was successful
   */
  public static push(queue: HuffmanQueue, node: HuffmanNode): boolean {
    return queue.push(node);
  }

  /**
   * Removes and returns the highest priority node.
   * 
   * @param queue The queue to remove from
   * @returns The highest priority node, or null if queue is empty
   */
  public static pop(queue: HuffmanQueue): HuffmanNode | null {
    return queue.pop();
  }

  /**
   * Gets the current size of the queue.
   * 
   * @param queue The queue to check
   * @returns The number of nodes in the queue
   */
  public static size(queue: HuffmanQueue): number {
    return queue.size;
  }

  /**
   * Checks if the queue is empty.
   * 
   * @param queue The queue to check
   * @returns True if the queue is empty, false otherwise
   */
  public static isEmpty(queue: HuffmanQueue): boolean {
    return queue.isEmpty();
  }
}
