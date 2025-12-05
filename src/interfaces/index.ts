export interface TreeNode<T> {
  key: number;
  value: T;
  left?: TreeNode<T>;
  right?: TreeNode<T>;
}

export interface QueueItem<T> {
  priority: number;
  value: T;
}

export interface Tree<T> {
  insert(key: number, value: T): void;
  find(key: number): T | null;
  inOrder(): T[];
  depth(): number;
}

export interface Queue<T> {
  push(priority: number, value: T): boolean;
  pop(): T | null;
  peek(): T | null;
  isEmpty(): boolean;
  getSize(): number;
}
