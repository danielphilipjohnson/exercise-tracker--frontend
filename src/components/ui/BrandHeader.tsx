import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { Text } from "../../components/ui/Text";
import {
  cloneElement,
  isValidElement,
  useMemo,
  type ReactElement,
  type ReactNode,
} from "react";

const wrap = cva("mb-8", {
  variants: {
    align: {
      center: "text-center",
      left: "text-left",
      right: "text-right",
    },
  },
  defaultVariants: { align: "center" },
});

const iconWrap = cva(
  "inline-flex items-center justify-center rounded-3xl text-white",
  {
    variants: {
      size: {
        sm: "w-12 h-12",
        md: "w-16 h-16",
        lg: "w-20 h-20",
      },
    },
    defaultVariants: { size: "lg" },
  },
);

const iconSize = { sm: "w-6 h-6", md: "w-8 h-8", lg: "w-10 h-10" } as const;

export interface BrandHeaderProps
  extends VariantProps<typeof wrap>,
    VariantProps<typeof iconWrap> {
  /** Title text (uses Text + tokens) */
  title: ReactNode;
  /** Subtitle/body text below title */
  subtitle?: ReactNode;
  /** Optional emoji/SVG/React icon */
  icon?: ReactNode;
  /** Gradient/background classes for the icon chip */
  iconGradientClassName?: string; // e.g. "grad-purple-pink"
  /** Override title Text variant (defaults depend on size) */
  titleVariant?: Parameters<typeof Text>[0]["variant"];
  /** Override subtitle Text variant */
  subtitleVariant?: Parameters<typeof Text>[0]["variant"];
  /** Extra classes */
  className?: string;
}

export function BrandHeader({
  title,
  subtitle,
  icon,
  align,
  size = "lg",
  iconGradientClassName = "grad-purple-pink",
  titleVariant,
  subtitleVariant,
  className,
}: BrandHeaderProps) {
  const resolvedTitleVariant =
    titleVariant ??
    (size === "lg" ? "h1" : size === "md" ? "h2" : "titleMedium");
  const resolvedSubtitleVariant =
    subtitleVariant ?? (size === "lg" ? "lead" : "regular");

  const sizedIcon = useMemo(() => {
    if (!icon) return null;
    if (isValidElement(icon)) {
      return cloneElement(icon as ReactElement<any>, {
        className: cn(
          iconSize[size],
          "text-white",
          (icon as any).props?.className,
        ),
      });
    }
    return (
      <span className={cn(iconSize[size], "text-white leading-none")}>
        {icon}
      </span>
    );
  }, [icon, size]);

  return (
    <div className={cn(wrap({ align }), className)}>
      {icon && (
        <div
          className={cn(
            iconWrap({ size }),
            iconGradientClassName,
            "mx-auto mb-4",
            align !== "center" && "mx-0",
          )}
        >
          {sizedIcon}
        </div>
      )}

      <Text
        as={
          resolvedTitleVariant.startsWith("h")
            ? (resolvedTitleVariant as "h1" | "h2" | "h3" | "h4" | "h5" | "h6")
            : "h1"
        }
        variant={resolvedTitleVariant}
        className="bg-gradient-to-r from-foreground to-muted bg-clip-text text-transparent mb-1"
      >
        {title}
      </Text>

      {subtitle && (
        <Text as="p" variant={resolvedSubtitleVariant} className="text-muted">
          {subtitle}
        </Text>
      )}
    </div>
  );
}
