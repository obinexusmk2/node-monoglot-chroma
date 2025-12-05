import { AVLTree } from "../core/tree/AVLTree";
import { DEFAULT_TREE_CAPACITY } from "../constants";

/**
 * Service for managing tree operations
 * Inspired by the Huffman tree management in Chroma library
 */
export class TreeService<T> {
  private tree: AVLTree<T>;
  private statistics: {
    insertions: number;
    lookups: number;
    depth: number;
  };

  constructor() {
    this.tree = new AVLTree<T>();
    this.statistics = {
      insertions: 0,
      lookups: 0,
      depth: 0
    };
  }

  /**
   * Insert a key-value pair into the tree
   */
  public insert(key: number, value: T): void {
    this.tree.insert(key, value);
    this.statistics.insertions++;
    this.statistics.depth = this.tree.depth();
  }

  /**
   * Find a value in the tree by key
   */
  public find(key: number): T | null {
    this.statistics.lookups++;
    return this.tree.find(key);
  }

  /**
   * Get all values in the tree in sorted order
   */
  public getAll(): T[] {
    return this.tree.inOrder();
  }

  /**
   * Get statistics about the tree operations
   */
  public getStatistics(): { insertions: number; lookups: number; depth: number } {
    return { ...this.statistics };
  }

  /**
   * Clear all statistics
   */
  public resetStatistics(): void {
    this.statistics = {
      insertions: 0,
      lookups: 0,
      depth: 0
    };
  }
}
