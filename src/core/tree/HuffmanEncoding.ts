/**
 * Represents the encoding information for a color in the Huffman tree.
 * Contains the bit pattern and length for efficient storage and lookup.
 */
export class HuffmanEncoding {
    /**
     * Creates a new Huffman encoding entry.
     * 
     * @param code Bit pattern for the encoding
     * @param length Number of bits in the encoding
     */
    constructor(
      public code: number = 0,
      public length: number = 0
    ) {}
  
    /**
     * Converts the encoding to a binary string representation.
     * 
     * @returns A string of 0s and 1s representing the encoding
     */
    public toBinaryString(): string {
      let result = '';
      const mask = 1;
      
      // Start from the most significant bit based on length
      for (let i = this.length - 1; i >= 0; i--) {
        result += ((this.code >> i) & mask) ? '1' : '0';
      }
      
      return result;
    }
  
    /**
     * Creates a deep copy of this encoding.
     * 
     * @returns A new HuffmanEncoding with the same values
     */
    public clone(): HuffmanEncoding {
      return new HuffmanEncoding(this.code, this.length);
    }
  
    /**
     * Compares this encoding with another encoding.
     * 
     * @param other The encoding to compare with
     * @returns True if the encodings are equal, false otherwise
     */
    public equals(other: HuffmanEncoding): boolean {
      return this.code === other.code && this.length === other.length;
    }
  }
  
  /**
   * A utility class for working with color indices in the context of Huffman encoding.
   */
  export class ColorIndexUtils {
    /**
     * Creates a unique color index from RGB components.
     * 
     * @param r Red component (0-255)
     * @param g Green component (0-255)
     * @param b Blue component (0-255)
     * @returns A unique 24-bit index combining all three components
     */
    public static createColorIndex(r: number, g: number, b: number): number {
      return ((r & 0xFF) << 16) | ((g & 0xFF) << 8) | (b & 0xFF);
    }
  
    /**
     * Extracts RGB components from a color index.
     * 
     * @param index The color index
     * @returns An object containing the r, g, and b components
     */
    public static extractColorComponents(index: number): { r: number, g: number, b: number } {
      return {
        r: (index >> 16) & 0xFF,
        g: (index >> 8) & 0xFF,
        b: index & 0xFF
      };
    }
  }
  
  /**
   * Manages a collection of Huffman encodings for different colors.
   */
  export class EncodingTable {
    /** Map of color indices to their Huffman encodings */
    private table: Map<number, HuffmanEncoding> = new Map();
  
    /**
     * Sets the encoding for a specific color.
     * 
     * @param r Red component of the color
     * @param g Green component of the color
     * @param b Blue component of the color
     * @param encoding The Huffman encoding for this color
     */
    public setEncoding(r: number, g: number, b: number, encoding: HuffmanEncoding): void {
      const colorIndex = ColorIndexUtils.createColorIndex(r, g, b);
      this.table.set(colorIndex, encoding);
    }
  
    /**
     * Retrieves the encoding for a specific color.
     * 
     * @param r Red component of the color
     * @param g Green component of the color
     * @param b Blue component of the color
     * @returns The Huffman encoding or null if not found
     */
    public getEncoding(r: number, g: number, b: number): HuffmanEncoding | null {
      const colorIndex = ColorIndexUtils.createColorIndex(r, g, b);
      const encoding = this.table.get(colorIndex);
      return encoding || null;
    }
  
    /**
     * Checks if an encoding exists for a specific color.
     * 
     * @param r Red component of the color
     * @param g Green component of the color
     * @param b Blue component of the color
     * @returns True if encoding exists, false otherwise
     */
    public hasEncoding(r: number, g: number, b: number): boolean {
      const colorIndex = ColorIndexUtils.createColorIndex(r, g, b);
      return this.table.has(colorIndex);
    }
  
    /**
     * Removes an encoding for a specific color.
     * 
     * @param r Red component of the color
     * @param g Green component of the color
     * @param b Blue component of the color
     * @returns True if encoding was removed, false if it didn't exist
     */
    public removeEncoding(r: number, g: number, b: number): boolean {
      const colorIndex = ColorIndexUtils.createColorIndex(r, g, b);
      return this.table.delete(colorIndex);
    }
  
    /**
     * Gets the number of encodings in the table.
     * 
     * @returns The number of color encodings
     */
    public size(): number {
      return this.table.size;
    }
  
    /**
     * Clears all encodings from the table.
     */
    public clear(): void {
      this.table.clear();
    }
  
    /**
     * Gets all color indices in the table.
     * 
     * @returns An array of all color indices
     */
    public getColorIndices(): number[] {
      return Array.from(this.table.keys());
    }
  
    /**
     * Gets all entries in the table.
     * 
     * @returns An array of [colorIndex, encoding] entries
     */
    public getEntries(): [number, HuffmanEncoding][] {
      return Array.from(this.table.entries());
    }
  }
  