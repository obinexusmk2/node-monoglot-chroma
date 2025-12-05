/**
 * Represents a node in the Huffman tree used for image compression.
 * Each node contains RGB color components and frequency information.
 */
export class HuffmanNode {
    /** Left child node */
    public left: HuffmanNode | null = null;
    
    /** Right child node */
    public right: HuffmanNode | null = null;
    
    /** Height of the node for AVL balancing */
    public height: number = 1;
  
    /**
     * Creates a new Huffman node.
     * 
     * @param r Red color component (0-255)
     * @param g Green color component (0-255)
     * @param b Blue color component (0-255)
     * @param frequency Frequency count for this color
     */
    constructor(
      public r: number,
      public g: number,
      public b: number,
      public frequency: number
    ) {}
  
    /**
     * Checks if this node is a leaf node (has no children).
     * 
     * @returns True if the node is a leaf, false otherwise
     */
    public isLeaf(): boolean {
      return this.left === null && this.right === null;
    }
  
    /**
     * Creates a deep copy of this node.
     * 
     * @returns A new HuffmanNode with the same properties
     */
    public clone(): HuffmanNode {
      const cloned = new HuffmanNode(this.r, this.g, this.b, this.frequency);
      cloned.height = this.height;
      
      if (this.left) {
        cloned.left = this.left.clone();
      }
      
      if (this.right) {
        cloned.right = this.right.clone();
      }
      
      return cloned;
    }
  }
  
  /**
   * Functions for manipulating and operating on Huffman nodes.
   */
  export class NodeFunctions {
    /**
     * Compares two Huffman nodes based on frequency and RGB values.
     * 
     * @param a First node to compare
     * @param b Second node to compare
     * @returns -1 if a < b, 0 if a == b, 1 if a > b
     */
    public static compare(a: HuffmanNode | null, b: HuffmanNode | null): number {
      if (a === null && b === null) return 0;
      if (a === null) return -1;
      if (b === null) return 1;
  
      // Primary comparison based on frequency
      if (a.frequency < b.frequency) return -1;
      if (a.frequency > b.frequency) return 1;
  
      // Secondary comparison based on RGB values for consistent ordering
      if (a.r !== b.r) return a.r - b.r;
      if (a.g !== b.g) return a.g - b.g;
      return a.b - b.b;
    }
  
    /**
     * Gets the height of a node (with null check).
     * 
     * @param node The node to check
     * @returns The height of the node, or 0 if node is null
     */
    public static getHeight(node: HuffmanNode | null): number {
      return node ? node.height : 0;
    }
  
    /**
     * Calculates the balance factor of a node for AVL balancing.
     * 
     * @param node The node to calculate balance for
     * @returns The balance factor (left height - right height)
     */
    public static getBalance(node: HuffmanNode | null): number {
      if (!node) return 0;
      return this.getHeight(node.left) - this.getHeight(node.right);
    }
  
    /**
     * Performs a right rotation on the subtree rooted at y.
     * 
     * @param y The root of the subtree to rotate
     * @returns The new root after rotation
     */
    public static rightRotate(y: HuffmanNode): HuffmanNode {
      const x = y.left as HuffmanNode;
      const T2 = x.right;
  
      // Perform rotation
      x.right = y;
      y.left = T2;
  
      // Update heights
      y.height = 1 + Math.max(this.getHeight(y.left), this.getHeight(y.right));
      x.height = 1 + Math.max(this.getHeight(x.left), this.getHeight(x.right));
  
      // Return new root
      return x;
    }
  
    /**
     * Performs a left rotation on the subtree rooted at x.
     * 
     * @param x The root of the subtree to rotate
     * @returns The new root after rotation
     */
    public static leftRotate(x: HuffmanNode): HuffmanNode {
      const y = x.right as HuffmanNode;
      const T2 = y.left;
  
      // Perform rotation
      y.left = x;
      x.right = T2;
  
      // Update heights
      x.height = 1 + Math.max(this.getHeight(x.left), this.getHeight(x.right));
      y.height = 1 + Math.max(this.getHeight(y.left), this.getHeight(y.right));
  
      // Return new root
      return y;
    }
  
    /**
     * Finds the node with minimum frequency in a tree.
     * 
     * @param node The root node to start search from
     * @returns The node with minimum frequency
     */
    public static findMin(node: HuffmanNode): HuffmanNode {
      let current = node;
      while (current.left !== null) {
        current = current.left;
      }
      return current;
    }
  
    /**
     * Inserts a node into the AVL tree while maintaining balance.
     * 
     * @param root The root of the tree
     * @param newNode The node to insert
     * @returns The new root after insertion
     */
    public static insert(root: HuffmanNode | null, newNode: HuffmanNode): HuffmanNode {
      // Base case: empty tree or reached a leaf
      if (!root) {
        return newNode;
      }
  
      // Perform standard BST insertion
      if (this.compare(newNode, root) < 0) {
        root.left = this.insert(root.left, newNode);
      } else {
        root.right = this.insert(root.right, newNode);
      }
  
      // Update height of current node
      root.height = 1 + Math.max(this.getHeight(root.left), this.getHeight(root.right));
  
      // Get balance factor to check if node became unbalanced
      const balance = this.getBalance(root);
  
      // Left-Left Case
      if (balance > 1 && this.compare(newNode, root.left) < 0) {
        return this.rightRotate(root);
      }
  
      // Right-Right Case
      if (balance < -1 && this.compare(newNode, root.right) > 0) {
        return this.leftRotate(root);
      }
  
      // Left-Right Case
      if (balance > 1 && this.compare(newNode, root.left) > 0) {
        root.left = this.leftRotate(root.left as HuffmanNode);
        return this.rightRotate(root);
      }
  
      // Right-Left Case
      if (balance < -1 && this.compare(newNode, root.right) < 0) {
        root.right = this.rightRotate(root.right as HuffmanNode);
        return this.leftRotate(root);
      }
  
      // Return unchanged node pointer
      return root;
    }
  
    /**
     * Deletes a node from the AVL tree.
     * 
     * @param root The root of the tree
     * @param nodeToDelete The node to delete
     * @returns The new root after deletion
     */
    public static delete(root: HuffmanNode | null, nodeToDelete: HuffmanNode): HuffmanNode | null {
      // Base case
      if (!root) {
        return root;
      }
  
      // Perform standard BST delete
      if (this.compare(nodeToDelete, root) < 0) {
        root.left = this.delete(root.left, nodeToDelete);
      } else if (this.compare(nodeToDelete, root) > 0) {
        root.right = this.delete(root.right, nodeToDelete);
      } else {
        // Node with only one child or no child
        if (!root.left || !root.right) {
          const temp = root.left || root.right;
          if (!temp) {
            // No child case
            root = null;
          } else {
            // One child case
            root.r = temp.r;
            root.g = temp.g;
            root.b = temp.b;
            root.frequency = temp.frequency;
            root.left = temp.left;
            root.right = temp.right;
            root.height = temp.height;
          }
        } else {
          // Node with two children
          const temp = this.findMin(root.right);
          root.r = temp.r;
          root.g = temp.g;
          root.b = temp.b;
          root.frequency = temp.frequency;
          root.right = this.delete(root.right, temp);
        }
      }
  
      // If the tree had only one node then return
      if (!root) {
        return null;
      }
  
      // Update height of the current node
      root.height = 1 + Math.max(this.getHeight(root.left), this.getHeight(root.right));
  
      // Get balance factor
      const balance = this.getBalance(root);
  
      // Balance the tree if needed
      if (balance > 1 && this.getBalance(root.left) >= 0) {
        return this.rightRotate(root);
      }
  
      if (balance > 1 && this.getBalance(root.left) < 0) {
        root.left = this.leftRotate(root.left as HuffmanNode);
        return this.rightRotate(root);
      }
  
      if (balance < -1 && this.getBalance(root.right) <= 0) {
        return this.leftRotate(root);
      }
  
      if (balance < -1 && this.getBalance(root.right) > 0) {
        root.right = this.rightRotate(root.right as HuffmanNode);
        return this.leftRotate(root);
      }
  
      return root;
    }
  
    /**
     * Prints the Huffman tree for debugging purposes.
     * 
     * @param root The root node of the tree
     * @param level The current level for indentation
     */
    public static printTree(root: HuffmanNode | null, level: number = 0): void {
      if (!root) return;
  
      // Print right subtree
      this.printTree(root.right, level + 1);
  
      // Print current node
      let indent = '';
      for (let i = 0; i < level; i++) {
        indent += '    ';
      }
      console.log(`${indent}(${root.r},${root.g},${root.b}):${root.frequency}`);
  
      // Print left subtree
      this.printTree(root.left, level + 1);
    }
  }