import { ProgressBar, type ProgressBarProps } from "./ProgressBar";

export const Goal = ({
  label,
  value,
  max,
  variant,
  unit,
}: {
  label: string;
  value: number;
  max: number;
  variant: ProgressBarProps["variant"];
  unit: string;
}) => (
  <div>
    <div className="flex justify-between text-sm mb-2">
      <span className="text-muted">{label}</span>
      <span className="font-semibold">
        {value}/{max} {unit}
      </span>
    </div>
    <ProgressBar value={value} max={max} variant={variant} />
  </div>
);
