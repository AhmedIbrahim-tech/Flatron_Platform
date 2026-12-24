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
              <span aria-hidden="true" className="whitespace-pre text-slate-400">
                {prefix}
                {isLast ? "└── " : "├── "}
              </span>
              <span
                className={
                  node.kind === "dir" ? "text-slate-100" : "text-slate-300"
                }
              >
                {node.name}
                {node.kind === "dir" && "/"}
              </span>
              {node.note && (
                <span className="text-slate-400"> ({node.note})</span>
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
  /** How many levels to show below the project root. */
  depth?: number;
}) {
  const root = buildArchitectureTree(config);

  return (
    <div className="overflow-x-auto code-surface p-4 font-mono text-xs leading-relaxed text-[var(--text-code-primary)] select-text">
      <p className="mb-2 text-[11px] text-slate-400">
        Main files and folders the CLI generates
      </p>
      <div className="font-bold text-accent">{root.name}/</div>
      <TreeBranch nodes={root.children ?? []} prefix="" depth={depth} />
    </div>
  );
}
