import type { ElementType, ReactNode } from "react";

type ContainerSize = "narrow" | "default" | "wide";

type ContainerProps = {
  children: ReactNode;
  size?: ContainerSize;
  as?: ElementType;
  className?: string;
};

const SIZE_CLASS: Record<ContainerSize, string> = {
  narrow: "max-w-[40rem]",
  default: "max-w-[70rem]",
  wide: "max-w-[90rem]",
};

export function Container({
  children,
  size = "default",
  as: Tag = "div",
  className = "",
}: ContainerProps) {
  return (
    <Tag
      data-container-size={size}
      className={`mx-auto w-full px-4 sm:px-6 lg:px-8 ${SIZE_CLASS[size]} ${className}`.trim()}
    >
      {children}
    </Tag>
  );
}
