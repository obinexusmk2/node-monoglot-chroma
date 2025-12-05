export interface NodeData<T> {
  key: number;
  value: T;
}

/**
 * Base Node class inspired by Huffman nodes in the Chroma library
 * 
 * Serves as a fundamental building block for tree structures
 */
export class Node<T> {
  public key: number;
  public value: T;
  public height: number;
  public left: Node<T> | null;
  public right: Node<T> | null;

  constructor(key: number, value: T) {
    this.key = key;
    this.value = value;
    this.height = 1;
    this.left = null;
    this.right = null;
  }

  /**
   * Compare this node with another node
   * @param other The node to compare with
   * @returns Negative if this < other, 0 if equal, positive if this > other
   */
  compare(other: Node<T>): number {
    return this.key - other.key;
  }
}

export default Node;
