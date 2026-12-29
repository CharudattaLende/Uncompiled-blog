declare module "@tiptap/react" {
  import type { ComponentType } from "react";

  export function useEditor(options: Record<string, unknown>): any;
  export const EditorContent: ComponentType<{ editor: any }>;
}
