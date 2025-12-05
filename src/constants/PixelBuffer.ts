import { CompressionType, CompressionOptions } from './CompressionTypes';

/**
 * Represents a single pixel with RGBA components.
 */
export class Color {
  /**
   * Creates a new color.
   * 
   * @param r Red component (0-255)
   * @param g Green component (0-255)
   * @param b Blue component (0-255)
   * @param a Alpha component (0-255)
   */
  constructor(
    public r: number = 0,
    public g: number = 0,
    public b: number = 0,
    public a: number = 255
  ) {}

  /**
   * Creates a Color instance from a 32-bit RGBA value.
   * 
   * @param rgba 32-bit color value
   * @returns A new Color instance
   */
  public static fromUint32(rgba: number): Color {
    return new Color(
      (rgba >> 16) & 0xFF,
      (rgba >> 8) & 0xFF,
      rgba & 0xFF,
      (rgba >> 24) & 0xFF
    );
  }

  /**
   * Converts the color to a 32-bit RGBA value.
   * 
   * @returns 32-bit RGBA value
   */
  public toUint32(): number {
    return ((this.a & 0xFF) << 24) | 
           ((this.r & 0xFF) << 16) | 
           ((this.g & 0xFF) << 8) | 
           (this.b & 0xFF);
  }

  /**
   * Creates a deep copy of this color.
   * 
   * @returns A new Color with the same component values
   */
  public clone(): Color {
    return new Color(this.r, this.g, this.b, this.a);
  }

  /**
   * Converts the color to a CSS-compatible hex string.
   * 
   * @returns CSS hex color string (e.g., "#FF0000")
   */
  public toHexString(): string {
    const hex = this.toUint32() & 0xFFFFFF;
    return `#${hex.toString(16).padStart(6, '0').toUpperCase()}`;
  }

  /**
   * Checks if this color is equal to another color.
   * 
   * @param other The color to compare with
   * @returns True if the colors are equal
   */
  public equals(other: Color): boolean {
    return this.r === other.r && 
           this.g === other.g && 
           this.b === other.b && 
           this.a === other.a;
  }
}

/**
 * A buffer for storing and manipulating pixel data.
 * Can work with browser's ImageData or create standalone buffer.
 */
export class PixelBuffer {
  /** Raw pixel data */
  public _data: Uint8ClampedArray | Uint8Array;
  
  /** Typed view for faster access */
  public _buffer: Uint32Array;
  
  /** Buffer width in pixels */
  public _width: number;
  
  /** Buffer height in pixels */
  public _height: number;
  
  /** Flag indicating if the buffer is compressed */
  public _isCompressed: boolean = false;

  /**
   * Creates a new pixel buffer.
   * 
   * @param width Buffer width in pixels
   * @param height Buffer height in pixels
   * @param defaultColor Default color to fill the buffer with
   */
  constructor(width: number, height: number, defaultColor: number = 0) {
    this._width = width;
    this._height = height;
    
    // Create a buffer large enough for all pixels (4 bytes per pixel)
    this._data = new Uint8ClampedArray(width * height * 4);
    
    // Create a Uint32Array view of the same buffer for efficient access
    this._buffer = new Uint32Array(this._data.buffer);
    
    // Fill the buffer with the default color
    if (defaultColor !== 0) {
      this.fill(defaultColor);
    }
  }

  /**
   * Creates a PixelBuffer from a browser ImageData object.
   * 
   * @param imageData Browser ImageData object
   * @returns A new PixelBuffer wrapping the ImageData
   */
  public static fromImageData(imageData: ImageData): PixelBuffer {
    const buffer = new PixelBuffer(imageData.width, imageData.height);
    buffer._data = imageData.data;
    buffer._buffer = new Uint32Array(imageData.data.buffer);
    return buffer;
  }

  /**
   * Exports this buffer as a browser ImageData object.
   * 
   * @returns A new ImageData object containing this buffer's data
   */
  public toImageData(): ImageData {
    // Check if we're in a browser environment
    if (typeof ImageData !== 'undefined') {
      return new ImageData(
        new Uint8ClampedArray(this._data),
        this._width,
        this._height
      );
    }
    throw new Error('ImageData is not available in this environment');
  }

  /**
   * Gets the buffer width.
   */
  public get width(): number {
    return this._width;
  }

  /**
   * Gets the buffer height.
   */
  public get height(): number {
    return this._height;
  }

