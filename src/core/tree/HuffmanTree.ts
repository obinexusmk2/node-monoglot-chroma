import { HuffmanNode, NodeFunctions } from '../nodes/HuffmanNode';
import { HuffmanQueue, QueueFunctions } from '../queue/HuffmanQueue';
import { HuffmanEncoding, EncodingTable, ColorIndexUtils } from './HuffmanEncoding';
import { PixelBuffer } from './PixelBuffer';
import { TreeBalanceInfo } from '../../constants/CompressionTypes';

/**
 * Represents a Huffman tree for image compression.
 */
export class HuffmanTree {
  /** Root node of the Huffman tree */
  public _root: HuffmanNode | null = null;
  
  /** Encoding table for looking up Huffman codes by color */
  public _encodings: EncodingTable = new EncodingTable();
  
  /** Map of color indices to their frequencies */
  public _colorFrequency: Map<number, number> = new Map();
  
  /** Number of unique colors in the image */
  public _numUniqueColors: number = 0;

  /**
   * Gets the root node of the tree.
   */
  public get root(): HuffmanNode | null {
    return this._root;
  }

  /**
   * Sets the root node of the tree.
   */
  public set root(value: HuffmanNode | null) {
    this._root = value;
  }

  /**
   * Gets the encodings table.
   */
  public get encodings(): EncodingTable {
    return this._encodings;
  }

  /**
   * Gets the number of unique colors in the tree.
   */
  public get numUniqueColors(): number {
    return this._numUniqueColors;
  }

  /**
   * Gets the color frequency map.
   */
  public get colorFrequency(): Map<number, number> {
    return this._colorFrequency;
  }

  /**
   * Checks if the tree is empty.
   * 
   * @returns True if the tree is empty
   */
  public isEmpty(): boolean {
    return this._root === null;
  }

  /**
   * Creates a deep copy of this tree.
   * 
   * @returns A new HuffmanTree with the same structure
   */
  public clone(): HuffmanTree {
    const clonedTree = new HuffmanTree();
    
    // Clone the root node if it exists
    if (this._root) {
      clonedTree._root = this._root.clone();
    }
    
    // Clone the color frequency map
    for (const [colorIndex, frequency] of this._colorFrequency.entries()) {
      clonedTree._colorFrequency.set(colorIndex, frequency);
    }
    
    clonedTree._numUniqueColors = this._numUniqueColors;
    
    // Regenerate encodings based on the cloned tree
    if (clonedTree._root) {
      TreeFunctions.generateEncodings(clonedTree);
    }
    
    return clonedTree;
  }
}

/**
 * Functions for operating on Huffman trees.
 */
export class TreeFunctions {
  /**
   * Creates a Huffman tree from a pixel buffer.
   * 
   * @param buffer The source pixel buffer
   * @returns A new Huffman tree
   */
  public static createFromBuffer(buffer: PixelBuffer): HuffmanTree | null {
    if (!buffer) return null;

    const tree = new HuffmanTree();
    
    // Build frequency table
    const frequencyTable = this.buildFrequencyTable(buffer);
    if (!frequencyTable) return null;
    
    tree._colorFrequency = frequencyTable.frequencies;
    tree._numUniqueColors = frequencyTable.uniqueColors;
    
    // Build priority queue
    const queue = this.buildQueue(tree._colorFrequency);
    if (!queue) return null;
    
    // Build the tree
    tree._root = this.buildTree(queue);
    if (!tree._root) return null;
    
    // Generate encodings
    if (!this.generateEncodings(tree)) return null;
    
    return tree;
  }

