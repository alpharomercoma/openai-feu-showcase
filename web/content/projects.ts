import type { Project } from "./types";

// The live project registry — the "output" half of each prompt → output pairing.
// Prompts are the VERBATIM requests that generated each asset.
//
// To add an asset: (1) drop files in a discipline folder at the repo root,
// (2) add a Project object here, (3) add a matching entry to
// scripts/sync-assets.mjs, then run `pnpm build`. Asset web paths below point at
// public/assets/<slug>/, which the sync script populates.

const houseFloorPlan: Project = {
  id: "civil-house-floor-plan",
  slug: "house-floor-plan",
  title: "Single-Storey House Floor Plan",
  program: "engineering",
  discipline: "civil",
  status: "live",
  outputKind: "drawing-2d",
  blurb:
    "A fully annotated floor plan for a one-storey, three-bedroom house — dimensioned rooms, walls, doors, and fixtures, generated as a standards-style 2D CAD drawing (DXF) in millimetres.",
  prompt:
    "Now for civil engineering, make me an accurate and complete floor plan for a first floor house",
  tags: ["Floor plan", "DXF", "2D drafting", "Architecture", "Residential"],
  viewerFile: "civil-engineering/house-floor-plan/house_floor_plan.dxf",
  assets: {
    previewImage: "/assets/house-floor-plan/preview.png",
    images: [
      {
        src: "/assets/house-floor-plan/preview.png",
        alt: "Annotated single-storey house floor plan with dimensioned rooms",
      },
    ],
    sourceCodePath: "/assets/house-floor-plan/source.py",
    sourceLanguage: "python",
    downloads: [{ label: "DXF", file: "house_floor_plan.dxf", sizeLabel: "1.2 MB" }],
  },
};

const axleMotor: Project = {
  id: "mech-axle-motor",
  slug: "axle-motor",
  title: "IEC 90L Three-Phase Induction Motor",
  program: "engineering",
  discipline: "mechanical",
  status: "live",
  outputKind: "model-3d",
  blurb:
    "A standards-referenced 1.5 kW industrial induction motor as a labeled 10-part 3D assembly — stator housing, end shields, output shaft, cooling fan and cover, terminal box, eye-bolt, and nameplate. Orbit it, or pull it apart into an exploded view.",
  prompt:
    "Create an axle motor for mechanical engineering using CAD. Research on how to implement this as well the technical specifications. We will be using this to relate to mechanical engineering students. We will be showcasing how AI can help generate engineering assets related to their program",
  tags: ["IEC 90L", "Induction motor", "STEP assembly", "Drivetrain", "Exploded view"],
  viewerFile: "mechanical-engineering/axle-motor/axle_motor.step",
  assets: {
    glb: "/assets/axle-motor/model.glb",
    poster: "/assets/axle-motor/renders/iso.png",
    images: [
      { src: "/assets/axle-motor/renders/iso.png", alt: "Isometric view of the IEC 90L motor" },
      { src: "/assets/axle-motor/renders/front.png", alt: "Front view of the motor" },
      { src: "/assets/axle-motor/renders/right.png", alt: "Right side view of the motor" },
      { src: "/assets/axle-motor/renders/top.png", alt: "Top view of the motor" },
      { src: "/assets/axle-motor/renders/exploded_iso.png", alt: "Exploded isometric view showing all parts" },
      { src: "/assets/axle-motor/renders/exploded_front.png", alt: "Exploded front view" },
    ],
    specMarkdownPath: "/assets/axle-motor/spec.md",
    sourceCodePath: "/assets/axle-motor/source.py",
    sourceLanguage: "python",
    downloads: [
      { label: "GLB", file: "axle_motor.glb", sizeLabel: "239 KB" },
      { label: "STEP", file: "axle_motor.step", sizeLabel: "773 KB" },
      { label: "STL", file: "axle_motor.stl", sizeLabel: "369 KB" },
    ],
  },
};

