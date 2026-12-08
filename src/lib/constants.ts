/** Edit these to personalise the site. */
export const NAME = "Chaitali";
export const NICK = "Chaitu";
export const FROM = "Your little brother";
export const BIRTHDAY = { day: 9, month: 12 }; // 9 December
export const ENGAGED_ON = "1 November 2026";
/** Set an exact date (e.g. "2027-02-14") to show a live countdown. Null shows "February 2027". */
export const WEDDING_DATE: string | null = null;

const img = (n: number) => `/images/${String(n).padStart(2, "0")}.jpg`;

/** public/images/Heart: only these fill the heart. */
export const HEART_PHOTOS = [
  52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 64, 65, 70, 71, 72, 73, 74, 75, 76, 77, 81, 82, 84, 85, 86, 88, 90,
].map((n) => `/images/Heart/${n}.jpg`);

/** Her, on her own: the swipe deck. */
export const SOLO_PHOTOS = [50, 2, 3, 13, 19, 23, 28, 29, 39, 40, 44, 45, 92, 51, 63, 68, 69, 78, 6, 49].map(img);

/** Everyone and everything else: the parallax wall. */
export const WALL_PHOTOS = [
  1, 4, 5, 7, 8, 9, 10, 11, 12, 14, 15, 16, 17, 18, 20, 21, 22, 24, 25, 26, 27, 30, 31, 32, 33, 34, 35, 36, 37, 38,
  41, 42, 43, 46, 47, 48, 66, 67, 79, 89, 91,
].map(img);

/** Little captions under the wall photos (you and her). Cycles if there are more photos than captions. */
export const WALL_CAPTIONS = [
  "partners in crime",
  "you & me, always",
  "my first best friend",
  "didi knows best",
  "trouble × 2",
  "core memory",
  "same silly smile",
  "remember this one?",
  "my safe place",
  "the good old days",
  "still my hero",
  "matching chaos",
  "best day ever",
  "little me, big sis",
  "laughing again",
  "home is her",
  "that one trip",
  "she's the boss",
  "us, unfiltered",
  "forever team",
];

export const HERO_PHOTO = img(49);

const heart = (n: number) => `/images/Heart/${n}.jpg`;
/** Love story chapters (photos with him). */
export const STORY = [
  {
    when: "Once upon a time",
    title: "Then he walked in",
    text: "Specs, a shy smile, and suddenly our Chaitu was smiling at her phone a lot more than usual.",
    photos: [heart(88), heart(90), heart(81)],
  },
  {
    when: ENGAGED_ON,
    title: "She said yes 💍",
    text: "In a dreamy blue lehenga, with the whole family cheering, two hearts made it official.",
    photos: [heart(53), heart(75), heart(59)],
  },
  {
    when: "Every day since",
    title: "Falling more each day",
    text: "Twirls, stolen glances and the kind of laughter you can see in every photo.",
    photos: [img(80), img(87), img(83)],
  },
  {
    when: "February 2027",
    title: "Forever begins",
    text: "The big day is almost here. The most beautiful bride, and the proudest little brother in the crowd.",
    photos: [heart(77), heart(71), heart(56)],
  },
];

export const VIDEOS = [1, 2, 3, 4, 5].map((n) => ({ src: `/videos/v0${n}.mp4`, poster: `/videos/v0${n}.jpg` }));

export const REASONS = [
  "You've been my guiding light through the years.",
  "You always stood up for me, my fault or not.",
  "We fight like cats, but we can't live without each other.",
  "You're my big sister and my best friend.",
  "You've been like a mother to me, my second mother.",
  "You're the strongest woman I know, just like Mummy.",
];

export const STOOD_UP = [
  { front: "When it was my fault…", back: "…you stood up for me." },
  { front: "When it wasn't my fault…", back: "…you stood up for me." },
  { front: "When everyone was against me…", back: "…you stood right next to me." },
];

export const LETTER = [
  `Happy birthday to my big sister, the one who has been my guiding light through all these years.`,
  `You've been like a mother to me, my second mother. You've done so much for me, more than I can ever repay, and most of it you never even mentioned.`,
  `You are the strongest woman I have ever seen, just like Mummy. So strong, so understanding, and always the one who makes everything okay.`,
  `You have always stood up for me. When it was my fault, and when it wasn't. You never once asked whose fault it was before taking my side. That's just who you are.`,
  `We fight. A lot. Loudly. But we both know the truth: we can't live without each other, and I wouldn't trade a single one of those fights for anything.`,
  `This year is a big one. On 1 November you said yes, and this February I get to watch you become a bride. I'm so happy for you, and so proud of the woman you are.`,
  `Before February comes, let's make these few days together amazing. Every laugh, every silly fight, every late-night talk. I want to soak up all of it.`,
  `Wherever life takes you next, I'll always be right behind you, the way you've always been there for me. I really, really love you, Chaitu.`,
];
