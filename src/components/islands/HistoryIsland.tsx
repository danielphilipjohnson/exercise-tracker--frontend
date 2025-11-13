import React from "react";

import {
  Activity,
  Dumbbell,
  Flame,
  Filter,
  Search,
  Trash2,
  User,
} from "lucide-react";
import { TopNav } from "../../components/nav/TopNav";
import {
  Panel,
  SectionHeader,
  Button,
  Input,
  Badge,
  BarsMiniChart,
  Row,
  Column,
} from "../../components/ui";
import { Text } from "../../components/ui/Text";

// --- mock data ---------------------------------------------------
type Intensity = "Low" | "Medium" | "High";
type Type = "Cardio" | "Strength" | "Flexibility" | "Sports";

type Workout = {
  id: string;
  dateISO: string; // e.g. "2025-10-20"
  name: string;
  durationMin: number;
  calories: number;
  type: Type;
  intensity: Intensity;
};

const seed: Workout[] = [
  {
    id: "w1",
    dateISO: "2025-10-24",
    name: "Morning Run",
    durationMin: 45,
    calories: 420,
    type: "Cardio",
    intensity: "High",
  },
  {
    id: "w2",
    dateISO: "2025-10-24",
    name: "Yoga Flow",
    durationMin: 30,
    calories: 150,
    type: "Flexibility",
    intensity: "Low",
  },
  {
    id: "w3",
    dateISO: "2025-10-23",
    name: "Upper Body",
    durationMin: 60,
    calories: 380,
    type: "Strength",
    intensity: "Medium",
  },
  {
    id: "w4",
    dateISO: "2025-10-22",
    name: "HIIT Session",
    durationMin: 25,
    calories: 310,
    type: "Cardio",
    intensity: "High",
  },
  {
    id: "w5",
    dateISO: "2025-10-22",
    name: "Five-a-side",
    durationMin: 50,
    calories: 420,
    type: "Sports",
    intensity: "High",
  },
  {
    id: "w6",
    dateISO: "2025-10-21",
    name: "Mobility Routine",
    durationMin: 20,
    calories: 90,
    type: "Flexibility",
    intensity: "Low",
  },
];

const weekly = [
  { label: "Mon", value: 65 },
  { label: "Tue", value: 80 },
  { label: "Wed", value: 45 },
  { label: "Thu", value: 90 },
  { label: "Fri", value: 70 },
  { label: "Sat", value: 100 },
  { label: "Sun", value: 55 },
];

// --- helpers -----------------------------------------------------
function groupByDate(items: Workout[]) {
  const map = new Map<string, Workout[]>();
  for (const w of items) {
    const key = w.dateISO;
    map.set(key, [...(map.get(key) ?? []), w]);
  }
  // sort by date desc
  return Array.from(map.entries()).sort(([a], [b]) => (a < b ? 1 : -1));
}

const typeOptions: Type[] = ["Cardio", "Strength", "Flexibility", "Sports"];
const intensityOptions: Intensity[] = ["Low", "Medium", "High"];

// --- nav slots ---------------------------------------------------
import { navItems } from "../../data/navItems";

const logo = (
  <a href={navItems[0].href} className="inline-flex items-center gap-2">
    <div className="w-9 h-9 rounded-2xl grad-purple-pink grid place-items-center">
      <Activity className="w-5 h-5 text-white" />
    </div>
    <span className="t-h5">FitTrack</span>
  </a>
);

// ... other code ...

const items = navItems.map((item) =>
  item.label === "History" ? { ...item, active: true } : item,
);
const right = (
  <button className="btn btn-ghost size-10 rounded-full" aria-label="Account">
    <User className="w-5 h-5" />
  </button>
);

