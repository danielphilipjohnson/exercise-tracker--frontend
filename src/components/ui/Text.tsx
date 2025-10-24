import type { JSX, ReactNode } from "react";
import { cn } from "../../lib/cn";

export type TextVariant =
  | "smallReg"
  | "small"
  | "regular"
  | "medium"
  | "mediumReg"
  | "large"
  | "largeReg"
  | "titleSmall"
  | "titleMedium"
  | "titleMediumCap"
  | "titleLarge"
  | "h1"
  | "h2"
  | "h3"
  | "h4"
  | "h5"
  | "h6"
  | "lead";

/**
 * The allowed HTML elements this component can render as.
 */
export type TextElement = keyof Pick<
  JSX.IntrinsicElements,
  | "p"
  | "span"
  | "h1"
  | "h2"
  | "h3"
  | "h4"
  | "h5"
  | "h6"
  | "strong"
  | "em"
  | "b"
  | "i"
  | "pre"
  | "div"
>;

const CLASS_BY_VARIANT: Record<TextVariant, string> = {
  smallReg: "t-small-reg",
  small: "t-small",
  regular: "t-regular",
  medium: "t-medium",
  mediumReg: "t-medium-reg",
  large: "t-large",
  largeReg: "t-large-reg",
  titleSmall: "t-title-sm",
  titleMedium: "t-title-md",
  titleMediumCap: "t-title-mdcap",
  titleLarge: "t-title-lg",
  h1: "t-h1",
  h2: "t-h2",
  h3: "t-h3",
  h4: "t-h4",
  h5: "t-h5",
  h6: "t-h6",
  lead: "t-lead",
};

export interface TextProps {
  /** Which element to render as (e.g. "p", "span", "h1") */
  as?: TextElement;
  /** Which typography variant to apply */
  variant?: TextVariant;
  /** Additional classes */
  className?: string;
  /** The text or child elements */
  children: ReactNode;
}

export function Text({
  as: Component = "p",
  variant = "regular",
  className,
  children,
}: TextProps) {
  return (
    <Component className={cn(CLASS_BY_VARIANT[variant], className)}>
      {children}
    </Component>
  );
}
