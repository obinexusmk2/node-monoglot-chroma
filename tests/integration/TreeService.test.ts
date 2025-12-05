import { TreeService } from "../../src/services/TreeService";

describe("TreeService Integration", () => {
  let service: TreeService<string>;

  beforeEach(() => {
    service = new TreeService<string>();
  });

  test("should track statistics correctly", () => {
    service.insert(10, "test10");
    service.insert(20, "test20");
    service.find(10);
    service.find(30); // Non-existent key

    const stats = service.getStatistics();
    expect(stats.insertions).toBe(2);
    expect(stats.lookups).toBe(2);
    expect(stats.depth).toBeGreaterThan(0);
  });

  test("should reset statistics correctly", () => {
    service.insert(10, "test10");
    service.find(10);
    
    service.resetStatistics();
    const stats = service.getStatistics();
    
    expect(stats.insertions).toBe(0);
    expect(stats.lookups).toBe(0);
  });

  test("should retrieve all values in order", () => {
    service.insert(30, "test30");
    service.insert(10, "test10");
    service.insert(20, "test20");

    const values = service.getAll();
    expect(values).toEqual(["test10", "test20", "test30"]);
  });
});