  /**
   * Builds a frequency table from a pixel buffer.
   * 
   * @param buffer The source pixel buffer
   * @returns Object containing frequencies map and count of unique colors
   */
  public static buildFrequencyTable(buffer: PixelBuffer): { 
    frequencies: Map<number, number>, 
    uniqueColors: number 
  } | null {
    if (!buffer) return null;

    const frequencies = new Map<number, number>();
    let uniqueColors = 0;

    // Count color frequencies
    for (let y = 0; y < buffer.height; y++) {
      for (let x = 0; x < buffer.width; x++) {
        const color = buffer.getColorAt(x, y);
        const colorIndex = ColorIndexUtils.createColorIndex(color.r, color.g, color.b);
        
        if (!frequencies.has(colorIndex)) {
          frequencies.set(colorIndex, 1);
          uniqueColors++;
        } else {
          frequencies.set(colorIndex, frequencies.get(colorIndex)! + 1);
        }
      }
    }

    return { frequencies, uniqueColors };
  }

  /**
   * Builds a priority queue from a frequency map.
   * 
   * @param frequencies Map of color indices to frequencies
   * @returns A new priority queue containing Huffman nodes
   */
  public static buildQueue(frequencies: Map<number, number>): HuffmanQueue | null {
    if (!frequencies || frequencies.size === 0) return null;

    const queue = new HuffmanQueue(frequencies.size);
    
    // Create nodes for each color and add to queue
    for (const [colorIndex, frequency] of frequencies.entries()) {
      const { r, g, b } = ColorIndexUtils.extractColorComponents(colorIndex);
      const node = new HuffmanNode(r, g, b, frequency);
      
      if (!queue.push(node)) {
        return null; // Failed to push node
      }
    }
    
    return queue;
  }

  /**
   * Builds a Huffman tree from a priority queue.
   * 
   * @param queue Priority queue of Huffman nodes
   * @returns The root node of the constructed tree
   */
  public static buildTree(queue: HuffmanQueue): HuffmanNode | null {
    if (!queue || queue.isEmpty()) return null;

    // Continue until there's only one node left (the root)
    while (queue.size > 1) {
      // Extract the two nodes with lowest frequency
      const left = queue.pop();
      const right = queue.pop();
      
      if (!left || !right) {
        return null; // This shouldn't happen if the queue size is > 1
      }
      
      // Create a parent node with combined frequency
      const avgR = Math.floor((left.r + right.r) / 2);
      const avgG = Math.floor((left.g + right.g) / 2);
      const avgB = Math.floor((left.b + right.b) / 2);
      const combinedFreq = left.frequency + right.frequency;
      
      const parent = new HuffmanNode(avgR, avgG, avgB, combinedFreq);
      parent.left = left;
      parent.right = right;
      
      // Add the parent back to the queue
      if (!queue.push(parent)) {
        return null;
      }
    }
    
    // The last node in the queue is the root of the Huffman tree
    return queue.pop();
  }

  /**
   * Generates Huffman encodings for all colors in the tree.
   * 
   * @param tree The Huffman tree
   * @returns True if encodings were successfully generated
   */
  public static generateEncodings(tree: HuffmanTree): boolean {
    if (!tree || !tree.root) return false;

    // Clear any existing encodings
    tree.encodings.clear();
    
    // Start recursion from the root with an empty code
    this.generateEncodingsRecursive(tree.root, 0, 0, tree.encodings);
    
    return true;
  }

  /**
   * Recursive helper for generating encodings.
   * 
   * @param node Current node
   * @param code Current code (bit pattern)
   * @param depth Current depth (code length)
   * @param encodings Table to store the encodings
   */
  public static generateEncodingsRecursive(
    node: HuffmanNode | null, 
    code: number, 
    depth: number, 
    encodings: EncodingTable
  ): void {
    if (!node) return;

    // If we're at a leaf node, store the encoding
    if (node.isLeaf()) {
      const encoding = new HuffmanEncoding(code, depth);
      encodings.setEncoding(node.r, node.g, node.b, encoding);
      return;
    }
    
    // Traverse left (append 0)
    this.generateEncodingsRecursive(node.left, code << 1, depth + 1, encodings);
    
    // Traverse right (append 1)
    this.generateEncodingsRecursive(node.right, (code << 1) | 1, depth + 1, encodings);
  }

