function div(className, children) {
  return {
    type: "mdxJsxFlowElement",
    name: "div",
    attributes: [{ type: "mdxJsxAttribute", name: "className", value: className }],
    children,
  };
}

function isSidenote(node) {
  return node?.type === "mdxJsxFlowElement" && node.name === "Sidenote";
}

export function remarkSidenotes() {
  return (tree) => {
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

      let end = i + 1;
      while (isSidenote(children[end])) end++;
      const notes = children.slice(i, end);
      children.splice(i - 1, end - i + 1, div("sidenote-group", [
        div("sidenote-target", [target]),
        div("sidenote-notes", notes),
      ]));
      i--;
    }
  };
}
