export interface LiquidProperty {
  id: string;
  name: string;
  formula: string;
  surfaceTension: number; // mN/m at 20°C
  imfStrength: 'Very Strong' | 'Moderate' | 'Weak';
  imfType: string;
  density: number; // g/cm³
  maxDropsBase: number;
  color: string;
  fluidColor: string;
  domeColor: string;
  description: string;
}

export const LIQUIDS: LiquidProperty[] = [
  {
    id: 'water',
    name: 'Deionized Water',
    formula: 'H₂O',
    surfaceTension: 72.8,
    imfStrength: 'Very Strong',
    imfType: 'Hydrogen Bonding',
    density: 1.00,
    maxDropsBase: 26,
    color: 'text-sky-500 bg-sky-50 border-sky-200',
    fluidColor: '#38bdf8',
    domeColor: 'rgba(56, 189, 248, 0.65)',
    description: 'Highly polar molecules that form an extensive network of strong hydrogen bonds, resulting in an exceptionally high surface tension.'
  },
  {
    id: 'soap',
    name: 'Water + Surfactant (Soap)',
    formula: 'H₂O + Sodium Lauryl Sulfate',
    surfaceTension: 25.0,
    imfStrength: 'Moderate',
    imfType: 'Disrupted Hydrogen Bonding',
    density: 1.01,
    maxDropsBase: 12,
    color: 'text-emerald-600 bg-emerald-50 border-emerald-200',
    fluidColor: '#34d399',
    domeColor: 'rgba(52, 211, 153, 0.5)',
    description: 'Soap molecules are amphiphilic (have polar heads and nonpolar tails). They align at the water surface, wedge between water molecules, and severely disrupt the cohesive hydrogen-bond network.'
  },
  {
    id: 'alcohol',
    name: 'Isopropyl Alcohol (70%)',
    formula: 'C₃H₈O',
    surfaceTension: 22.0,
    imfStrength: 'Weak',
    imfType: 'Dipole-Dipole & Dispersion',
    density: 0.795,
    maxDropsBase: 8,
    color: 'text-amber-600 bg-amber-50 border-amber-200',
    fluidColor: '#fbbf24',
    domeColor: 'rgba(251, 191, 36, 0.4)',
    description: 'Although polar, the larger nonpolar hydrocarbon chain reduces the overall polarity. It cannot form as dense or powerful a hydrogen-bond network as water, leading to a very low surface tension.'
  }
];

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    question: "Why do water droplets bead up on a freshly waxed car rather than spreading flat?",
    options: [
      "Wax molecules are extremely polar and repel the negative oxygen atoms in water.",
      "The cohesive forces within water are much stronger than the adhesive forces between water and the nonpolar wax surface.",
      "Gravity pulls more strongly on water than on the wax layer.",
      "The density of wax is much lower, preventing water from sinking in."
    ],
    correctIndex: 1,
    explanation: "Water is highly polar and forms strong cohesive hydrogen bonds with itself. Wax is a nonpolar hydrocarbon. The adhesive forces between the polar water and nonpolar wax are extremely weak, so water minimizes its surface contact by forming spherical beads."
  },
  {
    id: 2,
    question: "What is a surfactant and how does it affect surface tension?",
    options: [
      "A substance that increases density, thereby forcing surface tension to increase.",
      "A compound that behaves like an electrolyte, doubling the ionic attraction at the surface.",
      "An amphiphilic molecule that localizes at the surface and disrupts cohesive intermolecular forces, lowering surface tension.",
      "A chemical catalyst that speeds up water evaporation by breaking covalent bonds."
    ],
    correctIndex: 2,
    explanation: "Surfactants (Surface Active Agents) have a hydrophilic (water-loving) polar head and a hydrophobic (water-fearing) nonpolar tail. They migrate to the surface of the water, inserting themselves between water molecules. This disrupts the hydrogen bond network, lowering surface tension."
  },
  {
    id: 3,
    question: "As the temperature of a liquid increases, what generally happens to its surface tension?",
    options: [
      "It decreases because increased thermal kinetic energy disrupts intermolecular attractions.",
      "It increases because molecules move faster and collide, creating a denser surface 'skin'.",
      "It remains exactly the same unless a chemical reaction occurs.",
      "It doubles because heat acts as a catalyst for hydrogen bond formation."
    ],
    correctIndex: 0,
    explanation: "Increasing temperature increases the kinetic energy of the molecules. This rapid molecular motion makes it easier to overcome intermolecular attractions, thereby decreasing cohesive forces and reducing surface tension."
  },
  {
    id: 4,
    question: "Which of the following phenomena is NOT a direct result of surface tension?",
    options: [
      "A steel paperclip floating on the surface of calm water.",
      "Water rising up a narrow glass capillary tube.",
      "Water strider insects walking across a pond without sinking.",
      "An ice cube floating at the top of a glass of liquid water."
    ],
    correctIndex: 3,
    explanation: "An ice cube floating in water is due to buoyancy and density differences (ice is less dense than liquid water because of the crystalline structure of ice). A steel paperclip floating, capillary action, and water striders walking are all classic surface tension phenomena."
  },
  {
    id: 5,
    question: "If you observe a concave meniscus in a glass graduated cylinder containing water, this indicates that:",
    options: [
      "Cohesive forces are stronger than adhesive forces.",
      "Adhesive forces between the water and the glass are stronger than the cohesive forces in water.",
      "The water is reacting chemically with the silicate in the glass.",
      "The surface tension has been completely reduced to zero."
    ],
    correctIndex: 1,
    explanation: "A concave meniscus (curving upwards at the edges) occurs because adhesive forces between the polar water molecules and the polar glass walls (SiO₂) are stronger than the cohesive hydrogen bonds holding the water molecules to each other. Water climbs the walls to maximize contact."
  }
];

export interface PostLabQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const POST_LAB_QUESTIONS: PostLabQuestion[] = [
  {
    id: 'pl-1',
    question: "In the virtual penny lab, which liquid held the HIGHEST number of drops, and what was the chemical reason?",
    options: [
      "Isopropyl Alcohol, because it has a large hydrocarbon chain that sticks together.",
      "Deionized Water, due to strong hydrogen bonding creating high cohesive forces.",
      "Soapy water, because soap molecules bind water molecules more tightly together.",
      "None of them; all liquids have identical drop capabilities regardless of chemistry."
    ],
    correctIndex: 1,
    explanation: "Deionized Water has the highest surface tension (~72.8 mN/m) because water molecules are small and highly polar, forming up to four powerful hydrogen bonds with neighbors. This holds the dome together against gravity for many drops before spilling."
  },
  {
    id: 'pl-2',
    question: "Why did adding soap to the water beaker cause the paperclip to sink instantly?",
    options: [
      "The soap molecules coated the metal, making the steel denser than water.",
      "Soap reacted with iron to produce a heavy rust compound.",
      "Soap molecules disrupted the water-water hydrogen bonds, destroying the elastic-like surface layer holding up the paperclip.",
      "Soap increased the water temperature, inducing convection currents that dragged the paperclip down."
    ],
    correctIndex: 2,
    explanation: "The steel paperclip is denser than water and only floats because the surface tension acts as an elastic membrane. Soap molecules intercalate at the surface, reducing surface tension by more than 60%. The weakened cohesive forces can no longer support the paperclip's weight, causing it to sink."
  }
];
