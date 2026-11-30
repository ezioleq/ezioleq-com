import type { Root, RootContent } from "mdast";
import type { MdxJsxFlowElement } from "mdast-util-mdx-jsx";

function div(
  className: string,
  children: MdxJsxFlowElement["children"],
): MdxJsxFlowElement {
  return {
    type: "mdxJsxFlowElement",
    name: "div",
    attributes: [{ type: "mdxJsxAttribute", name: "className", value: className }],
    children,
  };
}

function isSidenote(
  node: RootContent | undefined,
): node is MdxJsxFlowElement & { name: "Sidenote" } {
  return node?.type === "mdxJsxFlowElement" && node.name === "Sidenote";
}

export function remarkSidenotes() {
  return (tree: Root) => {
    const { children } = tree;
    for (let i = 1; i < children.length; i++) {
      const note = children[i];
      if (!isSidenote(note)) continue;

      const target = children[i - 1];
      const explicitBlock = note.attributes.some(
        (attr) => attr.type === "mdxJsxAttribute" && attr.name === "block",
      );
      if (
        target.type !== "paragraph" &&
        !(explicitBlock && target.type === "mdxJsxFlowElement" && !isSidenote(target))
      ) continue;

      const notes: MdxJsxFlowElement[] = [note];
      let end = i + 1;
      for (let next = children[end]; isSidenote(next); next = children[++end]) {
        notes.push(next);
      }
      children.splice(
        i - 1,
        end - i + 1,
        div("sidenote-group", [
          div("sidenote-target", [target]),
          div("sidenote-notes", notes),
        ]),
      );
      i--;
    }
  };
}
