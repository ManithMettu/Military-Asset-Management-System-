require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../models/User");
const Assignment = require("../models/Assignment");
const Expenditure = require("../models/Expenditure");

const assignmentSeed = [
  {
    base: "Alpha",
    equipmentType: "Assault Rifles",
    quantity: 40,
    assignedTo: "Lt. Harper Team",
    assignedBy: "Commander Stone",
    assignedAt: new Date("2026-04-10T08:30:00Z"),
    note: "Patrol deployment cycle A"
  },
  {
    base: "Bravo",
    equipmentType: "Tactical Vehicles",
    quantity: 6,
    assignedTo: "Transport Unit B2",
    assignedBy: "Commander Vega",
    assignedAt: new Date("2026-04-11T10:15:00Z"),
    note: "Supply convoy escort"
  },
  {
    base: "Alpha",
    equipmentType: "Night Vision Goggles",
    quantity: 25,
    assignedTo: "Recon Squad R7",
    assignedBy: "Commander Stone",
    assignedAt: new Date("2026-04-12T06:10:00Z"),
    note: "Border recon operations"
  },
  {
    base: "Charlie",
    equipmentType: "Ammunition 5.56mm",
    quantity: 1200,
    assignedTo: "Infantry Company C",
    assignedBy: "Commander Reed",
    assignedAt: new Date("2026-04-13T09:45:00Z"),
    note: "Live-fire exercise"
  },
  {
    base: "Bravo",
    equipmentType: "Portable Radios",
    quantity: 18,
    assignedTo: "Signal Team S1",
    assignedBy: "Commander Vega",
    assignedAt: new Date("2026-04-14T12:20:00Z"),
    note: "Comms refresh"
  }
];

const expenditureSeed = [
  {
    base: "Alpha",
    equipmentType: "Ammunition 5.56mm",
    quantity: 600,
    reason: "Training rounds expended",
    expendedAt: new Date("2026-04-10T16:40:00Z")
  },
  {
    base: "Bravo",
    equipmentType: "Fuel Drums",
    quantity: 30,
    reason: "Vehicle fleet operations",
    expendedAt: new Date("2026-04-11T18:05:00Z")
  },
  {
    base: "Charlie",
    equipmentType: "Medical Kits",
    quantity: 12,
    reason: "Field treatment usage",
    expendedAt: new Date("2026-04-12T14:55:00Z")
  },
  {
    base: "Alpha",
    equipmentType: "Smoke Grenades",
    quantity: 45,
    reason: "Tactical drill consumption",
    expendedAt: new Date("2026-04-13T11:30:00Z")
  },
  {
    base: "Bravo",
    equipmentType: "Ammunition 7.62mm",
    quantity: 500,
    reason: "Range qualification usage",
    expendedAt: new Date("2026-04-14T15:25:00Z")
  }
];

async function ensureActorUser() {
  let actor = await User.findOne({ email: "admin@military.local" });
  if (actor) return actor;

  actor = await User.findOne({ role: "ADMIN" });
  if (actor) return actor;

  actor = await User.findOne();
  if (actor) return actor;

  return User.create({
    name: "System Admin",
    email: "admin@military.local",
    password: "Admin@123",
    role: "ADMIN"
  });
}

async function run() {
  try {
    const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/military_asset_management";
    await mongoose.connect(uri);

    const actor = await ensureActorUser();

    const assignmentDocs = assignmentSeed.map((item) => ({ ...item, createdBy: actor._id }));
    const expenditureDocs = expenditureSeed.map((item) => ({ ...item, createdBy: actor._id }));

    const [createdAssignments, createdExpenditures] = await Promise.all([
      Assignment.insertMany(assignmentDocs),
      Expenditure.insertMany(expenditureDocs)
    ]);

    console.log(`Inserted ${createdAssignments.length} assignments.`);
    console.log(`Inserted ${createdExpenditures.length} expenditures.`);
    console.log("Seed data ready for Assignments & Expenditures page.");
    process.exit(0);
  } catch (error) {
    console.error("Seed failed:", error.message);
    process.exit(1);
  }
}

run();
