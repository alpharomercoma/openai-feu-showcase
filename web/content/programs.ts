import type { Program } from "./types";

// The full program taxonomy. Every program is first-class in the nav; programs
// without live assets render as "coming soon". To add a program or discipline,
// add an object here — routing and nav derive from this registry.

export const programs: Program[] = [
  {
    id: "engineering",
    name: "Engineering",
    shortName: "Engineering",
    tagline:
      "From a sentence to a buildable model — CAD generation across every engineering discipline.",
    status: "live",
    accent: "green",
    disciplines: [
      {
        id: "civil",
        name: "Civil Engineering",
        shortName: "Civil",
        blurb:
          "Floor plans, layouts, and static structures — measured, annotated, and export-ready as standard CAD drawings.",
      },
      {
        id: "mechanical",
        name: "Mechanical Engineering",
        shortName: "Mechanical",
        blurb:
          "Moving assemblies and mechanisms — multi-part 3D models with real kinematics you can orbit and explode.",
      },
      {
        id: "computer",
        name: "Computer Engineering",
        shortName: "Computer",
        blurb:
          "Embedded systems and circuits — breadboard prototypes whose 3D model behaves like the running firmware.",
      },
      {
        id: "electrical",
        name: "Electrical Engineering",
        shortName: "Electrical",
        blurb:
          "Power, control, and electrical layouts. Assets for this discipline are on the way.",
      },
    ],
  },
  {
    id: "it",
    name: "Information Technology",
    shortName: "IT",
    tagline: "Systems, networks, and applications that keep the world running.",
    status: "coming-soon",
    accent: "green",
  },
  {
    id: "cs",
    name: "Computer Science",
    shortName: "CS",
    tagline: "Algorithms, data, and the theory behind intelligent software.",
    status: "coming-soon",
    accent: "green",
  },
  {
    id: "mma",
    name: "Multimedia Arts",
    shortName: "MMA",
    tagline: "Design, motion, and story — where creativity meets technology.",
    status: "coming-soon",
    accent: "gold",
  },
];
