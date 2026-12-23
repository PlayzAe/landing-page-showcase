import { CalendarDays, Camera, Gem, Headphones, Landmark, Plane, PlaneTakeoff, type LucideIcon } from "lucide-react";

export interface Demo {
  /** Its folder in demos/, which is also its address and the name of its picture in public/shots/. */
  id: string;
  name: string;
  about: string;
  icon: LucideIcon;
  /** Taken from the page itself. Colours the bead and the button. */
  tint: string;
}

// Newest first. To add a page: put it in demos/, take a 1200 x 750 picture of it, and add a line here.
export const demos: Demo[] = [
  { id: "demo7", name: "SpaceBuds Pro", about: "A 3D story set in a museum.", icon: Headphones, tint: "#e79a4c" },
  { id: "demo2", name: "Airlines", about: "Travel, seen through a plane window.", icon: Plane, tint: "#ff7487" },
  { id: "demo6", name: "Ratw", about: "A day planner in a field of flowers.", icon: CalendarDays, tint: "#7fa6ff" },
  { id: "demo3", name: "JetCrest", about: "Private jet charters at dusk.", icon: PlaneTakeoff, tint: "#f0b08c" },
  { id: "demo4", name: "GlobalBank", about: "Project software over green hills.", icon: Landmark, tint: "#4fd07c" },
  { id: "demo1", name: "Cinematic Gold", about: "A photographer's archive of night work.", icon: Camera, tint: "#d8bd94" },
  { id: "demo5", name: "CoreOs", about: "Building materials, shown like gemstones.", icon: Gem, tint: "#f0cf55" },
];