  /**
   * Gets the total number of pixels.
   */
  public get length(): number {
    return this._width * this._height;
  }

  /**
   * Gets the raw pixel data.
   */
  public get data(): Uint8ClampedArray | Uint8Array {
    return this._data;
  }

  /**
   * Gets the typed array view of the buffer.
   */
  public get buffer(): Uint32Array {
    return this._buffer;
  }

  /**
   * Checks if the buffer is compressed.
   */
  public get isCompressed(): boolean {
    return this._isCompressed;
  }

  /**
   * Sets the compression state.
   */
  public set isCompressed(value: boolean) {
    this._isCompressed = value;
  }

  /**
   * Gets the index of a pixel in the array buffer.
   * 
   * @param x X coordinate
   * @param y Y coordinate
   * @returns Index in the data array (in bytes)
   */
  public getIndex(x: number, y: number): number {
    return (y * this._width + x) * 4;
  }

  /**
   * Sets a pixel color at the specified coordinates.
   * 
   * @param x X coordinate
   * @param y Y coordinate
   * @param color Color value as RGBA
   */
  public setPixel(x: number, y: number, color: number): void {
    if (x >= 0 && x < this._width && y >= 0 && y < this._height) {
      const index = (y * this._width + x);
      this._buffer[index] = color;
    }
  }

  /**
   * Gets a pixel color at the specified coordinates.
   * 
   * @param x X coordinate
   * @param y Y coordinate
   * @returns Color value as RGBA
   */
  public getPixel(x: number, y: number): number {
    if (x >= 0 && x < this._width && y >= 0 && y < this._height) {
      const index = (y * this._width + x);
      return this._buffer[index];
    }
    return 0; // Default black
  }

  /**
   * Gets raw RGBA components of a pixel.
   * 
   * @param x X coordinate
   * @param y Y coordinate
   * @returns Array of [r, g, b, a] values
   */
  public getRawPixel(x: number, y: number): [number, number, number, number] {
    const index = this.getIndex(x, y);
    return [
      this._data[index],
      this._data[index + 1],
      this._data[index + 2],
      this._data[index + 3]
    ];
  }

  /**
   * Sets raw RGBA components of a pixel.
   * 
   * @param x X coordinate
   * @param y Y coordinate
   * @param r Red component
   * @param g Green component
   * @param b Blue component
   * @param a Alpha component
   */
  public setRawPixel(x: number, y: number, r: number, g: number, b: number, a: number = 255): void {
    const index = this.getIndex(x, y);
    this._data[index] = r;
    this._data[index + 1] = g;
    this._data[index + 2] = b;
    this._data[index + 3] = a;
  }

  /**
   * Fills the entire buffer with a specified color.
   * 
   * @param color Color value as RGBA
   */
  public fill(color: number): void {
    // Extract RGBA components
    const r = (color >> 16) & 0xFF;
    const g = (color >> 8) & 0xFF;
    const b = color & 0xFF;
    const a = (color >> 24) & 0xFF;
    
    // Fill the buffer manually to ensure cross-platform compatibility
    for (let i = 0; i < this._data.length; i += 4) {
      this._data[i] = r;
      this._data[i + 1] = g;
      this._data[i + 2] = b;
      this._data[i + 3] = a;
    }
  }

  /**
   * Gets a Color object from the specified coordinates.
   * 
   * @param x X coordinate
   * @param y Y coordinate
   * @returns Color object
   */
  public getColorAt(x: number, y: number): Color {
    const rgba = this.getPixel(x, y);
    return Color.fromUint32(rgba);
  }

  /**
   * Sets a Color object at the specified coordinates.
   * 
   * @param x X coordinate
   * @param y Y coordinate
   * @param color Color object
   */
  public setColorAt(x: number, y: number, color: Color): void {
    this.setPixel(x, y, color.toUint32());
  }

  /**
   * Creates a clone of this buffer.
   * 
   * @returns A new PixelBuffer with the same dimensions and content
   */
  public clone(): PixelBuffer {
    const clone = new PixelBuffer(this._width, this._height);
    
    // Copy data from this buffer to the clone
    const srcData = this._data;
    const destData = clone._data;
    
    for (let i = 0; i < srcData.length; i++) {
      destData[i] = srcData[i];
    }
    
    clone._isCompressed = this._isCompressed;
    return clone;
  }

