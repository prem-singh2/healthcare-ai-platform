// Created by `npm run seed:demo -w @healthcare/api`.
export const DEMO_PASSWORD = "Demo@1234567";

export const DEMO_ACCOUNTS = [
  {
    role: "Patient",
    email: "patient@demo.test",
    text: "Book, track and cancel visits.",
  },
  {
    role: "Doctor",
    email: "doctor@demo.test",
    text: "Handle requests and set working hours.",
  },
  {
    role: "Admin",
    email: "admin@demo.test",
    text: "Add doctors and see every appointment.",
  },
] as const;

// Shown unless switched off. Set NEXT_PUBLIC_DEMO_MODE=false on a real deployment.
export const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE !== "false";
