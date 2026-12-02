/** Map parsed ::: containers to regular HTML while keeping their Markdown children. */
export default function remarkCallouts() {
  return function transform(tree) {
    function walk(node) {
      if (node.type === 'containerDirective') {
        node.data ??= {};
        node.data.hName = 'aside';
        node.data.hProperties = {
          className: ['callout', `callout-${node.name.toLowerCase()}`],
        };
        // Only [an explicit label] is a title; an untitled block's first
        // paragraph remains body text, including its line breaks and markup.
        const label = node.children?.[0];
        if (label?.type === 'paragraph' && label.data?.directiveLabel === true) {
          label.data.hName = 'p';
          label.data.hProperties = { className: ['callout-title'] };
        }
      }
      for (const child of node.children ?? []) walk(child);
    }
    walk(tree);
  };
}