  /**
   * Gets a region of the buffer as a new PixelBuffer.
   * 
   * @param x X coordinate of the top-left corner
   * @param y Y coordinate of the top-left corner
   * @param width Width of the region
   * @param height Height of the region
   * @returns A new PixelBuffer containing the specified region
   */
  public getRegion(x: number, y: number, width: number, height: number): PixelBuffer {
    // Create a new buffer for the region
    const region = new PixelBuffer(width, height);
    
    // Clamp coordinates to valid ranges
    const startX = Math.max(0, Math.min(x, this._width - 1));
    const startY = Math.max(0, Math.min(y, this._height - 1));
    const endX = Math.max(0, Math.min(x + width, this._width));
    const endY = Math.max(0, Math.min(y + height, this._height));
    
    // Copy pixels to the region
    for (let dy = 0; dy < endY - startY; dy++) {
      for (let dx = 0; dx < endX - startX; dx++) {
        const sourcePixel = this.getPixel(startX + dx, startY + dy);
        region.setPixel(dx, dy, sourcePixel);
      }
    }
    
    return region;
  }

  /**
   * Blends another buffer onto this one at the specified position.
   * 
   * @param source Source buffer to blend
   * @param x X coordinate to place the source buffer
   * @param y Y coordinate to place the source buffer
   * @param alpha Optional global alpha multiplier for the blend
   */
  public blend(source: PixelBuffer, x: number, y: number, alpha: number = 1.0): void {
    const xMax = Math.min(x + source.width, this._width);
    const yMax = Math.min(y + source.height, this._height);
    
    // Fast path for x and y both >= 0 and alpha = 1.0 (direct copy)
    if (x >= 0 && y >= 0 && alpha >= 0.999) {
      for (let j = y, q = 0; j < yMax; j++, q++) {
        for (let i = x, p = 0; i < xMax; i++, p++) {
          const sourcePixel = source.getPixel(p, q);
          this.setPixel(i, j, sourcePixel);
        }
      }
      return;
    }
    
    // Handle the general case with alpha blending and clipping
    for (let j = Math.max(0, y), q = Math.max(0, -y); j < yMax; j++, q++) {
      for (let i = Math.max(0, x), p = Math.max(0, -x); i < xMax; i++, p++) {
        // Skip if out of bounds on the source buffer
        if (p >= source.width || q >= source.height) continue;
        
        // Get source and destination colors
        const sourceColor = source.getColorAt(p, q);
        const destColor = this.getColorAt(i, j);
        
        // Apply global alpha
        sourceColor.a = Math.floor(sourceColor.a * alpha);
        
        // Skip fully transparent pixels
        if (sourceColor.a <= 0) continue;
        
        // Simple alpha blending
        if (sourceColor.a >= 255) {
          // Fast path for fully opaque pixels
          this.setColorAt(i, j, sourceColor);
        } else {
          // Alpha blend
          const srcAlpha = sourceColor.a / 255;
          const dstAlpha = 1 - srcAlpha;
          
          const r = Math.floor(sourceColor.r * srcAlpha + destColor.r * dstAlpha);
          const g = Math.floor(sourceColor.g * srcAlpha + destColor.g * dstAlpha);
          const b = Math.floor(sourceColor.b * srcAlpha + destColor.b * dstAlpha);
          const a = Math.min(255, destColor.a + sourceColor.a);
          
          this.setRawPixel(i, j, r, g, b, a);
        }
      }
    }
  }

  /**
   * Resizes the buffer to new dimensions.
   * 
   * @param newWidth New buffer width
   * @param newHeight New buffer height
   * @param preserveContent Whether to preserve existing content
   */
  public resize(newWidth: number, newHeight: number, preserveContent: boolean = true): void {
    if (newWidth === this._width && newHeight === this._height) {
      return; // No change needed
    }
    
    const newData = new Uint8ClampedArray(newWidth * newHeight * 4);
    const newBuffer = new Uint32Array(newData.buffer);
    
    if (preserveContent) {
      // Copy existing pixels where possible
      const copyWidth = Math.min(this._width, newWidth);
      const copyHeight = Math.min(this._height, newHeight);
      
      for (let y = 0; y < copyHeight; y++) {
        for (let x = 0; x < copyWidth; x++) {
          const srcIndex = this.getIndex(x, y);
          const dstIndex = (y * newWidth + x) * 4;
          
          newData[dstIndex] = this._data[srcIndex];
          newData[dstIndex + 1] = this._data[srcIndex + 1];
          newData[dstIndex + 2] = this._data[srcIndex + 2];
          newData[dstIndex + 3] = this._data[srcIndex + 3];
        }
      }
    }
    
    this._width = newWidth;
    this._height = newHeight;
    this._data = newData;
    this._buffer = newBuffer;
  }
  
