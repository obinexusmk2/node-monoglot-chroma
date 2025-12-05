```mermaid
classDiagram
    %% Main data structures (Data-Oriented)
    class PixelBuffer {
        +uint32_t* data
        +uint32_t width
        +uint32_t height
        +size_t length
        +bool is_compressed
    }
    
    class HuffmanNode {
        +uint8_t r, g, b
        +unsigned int frequency
        +int height
        +HuffmanNode* left
        +HuffmanNode* right
    }
    
    class HuffmanQueue {
        +HuffmanNode** nodes
        +size_t capacity
        +size_t size
    }
    
    class HuffmanTree {
        +HuffmanNode* root
        +HuffmanEncoding* encodings
        +size_t num_unique_colors
        +uint32_t* color_frequency
    }
    
    class HuffmanEncoding {
        +uint32_t code
        +uint8_t length
    }
    
    class CompressionOptions {
        +uint8_t quality
        +uint8_t color_bits
        +bool use_dithering
    }
    
    class TreeBalanceInfo {
        +int depth
        +int balance
        +bool needs_rebalance
    }
    
    %% CLI-specific data structures
    class ProgramOptions {
        +bool compress
        +bool decompress
        +bool verbose
        +CompressionType compression_type
        +CompressionOptions compression_options
        +char* input_file
        +char* output_file
        +uint32_t width
        +uint32_t height
        +bool generate_huffman_tree
        +bool print_statistics
        +char* tree_output_file
        +bool use_custom_colormap
        +char* colormap_file
    }
    
    class Statistics {
        +size_t original_size
        +size_t compressed_size
        +float compression_ratio
        +float avg_code_length
        +uint8_t max_code_length
        +uint8_t min_code_length
        +uint32_t unique_colors
        +double processing_time
    }
    
    %% Functional modules (Functional Programming)
    class PixelBufferFunctions {
        +PixelBuffer* create(width, height, default_color)
        +void destroy(buffer)
        +void set_pixel(buffer, x, y, color)
        +uint32_t get_pixel(buffer, x, y)
        +void fill(buffer, color)
        +bool compress(buffer, type)
        +bool compress_with_options(buffer, type, options)
        +bool decompress(buffer)
        +bool save_to_file(buffer, filename, type, options)
        +bool load_from_file(buffer, filename)
    }
    
    class NodeFunctions {
        +HuffmanNode* create(r, g, b, freq)
        +void free(node)
        +int compare(a, b)
        +int get_height(node)
        +int get_balance(node)
        +HuffmanNode* right_rotate(node)
        +HuffmanNode* left_rotate(node)
        +HuffmanNode* insert(root, new_node)
        +HuffmanNode* delete(root, node_to_delete)
        +void print_tree(root, level)
    }
    
    class QueueFunctions {
        +HuffmanQueue* create(initial_capacity)
        +void destroy(queue, free_nodes)
        +int push(queue, node)
        +HuffmanNode* pop(queue)
        +size_t size(queue)
        +int is_empty(queue)
    }
    
    class TreeFunctions {
        +HuffmanTree* create_from_buffer(buffer)
        +uint32_t* build_frequency_table(buffer, num_colors)
        +HuffmanQueue* build_queue(frequencies, num_colors)
        +HuffmanNode* build_tree(queue)
        +bool generate_encodings(tree)
        +bool get_encoding(tree, r, g, b, encoding)
        +bool decode_color(tree, code, length, r, g, b)
        +bool save(tree, filename)
        +HuffmanTree* load(filename)
        +void print(tree, include_frequencies)
        +float get_compression_ratio(tree)
        +bool get_statistics(tree, avg_code_length, max_code_length, min_code_length)
        +bool validate(tree)
        +bool optimize(tree)
        +HuffmanTree* create_minimal(tree, max_colors)
    }
    
    class UtilityFunctions {
        +uint32_t rgb_to_uint32(r, g, b, a)
        +void uint32_to_rgb(color, r, g, b, a)
        +void quantize_image(buffer, color_bits, use_dithering)
        +void apply_dithering(buffer)
    }
    
    class ChromaAPI {
        +void init()
        +void cleanup()
        +PixelBuffer* create_image(width, height, default_color)
        +void destroy_image(buffer)
        +void set_pixel(buffer, x, y, color)
        +uint32_t get_pixel(buffer, x, y)
        +bool compress_image(buffer, type, options)
        +bool decompress_image(buffer)
        +bool save_image(buffer, filename, type, options)
        +bool load_image(buffer, filename)
        +HuffmanQueue* build_huffman_queue(buffer)
        +HuffmanNode* build_huffman_tree(queue)
        +void print_huffman_tree(root)
        +bool optimize_huffman_tree(root)
        +bool validate_huffman_tree(root)
        +float calculate_compression_ratio(buffer)
    }
    
    %% CLI-specific function modules
    class CLIOptionsFunctions {
        +ProgramOptions parse_options(argc, argv)
        +void print_usage()
        +void print_help()
        +CompressionOptions build_compression_options(program_options)
        +void validate_options(program_options)
        +void free_options(program_options)
    }
    
    class CLIOperationFunctions {
        +int process_compression(program_options)
        +int process_decompression(program_options)
        +int process_tree_generation(program_options)
        +int generate_image(program_options)
        +bool save_huffman_tree(root, filename, format)
        +Statistics collect_statistics(buffer, operation, start_time, end_time)
        +void print_statistics(stats, operation)
    }
    
    class CLIMain {
        +int main(argc, argv)
        +int run_command(program_options)
        +void handle_error(error_code, message)
        +void setup_signal_handlers()
        +void cleanup_resources()
    }
    
    %% Relationships
    ChromaAPI --> PixelBufferFunctions : uses
    ChromaAPI --> NodeFunctions : uses
    ChromaAPI --> QueueFunctions : uses
    ChromaAPI --> TreeFunctions : uses
    ChromaAPI --> UtilityFunctions : uses
    
    PixelBufferFunctions --> PixelBuffer : operates on
    NodeFunctions --> HuffmanNode : operates on
    QueueFunctions --> HuffmanQueue : operates on
    TreeFunctions --> HuffmanTree : operates on
    
    HuffmanQueue o-- HuffmanNode : contains
    HuffmanTree o-- HuffmanNode : contains root
    HuffmanTree o-- HuffmanEncoding : contains
    
    TreeFunctions --> QueueFunctions : uses
    TreeFunctions --> NodeFunctions : uses
    PixelBufferFunctions --> UtilityFunctions : uses
    
    TreeFunctions --> TreeBalanceInfo : creates
    
    %% CLI-specific relationships
    CLIMain --> CLIOptionsFunctions : uses
    CLIMain --> CLIOperationFunctions : uses
    CLIMain --> ChromaAPI : uses
    
    CLIOptionsFunctions --> ProgramOptions : operates on
    CLIOperationFunctions --> ChromaAPI : uses
    CLIOperationFunctions --> Statistics : creates
    
    ProgramOptions o-- CompressionOptions : contains
    CLIOperationFunctions --> ProgramOptions : uses
    
    CLIOptionsFunctions --> CompressionOptions : creates
    ```