export const weekly = [
  { label: "Mon", value: 65 },
  { label: "Tue", value: 80 },
  { label: "Wed", value: 45 },
  { label: "Thu", value: 90 },
  { label: "Fri", value: 70 },
  { label: "Sat", value: 100 },
  { label: "Sun", value: 55 },
];

export const workouts = [
  {
    name: "Morning Run",
    duration: "45 min",
    calories: 420,
    type: "Cardio",
    intensity: "High",
  },
  {
    name: "Upper Body",
    duration: "60 min",
    calories: 380,
    type: "Strength",
    intensity: "Medium",
  },
  {
    name: "Yoga Flow",
    duration: "30 min",
    calories: 150,
    type: "Flexibility",
    intensity: "Low",
  },
  {
    name: "HIIT Session",
    duration: "25 min",
    calories: 310,
    type: "Cardio",
    intensity: "High",
  },
];

export const goals = [
  {
    label: "Active Minutes",
    value: 45,
    max: 60,
    variant: "brand" as const,
    unit: "min",
  },
  {
    label: "Calories",
    value: 820,
    max: 1000,
    variant: "danger" as const,
    unit: "kcal",
  },
  {
    label: "Steps",
    value: 7234,
    max: 10000,
    variant: "success" as const,
    unit: "",
  },
  {
    label: "Water Intake",
    value: 6,
    max: 8,
    variant: "info" as const,
    unit: "glasses",
  },
];
