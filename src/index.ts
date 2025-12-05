import { PixelBuffer, PixelBufferFunctions, Color } from './core/PixelBuffer';
import { HuffmanNode, NodeFunctions } from './core/nodes/HuffmanNode';
import { HuffmanQueue, QueueFunctions } from './core/queue/HuffmanQueue';
import { HuffmanTree, TreeFunctions } from './core/tree/';
import { HuffmanEncoding, EncodingTable, ColorIndexUtils } from './core/tree/HuffmanEncoding';
import { CompressionType, CompressionOptions, TreeBalanceInfo, Statistics } from './constants/CompressionTypes';

/**
 * Main API for the Chroma image compression library.
 */
export class ChromaAPI {
  private static initialized: boolean = false;

  /**
   * Initializes the Chroma library.
   * Must be called before using any other functions.
   */
  public static init(): void {
    if (this.initialized) {
      return;
    }
    
    console.log('Initializing Chroma library...');
    // Add any global initialization logic here
    
    this.initialized = true;
  }

  /**
   * Cleans up resources allocated by the Chroma library.
   * Should be called when finished using the library.
   */
  public static cleanup(): void {
    if (!this.initialized) {
      return;
    }
    
    console.log('Cleaning up Chroma library resources...');
    // Add any cleanup logic here
    
    this.initialized = false;
  }

  /**
   * Creates a new image buffer.
   * 
   * @param width Image width in pixels
   * @param height Image height in pixels
   * @param defaultColor Initial color for all pixels
   * @returns New PixelBuffer or null if failed
   */
  public static createImage(width: number, height: number, defaultColor: number = 0): PixelBuffer | null {
    this.ensureInitialized();
    return PixelBufferFunctions.create(width, height, defaultColor);
  }

  /**
   * Frees resources associated with an image buffer.
   * 
   * @param buffer Buffer to destroy
   */
  public static destroyImage(buffer: PixelBuffer): void {
    // In JavaScript/TypeScript, the garbage collector will handle this
    // But we might want to explicitly clean up any associated resources
    
    // Mark as explicitly handled to prevent lint warnings
    if (buffer) {
      Object.defineProperty(buffer, '__destroyed', { value: true });
    }
  }

  /**
   * Sets a pixel color in the buffer.
   * 
   * @param buffer Target buffer
   * @param x X coordinate
   * @param y Y coordinate
   * @param color RGBA color value
   */
  public static setPixel(buffer: PixelBuffer, x: number, y: number, color: number): void {
    this.ensureInitialized();
    buffer.setPixel(x, y, color);
  }

  /**
   * Gets a pixel color from the buffer.
   * 
   * @param buffer Source buffer
   * @param x X coordinate
   * @param y Y coordinate
   * @returns RGBA color value
   */
  public static getPixel(buffer: PixelBuffer, x: number, y: number): number {
    this.ensureInitialized();
    return buffer.getPixel(x, y);
  }

  /**
   * Compresses an image using specified method.
   * 
   * @param buffer Image to compress
   * @param type Compression algorithm to use
   * @param options Compression options
   * @returns True if compression was successful
   */
  public static compressImage(
    buffer: PixelBuffer, 
    type: CompressionType, 
    options: CompressionOptions
  ): boolean {
    this.ensureInitialized();
    return PixelBufferFunctions.compressWithOptions(buffer, type, options);
  }

  /**
   * Decompresses a compressed image.
   * 
   * @param buffer Compressed image
   * @returns True if decompression was successful
   */
  public static decompressImage(buffer: PixelBuffer): boolean {
    this.ensureInitialized();
    return PixelBufferFunctions.decompress(buffer);
  }

  /**
   * Saves an image to a file.
   * 
   * @param buffer Image to save
   * @param filename Target file path
   * @param type Compression type for storage
   * @param options Compression options
   * @returns True if save was successful
   */
  public static saveImage(
    buffer: PixelBuffer, 
    filename: string, 
    type: CompressionType, 
    options: CompressionOptions
  ): boolean {
    this.ensureInitialized();
    return PixelBufferFunctions.saveToFile(buffer, filename, type, options);
  }

