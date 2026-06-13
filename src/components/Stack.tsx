import type { ElementType, ReactNode } from "react";

type StackDirection = "row" | "column";
type StackGap = "1" | "2" | "3" | "4" | "5" | "6" | "8" | "10" | "12" | "16";
type StackAlign = "start" | "center" | "end" | "stretch";
type StackJustify = "start" | "center" | "end" | "between";

type StackProps = {
  children: ReactNode;
  direction?: StackDirection;
  gap?: StackGap;
  align?: StackAlign;
  justify?: StackJustify;
  as?: ElementType;
  className?: string;
};

const DIRECTION_CLASS: Record<StackDirection, string> = {
  row: "flex-row",
  column: "flex-col",
};

const GAP_CLASS: Record<StackGap, string> = {
  "1": "gap-1",
  "2": "gap-2",
  "3": "gap-3",
  "4": "gap-4",
  "5": "gap-5",
  "6": "gap-6",
  "8": "gap-8",
  "10": "gap-10",
  "12": "gap-12",
  "16": "gap-16",
};

const ALIGN_CLASS: Record<StackAlign, string> = {
  start: "items-start",
  center: "items-center",
  end: "items-end",
  stretch: "items-stretch",
};

const JUSTIFY_CLASS: Record<StackJustify, string> = {
  start: "justify-start",
  center: "justify-center",
  end: "justify-end",
  between: "justify-between",
};

export function Stack({
  children,
  direction = "column",
  gap = "4",
  align = "stretch",
  justify = "start",
  as: Tag = "div",
  className = "",
}: StackProps) {
  return (
    <Tag
      data-stack-direction={direction}
      data-stack-gap={gap}
      className={`flex ${DIRECTION_CLASS[direction]} ${GAP_CLASS[gap]} ${ALIGN_CLASS[align]} ${JUSTIFY_CLASS[justify]} ${className}`.trim()}
    >
      {children}
    </Tag>
  );
}
