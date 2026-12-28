import { expect, it } from "vitest";
import { windowsPipe } from "../../src/connection/windows-pipe.js";

it("Windows 命名管道按数据目录隔离且不暴露用户名", () => {
  const name = windowsPipe("C:\\Users\\测试\\.tenon");
  expect(name).toBe(windowsPipe("c:\\users\\测试\\.TENON"));
  expect(name).not.toBe(windowsPipe("C:\\Users\\测试\\.tenon-dev"));
  expect(name.startsWith("\\\\.\\pipe\\tenon-")).toBe(true);
  expect(name).not.toContain("测试");
});
