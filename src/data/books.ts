export interface HeroPlacement {
  plane: 1 | 2 | 3;
  left: string;
  top: string;
  rotation: number;
  width: number;
  driftDuration: number;
  driftOffset: number;
}

export interface BookItem {
  id: string;
  title: string;
  author: string;
  cover: string;
  spineColor: string;
  spineHighlight: string;
  progress: number;
  pagesLeft: number;
  chapter: string;
  format: 'EPUB' | 'PDF' | 'TXT' | 'CBZ';
  year: string;
  hero: HeroPlacement;
}

export const BOOKS: BookItem[] = [
  {
    id: 'norwegian-wood',
    title: 'Norwegian Wood',
    author: 'Haruki Murakami',
    cover: '/assets/onboarding_covers/norwegian_wood.jpg',
    spineColor: '#1f4f3f',
    spineHighlight: '#36755f',
    progress: 64,
    pagesLeft: 142,
    chapter: 'Chapter 7',
    format: 'EPUB',
    year: '1987',
    hero: {
      plane: 3,
      left: '6%',
      top: '18%',
      rotation: -7,
      width: 128,
      driftDuration: 42,
      driftOffset: -8,
    },
  },
  {
    id: '1984',
    title: '1984',
    author: 'George Orwell',
    cover: '/assets/onboarding_covers/1984.jpg',
    spineColor: '#7f1d1d',
    spineHighlight: '#a53232',
    progress: 82,
    pagesLeft: 58,
    chapter: 'Part Three · II',
    format: 'EPUB',
    year: '1949',
    hero: {
      plane: 2,
      left: '21%',
      top: '10%',
      rotation: 5,
      width: 96,
      driftDuration: 54,
      driftOffset: 10,
    },
  },
  {
    id: 'half-of-a-yellow-sun',
    title: 'Half of a Yellow Sun',
    author: 'Chimamanda Ngozi Adichie',
    cover: '/assets/onboarding_covers/half_of_a_yellow_sun.jpg',
    spineColor: '#8c5319',
    spineHighlight: '#b87630',
    progress: 41,
    pagesLeft: 256,
    chapter: 'Chapter 14',
    format: 'EPUB',
    year: '2006',
    hero: {
      plane: 3,
      left: '84%',
      top: '15%',
      rotation: 8,
      width: 124,
      driftDuration: 46,
      driftOffset: 6,
    },
  },
  {
    id: 'things-fall-apart',
    title: 'Things Fall Apart',
    author: 'Chinua Achebe',
    cover: '/assets/onboarding_covers/things_fall_apart.jpg',
    spineColor: '#4c2c1d',
    spineHighlight: '#7a4a33',
    progress: 100,
    pagesLeft: 0,
    chapter: 'Finished',
    format: 'PDF',
    year: '1958',
    hero: {
      plane: 1,
      left: '74%',
      top: '7%',
      rotation: -5,
      width: 78,
      driftDuration: 66,
      driftOffset: -6,
    },
  },
  {
    id: 'homegoing',
    title: 'Homegoing',
    author: 'Yaa Gyasi',
    cover: '/assets/onboarding_covers/homegoing.jpg',
    spineColor: '#2d3b4e',
    spineHighlight: '#4a5f7a',
    progress: 100,
    pagesLeft: 0,
    chapter: 'Finished',
    format: 'EPUB',
    year: '2016',
    hero: {
      plane: 2,
      left: '11%',
      top: '63%',
      rotation: 6,
      width: 102,
      driftDuration: 52,
      driftOffset: 12,
    },
  },
  {
    id: 'wind-up-bird',
    title: 'The Wind-Up Bird Chronicle',
    author: 'Haruki Murakami',
    cover: '/assets/onboarding_covers/wind_up_bird.jpg',
    spineColor: '#1f2937',
    spineHighlight: '#3f4f66',
    progress: 29,
    pagesLeft: 432,
    chapter: 'Book One · VIII',
    format: 'EPUB',
    year: '1994',
    hero: {
      plane: 1,
      left: '34%',
      top: '78%',
      rotation: -8,
      width: 82,
      driftDuration: 64,
      driftOffset: -10,
    },
  },
  {
    id: 'pachinko',
    title: 'Pachinko',
    author: 'Min Jin Lee',
    cover: '/assets/onboarding_covers/pachinko.jpg',
    spineColor: '#5b3a29',
    spineHighlight: '#835942',
    progress: 100,
    pagesLeft: 0,
    chapter: 'Finished',
    format: 'EPUB',
    year: '2017',
    hero: {
      plane: 3,
      left: '81%',
      top: '59%',
      rotation: -6,
      width: 126,
      driftDuration: 44,
      driftOffset: -9,
    },
  },
  {
    id: 'klara-and-the-sun',
    title: 'Klara and the Sun',
    author: 'Kazuo Ishiguro',
    cover: '/assets/onboarding_covers/klara_and_the_sun.jpg',
    spineColor: '#a34828',
    spineHighlight: '#ca6d49',
    progress: 55,
    pagesLeft: 138,
    chapter: 'Part Four',
    format: 'EPUB',
    year: '2021',
    hero: {
      plane: 1,
      left: '63%',
      top: '76%',
      rotation: 9,
      width: 80,
      driftDuration: 68,
      driftOffset: 8,
    },
  },
  {
    id: 'the-stranger',
    title: 'The Stranger',
    author: 'Albert Camus',
    cover: '/assets/onboarding_covers/the_stranger.jpg',
    spineColor: '#264653',
    spineHighlight: '#3f6e80',
    progress: 100,
    pagesLeft: 0,
    chapter: 'Finished',
    format: 'TXT',
    year: '1942',
    hero: {
      plane: 2,
      left: '89%',
      top: '41%',
      rotation: 11,
      width: 92,
      driftDuration: 58,
      driftOffset: 6,
    },
  },
  {
    id: 'normal-people',
    title: 'Normal People',
    author: 'Sally Rooney',
    cover: '/assets/onboarding_covers/normal_people.jpg',
    spineColor: '#2c4c5b',
    spineHighlight: '#477286',
    progress: 73,
    pagesLeft: 74,
    chapter: 'Two Months Later',
    format: 'EPUB',
    year: '2018',
    hero: {
      plane: 1,
      left: '4%',
      top: '47%',
      rotation: -10,
      width: 76,
      driftDuration: 62,
      driftOffset: -7,
    },
  },
];

export const DEFAULT_BOOK_ID = 'norwegian-wood';

export interface WeekDayHabit {
  day: string;
  read: boolean;
  isToday?: boolean;
  cover?: string;
}

export const WEEK_HABITS: WeekDayHabit[] = [
  { day: 'S', read: true, cover: '/assets/onboarding_covers/things_fall_apart.jpg' },
  { day: 'M', read: true, cover: '/assets/onboarding_covers/norwegian_wood.jpg' },
  { day: 'T', read: true, cover: '/assets/onboarding_covers/1984.jpg' },
  { day: 'W', read: true, isToday: true, cover: '/assets/onboarding_covers/norwegian_wood.jpg' },
  { day: 'T', read: false },
  { day: 'F', read: false },
  { day: 'S', read: false },
];

