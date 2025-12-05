import { AVLTree } from "../../src/core/tree/AVLTree";

describe("AVLTree", () => {
  let tree: AVLTree<string>;

  beforeEach(() => {
    tree = new AVLTree<string>();
  });

  test("should insert and find values correctly", () => {
    tree.insert(10, "test10");
    tree.insert(20, "test20");
    tree.insert(5, "test5");

    expect(tree.find(10)).toBe("test10");
    expect(tree.find(20)).toBe("test20");
    expect(tree.find(5)).toBe("test5");
    expect(tree.find(15)).toBeNull();
  });

  test("should maintain correct order with in-order traversal", () => {
    tree.insert(30, "test30");
    tree.insert(20, "test20");
    tree.insert(40, "test40");
    tree.insert(10, "test10");
    tree.insert(25, "test25");

    const result = tree.inOrder();
    expect(result).toEqual(["test10", "test20", "test25", "test30", "test40"]);
  });

  test("should maintain AVL balance after insertions", () => {
    // Insert in a way that would cause imbalance in a regular BST
    tree.insert(10, "test10");
    tree.insert(20, "test20");
    tree.insert(30, "test30");
    tree.insert(40, "test40");
    tree.insert(50, "test50");

    // In a balanced AVL tree, the depth should be logarithmic
    expect(tree.depth()).toBeLessThan(5);
  });
});
