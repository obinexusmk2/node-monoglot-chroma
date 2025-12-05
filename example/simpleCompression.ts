import { 
    ChromaAPI, 
    CompressionType, 
    CompressionOptions, 
    PixelBuffer, 
    Color 
  } from '../src/index';
  
  /**
   * Example demonstrating basic compression functionality of the Chroma library.
   */
  export class SimpleCompressionExample {
    /**
     * Runs the example.
     */
    public static run(): void {
      console.log('Running Simple Compression Example');
      
      // Initialize the library
      ChromaAPI.init();
      
      try {
        // Create a gradient test image
        const image = this.createGradientImage(512, 512);
        
        // Save the uncompressed image
        ChromaAPI.saveImage(
          image,
          'gradient_uncompressed.png',
          CompressionType.NONE,
          new CompressionOptions()
        );
        
        console.log('Created and saved uncompressed gradient image');
        
        // Apply lossless Huffman compression
        const huffmanOptions = new CompressionOptions(100, 8, false);
        
        if (ChromaAPI.compressImage(image, CompressionType.HUFFMAN, huffmanOptions)) {
          console.log('Applied Huffman compression');
          
          // Save the compressed image
          ChromaAPI.saveImage(
            image,
            'gradient_huffman.png',
            CompressionType.HUFFMAN,
            huffmanOptions
          );
          
          console.log('Saved Huffman compressed image');
          
          // Calculate compression ratio
          const ratio = ChromaAPI.calculateCompressionRatio(image);
          console.log(`Compression ratio: ${ratio.toFixed(2)}x`);
          
          // Decompress the image
          if (ChromaAPI.decompressImage(image)) {
            console.log('Successfully decompressed the image');
          }
        }
        
        // Create a copy for lossy compression
        const lossyImage = this.createGradientImage(512, 512);
        
        // Apply lossy compression
        const lossyOptions = new CompressionOptions(75, 4, true);
        
        if (ChromaAPI.compressImage(lossyImage, CompressionType.LOSSY, lossyOptions)) {
          console.log('Applied lossy compression');
          
          // Save the lossy compressed image
          ChromaAPI.saveImage(
            lossyImage,
            'gradient_lossy.png',
            CompressionType.LOSSY,
            lossyOptions
          );
          
          console.log('Saved lossy compressed image');
        }
        
        // Clean up
        ChromaAPI.destroyImage(image);
        ChromaAPI.destroyImage(lossyImage);
      } catch (error) {
        console.error('Error in example:', error);
      } finally {
        // Clean up library resources
        ChromaAPI.cleanup();
      }
    }
  
    /**
     * Creates a gradient test image.
     * 
     * @param width Image width
     * @param height Image height
     * @returns The created PixelBuffer
     */
    private static createGradientImage(width: number, height: number): PixelBuffer {
      const image = ChromaAPI.createImage(width, height, 0) as PixelBuffer;
      
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          // Create a radial gradient
          const dx = x - width / 2;
          const dy = y - height / 2;
          const distance = Math.sqrt(dx * dx + dy * dy);
          const maxDistance = Math.sqrt(Math.pow(width / 2, 2) + Math.pow(height / 2, 2));
          const normalizedDist = distance / maxDistance;
          
          // Create color with various patterns
          const r = Math.floor(255 * (1.0 - normalizedDist * Math.sin(x * 0.1)));
          const g = Math.floor(255 * (1.0 - normalizedDist * Math.cos(y * 0.1)));
          const b = Math.floor(255 * (1.0 - normalizedDist * Math.tan(Math.PI / 3)));
          
          // Set the pixel
          const color = ChromaAPI.rgbToUint32(r, g, b, 255);
          ChromaAPI.setPixel(image, x, y, color);
        }
      }
      
      return image;
    }
  }
  
  // Run the example if this file is executed directly
  if (require.main === module) {
    SimpleCompressionExample.run();
  }