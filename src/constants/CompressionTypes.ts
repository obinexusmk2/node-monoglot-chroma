/**
 * Enum for different compression methods supported by the library.
 */
export enum CompressionType {
    /** No compression */
    NONE = 0,
    
    /** Huffman coding (lossless) */
    HUFFMAN = 1,
    
    /** Color quantization (lossy) */
    LOSSY = 2,
    
    /** Lossless compression */
    LOSSLESS = 3
  }
  
  /**
   * Options for configuring compression behavior.
   */
  export class CompressionOptions {
    /**
     * Creates a new set of compression options.
     * 
     * @param quality Compression quality level (0-100)
     * @param colorBits Bits per color channel (1-8)
     * @param useDithering Enable/disable dithering for lossy compression
     */
    constructor(
      /** Compression quality level (0-100) */
      public quality: number = 90,
      
      /** Bits per color channel (1-8) */
      public colorBits: number = 8,
      
      /** Enable/disable dithering for lossy compression */
      public useDithering: boolean = false
    ) {}
  
    /**
     * Creates a copy of these compression options.
     * 
     * @returns A new CompressionOptions object with the same values
     */
    public clone(): CompressionOptions {
      return new CompressionOptions(
        this.quality,
        this.colorBits,
        this.useDithering
      );
    }
  
    /**
     * Creates default options for the specified compression type.
     * 
     * @param type Compression type
     * @returns CompressionOptions with suitable defaults
     */
    public static forType(type: CompressionType): CompressionOptions {
      switch (type) {
        case CompressionType.HUFFMAN:
          return new CompressionOptions(100, 8, false);
          
        case CompressionType.LOSSY:
          return new CompressionOptions(80, 6, true);
          
        case CompressionType.LOSSLESS:
          return new CompressionOptions(100, 8, false);
          
        case CompressionType.NONE:
        default:
          return new CompressionOptions(100, 8, false);
      }
    }
  }
  
  /**
   * Helper information about tree balance for Huffman trees.
   */
  export class TreeBalanceInfo {
    /**
     * Creates a new tree balance information object.
     * 
     * @param depth Current depth of the node
     * @param balance Balance factor (left height - right height)
     * @param needsRebalance Flag indicating if rebalancing is needed
     */
    constructor(
      /** Current depth of the node */
      public depth: number = 0,
      
      /** Balance factor (left height - right height) */
      public balance: number = 0,
      
      /** Flag indicating if rebalancing is needed */
      public needsRebalance: boolean = false
    ) {}
  }
  
  /**
   * Statistics about compression performance and characteristics.
   */
  export class Statistics {
    /**
     * Creates a new statistics object.
     */
    constructor(
      /** Original size in bytes */
      public originalSize: number = 0,
      
      /** Compressed size in bytes */
      public compressedSize: number = 0,
      
      /** Compression ratio (original/compressed) */
      public compressionRatio: number = 1.0,
      
      /** Average code length in bits */
      public averageCodeLength: number = 0,
      
      /** Maximum code length in bits */
      public maxCodeLength: number = 0,
      
      /** Minimum code length in bits */
      public minCodeLength: number = 0,
      
      /** Number of unique colors */
      public uniqueColors: number = 0,
      
      /** Processing time in milliseconds */
      public processingTime: number = 0
    ) {}
  
    /**
     * Calculates a human-readable compressed size string.
     * 
     * @returns Formatted string (e.g., "1.2 MB")
     */
    public getFormattedCompressedSize(): string {
      return Statistics.formatBytes(this.compressedSize);
    }
  
    /**
     * Calculates a human-readable original size string.
     * 
     * @returns Formatted string (e.g., "1.2 MB")
     */
    public getFormattedOriginalSize(): string {
      return Statistics.formatBytes(this.originalSize);
    }
  
    /**
     * Formats a size in bytes to a human-readable string.
     * 
     * @param bytes Size in bytes
     * @returns Formatted string with appropriate unit
     */
    public static formatBytes(bytes: number): string {
      if (bytes === 0) return '0 Bytes';
      
      const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
      const i = Math.floor(Math.log(bytes) / Math.log(1024));
      
      return parseFloat((bytes / Math.pow(1024, i)).toFixed(2)) + ' ' + sizes[i];
    }
  }
  