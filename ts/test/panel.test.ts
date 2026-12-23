import { expect, it } from "vitest";
import { panelCapabilities } from "../src/panel.js";

it("仅显式声明多机入口的网页支持多机", () => {
  expect(panelCapabilities("ui/multi-host.html")).toEqual({ multiHost: true });
  for (const entry of [undefined, "ui/index.html", "ui/not-multi-host.html"]) {
    expect(panelCapabilities(entry)).toEqual({});
  }
});
