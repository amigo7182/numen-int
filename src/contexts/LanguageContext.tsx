import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type Language = 'en' | 'ru';

// The visitor's choice is remembered in this browser under this key.
const STORAGE_KEY = 'numen.language';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  // Looks up a dot path such as 'home.hero.titleLines'. Entries are strings, or arrays and
  // objects for structured copy. A missing entry returns the key itself, so a gap shows up
  // on the page instead of silently falling back to the other language.
  t: (key: string) => any;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
}

function readStoredLanguage(): Language {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === 'en' || stored === 'ru') return stored;
  } catch {
    // Storage can be blocked (privacy settings); English is the default.
  }
  return 'en';
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  // Read synchronously so a returning Russian-language visitor never sees an English flash.
  const [language, setLanguageState] = useState<Language>(readStoredLanguage);

  // Screen readers, hyphenation and font fallback all follow <html lang>.
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = useCallback((next: Language) => {
    setLanguageState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Not remembered, but the switch still applies for this visit.
    }
  }, []);

  const t = useCallback(
    (key: string): any => {
      let value: any = translations[language];
      for (const part of key.split('.')) {
        if (value === null || typeof value !== 'object') return key;
        value = value[part];
      }
      return value !== undefined ? value : key;
    },
    [language],
  );

  const value = useMemo(() => ({ language, setLanguage, t }), [language, setLanguage, t]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

// Every key must exist in both languages. English copy is the approved design's
// (design/reference/Main.dc.html). Article text (title, body, author, tags) comes from the
// database and is shown as stored; the admin pages are English only.
const translations = {
  en: {
    meta: {
      siteTitle: 'Numen',
    },
    header: {
      skip: 'Skip to content',
      homeLabel: 'Numen, home',
      primaryNav: 'Primary',
      menu: 'Menu',
      close: 'Close',
      menuNav: 'Menu',
      language: 'Language',
    },
    // Section links, shared by the header and footer.
    nav: {
      'what-we-do': 'What we do',
      digest: 'Daily digest',
      platform: 'Platform',
      forecasting: 'Forecasting',
      advisory: 'Advisory',
      analysis: 'Analysis',
      podcast: 'Podcast',
      team: 'Team',
      'central-asia': 'Why Central Asia',
      risks: 'Risk areas',
      mission: 'Mission',
    },
    home: {
      hero: {
        titleLines: ['The Strategic', 'Analytics', 'Company'],
        forEurasia: 'for Eurasia',
        leadLeft: 'We don’t just explain what happened.',
        leadRight: 'We identify what happens next.',
        cta: 'Read the analysis',
        inFocus: 'In focus',
        capitals: 'Focus the globe on a capital',
        globe: 'A dotted globe centred on Eurasia. It turns to each regional capital in turn. Drag to rotate it.',
        compass: ['Foresight', 'Signals', 'Scenarios', 'Risk'],
      },
      // The globe's cities. Countries are shown for the capitals it scans.
      cities: {
        astana: { name: 'Astana', country: 'Kazakhstan' },
        tashkent: { name: 'Tashkent', country: 'Uzbekistan' },
        bishkek: { name: 'Bishkek', country: 'Kyrgyzstan' },
        dushanbe: { name: 'Dushanbe', country: 'Tajikistan' },
        ashgabat: { name: 'Ashgabat', country: 'Turkmenistan' },
        baku: { name: 'Baku', country: 'Azerbaijan' },
        tbilisi: { name: 'Tbilisi', country: 'Georgia' },
        yerevan: { name: 'Yerevan', country: 'Armenia' },
        ulaanbaatar: { name: 'Ulaanbaatar', country: 'Mongolia' },
        almaty: { name: 'Almaty' },
        moscow: { name: 'Moscow' },
        beijing: { name: 'Beijing' },
        istanbul: { name: 'Istanbul' },
        tehran: { name: 'Tehran' },
        urumqi: { name: 'Ürümqi' },
        aktau: { name: 'Aktau' },
      },
      services: {
        title: 'From signal to decision',
        intro:
          'Three disciplines, one chain of reasoning. Each step feeds the next, so a recommendation can always be traced back to the evidence behind it.',
        platform: {
          name: 'Platform',
          label: 'AI signal detection',
          description:
            'Models that monitor regional press, official statements, and trade and market data, then flag the shifts worth an analyst’s attention.',
        },
        forecasting: {
          name: 'Forecasting',
          label: 'Scenarios & foresight',
          description:
            'Signals become explicit scenarios, each with its assumptions and likelihood stated, and revisited as new evidence comes in.',
        },
        advisory: {
          name: 'Advisory',
          label: 'Decision advantage',
          description:
            'Briefings and tailored analysis for investors, companies and public institutions with decisions to make in the region.',
        },
      },
      // The daily digest section and the #/digests archive. Digest titles, summaries and
      // dates come from the database.
      digest: {
        title: 'Daily digest',
        intro: 'Short daily briefings on what changed across the region and why it matters.',
        inThisDigest: 'In this digest',
        readDigest: 'Read the digest',
        earlier: 'Earlier digests',
        all: 'All digests',
        back: 'Back to the daily digest',
        loading: 'Loading the latest digest…',
        error: 'The digests could not be loaded. Please try again later.',
        empty: 'No digests have been published yet.',
        archive: {
          title: 'All digests',
          intro: 'Every daily digest, newest first.',
          loading: 'Loading the digests…',
        },
      },
      analysis: {
        title: 'Central Asian Analysis & Daily Digests',
        intro: 'Commentary on Central Asia and the wider region from the Numen team.',
        filters: 'Filter analysis by topic',
        all: 'All',
        readArticle: 'Read the article',
        loading: 'Loading the latest analysis…',
        error: 'The analysis could not be loaded. Please try again later.',
        empty: 'No analysis has been published yet.',
      },
      team: {
        title: 'The team',
        intro:
          'Founders with backgrounds in political analysis, infrastructure investment, energy security and machine learning.',
        linkedin: '{name} on LinkedIn',
        members: {
          kabdygali: {
            role: 'CEO and Co-Founder',
            expertise: 'Political analysis and infrastructure investment',
            education: 'Harvard College',
          },
          mussa: {
            role: 'CTO and Co-Founder',
            expertise: 'AI applications, data science and machine learning',
            education: 'Columbia University',
          },
          bakirov: {
            role: 'Co-Founder',
            expertise: 'Geopolitical risk, energy security and public policy',
            education: 'Harvard Kennedy School',
          },
          amangeldinov: {
            role: 'Strategic Advisor to the CEO',
            expertise: 'American and Eurasian Studies',
          },
        },
      },
      // The next three sections are adapted from the previous site, without its unsourced
      // figures, partnership claims, investment and roadmap content.
      region: {
        title: 'Central Asia at a historic inflection point',
        intro:
          'China’s Belt and Road Initiative, Russia’s evolving influence, vast energy resources and growing geopolitical weight make Central Asia one of the world’s most critical, yet least understood, regions.',
        whyTitle: 'Why it matters now',
        reasons: [
          'A strategic corridor between Europe and Asia, drawing major infrastructure investment',
          'Vast untapped energy and mineral resources: oil, gas, uranium and rare earths',
          'A growing population and fast-expanding consumer markets',
          'Intensifying geopolitical competition between China, Russia, the United States and the EU',
          'A critical role in global supply chains and energy security',
        ],
        gapTitle: 'The intelligence gap',
        gapText:
          'Despite its importance, Central Asia remains underserved by existing intelligence providers. Global firms often lack regional expertise, and regional analysis rarely combines global standards with modern data tools.',
        answerTitle: 'Our answer',
        answerText:
          'We close this gap by combining AI with deep regional expertise, giving companies and governments the precise, actionable intelligence they need to navigate Central Asia’s complexity.',
      },
      risks: {
        title: 'The risks we track',
        intro: 'From politics and markets to energy and water: the areas we follow across the region.',
        areas: {
          political: { name: 'Political stability', description: 'Stability indicators and assessment of regime risk.' },
          economic: { name: 'Economic volatility', description: 'Volatility forecasting and currency risk.' },
          social: { name: 'Social unrest', description: 'Early signs of unrest, read through public sentiment.' },
          trade: { name: 'Cross-border trade', description: 'Trade flow analysis and alerts on disruption.' },
          energy: { name: 'Energy security', description: 'Monitoring of energy supply and pipeline risk.' },
          water: { name: 'Water and environment', description: 'Conflicts over water resources and environmental risk.' },
        },
      },
      // The show and episode titles stay in Russian in both languages (src/data/podcast.ts).
      podcast: {
        byline: '{subtitle}, a podcast by Numen',
        description:
          'Numen co-founders Sagit Bakirov and Talgat Kabdygali discuss Kazakhstan’s politics, world events and global trends from a studio in Cambridge, Massachusetts, and interview politicians and experts. In Russian.',
        coverAlt: 'Podcast cover: a storm cloud with two lightning bolts above the words Идеальный шторм, by Numen',
        listenApple: 'Listen on Apple Podcasts',
        watchYoutube: 'Watch on YouTube',
        instagram: 'Instagram',
        recent: 'Recent episodes',
        allEpisodes: 'All episodes',
        newTab: '(opens in a new tab)',
        duration: { hoursMinutes: '{h} h {m} min', hours: '{h} h', minutes: '{m} min' },
      },
      mission: {
        title: 'Transforming uncertainty into strategic advantage',
        statement:
          'We give clients AI-enhanced intelligence that goes beyond traditional analysis. By bringing together economic indicators, political developments and public sentiment, we turn the region’s data into actionable insight for strategic decisions in Central Asian markets.',
        visionTitle: 'Vision',
        vision:
          'To become the definitive intelligence platform for Central Asia, trusted by global leaders for critical decisions in one of the world’s most dynamic emerging regions.',
        valuesTitle: 'Core values',
        values: {
          precision: { name: 'Precision', description: 'Uncompromising accuracy in every analysis.' },
          innovation: { name: 'Innovation', description: 'Pioneering AI methods for geopolitical intelligence.' },
          integrity: { name: 'Integrity', description: 'Objective, unbiased insight, free from political influence.' },
          expertise: { name: 'Expertise', description: 'Deep regional knowledge combined with technological excellence.' },
        },
      },
    },
    footer: {
      tagline: 'The Strategic Analytics Company for Eurasia',
      whatWeDo: 'What we do',
      company: 'Company',
      podcast: 'Podcast',
      follow: 'Follow Numen',
    },
    article: {
      loading: 'Loading…',
      notFound: 'This article could not be found. It may have been removed.',
      loadError: 'The article could not be loaded. Please try again later.',
      backButton: 'Back to analysis',
      share: 'Share',
      linkCopied: 'Link copied',
      tags: 'Tags',
      moreTitle: 'More from Numen',
      moreDescription:
        "Explore our analysis and daily digests on Central Asia's economic trends, geopolitical developments and strategic shifts.",
      viewAll: 'View all articles',
    },
    // Article types and categories (the admin form's fixed lists), and read time.
    labels: {
      types: {
        Article: 'Article',
        'Daily Digest': 'Daily Digest',
      },
      categories: {
        Economics: 'Economics',
        Trade: 'Trade',
        Energy: 'Energy',
        Geopolitics: 'Geopolitics',
        Environment: 'Environment',
        Technology: 'Technology',
        Digest: 'Digest',
      },
      // null: English shows the read time exactly as stored ("4 min read").
      readTime: null,
    },
  },
  ru: {
    meta: {
      siteTitle: 'Numen',
    },
    header: {
      skip: 'Перейти к содержанию',
      homeLabel: 'Numen, главная',
      primaryNav: 'Основная навигация',
      menu: 'Меню',
      close: 'Закрыть',
      menuNav: 'Меню',
      language: 'Язык',
    },
    nav: {
      'what-we-do': 'Что мы делаем',
      digest: 'Ежедневный дайджест',
      platform: 'Платформа',
      forecasting: 'Прогнозы',
      advisory: 'Консалтинг',
      analysis: 'Аналитика',
      podcast: 'Подкаст',
      team: 'Команда',
      'central-asia': 'Почему Центральная Азия',
      risks: 'Риски',
      mission: 'Миссия',
    },
    home: {
      hero: {
        titleLines: ['Стратегическая', 'аналитическая', 'компания'],
        forEurasia: 'для Евразии',
        leadLeft: 'Мы не просто объясняем, что произошло.',
        leadRight: 'Мы определяем, что произойдёт дальше.',
        cta: 'Читать аналитику',
        inFocus: 'В фокусе',
        capitals: 'Повернуть глобус к столице',
        globe:
          'Точечный глобус с центром на Евразии. Он по очереди поворачивается к каждой столице региона. Перетащите, чтобы повернуть его.',
        compass: ['Предвидение', 'Сигналы', 'Сценарии', 'Риск'],
      },
      cities: {
        astana: { name: 'Астана', country: 'Казахстан' },
        tashkent: { name: 'Ташкент', country: 'Узбекистан' },
        bishkek: { name: 'Бишкек', country: 'Кыргызстан' },
        dushanbe: { name: 'Душанбе', country: 'Таджикистан' },
        ashgabat: { name: 'Ашхабад', country: 'Туркменистан' },
        baku: { name: 'Баку', country: 'Азербайджан' },
        tbilisi: { name: 'Тбилиси', country: 'Грузия' },
        yerevan: { name: 'Ереван', country: 'Армения' },
        ulaanbaatar: { name: 'Улан-Батор', country: 'Монголия' },
        almaty: { name: 'Алматы' },
        moscow: { name: 'Москва' },
        beijing: { name: 'Пекин' },
        istanbul: { name: 'Стамбул' },
        tehran: { name: 'Тегеран' },
        urumqi: { name: 'Урумчи' },
        aktau: { name: 'Актау' },
      },
      services: {
        title: 'От сигнала к решению',
        intro:
          'Три дисциплины, одна цепочка рассуждений. Каждый шаг становится основой для следующего, поэтому любую рекомендацию всегда можно проследить до фактов, на которых она построена.',
        platform: {
          name: 'Платформа',
          label: 'ИИ-мониторинг сигналов',
          description:
            'Модели отслеживают региональную прессу, официальные заявления, торговые и рыночные данные и отмечают сдвиги, которые заслуживают внимания аналитика.',
        },
        forecasting: {
          name: 'Прогнозы',
          label: 'Сценарии и предвидение',
          description:
            'Сигналы превращаются в чёткие сценарии: для каждого указаны допущения и вероятность, и каждый пересматривается по мере появления новых данных.',
        },
        advisory: {
          name: 'Консалтинг',
          label: 'Преимущество в решениях',
          description:
            'Брифинги и аналитика под задачу для инвесторов, компаний и государственных институтов, которым предстоит принимать решения в регионе.',
        },
      },
      digest: {
        title: 'Ежедневный дайджест',
        intro: 'Короткие ежедневные обзоры: что изменилось в регионе и почему это важно.',
        inThisDigest: 'В этом выпуске',
        readDigest: 'Читать дайджест',
        earlier: 'Предыдущие выпуски',
        all: 'Все выпуски',
        back: 'Назад к дайджесту',
        loading: 'Загружаем свежий дайджест…',
        error: 'Не удалось загрузить дайджесты. Попробуйте позже.',
        empty: 'Дайджесты пока не опубликованы.',
        archive: {
          title: 'Все выпуски дайджеста',
          intro: 'Все ежедневные дайджесты, от новых к старым.',
          loading: 'Загружаем дайджесты…',
        },
      },
      analysis: {
        title: 'Анализ Центральной Азии и ежедневные дайджесты',
        intro: 'Комментарии команды Numen о Центральной Азии и регионе в целом.',
        filters: 'Фильтр по темам',
        all: 'Все',
        readArticle: 'Читать статью',
        loading: 'Загружаем свежую аналитику…',
        error: 'Не удалось загрузить аналитику. Попробуйте позже.',
        empty: 'Аналитика пока не опубликована.',
      },
      team: {
        title: 'Команда',
        intro:
          'Основатели с опытом в политическом анализе, инфраструктурных инвестициях, энергетической безопасности и машинном обучении.',
        linkedin: '{name} в LinkedIn',
        members: {
          kabdygali: {
            role: 'Генеральный директор и сооснователь',
            expertise: 'Политический анализ и инфраструктурные инвестиции',
            education: 'Гарвардский колледж',
          },
          mussa: {
            role: 'Технический директор и сооснователь',
            expertise: 'Прикладной ИИ, наука о данных и машинное обучение',
            education: 'Колумбийский университет',
          },
          bakirov: {
            role: 'Сооснователь',
            expertise: 'Геополитические риски, энергетическая безопасность и государственная политика',
            education: 'Школа Кеннеди Гарвардского университета',
          },
          amangeldinov: {
            role: 'Стратегический советник генерального директора',
            expertise: 'Американские и евразийские исследования',
          },
        },
      },
      region: {
        title: 'Центральная Азия на историческом переломе',
        intro:
          'Китайская инициатива «Пояс и путь», меняющееся влияние России, огромные запасы энергоресурсов и растущий геополитический вес делают Центральную Азию одним из самых важных и при этом наименее изученных регионов мира.',
        whyTitle: 'Почему это важно сейчас',
        reasons: [
          'Стратегический коридор между Европой и Азией, привлекающий крупные инвестиции в инфраструктуру',
          'Огромные неосвоенные запасы энергоресурсов и полезных ископаемых: нефть, газ, уран, редкоземельные металлы',
          'Растущее население и быстро расширяющиеся потребительские рынки',
          'Усиление геополитической конкуренции между Китаем, Россией, США и ЕС',
          'Ключевая роль в глобальных цепочках поставок и энергетической безопасности',
        ],
        gapTitle: 'Аналитический разрыв',
        gapText:
          'При всей своей значимости Центральная Азия по-прежнему плохо охвачена существующими аналитическими компаниями. Глобальным фирмам часто не хватает знания региона, а региональной аналитике редко удаётся сочетать мировые стандарты с современными инструментами работы с данными.',
        answerTitle: 'Наш ответ',
        answerText:
          'Мы закрываем этот разрыв, соединяя искусственный интеллект с глубоким знанием региона, и даём компаниям и государственным органам точную практическую аналитику для работы в сложных условиях Центральной Азии.',
      },
      risks: {
        title: 'Риски, которые мы отслеживаем',
        intro: 'От политики и рынков до энергетики и воды: направления, за которыми мы следим в регионе.',
        areas: {
          political: { name: 'Политическая стабильность', description: 'Индикаторы стабильности и оценка режимных рисков.' },
          economic: { name: 'Экономическая волатильность', description: 'Прогноз волатильности и валютные риски.' },
          social: { name: 'Социальная напряжённость', description: 'Ранние признаки волнений по анализу общественных настроений.' },
          trade: { name: 'Трансграничная торговля', description: 'Анализ торговых потоков и предупреждения о сбоях.' },
          energy: { name: 'Энергетическая безопасность', description: 'Мониторинг энергоснабжения и рисков для трубопроводов.' },
          water: { name: 'Вода и экология', description: 'Конфликты из-за водных ресурсов и экологические риски.' },
        },
      },
      podcast: {
        byline: 'Подкаст Numen',
        description:
          'Сооснователи Numen Сагит Бакиров и Талгат Кабдыгали обсуждают политику Казахстана, мировые события и глобальные тренды в студии в Кембридже (штат Массачусетс) и беседуют с политиками и экспертами.',
        coverAlt: 'Обложка подкаста: грозовая туча с двумя молниями над словами «Идеальный шторм» и подписью BY NUMEN',
        listenApple: 'Слушать в Apple Podcasts',
        watchYoutube: 'Смотреть на YouTube',
        instagram: 'Instagram',
        recent: 'Последние выпуски',
        allEpisodes: 'Все выпуски',
        newTab: '(открывается в новой вкладке)',
        duration: { hoursMinutes: '{h} ч {m} мин', hours: '{h} ч', minutes: '{m} мин' },
      },
      mission: {
        title: 'Превращаем неопределённость в стратегическое преимущество',
        statement:
          'Мы даём клиентам аналитику на основе ИИ, которая выходит за рамки традиционного анализа. Сводя воедино экономические показатели, политические события и общественные настроения, мы превращаем данные о регионе в практические выводы для стратегических решений на рынках Центральной Азии.',
        visionTitle: 'Видение',
        vision:
          'Стать ведущей аналитической платформой по Центральной Азии, которой доверяют мировые лидеры при принятии важнейших решений в одном из самых динамичных развивающихся регионов мира.',
        valuesTitle: 'Наши ценности',
        values: {
          precision: { name: 'Точность', description: 'Безупречная точность в каждом анализе.' },
          innovation: { name: 'Инновации', description: 'Передовые методы ИИ в геополитической аналитике.' },
          integrity: { name: 'Честность', description: 'Объективные и беспристрастные выводы без политического влияния.' },
          expertise: { name: 'Экспертиза', description: 'Глубокое знание региона в сочетании с технологическим мастерством.' },
        },
      },
    },
    footer: {
      tagline: 'Стратегическая аналитическая компания для Евразии',
      whatWeDo: 'Что мы делаем',
      company: 'Компания',
      podcast: 'Подкаст',
      follow: 'Numen в соцсетях',
    },
    article: {
      loading: 'Загрузка…',
      notFound: 'Статья не найдена. Возможно, она была удалена.',
      loadError: 'Не удалось загрузить статью. Попробуйте позже.',
      backButton: 'Назад к аналитике',
      share: 'Поделиться',
      linkCopied: 'Ссылка скопирована',
      tags: 'Теги',
      moreTitle: 'Другие материалы Numen',
      moreDescription:
        'Аналитика и ежедневные дайджесты об экономических тенденциях, геополитических событиях и стратегических сдвигах в Центральной Азии.',
      viewAll: 'Все статьи',
    },
    labels: {
      types: {
        Article: 'Статья',
        'Daily Digest': 'Ежедневный дайджест',
      },
      categories: {
        Economics: 'Экономика',
        Trade: 'Торговля',
        Energy: 'Энергетика',
        Geopolitics: 'Геополитика',
        Environment: 'Экология',
        Technology: 'Технологии',
        Digest: 'Дайджест',
      },
      readTime: '{n} мин чтения',
    },
  },
};
