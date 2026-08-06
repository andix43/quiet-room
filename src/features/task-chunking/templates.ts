export interface StepTemplate {
  id: string;
  label: string;
  steps: string[];
}

/** Deliberately generic skeletons — the user edits them. Phase 2 replaces this with an LLM call. */
export const STEP_TEMPLATES: StepTemplate[] = [
  {
    id: "writing",
    label: "Writing",
    steps: [
      "Open the document and read the last paragraph",
      "Write one messy sentence, quality doesn't matter",
      "Add three bullet points of what comes next",
      "Fill in one bullet",
      "Save and stop",
    ],
  },
  {
    id: "cleaning",
    label: "Cleaning",
    steps: [
      "Put on sound or a podcast",
      "Get a bag or basket",
      "Pick up only the things that go in the bin",
      "Put away five things that have a home",
      "Wipe one surface",
    ],
  },
  {
    id: "email",
    label: "Email / admin",
    steps: [
      "Open the inbox and read only the subject lines",
      "Pick the one that matters most",
      "Write the reply badly",
      "Fix the first line, then send",
    ],
  },
  {
    id: "leaving",
    label: "Leaving the house",
    steps: ["Shoes on", "Keys, phone, wallet in hand", "Water bottle", "Open the door"],
  },
  {
    id: "blank",
    label: "Blank",
    steps: [""],
  },
];
