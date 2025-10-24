import React from "react";
import {
  Button,
  Dialog,
  Field,
  Input,
  Textarea,
  TypeTile,
} from "../components/ui";
import { Clock, X, Zap } from "lucide-react";

export type Exercise = {
  name: string;
  duration: number;
  calories: number;
  type: "Cardio" | "Strength" | "Flexibility" | "Sports";
  intensity: "Low" | "Medium" | "High";
  notes?: string;
};

export function AddExerciseDialog({
  open,
  onOpenChange,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onSubmit: (exercise: Exercise) => void;
}) {
  const [type, setType] = React.useState<
    "" | "cardio" | "strength" | "flexibility" | "sports"
  >("");
  const [form, setForm] = React.useState({
    name: "",
    duration: "",
    calories: "",
    intensity: "Medium" as Exercise["intensity"],
    notes: "",
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!type) return;

    onSubmit({
      name: form.name.trim(),
      duration: Number(form.duration),
      calories: Number(form.calories),
      type: (type.charAt(0).toUpperCase() + type.slice(1)) as Exercise["type"],
      intensity: form.intensity,
      notes: form.notes?.trim() || undefined,
    });

    // reset + close
    setForm({
      name: "",
      duration: "",
      calories: "",
      intensity: "Medium",
      notes: "",
    });
    setType("");
    onOpenChange(false);
  }

  return (
    <Dialog
      open={open}
      onClose={() => onOpenChange(false)}
      titleId="add-ex-title"
    >
      <>
        <div className="sticky top-0 bg-surface border-b border-border p-6 flex items-center justify-between rounded-t-3xl">
          <div>
            <h2 id="add-ex-title" className="text-2xl font-bold">
              Add New Exercise
            </h2>
            <p className="text-muted text-sm mt-1">Log your workout session</p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Close"
            onClick={() => onOpenChange(false)}
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-semibold mb-3">
              Exercise Type
            </label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { id: "cardio", label: "Cardio", icon: "🏃" },
                { id: "strength", label: "Strength", icon: "💪" },
                { id: "flexibility", label: "Flexibility", icon: "🧘" },
                { id: "sports", label: "Sports", icon: "⚽" },
              ].map((t) => (
                <TypeTile
                  key={t.id}
                  id={t.id}
                  label={t.label}
                  icon={<span className="text-3xl">{t.icon}</span>}
                  selected={type === t.id}
                  onSelect={(id) => setType(id as typeof type)}
                  variant={t.id as any}
                />
              ))}
            </div>
          </div>

          <Field
            id="exercise-name"
            label={
              <>
                <Clock className="w-4 h-4 text-info" /> Exercise Name
              </>
            }
          >
            <Input
              id="exercise-name"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g., Morning Run, Bench Press"
              required
              data-autofocus
            />
          </Field>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field id="duration" label="Duration (minutes)">
              <Input
                id="duration"
                type="number"
                value={form.duration}
                onChange={(e) =>
                  setForm((f) => ({ ...f, duration: e.target.value }))
                }
                placeholder="45"
                min={1}
                required
              />
            </Field>
            <Field id="calories" label="Calories Burned">
              <Input
                id="calories"
                type="number"
                value={form.calories}
                onChange={(e) =>
                  setForm((f) => ({ ...f, calories: e.target.value }))
                }
                placeholder="320"
                min={0}
                required
              />
            </Field>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-3 inline-flex items-center gap-2">
              <Zap className="w-4 h-4 text-warning" /> Intensity Level
            </label>
            <div className="grid grid-cols-3 gap-2 segmented">
              {(["Low", "Medium", "High"] as const).map((level) => {
                const pressed = form.intensity === level;
                const tone =
                  level === "High"
                    ? "danger"
                    : level === "Medium"
                      ? "warning"
                      : "success";
                return (
                  <Button
                    key={level}
                    type="button"
                    variant="ghost"
                    data-state={pressed ? "on" : "off"}
                    data-variant={tone}
                    onClick={() => setForm((f) => ({ ...f, intensity: level }))}
                    fullWidth
                  >
                    {level}
                  </Button>
                );
              })}
            </div>
          </div>

          <Field id="notes" label="Notes (optional)">
            <Textarea
              id="notes"
              rows={3}
              value={form.notes}
              onChange={(e) =>
                setForm((f) => ({ ...f, notes: e.target.value }))
              }
              placeholder="How did you feel? Any achievements?"
            />
          </Field>

          <div className="flex gap-3 pt-2">
            <Button
              variant="ghost"
              fullWidth
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button variant="gradientMagenta" type="submit" fullWidth>
              Add Exercise
            </Button>
          </div>
        </form>
      </>
    </Dialog>
  );
}
