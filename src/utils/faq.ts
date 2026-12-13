/** One question on the FAQ page. Each string in answer is a paragraph. */
export type FaqItem = { id: string; question: string; answer: string[] }

/** The FAQ, in the order the page shows it. Kept as plain text so the page and its search data say the same thing. */
export const FAQ: FaqItem[] = [
  {
    id: "what",
    question: "What is ReLap?",
    answer: [
      "ReLap is a race strategy what-if simulator. You pick a past Grand Prix and a driver, change their pit stops or tyres, and see how the race would have played out, lap by lap, next to what really happened.",
      "It's free, there's no account, and it's an unofficial fan project.",
    ],
  },
  {
    id: "official",
    question: "Is ReLap official?",
    answer: [
      "No. ReLap is an unofficial fan project and isn't associated with Formula 1, the FIA, any team or any driver. Formula 1 and related names are trademarks of their owners.",
    ],
  },
  {
    id: "how",
    question: "How does the simulator work?",
    answer: [
      "For every race, ReLap fits a lap-time model to the real laps: each driver's pace, the car getting lighter as fuel burns, how fast each tyre compound is, how quickly it wears, and how much a car loses following closely behind another. Only clean laps are used, so laps behind a safety car, pit laps and lap 1 don't skew it.",
      "When you change a driver's strategy, their lap times start from what they really did, and the model adds the difference your change makes on each lap: fresher or older tyres, another compound, more or fewer stops. With no change, you get exactly the real race back, and things the model doesn't know about, like lap 1 or a mistake, stay in.",
      "Then every car races the cars around it. A new pass needs a clear pace advantage, set per track, and a car stuck behind another loses time in dirty air.",
    ],
  },
  {
    id: "tyres",
    question: "How does tyre wear work, and what is the tyre cliff?",
    answer: [
      "Each compound gets a little slower with every lap it's used, at a rate measured from that race.",
      "Teams usually pit before a tyre falls away, so real laps rarely show the drop. ReLap gives each dry compound a usual life for the race, the longest anyone actually ran it. Keep a tyre out past that life and each extra lap costs more than the one before, so stretching a stint too far gets expensive quickly.",
    ],
  },
  {
    id: "safety-car",
    question: "What happens under a safety car?",
    answer: [
      "Safety cars, virtual safety cars and red flags happen exactly when they did in the real race. Under a safety car the field queues up and nobody passes except through the pits, so a stop costs far less. A stop you add under the same safety car as cars that really stopped then takes the same pit time they did, so cars that stop together keep their order.",
      "ReLap doesn't invent new safety cars or crashes: race control does what it really did.",
    ],
  },
  {
    id: "rivals",
    question: "Do the other drivers react to my strategy?",
    answer: [
      "Yes, up to five cars near your driver can. If your new stop takes a place from one of them, it may answer by pitting under the same safety car or by covering the undercut on the next lap, but only when that wins the place back. Everyone else keeps their real strategy and races the cars around them under the same overtaking and dirty-air rules.",
      "There are no team orders yet.",
    ],
  },
  {
    id: "accuracy",
    question: "How accurate are the results?",
    answer: [
      "They're estimates from a simple model, not predictions. Every result says how far to trust it and notes anything the model had to guess, like a compound nobody ran or a pit loss with too few stops to measure.",
      "A real race has far more going on than any model: mistakes, weather, tyre temperatures, team calls. Treat a result as a well-informed what-if, not as what would certainly have happened.",
    ],
  },
  {
    id: "2018",
    question: "Why do races start from 2018?",
    answer: [
      "Lap-by-lap tyre data, which compound each car was on and how old it was, is only available from the 2018 season on. Without it the model can't measure tyre wear, so earlier races are left out.",
    ],
  },
  {
    id: "data",
    question: "Where does the data come from?",
    answer: [
      "Lap times, tyres, pit stops and race control messages come through FastF1, an open-source Python library for timing data. ReLap loads each race once and stores it, and new races are added after the race weekend.",
    ],
  },
  {
    id: "saved",
    question: "Where are my saved what-ifs kept?",
    answer: [
      "Only in your browser, on this device. They're never sent to ReLap, so they won't show up on another device, and clearing this site's data in your browser removes them.",
    ],
  },
  {
    id: "slow",
    question: "Why is the first load sometimes slow?",
    answer: [
      "ReLap runs on free hosting, and its server goes to sleep after a quiet spell. The first visit after that waits about a minute while it wakes up, and everything is quick again after that.",
    ],
  },
]