// --- main island -------------------------------------------------
export default function HistoryIsland() {
  const [query, setQuery] = React.useState("");
  const [type, setType] = React.useState<Type | "">("");
  const [intensity, setIntensity] = React.useState<Intensity | "">("");
  const [from, setFrom] = React.useState("");
  const [to, setTo] = React.useState("");
  const [data, setData] = React.useState<Workout[]>(seed);

  const filtered = React.useMemo(() => {
    return data.filter((w) => {
      if (query && !w.name.toLowerCase().includes(query.toLowerCase()))
        return false;
      if (type && w.type !== type) return false;
      if (intensity && w.intensity !== intensity) return false;
      if (from && w.dateISO < from) return false;
      if (to && w.dateISO > to) return false;
      return true;
    });
  }, [data, query, type, intensity, from, to]);

  const grouped = React.useMemo(() => groupByDate(filtered), [filtered]);

  const totalMinutes = filtered.reduce((a, b) => a + b.durationMin, 0);
  const totalCalories = filtered.reduce((a, b) => a + b.calories, 0);

  function remove(id: string) {
    setData((prev) => prev.filter((w) => w.id !== id));
  }

  return (
    <>
      <TopNav logo={logo} items={items} right={right} />

      <div className="p-6 space-y-6">
        {/* Page header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl grad-purple-pink grid place-items-center">
              <Dumbbell className="w-6 h-6 text-white" />
            </div>
            <div>
              <Text as="h1" variant="h3" className="mb-0">
                History
              </Text>
              <Text as="p" variant="regular" className="text-muted">
                Review and filter your past workouts
              </Text>
            </div>
          </div>
        </div>

        {/* Summary + mini chart */}
        <Row cols={3}>
          <Column>
            <Panel>
              <SectionHeader title="This Week" meta={<span>Minutes</span>} />
              <BarsMiniChart data={weekly} tokenClass="grad-purple-pink" />
            </Panel>
          </Column>
          <Column>
            <Panel className="h-full">
              <SectionHeader title="Total Minutes" />
              <Text as="div" variant="h3">
                {totalMinutes}
              </Text>
              <Text as="div" variant="small" className="text-muted">
                in current filter
              </Text>
            </Panel>
          </Column>
          <Column>
            <Panel className="h-full">
              <SectionHeader title="Total Calories" />
              <div className="inline-flex items-center gap-2">
                <Flame className="w-5 h-5 text-warning" />
                <Text as="div" variant="h3">
                  {totalCalories}
                </Text>
              </div>
              <Text as="div" variant="small" className="text-muted">
                in current filter
              </Text>
            </Panel>
          </Column>
        </Row>

        {/* Filters */}
        <Panel>
          <SectionHeader
            title="Filters"
            meta={<Filter className="w-4 h-4 text-muted" />}
          />

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            {/* Search */}
            <div className="relative h-max">
              <Search className="w-4 h-4 text-white absolute left-3 top-1/2 -translate-y-1/2 z-10" />
              <Input
                className="pl-9"
                placeholder="Search workout name…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>

            {/* Type segmented */}
            <div className="segmented grid grid-cols-2 md:grid-cols-4 gap-2">
              {(["", ...typeOptions] as const).map((t) => {
                const active = type === t;
                return (
                  <Button
                    key={t || "any"}
                    type="button"
                    variant="ghost"
                    data-state={active ? "on" : "off"}
                    onClick={() => setType(t as any)}
                    fullWidth
                  >
                    {t || "Any"}
                  </Button>
                );
              })}
            </div>

            {/* Intensity segmented */}
            <div className="segmented grid grid-cols-3 gap-2">
              {(["", ...intensityOptions] as const).map((v) => {
                const active = intensity === v;
                const tone =
                  v === "High"
                    ? "danger"
                    : v === "Medium"
                      ? "warning"
                      : "success";
                return (
                  <Button
                    key={v || "any"}
                    type="button"
                    variant="ghost"
                    data-state={active ? "on" : "off"}
                    data-variant={v ? tone : undefined}
                    onClick={() => setIntensity(v as any)}
                    fullWidth
                  >
                    {v || "Any"}
                  </Button>
                );
              })}
            </div>

            {/* Date range */}
            <div className="grid grid-cols-2 gap-2">
              <Input
                type="date"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
              />
              <Input
                type="date"
                value={to}
                onChange={(e) => setTo(e.target.value)}
              />
            </div>
          </div>
        </Panel>

        {/* Results */}
        <Panel>
          <SectionHeader
            title="Workouts"
            meta={<span>{filtered.length} total</span>}
          />
          {grouped.length === 0 ? (
            <div className="text-muted">No workouts match your filters.</div>
          ) : (
            <div className="space-y-6">
              {grouped.map(([dateISO, items]) => (
                <div key={dateISO}>
                  <Text as="h3" variant="h5" className="mb-3">
                    {new Date(dateISO).toLocaleDateString(undefined, {
                      weekday: "short",
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </Text>

                  <div className="divide-y divide-border rounded-xl border border-border overflow-hidden">
                    {items.map((w) => (
                      <div
                        key={w.id}
                        className="p-4 flex items-center justify-between gap-4 bg-surface/50"
                      >
                        <div className="flex items-center gap-4 min-w-0">
                          <div className="w-10 h-10 rounded-xl grad-purple-pink grid place-items-center shrink-0">
                            <Dumbbell className="w-5 h-5 text-white" />
                          </div>
                          <div className="min-w-0">
                            <div className="font-semibold truncate">
                              {w.name}
                            </div>
                            <div className="text-sm text-muted truncate">
                              {w.type}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-6 text-sm">
                          <div className="text-right">
                            <div className="text-muted">Duration</div>
                            <div className="font-semibold">
                              {w.durationMin} min
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-muted">Calories</div>
                            <div className="font-semibold">{w.calories}</div>
                          </div>
                          <Badge data-intensity={w.intensity as any}>
                            {w.intensity}
                          </Badge>

                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Delete ${w.name}`}
                            onClick={() => remove(w.id)}
                          >
                            <Trash2 className="w-5 h-5" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Panel>
      </div>
    </>
  );
}
