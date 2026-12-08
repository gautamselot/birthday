/** Edit these to personalise the site. */
export const SISTER_NAME = "Didi";
export const FROM = "Your brother";

const img = (n: number) => `/images/${String(n).padStart(2, "0")}.jpg`;

/** Every photo, in the order they were taken (used for the heart wall). */
export const ALL_PHOTOS = Array.from({ length: 92 }, (_, i) => img(i + 1));

/** Her with him (the guy in specs). Shown inside the beating heart. */
export const COUPLE_PHOTOS = [
  52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 64, 65, 70, 71, 72, 73, 74, 75, 76,
  77, 80, 81, 82, 83, 84, 85, 86, 87, 88, 90,
].map(img);

/** A curated mix for the memories strip. */
export const MEMORY_PHOTOS = [
  1, 3, 6, 8, 10, 12, 13, 15, 17, 19, 20, 22, 23, 27, 28, 31, 32, 37, 41, 45, 47,
  49, 50, 68,
].map(img);

export const HERO_PHOTO = img(49);
export const HERO_PHOTO_ALT = img(63);

export const VIDEOS = [1, 2, 3, 4, 5].map((n) => ({
  src: `/videos/v0${n}.mp4`,
  poster: `/videos/v0${n}.jpg`,
}));

/** Set to e.g. { src: "/videos/special.mp4", poster: "/videos/special.jpg" } when it's ready. */
export const SPECIAL_VIDEO: { src: string; poster: string } | null = null;

export const LETTER = [
  `Happy birthday to the person who has always been my first best friend.`,
  `Growing up with you meant someone to fight with, laugh with, and always, always be protected by. You made every ordinary day feel like an adventure, and you still do.`,
  `This year is special. You found someone who looks at you the way you deserve to be looked at, and seeing you this happy is the best gift I could ask for.`,
  `I hope this year brings you endless laughter, quiet mornings, wild adventures, and every little thing your heart wishes for.`,
  `No matter how far life takes us, I'm always right here, cheering the loudest.`,
];