  /**
   * Creates an ImageBitmap from this PixelBuffer (browser only).
   * 
   * @returns Promise that resolves to an ImageBitmap
   */
  public async toImageBitmap(): Promise<ImageBitmap> {
    // Check if we're in a browser environment
    if (typeof createImageBitmap !== 'undefined') {
      const imageData = this.toImageData();
      return createImageBitmap(imageData);
    }
    throw new Error('createImageBitmap is not available in this environment');
  }
}

/**
 * Utility functions for manipulating PixelBuffers.
 */
export class PixelBufferFunctions {
  /**
   * Creates a new PixelBuffer.
   * 
   * @param width Buffer width in pixels
   * @param height Buffer height in pixels
   * @param defaultColor Default color to fill the buffer with
   * @returns A new PixelBuffer instance
   */
  public static create(width: number, height: number, defaultColor: number = 0): PixelBuffer {
    return new PixelBuffer(width, height, defaultColor);
  }

  /**
   * Compresses a PixelBuffer using the specified compression type.
   * 
   * @param buffer Buffer to compress
   * @param type Compression algorithm to use
   * @returns True if compression was successful
   */
  public static compress(buffer: PixelBuffer, type: CompressionType): boolean {
    // Simple placeholder implementation - would connect to actual compression
    if (buffer.isCompressed) {
      return false; // Already compressed
    }
    
    // In a real implementation, this would compress the data based on type
    buffer.isCompressed = true;
    return true;
  }

  /**
   * Compresses a PixelBuffer with detailed options.
   * 
   * @param buffer Buffer to compress
   * @param type Compression algorithm to use
   * @param options Compression settings
   * @returns True if compression was successful
   */
  public static compressWithOptions(
    buffer: PixelBuffer, 
    type: CompressionType, 
    options: CompressionOptions
  ): boolean {
    // Simple placeholder implementation - would connect to actual compression
    if (buffer.isCompressed) {
      return false; // Already compressed
    }
    
    switch (type) {
      case CompressionType.HUFFMAN:
        // Would implement Huffman compression
        console.log('Applying Huffman compression...');
        break;
        
      case CompressionType.LOSSY:
        // Would implement lossy compression
        console.log(`Applying lossy compression with quality ${options.quality}...`);
        
        // Apply color quantization
        if (options.useDithering) {
          this.applyDithering(buffer);
        }
        
        this.quantizeColors(buffer, options.colorBits);
        break;
        
      case CompressionType.LOSSLESS:
        // Would implement lossless compression
        console.log('Applying lossless compression...');
        break;
        
      default:
        return false;
    }
    
    buffer.isCompressed = true;
    return true;
  }

  /**
   * Decompresses a PixelBuffer.
   * 
   * @param buffer Buffer to decompress
   * @returns True if decompression was successful
   */
  public static decompress(buffer: PixelBuffer): boolean {
    if (!buffer.isCompressed) {
      return false; // Not compressed
    }
    
    // In a real implementation, this would decompress the data
    buffer.isCompressed = false;
    return true;
  }

  /**
   * Applies color quantization to reduce color depth.
   * 
   * @param buffer Buffer to quantize
   * @param colorBits Number of bits per color channel (1-8)
   */
  public static quantizeColors(buffer: PixelBuffer, colorBits: number): void {
    // Clamp color bits to valid range
    const bits = Math.max(1, Math.min(8, colorBits));
    
    // Calculate the color mask and divisor
    const mask = 0xFF & (0xFF << (8 - bits));
    
    // Apply quantization to each pixel
    for (let y = 0; y < buffer.height; y++) {
      for (let x = 0; x < buffer.width; x++) {
        const color = buffer.getColorAt(x, y);
        
        // Quantize each channel
        color.r = (color.r & mask);
        color.g = (color.g & mask);
        color.b = (color.b & mask);
        
        buffer.setColorAt(x, y, color);
      }
    }
  }

