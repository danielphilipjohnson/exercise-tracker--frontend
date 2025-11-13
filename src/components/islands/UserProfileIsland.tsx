import React from "react";
import { TopNav } from "../../components/nav/TopNav";
import {
  Panel,
  SectionHeader,
  Field,
  Input,
  Textarea,
  Button,
  Switch,
} from "../../components/ui";
import { Text } from "../../components/ui/Text";
import {
  Activity,
  Camera,
  Save,
  User,
  Mail,
  Phone,
  MapPin,
  Shield,
} from "lucide-react";

function Avatar({ name }: { name: string }) {
  const initials = name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <div className="size-16 rounded-2xl bg-surface-3 grid place-items-center t-h6">
      {initials}
    </div>
  );
}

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
  item.label === "Profile" ? { ...item, active: true } : item,
);
const right = (
  <button className="btn btn-ghost size-10 rounded-full" aria-label="Account">
    <User className="w-5 h-5" />
  </button>
);

export default function UserProfileIsland() {
  const [form, setForm] = React.useState({
    name: "Alex Johnson",
    email: "alex@example.com",
    phone: "+44 7700 900123",
    bio: "Weekend runner, coffee enthusiast ☕🏃",
    location: "London, UK",
    units: "metric" as "metric" | "imperial",
    weeklyGoalMins: 180,
    newsletter: true,
    push: true,
    marketing: false,
  });

  const [saving, setSaving] = React.useState(false);

  function update<K extends keyof typeof form>(
    key: K,
    value: (typeof form)[K],
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    // mock latency
    await new Promise((r) => setTimeout(r, 900));
    // here you’d call your API; we just log for now
    console.log("Saved profile (mock):", form);
    setSaving(false);
  }

  return (
    <>
      <TopNav logo={logo} items={items} right={right} />

      <form onSubmit={handleSave} className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl grad-purple-pink grid place-items-center">
              <User className="w-5 h-5 text-white" />
            </div>
            <div>
              <Text as="h1" variant="h3" className="mb-0">
                Your Profile
              </Text>
              <Text as="p" variant="regular" className="text-muted">
                Manage your account details and preferences
              </Text>
            </div>
          </div>
          <Button type="submit" className="gap-2">
            <Save className="w-4 h-4" />
            {saving ? "Saving…" : "Save Changes"}
          </Button>
        </div>

        {/* Profile Card */}
        <Panel>
          <SectionHeader title="Profile" />
          <div className="flex items-center gap-4 pb-4">
            <Avatar name={form.name} />
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="gap-2"
              >
                <Camera className="w-4 h-4" /> Change
              </Button>
              <Button type="button" variant="ghost" size="sm">
                Remove
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field id="name" label="Full Name">
              <Input
                id="name"
                value={form.name}
                onChange={(e) => update("name", e.target.value)}
                placeholder="Your name"
                required
              />
            </Field>
            <Field id="location" label="Location">
              <div className="relative">
                <MapPin className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  id="location"
                  className="pl-9"
                  value={form.location}
                  onChange={(e) => update("location", e.target.value)}
                  placeholder="City, Country"
                />
              </div>
            </Field>
            <Field id="email" label="Email">
              <div className="relative">
                <Mail className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  id="email"
                  type="email"
                  className="pl-9"
                  value={form.email}
                  onChange={(e) => update("email", e.target.value)}
                  placeholder="you@example.com"
                  required
                />
              </div>
            </Field>
            <Field id="phone" label="Phone">
              <div className="relative">
                <Phone className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  id="phone"
                  className="pl-9"
                  value={form.phone}
                  onChange={(e) => update("phone", e.target.value)}
                  placeholder="+44 …"
                />
              </div>
            </Field>
            <Field id="bio" label="Bio">
              <Textarea
                id="bio"
                rows={3}
                value={form.bio}
                onChange={(e) => update("bio", e.target.value)}
                placeholder="Tell us a bit about you"
              />
            </Field>
          </div>
        </Panel>

        {/* Preferences */}
        <Panel>
          <SectionHeader title="Preferences" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field id="units" label="Units">
              <div className="grid grid-cols-2 gap-2 segmented">
                {(["metric", "imperial"] as const).map((u) => (
                  <Button
                    key={u}
                    type="button"
                    variant="ghost"
                    data-state={form.units === u ? "on" : "off"}
                    onClick={() => update("units", u)}
                    fullWidth
                  >
                    {u === "metric" ? "Metric (km, kg)" : "Imperial (mi, lb)"}
                  </Button>
                ))}
              </div>
            </Field>
            <Field id="weeklyGoalMins" label="Weekly Active Minutes Goal">
              <Input
                id="weeklyGoalMins"
                type="number"
                min={0}
                value={form.weeklyGoalMins}
                onChange={(e) =>
                  update("weeklyGoalMins", Number(e.target.value || 0))
                }
                placeholder="180"
              />
            </Field>
          </div>
        </Panel>

        {/* Notifications */}
        <Panel>
          <SectionHeader title="Notifications" />
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <Text as="div" variant="medium">
                  Push Notifications
                </Text>
                <Text as="div" variant="small" className="text-muted">
                  Workout reminders and goal progress
                </Text>
              </div>
              <Switch
                checked={form.push}
                onCheckedChange={(v) => update("push", v)}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Text as="div" variant="medium">
                  Email Updates
                </Text>
                <Text as="div" variant="small" className="text-muted">
                  Weekly summaries and insights
                </Text>
              </div>
              <Switch
                checked={form.newsletter}
                onCheckedChange={(v) => update("newsletter", v)}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Text as="div" variant="medium">
                  Marketing Emails
                </Text>
                <Text as="div" variant="small" className="text-muted">
                  Tips, promotions, and new features
                </Text>
              </div>
              <Switch
                checked={form.marketing}
                onCheckedChange={(v) => update("marketing", v)}
              />
            </div>
          </div>
        </Panel>

        {/* Security (mock) */}
        <Panel>
          <SectionHeader
            title="Security"
            meta={<Shield className="w-4 h-4 text-muted" />}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field id="password" label="Password">
              <Input id="password" type="password" value="••••••••" readOnly />
            </Field>
            <div className="flex items-end">
              <Button type="button" variant="outline" disabled>
                Change (mock)
              </Button>
            </div>
          </div>
        </Panel>

        {/* Footer actions */}
        <div className="flex items-center justify-end gap-3">
          <Button type="button" variant="ghost">
            Cancel
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? "Saving…" : "Save Changes"}
          </Button>
        </div>
      </form>
    </>
  );
}
