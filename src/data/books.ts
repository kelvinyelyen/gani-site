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
    id: 'the-stranger',
    title: 'The Stranger',
    author: 'Albert Camus',
    cover: '/assets/covers/the_stranger.jpg',
    spineColor: '#141414',
    spineHighlight: '#363636',
    progress: 68,
    pagesLeft: 39,
    chapter: 'Part II · Ch. 3',
    format: 'EPUB',
    year: '1942',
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
    cover: '/assets/covers/1984.jpg',
    spineColor: '#e83a2c',
    spineHighlight: '#f56154',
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
    id: 'homegoing',
    title: 'Homegoing',
    author: 'Yaa Gyasi',
    cover: '/assets/covers/homegoing.jpg',
    spineColor: '#c94f26',
    spineHighlight: '#e87148',
    progress: 100,
    pagesLeft: 0,
    chapter: 'Finished',
    format: 'EPUB',
    year: '2016',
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
    id: 'myth-of-sisyphus',
    title: 'The Myth of Sisyphus',
    author: 'Albert Camus',
    cover: '/assets/covers/myth_of_sisyphus.jpg',
    spineColor: '#0b0c18',
    spineHighlight: '#2b2e44',
    progress: 44,
    pagesLeft: 118,
    chapter: 'Absurd Reasoning',
    format: 'PDF',
    year: '1942',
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
    id: 'stay-with-me',
    title: 'Stay with Me',
    author: 'Ayọ̀bámi Adébáyọ̀',
    cover: '/assets/covers/stay_with_me.jpg',
    spineColor: '#5c2d91',
    spineHighlight: '#834ec0',
    progress: 51,
    pagesLeft: 142,
    chapter: 'Chapter 9',
    format: 'EPUB',
    year: '2017',
    hero: {
      plane: 3,
      left: '5%',
      top: '63%',
      rotation: 7,
      width: 120,
      driftDuration: 52,
      driftOffset: 12,
    },
  },
  {
    id: 'the-metamorphosis',
    title: 'The Metamorphosis',
    author: 'Franz Kafka',
    cover: '/assets/covers/the_metamorphosis.jpg',
    spineColor: '#d9440a',
    spineHighlight: '#f2662e',
    progress: 100,
    pagesLeft: 0,
    chapter: 'Finished',
    format: 'TXT',
    year: '1915',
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
    id: 'half-of-a-yellow-sun',
    title: 'Half of a Yellow Sun',
    author: 'Chimamanda Ngozi Adichie',
    cover: '/assets/covers/half_of_a_yellow_sun.jpg',
    spineColor: '#d9a441',
    spineHighlight: '#f2ca74',
    progress: 41,
    pagesLeft: 256,
    chapter: 'Chapter 14',
    format: 'EPUB',
    year: '2006',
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
    id: 'the-dilemma-of-a-ghost',
    title: 'The Dilemma of a Ghost',
    author: 'Ama Ata Aidoo',
    cover: '/assets/covers/dilemma_of_a_ghost.jpg',
    spineColor: '#cf3619',
    spineHighlight: '#ec5a3c',
    progress: 63,
    pagesLeft: 42,
    chapter: 'Act III',
    format: 'EPUB',
    year: '1965',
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
    id: 'the-plague',
    title: 'The Plague',
    author: 'Albert Camus',
    cover: '/assets/covers/the_plague.jpg',
    spineColor: '#0d4d66',
    spineHighlight: '#22708c',
    progress: 29,
    pagesLeft: 218,
    chapter: 'Part II',
    format: 'EPUB',
    year: '1947',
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
    id: 'crime-and-punishment',
    title: 'Crime and Punishment',
    author: 'Fyodor Dostoevsky',
    cover: '/assets/covers/crime_and_punishment.jpg',
    spineColor: '#181715',
    spineHighlight: '#3a3834',
    progress: 55,
    pagesLeft: 288,
    chapter: 'Part IV · Ch. 2',
    format: 'EPUB',
    year: '1866',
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
  {
    id: 'things-fall-apart',
    title: 'Things Fall Apart',
    author: 'Chinua Achebe',
    cover: '/assets/covers/things_fall_apart.jpg',
    spineColor: '#d9481f',
    spineHighlight: '#ef6b43',
    progress: 100,
    pagesLeft: 0,
    chapter: 'Finished',
    format: 'PDF',
    year: '1958',
    hero: {
      plane: 1,
      left: '48%',
      top: '8%',
      rotation: -4,
      width: 74,
      driftDuration: 60,
      driftOffset: -6,
    },
  },
  {
    id: 'beyond-good-and-evil',
    title: 'Beyond Good and Evil',
    author: 'Friedrich Nietzsche',
    cover: '/assets/covers/beyond_good_and_evil.jpg',
    spineColor: '#2b3332',
    spineHighlight: '#4d5957',
    progress: 34,
    pagesLeft: 174,
    chapter: 'The Free Spirit',
    format: 'EPUB',
    year: '1886',
    hero: {
      plane: 1,
      left: '49%',
      top: '80%',
      rotation: 6,
      width: 74,
      driftDuration: 64,
      driftOffset: 7,
    },
  },
];

export const DEFAULT_BOOK_ID = 'the-stranger';

export interface WeekDayHabit {
  day: string;
  read: boolean;
  isToday?: boolean;
  cover?: string;
}

export const WEEK_HABITS: WeekDayHabit[] = [
  { day: 'S', read: true, cover: '/assets/covers/things_fall_apart.jpg' },
  { day: 'M', read: true, cover: '/assets/covers/dilemma_of_a_ghost.jpg' },
  { day: 'T', read: true, cover: '/assets/covers/1984.jpg' },
  { day: 'W', read: true, isToday: true, cover: '/assets/covers/the_stranger.jpg' },
  { day: 'T', read: false },
  { day: 'F', read: false },
  { day: 'S', read: false },
];
