import React, { useMemo, useState } from "react";
import { Button, Panel } from "../../components/ui";
import { seedDemoFitnessData, type SeedResult } from "../../lib/fitnessdb/devSeed";
import { createFitnessDB } from "../../lib/fitnessdb";

export default function SeedDemoIsland() {
  const [result, setResult] = useState<SeedResult | null>(null);
  const [message, setMessage] = useState("No actions yet");
  const [loading, setLoading] = useState<"seed" | "wipe" | null>(null);

  const summary = useMemo(() => {
    if (!result) return null;
    const firstDate = result.rangeStats[0]?.date;
    const lastDate = result.rangeStats.at(-1)?.date;
    return {
      defs: result.statDefs.length,
      goals: result.goals.length,
      workouts: result.workouts.length,
      today: result.todayStats.length,
      entries: result.rangeStats.length,
      window:
        firstDate && lastDate && firstDate !== lastDate
          ? `${firstDate} → ${lastDate}`
          : firstDate ?? "",
    };
  }, [result]);

  async function handleSeed(clear: boolean) {
    setLoading("seed");
    setMessage("Seeding demo data...");
    try {
      const seeded = await seedDemoFitnessData({ clearBefore: clear });
      setResult(seeded);
      setMessage(
        `Seeded ${seeded.todayStats.length} tile(s) for today across ${seeded.statDefs.length} definitions`,
      );
    } catch (err) {
      console.error(err);
      setMessage((err as Error).message ?? "Failed to seed data");
    } finally {
      setLoading(null);
    }
  }

  async function handleWipe() {
    setLoading("wipe");
    setMessage("Clearing all stored data...");
    try {
      const db = createFitnessDB();
      await db.init();
      await db.importJSON({ stat_defs: [], stats: [], goals: [], workouts: [] });
      setResult(null);
      setMessage("All FitnessDB records removed");
    } catch (err) {
      console.error(err);
      setMessage((err as Error).message ?? "Failed to clear stores");
    } finally {
      setLoading(null);
    }
  }

  return (
    <Panel className="max-w-2xl mx-auto">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">FitnessDB Demo Seeder</h1>
          <p className="text-sm text-muted">
            Dev-only utility to populate IndexedDB with canonical demo data or wipe it clean.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Button onClick={() => handleSeed(true)} loading={loading === "seed"}>
            Seed demo data
          </Button>
          <Button
            variant="outline"
            onClick={handleWipe}
            loading={loading === "wipe"}
          >
            Wipe all data
          </Button>
        </div>

        <div className="rounded-2xl border border-border bg-surface/40 p-4 text-sm">
          <p className="font-semibold">Status</p>
          <p className="text-muted mt-1">
            {message}
          </p>
        </div>

        {summary && (
          <div className="rounded-2xl border border-border p-4 text-sm space-y-2">
            <p className="font-semibold">Last seed snapshot</p>
            <ul className="text-muted list-disc list-inside space-y-1">
              <li>{summary.defs} stat definition(s)</li>
              <li>{summary.goals} goal(s)</li>
              <li>{summary.workouts} workout(s)</li>
              <li>{summary.today} card(s) for today</li>
              <li>{summary.entries} historical entries</li>
              {summary.window && <li>Range: {summary.window}</li>}
            </ul>
          </div>
        )}
      </div>
    </Panel>
  );
}
