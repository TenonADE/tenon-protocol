// 由 pnpm gen 根据 schema/v1 生成，请勿手改。

export interface CanvasLayout {
  version: 1;
  /**
   * @minItems 1
   * @maxItems 40
   */
  pages: [CanvasPage, ...CanvasPage[]];
}
export interface CanvasPage {
  title: string;
  path: string;
  width?: number;
  height?: number;
  x?: number;
  y?: number;
}