  /**
   * Applies Floyd-Steinberg dithering to reduce color banding.
   * 
   * @param buffer Buffer to apply dithering to
   */
  public static applyDithering(buffer: PixelBuffer): void {
    const width = buffer.width;
    const height = buffer.height;
    
    // Create temporary buffer to store the original pixels
    const tempBuffer = buffer.clone();
    
    for (let y = 0; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const oldColor = tempBuffer.getColorAt(x, y);
        const newColor = new Color(
          Math.round(oldColor.r / 32) * 32,
          Math.round(oldColor.g / 32) * 32,
          Math.round(oldColor.b / 32) * 32,
          oldColor.a
        );
        
        buffer.setColorAt(x, y, newColor);
        
        // Calculate error
        const errR = oldColor.r - newColor.r;
        const errG = oldColor.g - newColor.g;
        const errB = oldColor.b - newColor.b;
        
        // Distribute error to neighboring pixels (Floyd-Steinberg)
        // right neighbor
        this.updateWithError(tempBuffer, x + 1, y, errR, errG, errB, 7/16);
        
        // bottom-left neighbor
        this.updateWithError(tempBuffer, x - 1, y + 1, errR, errG, errB, 3/16);
        
        // bottom neighbor
        this.updateWithError(tempBuffer, x, y + 1, errR, errG, errB, 5/16);
        
        // bottom-right neighbor
        this.updateWithError(tempBuffer, x + 1, y + 1, errR, errG, errB, 1/16);
      }
    }
  }

  /**
   * Helper method for dithering - updates a pixel with error distribution.
   */
  public static updateWithError(
    buffer: PixelBuffer, 
    x: number, 
    y: number, 
    errR: number, 
    errG: number, 
    errB: number, 
    factor: number
  ): void {
    if (x < 0 || x >= buffer.width || y < 0 || y >= buffer.height) {
      return;
    }
    
    const color = buffer.getColorAt(x, y);
    
    // Apply error with factor and clamp to valid range
    color.r = Math.max(0, Math.min(255, color.r + errR * factor));
    color.g = Math.max(0, Math.min(255, color.g + errG * factor));
    color.b = Math.max(0, Math.min(255, color.b + errB * factor));
    
    buffer.setColorAt(x, y, color);
  }

  /**
   * Saves a PixelBuffer to a file.
   * 
   * @param buffer Buffer to save
   * @param filename Target file path
   * @param type Compression type for storage
   * @param options Compression options
   * @returns True if save was successful
   */
  public static saveToFile(
    buffer: PixelBuffer, 
    filename: string, 
    type: CompressionType, 
    options: CompressionOptions
  ): boolean {
    console.log(`Saving buffer to ${filename} with compression type ${type}`);
    
    // In a real implementation, this would save the buffer to a file
    // using the specified compression type and options
    
    // For now, let's just return success
    return true;
  }

  /**
   * Loads a PixelBuffer from a file.
   * 
   * @param buffer Buffer to load into
   * @param filename Source file path
   * @returns True if load was successful
   */
  public static loadFromFile(buffer: PixelBuffer, filename: string): boolean {
    console.log(`Loading buffer from ${filename}`);
    
    // In a real implementation, this would load the buffer from a file
    
    // For now, let's just return success
    return true;
  }
  
  /**
   * Creates a new PixelBuffer from a browser canvas element.
   * 
   * @param canvas HTML Canvas element
   * @returns A new PixelBuffer containing the canvas image data
   */
  public static fromCanvas(canvas: HTMLCanvasElement): PixelBuffer | null {
    try {
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;
      
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      return PixelBuffer.fromImageData(imageData);
    } catch (error) {
      console.error('Failed to create PixelBuffer from canvas:', error);
      return null;
    }
  }
  
  /**
   * Renders a PixelBuffer to a canvas element.
   * 
   * @param buffer The source buffer
   * @param canvas The target canvas element
   * @returns True if rendering was successful
   */
  public static renderToCanvas(buffer: PixelBuffer, canvas: HTMLCanvasElement): boolean {
    try {
      const ctx = canvas.getContext('2d');
      if (!ctx) return false;
      
      // Resize canvas if needed
      if (canvas.width !== buffer.width || canvas.height !== buffer.height) {
        canvas.width = buffer.width;
        canvas.height = buffer.height;
      }
      
      // Create ImageData and put it on the canvas
      const imageData = buffer.toImageData();
      ctx.putImageData(imageData, 0, 0);
      
      return true;
    } catch (error) {
      console.error('Failed to render PixelBuffer to canvas:', error);
      return false;
    }
  }
}