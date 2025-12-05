import { Node } from "../nodes/Node";

/**
 * AVL Tree implementation inspired by the Huffman tree structure in Chroma library
 * 
 * Maintains balance using AVL rotations, similar to the Huffman tree implementation
 */
export class AVLTree<T> {
  private root: Node<T> | null = null;

  /**
   * Get the height of a node
   */
  private getHeight(node: Node<T> | null): number {
    return node ? node.height : 0;
  }

  /**
   * Get the balance factor of a node
   */
  private getBalance(node: Node<T> | null): number {
    return node ? this.getHeight(node.left) - this.getHeight(node.right) : 0;
  }

  /**
   * Perform a right rotation on the given node
   */
  private rightRotate(y: Node<T>): Node<T> {
    const x = y.left as Node<T>;
    const T2 = x.right;

    // Perform rotation
    x.right = y;
    y.left = T2;

    // Update heights
    y.height = Math.max(this.getHeight(y.left), this.getHeight(y.right)) + 1;
    x.height = Math.max(this.getHeight(x.left), this.getHeight(x.right)) + 1;

    // Return new root
    return x;
  }

  /**
   * Perform a left rotation on the given node
   */
  private leftRotate(x: Node<T>): Node<T> {
    const y = x.right as Node<T>;
    const T2 = y.left;

    // Perform rotation
    y.left = x;
    x.right = T2;

    // Update heights
    x.height = Math.max(this.getHeight(x.left), this.getHeight(x.right)) + 1;
    y.height = Math.max(this.getHeight(y.left), this.getHeight(y.right)) + 1;

    // Return new root
    return y;
  }

  /**
   * Insert a new key-value pair into the tree
   */
  insert(key: number, value: T): void {
    this.root = this.insertNode(this.root, new Node(key, value));
  }

  /**
   * Insert a node into the tree
   */
  private insertNode(node: Node<T> | null, newNode: Node<T>): Node<T> {
    // Perform standard BST insertion
    if (node === null) {
      return newNode;
    }

    if (newNode.key < node.key) {
      node.left = this.insertNode(node.left, newNode);
    } else if (newNode.key > node.key) {
      node.right = this.insertNode(node.right, newNode);
    } else {
      // Equal keys not allowed
      node.value = newNode.value;
      return node;
    }

    // Update height of current node
    node.height = Math.max(this.getHeight(node.left), this.getHeight(node.right)) + 1;

    // Get the balance factor and balance if needed
    const balance = this.getBalance(node);

    // Left Left Case
    if (balance > 1 && newNode.key < (node.left as Node<T>).key) {
      return this.rightRotate(node);
    }

    // Right Right Case
    if (balance < -1 && newNode.key > (node.right as Node<T>).key) {
      return this.leftRotate(node);
    }

    // Left Right Case
    if (balance > 1 && newNode.key > (node.left as Node<T>).key) {
      node.left = this.leftRotate(node.left as Node<T>);
      return this.rightRotate(node);
    }

    // Right Left Case
    if (balance < -1 && newNode.key < (node.right as Node<T>).key) {
      node.right = this.rightRotate(node.right as Node<T>);
      return this.leftRotate(node);
    }

    // Return unchanged node
    return node;
  }

  /**
   * Find a value in the tree
   */
  find(key: number): T | null {
    const node = this.findNode(this.root, key);
    return node ? node.value : null;
  }

  /**
   * Find a node in the tree
   */
  private findNode(node: Node<T> | null, key: number): Node<T> | null {
    if (node === null) {
      return null;
    }

    if (key < node.key) {
      return this.findNode(node.left, key);
    } else if (key > node.key) {
      return this.findNode(node.right, key);
    } else {
      return node;
    }
  }

  /**
   * Get the in-order traversal of the tree
   */
  inOrder(): T[] {
    const result: T[] = [];
    this.inOrderTraversal(this.root, result);
    return result;
  }

  /**
   * In-order traversal helper
   */
  private inOrderTraversal(node: Node<T> | null, result: T[]): void {
    if (node !== null) {
      this.inOrderTraversal(node.left, result);
      result.push(node.value);
      this.inOrderTraversal(node.right, result);
    }
  }

  /**
   * Calculate the depth of the tree
   */
  depth(): number {
    return this.calculateDepth(this.root);
  }

  /**
   * Calculate depth helper
   */
  private calculateDepth(node: Node<T> | null): number {
    if (node === null) {
      return 0;
    }
    return Math.max(this.calculateDepth(node.left), this.calculateDepth(node.right)) + 1;
  }
}

export default AVLTree;
