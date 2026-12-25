import type { StackConfiguration } from "@/features/stack-builder/types";
import { buildArchitectureTree, type TreeNode } from "../architecture-tree";

function TreeBranch({
  nodes,
  prefix,
  depth,
}: {
  nodes: TreeNode[];
  prefix: string;
  depth: number;
}) {
  return (
    <ul>
      {nodes.map((node, index) => {
        const isLast = index === nodes.length - 1;
        return (
          <li key={node.name}>
            <div className="whitespace-nowrap">
              <span aria-hidden="true" className="whitespace-pre text-code-muted">
                {prefix}
                {isLast ? "└── " : "├── "}
              </span>
              <span
                className={
                  node.kind === "dir" ? "text-code" : "text-code"
                }
              >
                {node.name}
                {node.kind === "dir" && "/"}
              </span>
              {node.note && (
                <span className="text-code-muted"> ({node.note})</span>
              )}
            </div>
            {depth > 1 && node.children && node.children.length > 0 && (
              <TreeBranch
                nodes={node.children}
                prefix={`${prefix}${isLast ? "    " : "│   "}`}
                depth={depth - 1}
              />
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function ArchitectureTree({
  config,
  depth = Infinity,
}: {
  config: StackConfiguration;
  depth?: number;
}) {
  const root = buildArchitectureTree(config);

  return (
    <div className="w-max min-w-full code-surface p-4 font-mono text-xs leading-relaxed text-code select-text">
      <p className="mb-2 text-xs text-code-muted">
        Main files and folders
      </p>
      <div className="font-semibold text-accent">{root.name}/</div>
      <TreeBranch nodes={root.children ?? []} prefix="" depth={depth} />
    </div>
  );
}
