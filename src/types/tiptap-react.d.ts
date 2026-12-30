declare module "@tiptap/react" {
  import type { ComponentType } from "react";

  interface EditorChain {
    focus(): EditorChain;
    toggleCodeBlock(): EditorChain;
    toggleBold(): EditorChain;
    toggleItalic(): EditorChain;
    toggleUnderline(): EditorChain;
    toggleHeading(attributes: { level: number }): EditorChain;
    toggleBlockquote(): EditorChain;
    toggleBulletList(): EditorChain;
    toggleOrderedList(): EditorChain;
    undo(): EditorChain;
    redo(): EditorChain;
    setImage(attributes: { src: string; alt?: string }): EditorChain;
    extendMarkRange(name: string): EditorChain;
    setLink(attributes: { href: string }): EditorChain;
    unsetLink(): EditorChain;
    run(): boolean;
  }

  export interface TiptapEditor {
    view: { dom: Element };
    chain(): EditorChain;
    getJSON(): Record<string, unknown>;
    getAttributes(name: string): Record<string, unknown>;
    isActive(name: string, attributes?: Record<string, unknown>): boolean;
    on(event: "update", callback: () => void): void;
    off(event: "update", callback: () => void): void;
  }

  export function useEditor(options: object): TiptapEditor | null;
  export const EditorContent: ComponentType<{ editor: TiptapEditor | null }>;
}