  /**
   * Gets the encoding for a specific color.
   * 
   * @param tree The Huffman tree
   * @param r Red component
   * @param g Green component
   * @param b Blue component
   * @param encoding Output parameter to store the encoding
   * @returns True if encoding was found
   */
  public static getEncoding(
    tree: HuffmanTree, 
    r: number, 
    g: number, 
    b: number, 
    encoding: HuffmanEncoding
  ): boolean {
    if (!tree) return false;

    const result = tree.encodings.getEncoding(r, g, b);
    if (!result) return false;
    
    encoding.code = result.code;
    encoding.length = result.length;
    return true;
  }

  /**
   * Decodes a color from its Huffman code.
   * 
   * @param tree The Huffman tree
   * @param code Huffman code to decode
   * @param length Length of the code in bits
   * @returns Object containing RGB components, or null if decoding failed
   */
  public static decodeColor(
    tree: HuffmanTree, 
    code: number, 
    length: number
  ): { r: number, g: number, b: number } | null {
    if (!tree || !tree.root) return null;

    let current = tree.root;
    let bitsRead = 0;
    
    // Traverse the tree following the code bits
    while (bitsRead < length && current) {
      // Stop if we've reached a leaf node
      if (!current.left && !current.right) break;
      
      // Extract the next bit from the code (starting from MSB)
      const bit = (code >> (length - bitsRead - 1)) & 1;
      
      // Move to the left or right child based on the bit
      current = bit ? current.right : current.left;
      bitsRead++;
    }
    
    // Check if we've successfully reached a leaf node
    if (!current || current.left || current.right) {
      return null; // Invalid path or not a leaf
    }
    
    // Return the color from the leaf node
    return {
      r: current.r,
      g: current.g,
      b: current.b
    };
  }

  /**
   * Gets balance information for a node in the tree.
   * 
   * @param node The node to check
   * @returns Balance information
   */
  public static getBalanceInfo(node: HuffmanNode | null): TreeBalanceInfo {
    const info = new TreeBalanceInfo();
    
    if (!node) {
      return info;
    }
    
    const leftHeight = NodeFunctions.getHeight(node.left);
    const rightHeight = NodeFunctions.getHeight(node.right);
    
    info.balance = leftHeight - rightHeight;
    info.depth = 1 + Math.max(leftHeight, rightHeight);
    info.needsRebalance = Math.abs(info.balance) > 1;
    
    return info;
  }

  /**
   * Rebalances a node in the tree if needed.
   * 
   * @param node The node to potentially rebalance
   * @returns The new root of the subtree
   */
  public static rebalanceNode(node: HuffmanNode | null): HuffmanNode | null {
    if (!node) return null;

    const info = this.getBalanceInfo(node);
    
    if (Math.abs(info.balance) > 1) {
      if (info.balance > 1) {
        // Left subtree is higher
        const leftInfo = this.getBalanceInfo(node.left);
        if (leftInfo.balance < 0) {
          // Left-Right case
          node.left = NodeFunctions.leftRotate(node.left as HuffmanNode);
        }
        return NodeFunctions.rightRotate(node);
      } else {
        // Right subtree is higher
        const rightInfo = this.getBalanceInfo(node.right);
        if (rightInfo.balance > 0) {
          // Right-Left case
          node.right = NodeFunctions.rightRotate(node.right as HuffmanNode);
        }
        return NodeFunctions.leftRotate(node);
      }
    }

    // Recursively rebalance subtrees
    node.left = this.rebalanceNode(node.left);
    node.right = this.rebalanceNode(node.right);
    
    return node;
  }

  /**
   * Validates the Huffman tree structure.
   * 
   * @param tree The tree to validate
   * @returns True if the tree is valid
   */
  public static validate(tree: HuffmanTree): boolean {
    if (!tree) return false;
    return this.validateNode(tree.root);
  }

