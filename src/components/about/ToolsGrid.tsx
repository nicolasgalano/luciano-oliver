import type { ToolItem } from "@/lib/content-schema";

type ToolsGridProps = {
  tools: ToolItem[];
};

export function ToolsGrid({ tools }: ToolsGridProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mt-4">
      {tools.map((tool) => (
        <article
          key={tool.name}
          className="flex flex-col items-center gap-2 rounded-lg bg-surface p-4 text-center"
        >
          {tool.icon && (
            <img
              src={tool.icon}
              alt=""
              className="h-8 w-8 object-contain"
              aria-hidden="true"
            />
          )}
          <span className="font-body text-sm font-medium text-text">
            {tool.name}
          </span>
        </article>
      ))}
    </div>
  );
}