const carAxleMotor: Project = {
  id: "mech-car-axle-motor",
  slug: "car-axle-motor",
  title: "Driven Rear Axle Assembly",
  program: "engineering",
  discipline: "mechanical",
  status: "live",
  outputKind: "model-3d",
  blurb:
    "An automotive driven solid rear axle that illustrates drivetrain power flow — differential carrier and pinion, axle tubes, half-shafts, wheel hubs, brake discs, and spring perches. The viewer simulates the 3.55:1 final-drive ratio with the wheels and pinion turning together.",
  prompt: "Okay, but what I meant was an axle motor of a car. Create this in another folder",
  tags: ["Rear axle", "Differential", "Drivetrain", "Automotive", "3.55:1 ratio"],
  viewerFile: "mechanical-engineering/car-axle-motor/car_axle_motor.step",
  assets: {
    glb: "/assets/car-axle-motor/model.glb",
    poster: "/assets/car-axle-motor/renders/iso.png",
    images: [
      { src: "/assets/car-axle-motor/renders/iso.png", alt: "Isometric view of the rear axle assembly" },
      { src: "/assets/car-axle-motor/renders/front.png", alt: "Front view of the rear axle" },
      { src: "/assets/car-axle-motor/renders/top.png", alt: "Top view of the rear axle" },
      { src: "/assets/car-axle-motor/renders/exploded_iso.png", alt: "Exploded isometric view of the axle" },
      { src: "/assets/car-axle-motor/renders/exploded_top.png", alt: "Exploded top view of the axle" },
    ],
    specMarkdownPath: "/assets/car-axle-motor/spec.md",
    sourceCodePath: "/assets/car-axle-motor/source.py",
    sourceLanguage: "python",
    downloads: [
      { label: "GLB", file: "car_axle_motor.glb", sizeLabel: "316 KB" },
      { label: "STEP", file: "car_axle_motor.step", sizeLabel: "434 KB" },
      { label: "STL", file: "car_axle_motor.stl", sizeLabel: "431 KB" },
    ],
  },
};

const arduinoParkingSensor: Project = {
  id: "compe-arduino-parking-sensor",
  slug: "arduino-parking-sensor",
  title: "Arduino Ultrasonic Parking Sensor",
  program: "engineering",
  discipline: "computer",
  status: "live",
  outputKind: "model-3d",
  blurb:
    "An Arduino Uno wired on a solderless breadboard as an ultrasonic parking sensor. An HC-SR04 reads distance and the Arduino lights green (clear), yellow (caution), or red (stop — plus a buzzer). The model behaves like the running firmware.",
  prompt:
    "For computer engineering, make an arduino breadboard with CAD. Think of an interesting and real use case.",
  tags: ["Arduino Uno", "HC-SR04", "Breadboard", "Embedded", "Firmware simulation"],
  viewerFile: "computer-engineering/arduino-parking-sensor/arduino_parking_sensor.step",
  assets: {
    glb: "/assets/arduino-parking-sensor/model.glb",
    poster: "/assets/arduino-parking-sensor/renders/iso.png",
    images: [
      { src: "/assets/arduino-parking-sensor/renders/iso.png", alt: "Isometric view of the breadboard assembly" },
      { src: "/assets/arduino-parking-sensor/renders/top.png", alt: "Top-down wiring view" },
      { src: "/assets/arduino-parking-sensor/renders/front.png", alt: "Front view of the assembly" },
    ],
    states: [
      {
        key: "green",
        label: "Clear · > 60 cm",
        tone: "green",
        src: "/assets/arduino-parking-sensor/states/green.png",
        alt: "Green LED lit — path clear, more than 60 cm away",
      },
      {
        key: "yellow",
        label: "Caution · 25–60 cm",
        tone: "gold",
        src: "/assets/arduino-parking-sensor/states/yellow.png",
        alt: "Yellow LED lit — caution, 25 to 60 cm away",
      },
      {
        key: "red",
        label: "Stop · < 25 cm + buzzer",
        tone: "red",
        src: "/assets/arduino-parking-sensor/states/red.png",
        alt: "Red LED lit and buzzer active — stop, closer than 25 cm",
      },
    ],
    specMarkdownPath: "/assets/arduino-parking-sensor/spec.md",
    sourceCodePath: "/assets/arduino-parking-sensor/source.py",
    sourceLanguage: "python",
    downloads: [
      { label: "GLB", file: "arduino_parking_sensor.glb", sizeLabel: "2.8 MB" },
      { label: "STEP", file: "arduino_parking_sensor.step", sizeLabel: "3.6 MB" },
      { label: "STL", file: "arduino_parking_sensor.stl", sizeLabel: "3.8 MB" },
    ],
  },
};

export const projects: Project[] = [
  houseFloorPlan,
  axleMotor,
  carAxleMotor,
  arduinoParkingSensor,
];
