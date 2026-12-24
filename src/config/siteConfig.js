/**
 * Central config file — edit anything here to personalize the entire site!
 */

export const SITE_CONFIG = {
  title: 'Under the Aurora Sky',
  subtitle: 'A winter wish woven from starlight, love & memories',
  dateBadge: 'Christmas · 2026',
  footerNote: 'Hover & click any gift under the tree · Scroll to zoom right into the words',

  // Background looping video (your aurora sleigh video!)
  backgroundVideo: '/media/theme.mp4',

  // Settings for the 3D Christmas Tree of Sentences (color-matched to theme.mp4!)
  tree: {
    // Every branch & twig is written using these phrases
    words: [
      'I love you Kanisha',
      'Merry Christmas ♥',
      'Forever Yours',
      'Under the Aurora',
      'Always Us ♥',
    ],
    height: 4.4,
    radius: 1.78,
    levels: 22,
    buildTime: 5.5, // seconds for the tree to finish writing itself
    colours: [0xfff4d4, 0xffd166, 0x72efdd, 0xb8f2ff, 0xffffff, 0xffd6a5, 0x48cae4],
    bulbCount: 740,
    ornamentCount: 105,
    snowCount: 2500,
    autoRotateSpeed: 0.55,
  },

  // The 4 gift boxes at the bottom of the Christmas tree
  gifts: [
    {
      id: 'deeksha',
      name: 'Kanisha',
      route: '/deeksha',
      tag: 'Her Eyes',
      subtitle: 'ASCII eyes & ultra-detailed Love Letter Portrait',
      paperColor: 0x0e4d64, // deep aurora teal
      ribbonColor: 0xf7d88b, // warm champagne gold
      accent: '#72efdd',
      badgeBg: 'from-cyan-700/85 to-slate-900/85',
      angleDeg: -68,
      radius: 2.38,
      size: 0.48,
    },
    {
      id: 'question',
      name: 'Question',
      route: '/question',
      tag: 'For Kanisha',
      subtitle: 'One sweet question waiting for a yes',
      paperColor: 0x8d1b3a, // royal velvet berry
      ribbonColor: 0xffe8c2, // warm cream satin
      accent: '#ffccd5',
      badgeBg: 'from-rose-700/85 to-pink-950/85',
      angleDeg: -24,
      radius: 2.02,
      size: 0.5,
    },
    {
      id: 'nishant',
      name: 'Nishant',
      route: '/nishant',
      tag: 'Love Words Flower',
      subtitle: 'A blooming 3D rose in 117 languages & a secret letter',
      paperColor: 0x165a4a, // frosted pine emerald
      ribbonColor: 0xf7d88b, // champagne gold
      accent: '#9ef0d2',
      badgeBg: 'from-emerald-700/85 to-teal-950/85',
      angleDeg: 24,
      radius: 2.02,
      size: 0.5,
    },
    {
      id: 'memories',
      name: 'Memories',
      route: '/memories',
      tag: 'Moonlit Garden',
      subtitle: 'Night flowers blooming under the moon with a swing for two',
      paperColor: 0x173c7a, // midnight sapphire
      ribbonColor: 0xdcf4ff, // moonbeam ice-silver
      accent: '#90e0ef',
      badgeBg: 'from-sky-700/85 to-blue-950/85',
      angleDeg: 68,
      radius: 2.38,
      size: 0.48,
    },
  ],

  // Playful Question page ("Do you like me Kanisha?")
  questionPage: {
    badge: 'A Little Secret',
    question: 'Do you like me, Kanisha?',
    subtitle: 'Think carefully before choosing your answer…',
    yesLabel: 'Yes',
    noLabel: 'No',
    yesMessage: 'I knew it! Taking you to your rose…',
    noTaunts: [
      'Nice try! That button is shy…',
      'Oops! Almost caught it!',
      'Are you sureeee? Look at the other button!',
      'Nope, try again cutie',
      'You know the right answer is Yes',
      'Stop chasing No and press Yes!',
    ],
  },

  // Image transformed into the Color/Mono ASCII Eyes and Love Letter portraits
  eyesImage: { label: 'Kanisha Eyes', src: '/media/kanisha-eyes.jpeg' },

  // Nishant's surprise sequence after the Love Words Flower finishes blooming
  nishantSurprise: {
    question: 'Who is the most beautiful actress in the world?',
    subtitle: 'Tap the portrait you think deserves the crown…',
    popupTitle: "No, it's you beautiful",
    popupSubtitle: 'Not a single screen in the world comes close to your smile, Kanisha.',
    revealImage: '/media/actress/kanishka.jpeg',
    revealName: 'Kanisha',
    actresses: [
      { id: 'a1', label: 'Mrunal Thakur', src: '/media/actress/mrunal.jpeg' },
      { id: 'a2', label: 'Muse II', src: '/media/actress/actress-1.jpeg' },
      { id: 'a3', label: 'Muse III', src: '/media/actress/actress-2.jpeg' },
      { id: 'a4', label: 'Muse IV', src: '/media/actress/actress-3.jpeg' },
    ],
    letter: {
      to: 'My Dearest Kanisha,',
      date: 'Under the Christmas Moon · 2026',
      paragraphs: [
        'If I gathered every star drifting above this winter sky, they still would not hold half the warmth of the way you laugh when something catches you off guard.',
        'You have this quiet magic of turning ordinary days into memories worth keeping—the kind that linger long after the song fades and the lights go dim. Even in a room full of noise, you are the calmest part of my world.',
        'People look to cinema screens to find beauty, yet I never have to search that far. It lives in the softness of your eyes, the kindness you carry so effortlessly, and the grace you bring into every moment simply by being yourself.',
        'This Christmas, I do not want to wish for anything grand or impossible. I only wish for more late-night talks, more shared silences, more winters lit by your smile, and a hundred tiny reasons to remind you how deeply you are cherished.',
      ],
      closing: 'Always yours,',
      signature: 'Nishant',
      wordPrompt: 'Before you close this letter, describe Nishant in one word…',
      wordSuggestions: ['Home', 'Forever', 'Safe', 'Magic', 'Mine', 'Warmth'],
    },
    howIDescribeYou: {
      badge: 'For You, Kanisha',
      title: 'How I describe you',
      subtitle: 'You described me in one word — now tap the gift to see what my heart hears whenever I look at you.',
      giftLabel: 'Tap to unwrap',
      popupBadge: 'My Song For You',
      lyrics: [
        'Teri zulf jab bhi bikhar jaati hai',
        'Aye haseen tu haseen aur ho jaati hai',
        'Jo kitaabo me padhte rahe aaj tak',
        'Woh pari humko tujh mein nazar aati hai',
        '',
        'Teri hi baahon mein, panaahon mein',
        'Rehna mujhe hardum sada',
      ],
      popupFooter: 'Every single word reminds me of you, Kanisha ♥',
    },
  },
}
