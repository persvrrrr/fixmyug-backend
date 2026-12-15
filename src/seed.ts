import mongoose from "mongoose"
import Category from "./models/Category.ts"
import Building from "./models/Building.ts"

const CATEGORIES = [
  { name: "Electrical", description: "Faulty lights, exposed wiring, broken sockets", icon: "zap" },
  { name: "Plumbing", description: "Clogged sinks, leaking pipes, broken WC", icon: "droplets" },
  { name: "Furniture", description: "Damaged chairs, broken desks, missing boards", icon: "armchair" },
  { name: "Structural", description: "Cracked walls, broken windows, ceiling damage", icon: "building" },
  { name: "Sanitation", description: "Overflowing bins, dirty restrooms, pest issues", icon: "trash" },
  { name: "IT/Network", description: "No WiFi, broken projectors, faulty outlets", icon: "wifi" },
  { name: "Safety", description: "Fire extinguisher missing, broken locks, no exit signs", icon: "shield" },
  { name: "Other", description: "Anything that does not fit the above", icon: "help-circle" },
]

const BUILDINGS = [
  { name: "JQB (J.Q. Baiden)", code: "JQB", campus: "Main Campus", floors: 3 },
  { name: "N Block", code: "NBLK", campus: "Main Campus", floors: 4 },
  { name: "Balme Library", code: "BALME", campus: "Main Campus", floors: 3 },
  { name: "Legon Hall", code: "LH", campus: "Main Campus", floors: 3 },
  { name: "Akuafo Hall", code: "AH", campus: "Main Campus", floors: 3 },
  { name: "Commonwealth Hall", code: "CH", campus: "Main Campus", floors: 4 },
  { name: "Volta Hall", code: "VH", campus: "Main Campus", floors: 3 },
  { name: "Pentagon Hall", code: "PH", campus: "Main Campus", floors: 5 },
  { name: "UGCS (Computer Science)", code: "UGCS", campus: "Main Campus", floors: 3 },
  { name: "Business School", code: "UGBS", campus: "Main Campus", floors: 4 },
  { name: "Great Hall", code: "GH", campus: "Main Campus", floors: 2 },
  { name: "Central Cafeteria", code: "CAFE", campus: "Main Campus", floors: 1 },
]

export async function seed() {
  const catCount = await Category.countDocuments()
  if (catCount === 0) {
    await Category.insertMany(CATEGORIES)
    console.log(`Seeded ${CATEGORIES.length} categories`)
  }

  const buildCount = await Building.countDocuments()
  if (buildCount === 0) {
    await Building.insertMany(BUILDINGS)
    console.log(`Seeded ${BUILDINGS.length} buildings`)
  }
}