  /**
   * Helper function to validate a node and its subtree.
   * 
   * @param node The node to validate
   * @returns True if the node and its subtree are valid
   */
  public static validateNode(node: HuffmanNode | null): boolean {
    if (!node) return true;

    // Check for invalid single-child case
    if ((node.left && !node.right) || (!node.left && node.right)) {
      return false;
    }

    // Recursively validate children
    return this.validateNode(node.left) && this.validateNode(node.right);
  }

  /**
   * Optimizes the Huffman tree by rebalancing.
   * 
   * @param tree The tree to optimize
   * @returns True if optimization was successful
   */
  public static optimize(tree: HuffmanTree): boolean {
    if (!tree || !tree.root) return false;

    // Rebalance the tree
    tree.root = this.rebalanceNode(tree.root);

    // Regenerate encodings after rebalancing
    return this.generateEncodings(tree);
  }

  /**
   * Calculates compression statistics for the tree.
   * 
   * @param tree The Huffman tree
   * @param avgCodeLength Output parameter for average code length
   * @param maxCodeLength Output parameter for maximum code length
   * @param minCodeLength Output parameter for minimum code length
   * @returns True if statistics were calculated successfully
   */
  public static getStatistics(
    tree: HuffmanTree, 
    stats: { 
      avgCodeLength: number, 
      maxCodeLength: number, 
      minCodeLength: number 
    }
  ): boolean {
    if (!tree || tree.isEmpty()) {
      return false;
    }

    let totalBits = 0;
    let totalFrequency = 0;
    let maxLength = 0;
    let minLength = Number.MAX_SAFE_INTEGER;

    // Analyze all encodings
    for (const [colorIndex, encoding] of tree.encodings.getEntries()) {
      const frequency = tree.colorFrequency.get(Number(colorIndex)) || 0;
      
      totalBits += encoding.length * frequency;
      totalFrequency += frequency;
      
      if (encoding.length > maxLength) {
        maxLength = encoding.length;
      }
      
      if (encoding.length < minLength) {
        minLength = encoding.length;
      }
    }

    // Calculate average
    stats.avgCodeLength = totalFrequency > 0 ? totalBits / totalFrequency : 0;
    stats.maxCodeLength = maxLength;
    stats.minCodeLength = minLength === Number.MAX_SAFE_INTEGER ? 0 : minLength;

    return true;
  }

  /**
   * Calculates the compression ratio achieved by the Huffman encoding.
   * 
   * @param tree The Huffman tree
   * @returns Compression ratio (original size / compressed size)
   */
  public static getCompressionRatio(tree: HuffmanTree): number {
    if (!tree || tree.isEmpty()) {
      return 1.0; // No compression
    }

    let originalSize = 0;
    let compressedSize = 0;

    // Calculate sizes
    for (const [colorIndex, encoding] of tree.encodings.getEntries()) {
      const frequency = tree.colorFrequency.get(Number(colorIndex)) || 0;
      
      originalSize += frequency * 24; // 24 bits per color (8 bits per channel)
      compressedSize += frequency * encoding.length;
    }

    return originalSize > 0 ? originalSize / compressedSize : 1.0;
  }

  /**
   * Creates a minimal tree by selecting only the most frequent colors.
   * 
   * @param tree Source tree
   * @param maxColors Maximum number of colors to include
   * @returns A new minimized tree
   */
  public static createMinimal(tree: HuffmanTree, maxColors: number): HuffmanTree | null {
    if (!tree || maxColors <= 0) {
      return null;
    }

    // Create a new tree
    const minimalTree = new HuffmanTree();

    // Sort colors by frequency
    const colorFrequencies: Array<[number, number]> = Array.from(tree.colorFrequency.entries());
    colorFrequencies.sort((a, b) => b[1] - a[1]); // Sort by frequency (descending)

    // Take only the most frequent colors
    const numColorsToUse = Math.min(colorFrequencies.length, maxColors);
    
    for (let i = 0; i < numColorsToUse; i++) {
      const [colorIndex, frequency] = colorFrequencies[i];
      minimalTree.colorFrequency.set(colorIndex, frequency);
    }
    
    minimalTree._numUniqueColors = numColorsToUse;

    // Build the tree from the reduced set
    const queue = this.buildQueue(minimalTree.colorFrequency);
    if (!queue) {
      return null;
    }

    minimalTree.root = this.buildTree(queue);
    if (!minimalTree.root) {
      return null;
    }

    // Generate encodings
    if (!this.generateEncodings(minimalTree)) {
      return null;
    }

    return minimalTree;
  }

