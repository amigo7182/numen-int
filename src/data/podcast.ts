// Numen's podcast «Идеальный шторм» and its newest episodes, copied from the approved design
// (design/reference/Main.dc.html). Everything about the show lives in this one file, so a
// live feed (GET /api/podcast/episodes, see design/HANDOFF.md section 5) can replace it later
// without touching the section.

export interface PodcastEpisode {
  /** As shown in the list: "05". */
  number: string;
  /** The episode title. Russian in both languages of the site. */
  title: string;
  /** English gloss of the title, shown only on the English site. A draft to confirm with the hosts. */
  subtitle: string;
  /** 'YYYY-MM-DD'. */
  date: string;
  durationMinutes: number;
  url: string;
}

export interface PodcastShow {
  /** Russian in both languages of the site. */
  title: string;
  /** English gloss of the title, shown only on the English site. */
  subtitle: string;
  appleUrl: string;
  youtubeUrl: string;
  instagramUrl: string;
}

export const PODCAST: PodcastShow = {
  title: 'Идеальный шторм',
  subtitle: 'The Perfect Storm',
  appleUrl:
    'https://podcasts.apple.com/kz/podcast/%D0%B8%D0%B4%D0%B5%D0%B0%D0%BB%D1%8C%D0%BD%D1%8B%D0%B9-%D1%88%D1%82%D0%BE%D1%80%D0%BC/id1802279881?l=ru',
  youtubeUrl: 'https://youtube.com/@idealnystorm',
  instagramUrl: 'https://www.instagram.com/idealnyistorm/',
};

/** The three newest episodes, newest first. */
export const RECENT_EPISODES: PodcastEpisode[] = [
  {
    number: '05',
    title: 'В недрах Земли и коридорах Джорджтауна',
    subtitle: 'Deep in the Earth and the corridors of Georgetown',
    date: '2025-04-24',
    durationMinutes: 78,
    url: 'https://podcasts.apple.com/kz/podcast/%D1%8D%D0%BF%D0%B8%D0%B7%D0%BE%D0%B4-5-%D0%B2-%D0%BD%D0%B5%D0%B4%D1%80%D0%B0%D1%85-%D0%B7%D0%B5%D0%BC%D0%BB%D0%B8-%D0%B8-%D0%BA%D0%BE%D1%80%D0%B8%D0%B4%D0%BE%D1%80%D0%B0%D1%85-%D0%B4%D0%B6%D0%BE%D1%80%D0%B4%D0%B6%D1%82%D0%B0%D1%83%D0%BD%D0%B0/id1802279881?i=1000704774289&l=ru',
  },
  {
    number: '04',
    title: 'Тарифные войны и глобальные игры: мир в движении',
    subtitle: 'Tariff wars and global games: a world in motion',
    date: '2025-04-15',
    durationMinutes: 44,
    url: 'https://podcasts.apple.com/kz/podcast/%D1%8D%D0%BF%D0%B8%D0%B7%D0%BE%D0%B4-4-%D1%82%D0%B0%D1%80%D0%B8%D1%84%D0%BD%D1%8B%D0%B5-%D0%B2%D0%BE%D0%B9%D0%BD%D1%8B-%D0%B8-%D0%B3%D0%BB%D0%BE%D0%B1%D0%B0%D0%BB%D1%8C%D0%BD%D1%8B%D0%B5-%D0%B8%D0%B3%D1%80%D1%8B-%D0%BC%D0%B8%D1%80-%D0%B2-%D0%B4%D0%B2%D0%B8%D0%B6%D0%B5%D0%BD%D0%B8%D0%B8/id1802279881?i=1000703669506&l=ru',
  },
  {
    number: '03',
    title: 'Быть или казаться: геополитическая идентичность Казахстана',
    subtitle: 'To be or to seem: Kazakhstan’s geopolitical identity',
    date: '2025-03-27',
    durationMinutes: 50,
    url: 'https://podcasts.apple.com/kz/podcast/%D1%8D%D0%BF%D0%B8%D0%B7%D0%BE%D0%B4-3-%D0%B1%D1%8B%D1%82%D1%8C-%D0%B8%D0%BB%D0%B8-%D0%BA%D0%B0%D0%B7%D0%B0%D1%82%D1%8C%D1%81%D1%8F-%D0%B3%D0%B5%D0%BE%D0%BF%D0%BE%D0%BB%D0%B8%D1%82%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B0%D1%8F-%D0%B8%D0%B4%D0%B5%D0%BD%D1%82%D0%B8%D1%87%D0%BD%D0%BE%D1%81%D1%82%D1%8C/id1802279881?i=1000701137045&l=ru',
  },
];