  /**
   * Loads an image from a file.
   * 
   * @param buffer Buffer to load into
   * @param filename Source file path
   * @returns True if load was successful
   */
  public static loadImage(buffer: PixelBuffer, filename: string): boolean {
    this.ensureInitialized();
    return PixelBufferFunctions.loadFromFile(buffer, filename);
  }

  /**
   * Builds a Huffman priority queue from a pixel buffer.
   * 
   * @param buffer Source buffer
   * @returns New priority queue or null if failed
   */
  public static buildHuffmanQueue(buffer: PixelBuffer): HuffmanQueue | null {
    this.ensureInitialized();
    
    const frequencyTable = TreeFunctions.buildFrequencyTable(buffer);
    if (!frequencyTable) return null;
    
    return TreeFunctions.buildQueue(frequencyTable.frequencies);
  }

  /**
   * Builds a Huffman tree from a priority queue.
   * 
   * @param queue Priority queue of nodes
   * @returns Root node of the Huffman tree
   */
  public static buildHuffmanTree(queue: HuffmanQueue): HuffmanNode | null {
    this.ensureInitialized();
    return TreeFunctions.buildTree(queue);
  }

  /**
   * Prints a visual representation of a Huffman tree.
   * 
   * @param root Root node of the tree
   */
  public static printHuffmanTree(root: HuffmanNode | null): void {
    this.ensureInitialized();
    NodeFunctions.printTree(root);
  }

  /**
   * Optimizes a Huffman tree for better performance.
   * 
   * @param root Root node of the tree
   * @returns True if optimization was successful
   */
  public static optimizeHuffmanTree(root: HuffmanNode | null): boolean {
    this.ensureInitialized();
    
    if (!root) return false;
    
    const tree = new HuffmanTree();
    tree.root = root;
    
    return TreeFunctions.optimize(tree);
  }

  /**
   * Validates a Huffman tree structure.
   * 
   * @param root Root node of the tree
   * @returns True if tree is valid
   */
  public static validateHuffmanTree(root: HuffmanNode | null): boolean {
    this.ensureInitialized();
    
    if (!root) return true;
    
    const tree = new HuffmanTree();
    tree.root = root;
    
    return TreeFunctions.validate(tree);
  }

  /**
   * Calculates the compression ratio for a buffer.
   * 
   * @param buffer Compressed buffer
   * @returns Compression ratio (original / compressed size)
   */
  public static calculateCompressionRatio(buffer: PixelBuffer): number {
    this.ensureInitialized();
    
    if (!buffer || !buffer.isCompressed) return 1.0;
    
    // Create a tree from the buffer to calculate ratio
    const tree = TreeFunctions.createFromBuffer(buffer);
    if (!tree) return 1.0;
    
    return TreeFunctions.getCompressionRatio(tree);
  }

  /**
   * Converts RGB components to a 32-bit color value.
   * 
   * @param r Red component (0-255)
   * @param g Green component (0-255)
   * @param b Blue component (0-255)
   * @param a Alpha component (0-255)
   * @returns 32-bit RGBA color value
   */
  public static rgbToUint32(r: number, g: number, b: number, a: number = 255): number {
    return ((a & 0xFF) << 24) | ((r & 0xFF) << 16) | ((g & 0xFF) << 8) | (b & 0xFF);
  }

  /**
   * Extracts RGB components from a 32-bit color value.
   * 
   * @param color 32-bit RGBA color value
   * @returns Object containing r, g, b, and a components
   */
  public static uint32ToRgb(color: number): { r: number, g: number, b: number, a: number } {
    return {
      r: (color >> 16) & 0xFF,
      g: (color >> 8) & 0xFF,
      b: color & 0xFF,
      a: (color >> 24) & 0xFF
    };
  }

  /**
   * Helper to ensure the library is initialized before use.
   */
  private static ensureInitialized(): void {
    if (!this.initialized) {
      this.init();
    }
  }
}

// Export all component classes for direct access
export {
  PixelBuffer,
  PixelBufferFunctions,
  Color,
  HuffmanNode,
  NodeFunctions,
  HuffmanQueue,
  QueueFunctions,
  HuffmanTree,
  TreeFunctions,
  HuffmanEncoding,
  EncodingTable,
  ColorIndexUtils,
  CompressionType,
  CompressionOptions,
  TreeBalanceInfo,
  Statistics
};