  /**
   * Prints a visual representation of the tree.
   * 
   * @param tree The tree to print
   * @param includeFrequencies Whether to include frequency information
   */
  public static print(tree: HuffmanTree, includeFrequencies: boolean = true): void {
    if (!tree || !tree.root) {
      console.log("Empty tree");
      return;
    }

    console.log("Huffman Tree Structure:");
    NodeFunctions.printTree(tree.root);

    if (includeFrequencies) {
      console.log("\nFrequency Table:");
      for (const [colorIndex, frequency] of tree.colorFrequency.entries()) {
        const { r, g, b } = ColorIndexUtils.extractColorComponents(colorIndex);
        console.log(`RGB(${r},${g},${b}): ${frequency}`);
      }
    }

    console.log(`\nUnique Colors: ${tree.numUniqueColors}`);
    
    const stats = { 
      avgCodeLength: 0, 
      maxCodeLength: 0, 
      minCodeLength: 0 
    };
    
    if (this.getStatistics(tree, stats)) {
      console.log(`Average Code Length: ${stats.avgCodeLength.toFixed(2)} bits`);
      console.log(`Min Code Length: ${stats.minCodeLength} bits`);
      console.log(`Max Code Length: ${stats.maxCodeLength} bits`);
      console.log(`Compression Ratio: ${this.getCompressionRatio(tree).toFixed(2)}x`);
    }
  }

  /**
   * Saves a tree to a string representation.
   * 
   * @param tree The tree to serialize
   * @returns Serialized tree string or null if failed
   */
  public static serialize(tree: HuffmanTree): string | null {
    if (!tree) return null;

    try {
      const data = {
        numUniqueColors: tree.numUniqueColors,
        colorFrequency: Array.from(tree.colorFrequency.entries()),
        encodings: Array.from(tree.encodings.getEntries()).map(([colorIndex, encoding]) => {
          return {
            colorIndex,
            code: encoding.code,
            length: encoding.length
          };
        })
      };

      return JSON.stringify(data);
    } catch (error) {
      console.error("Failed to serialize tree:", error);
      return null;
    }
  }

  /**
   * Loads a tree from a string representation.
   * 
   * @param data Serialized tree string
   * @returns Reconstructed tree or null if failed
   */
  public static deserialize(data: string): HuffmanTree | null {
    if (!data) return null;

    try {
      const parsedData = JSON.parse(data);
      const tree = new HuffmanTree();
      
      tree._numUniqueColors = parsedData.numUniqueColors;
      
      // Restore color frequency map
      for (const [colorIndex, frequency] of parsedData.colorFrequency) {
        tree.colorFrequency.set(Number(colorIndex), frequency);
      }
      
      // Restore encodings
      for (const entry of parsedData.encodings) {
        const { r, g, b } = ColorIndexUtils.extractColorComponents(entry.colorIndex);
        const encoding = new HuffmanEncoding(entry.code, entry.length);
        tree.encodings.setEncoding(r, g, b, encoding);
      }
      
      // Rebuild the tree from frequency table
      const queue = this.buildQueue(tree.colorFrequency);
      if (!queue) return null;
      
      tree.root = this.buildTree(queue);
      
      return tree;
    } catch (error) {
      console.error("Failed to deserialize tree:", error);
      return null;
    }
  }
}