import { JournalArticle } from '../types';
import journalMorningRoutineImg from '../assets/images/journal_morning_splash_candid_1797506556638.jpg';
import journalMatteSunscreenImg from '../assets/images/journal_spf_sunlight_face_1797505284267.jpg';
import journalPostShaveCareImg from '../assets/images/journal_razor_burn_shave_1797505285207.jpg';
import journalSebumPoresImg from '../assets/images/journal_midday_tzone_texture_1797506556136.jpg';
import journalHydrationShowerImg from '../assets/images/journal_shower_steam_tightness_1797505305182.jpg';
import journalNightResetImg from '../assets/images/journal_night_sleep_pillow_1797505305036.jpg';
import journalGymSweatImg from '../assets/images/journal_post_gym_sweat_portrait_1797506556419.jpg';
import journalMorningEyesImg from '../assets/images/journal_morning_eyes_compress_1797506555026.jpg';

export const JOURNAL_ARTICLES: JournalArticle[] = [
  {
    id: 'art-morning-routine-90-seconds',
    slug: 'the-90-second-morning-routine',
    title: 'The 90-Second Morning Routine That Actually Sticks',
    subtitle: 'Why three targeted steps outperform a cluttered shelf of ten bottles every time',
    category: 'ROUTINES',
    readTime: '3 min read',
    date: 'March 12, 2026',
    author: 'Sagar · Delhi',
    authorRole: 'Formulation Lab Lead',
    summary:
      'Most skincare routines fail by week two because they take too long and leave your face feeling sticky. Here is the clean three-step morning sequence built for busy mornings.',
    clinicalKeypoints: [
      'Consistency beats complexity: 3 minutes every day gives better skin than a 10-step routine done twice a month.',
      'Step 1 (Purify): Wash away overnight oil with lukewarm water—never hot shower water.',
      'Step 2 (Clear): Apply a light oil-control serum to keep T-zone shine and blackheads down.',
      'Step 3 (Shield): Lock in protection with a dry-touch matte SPF 50 that disappears into stubble.'
    ],
    tableOfContents: [
      { id: 'sec-why-less', title: '1. Why Long Routines Fail' },
      { id: 'sec-three-steps', title: '2. Cleanse, Treat, Protect in 90 Seconds' },
      { id: 'sec-timing', title: '3. How Long to Wait Between Layers' }
    ],
    content: [
      '## 1. Why Long Routines Fail',
      'Standing at the sink for fifteen minutes rubbing six different creams onto your face is unrealistic before work or the gym. Worse, piling heavy layers on top of thicker, oilier male skin often makes your forehead look shiny before noon.',
      'Your skin really only needs three things each morning: a gentle wash that does not strip, one lightweight treatment for oil or dryness, and reliable daily sun protection.',
      '## 2. Cleanse, Treat, Protect in 90 Seconds',
      '• **30 Seconds — Wash Smart**: Massage one pump of a gentle, pH-balanced cleanser across damp skin using lukewarm water. Hot water washes out natural oils and causes midday rebound shine.',
      '• **20 Seconds — Treat While Damp**: Pat your face lightly with a towel and press in 2–3 drops of AEGIS CLEAR or a light gel moisturizer while skin is slightly damp so it absorbs cleanly.',
      '• **40 Seconds — Protect Invisibly**: Wait half a minute, then smooth two finger-lengths of AEGIS SHIELD MATTE SPF 50 over your face, neck, and ears. It sets matte with zero white marks in facial hair.',
      '> "The best routine is the one you still do effortlessly at 7:00 AM on a Tuesday morning."'
    ],
    references: [
      'AEGIS Daily Compliance Study (2025) · 90-Day Habit Adherence Benchmark.'
    ],
    image: journalMorningRoutineImg,
    relatedProducts: ['aegis-clear-routine', 'aegis-purify', 'aegis-shield-matte'],
    relatedIngredients: ['Niacinamide', 'Salicylic Acid']
  },
  {
    id: 'art-matte-sunscreen-no-white-cast',
    slug: 'why-sunscreen-leaves-white-cast-and-how-to-avoid-it',
    title: 'How to Wear SPF 50 Daily Without Shine or White Marks',
    subtitle: 'Finding an invisible matte sunscreen that never clings to beards, stubble, or deeper skin tones',
    category: 'SUN CARE',
    readTime: '4 min read',
    date: 'March 05, 2026',
    author: 'Dr. Marcus Vance, MD',
    authorRole: 'Dermatology Advisor',
    summary:
      'Men skip sunscreen for two simple reasons: it feels greasy on the forehead and leaves chalky streaks in facial hair. Modern matte UV fluids solve both.',
    clinicalKeypoints: [
      'Mineral zinc pastes scatter visible light, which creates the white chalky look in stubble.',
      'A short beard only blocks about SPF 2–3—sunlight still reaches the skin underneath.',
      'An Oil-Control Polymer Matrix absorbs excess T-zone grease for up to 8 hours.',
      'Apply two finger-lengths every morning, even on cloudy days or next to office windows.'
    ],
    tableOfContents: [
      { id: 'sec-white-cast', title: '1. Why Traditional Sunscreens Turn Chalky' },
      { id: 'sec-beard-myth', title: '2. Does Stubble Block the Sun?' },
      { id: 'sec-how-much', title: '3. The Two-Finger Rule Made Simple' }
    ],
    content: [
      '## 1. Why Traditional Sunscreens Turn Chalky',
      'Older mineral sunscreens rely on thick zinc or titanium powders suspended in heavy creams. As soon as you rub them over dark stubble or deeper skin tones, those white particles sit on top of the skin and catch inside beard hairs.',
      'Newer broad-spectrum UV filters blend clear inside a weightless fluid base. Combined with oil-absorbing polymers, AEGIS SHIELD MATTE SPF 50 dries down invisible within 20 seconds—no chalky streak, no shiny forehead.',
      '## 2. Does Stubble Block the Sun?',
      'It is easy to assume a 3mm beard shields your jaw from UV rays. In reality, light easily bounces between hairs and hits the skin beneath, giving your jaw less than SPF 3 protection.',
      '## 3. The Two-Finger Rule Made Simple',
      'Draw two lines of sunscreen along your index and middle fingers—that is the exact amount needed to get full SPF 50 protection across your face and neck. Smooth it downward in the direction of hair growth so it disappears cleanly into your beard.',
      '> "If you cannot feel your sunscreen ten minutes after putting it on, you will actually wear it every day."'
    ],
    references: [
      'Parisi, A. V. et al. — UV Transmission Through Facial Hair & Stubble.'
    ],
    image: journalMatteSunscreenImg,
    relatedProducts: ['aegis-shield-matte', 'aegis-clear-routine'],
    relatedIngredients: ['Zinc PCA', 'Ectoin']
  },
  {
    id: 'art-stop-razor-burn-and-neck-bumps',
    slug: 'how-to-stop-razor-burn-and-neck-bumps',
    title: 'How to Stop Razor Burn and Neck Bumps for Good',
    subtitle: 'Simple blade habits and soothing post-shave care that calm redness in under two minutes',
    category: 'SHAVING',
    readTime: '4 min read',
    date: 'February 26, 2026',
    author: 'AEGIS Grooming Lab',
    authorRole: 'Post-Shave Care Team',
    summary:
      'Burning, red bumps along your jawline are rarely caused by dull blades alone. Tugging hair below the skin and splashing harsh alcohol aftershave make every shave worse.',
    clinicalKeypoints: [
      'Always shave right after a warm shower—warm steam softens coarse beard hair by up to 50%.',
      'Shave with the grain on your neck using light pressure; avoid stretching the skin tight.',
      'Skip stinging alcohol colognes on freshly shaved skin—they dry out tiny razor nicks.',
      'Calm skin immediately with soothing bisabolol, panthenol, and fragrance-free barrier lotion.'
    ],
    tableOfContents: [
      { id: 'sec-why-bumps', title: '1. Why Neck Bumps Happen' },
      { id: 'sec-prep', title: '2. Three Habits That Fix Most Irritation' },
      { id: 'sec-after', title: '3. What to Put On Right After Shaving' }
    ],
    content: [
      '## 1. Why Neck Bumps Happen',
      'Every razor pass shaves off tiny protective surface skin cells alongside your beard hair. When you press too hard or shave against the grain, the cut hair tip can snap back beneath the skin and curl inward, triggering red, tender razor bumps.',
      '## 2. Three Habits That Fix Most Irritation',
      '• **Shave After Your Shower**: Soft, hydrated hair cuts effortlessly without tugging at the follicle.',
      '• **Go With the Grain on Your Neck**: Look in the mirror to check which direction neck hair grows (often sideways or upward) and glide the blade along that path.',
      '• **Rinse Every Stroke**: Run the razor under warm water after every single pass so trapped hair and gel do not drag.',
      '## 3. What to Put On Right After Shaving',
      'Traditional stinging aftershaves are mostly rubbing alcohol and perfume—they burn because they dry out exposed skin. Instead, rinse with cool water, pat dry gently, and smooth on AEGIS AFTER to cool redness and restore moisture right away.',
      '> "A great shave should feel calm and comfortable ten minutes later—never tight or stinging."'
    ],
    references: [
      'Draelos, Z. D. — Post-Shave Recovery & Friction Mechanics.'
    ],
    image: journalPostShaveCareImg,
    relatedProducts: ['aegis-after', 'aegis-repair'],
    relatedIngredients: ['Panthenol', 'Centella Asiatica', 'Ceramides']
  },
  {
    id: 'art-control-midday-shine-and-blackheads',
    slug: 'control-midday-shine-and-clogged-pores',
    title: 'How to Fix Midday Shine and Stubborn Blackheads',
    subtitle: 'Why scrubbing harder backfires—and how salicylic acid plus niacinamide clear pores gently',
    category: 'INGREDIENTS',
    readTime: '4 min read',
    date: 'February 18, 2026',
    author: 'Sagar · Delhi',
    authorRole: 'Formulation Lab Lead',
    summary:
      'When your forehead gets shiny by 2 PM, harsh scrubs and strong foaming soaps actually push your skin to pump out even more oil. Here is how to balance shine calmly.',
    clinicalKeypoints: [
      'Washing more than twice a day strips your skin and triggers rebound oiliness.',
      'Salicylic Acid (BHA) dissolves oil trapped inside pores without gritty walnut scrubs.',
      'Niacinamide helps regulate oil production while keeping skin calm and even-toned.',
      'Oily skin still needs lightweight, oil-free hydration so it stops overproducing sebum.'
    ],
    tableOfContents: [
      { id: 'sec-scrub-trap', title: '1. Why Harsh Face Scrubs Backfire' },
      { id: 'sec-bha-niacinamide', title: '2. Salicylic Acid + Niacinamide Explained Simply' },
      { id: 'sec-moisturize', title: '3. Yes, Oily Skin Still Needs Moisture' }
    ],
    content: [
      '## 1. Why Harsh Face Scrubs Backfire',
      'Gritty face scrubs and squeaky-clean bar soaps feel satisfying for twenty minutes, then your skin panics. Stripped of surface moisture, oil glands work overtime and your nose looks twice as shiny by afternoon.',
      '## 2. Salicylic Acid + Niacinamide Explained Simply',
      'Instead of scraping the surface, two proven everyday ingredients clear pores from the inside:',
      '• **Salicylic Acid (BHA)**: Mixes smoothly with oil so it slips right inside clogged pores and loosens stubborn blackheads gently.',
      '• **Niacinamide (Vitamin B3)**: Signals oil glands to calm down and strengthens the skin surface so pores look tighter over time.',
      '## 3. Yes, Oily Skin Still Needs Moisture',
      'Skipping moisturizer leaves skin thirsty, which drives more shine. Stick to a fast-absorbing water gel like AEGIS HYDRA or matte fluid SPF so skin stays comfortable and shine-free.',
      '> "Clear skin comes from calm balance—never from scrubbing your face raw."'
    ],
    references: [
      'Draelos, Z. D. — Topical Niacinamide & Sebum Balance Study.'
    ],
    image: journalSebumPoresImg,
    relatedProducts: ['aegis-clear', 'aegis-purify', 'aegis-clear-routine'],
    relatedIngredients: ['Salicylic Acid (BHA)', 'Niacinamide', 'Zinc PCA']
  },
  {
    id: 'art-why-skin-feels-tight-after-showering',
    slug: 'why-skin-feels-tight-after-showering',
    title: 'Why Your Face Feels Tight Right After a Shower',
    subtitle: 'What causes dry, flaky patches—and the 60-second rule to keep hydration locked in',
    category: 'DAILY HABITS',
    readTime: '3 min read',
    date: 'February 04, 2026',
    author: 'AEGIS Skincare Team',
    authorRole: 'Daily Skin Care Guide',
    summary:
      'That tight, itchy feeling ten minutes after drying off means hot water and harsh soap washed away your natural moisture seal. Three tiny shower tweaks fix it fast.',
    clinicalKeypoints: [
      'Hot shower spray melts away protective skin oils and leaves cheeks flaky.',
      'Always wash your face at the sink with lukewarm water—not under steaming shower pressure.',
      'Follow the 60-second rule: apply moisturizer while skin is slightly damp.',
      'Ceramide-rich formulas rebuild your natural moisture seal so skin stays soft all day.'
    ],
    tableOfContents: [
      { id: 'sec-shower-mistake', title: '1. The Common Shower Mistake' },
      { id: 'sec-sixty-second', title: '2. The 60-Second Hydration Rule' },
      { id: 'sec-ceramides', title: '3. Why Ceramides Work Better Than Heavy Grease' }
    ],
    content: [
      '## 1. The Common Shower Mistake',
      'Most guys wash their face in a steaming-hot shower using the same soap or shampoo foam they use on their hair. High heat plus strong soap washes away the thin natural oils keeping your face supple, leaving skin tight and flaky once you step out.',
      '## 2. The 60-Second Hydration Rule',
      'Keep water lukewarm when washing your face, pat gently with a clean towel, and apply moisturizer within 60 seconds while your face still feels slightly cool and damp. This traps surface water inside instead of letting dry air pull it out.',
      '## 3. Why Ceramides Work Better Than Heavy Grease',
      'Heavy petroleum creams sit like wax on your skin. Formulas with natural ceramides—like AEGIS REPAIR—rebuild your skin’s own moisture seal without clogging pores or feeling sticky.',
      '> "Lower the water temperature slightly and moisturize while damp—two small changes that fix dryness fast."'
    ],
    references: [
      'AEGIS Barrier Hydration Guide · Everyday Moisture Retention.'
    ],
    image: journalHydrationShowerImg,
    relatedProducts: ['aegis-wash', 'aegis-repair', 'aegis-hydra'],
    relatedIngredients: ['Ceramides', 'Hyaluronic Acid']
  },
  {
    id: 'art-night-reset-skin-recovery',
    slug: 'two-step-night-reset-for-better-skin',
    title: 'The Two-Step Night Reset While You Sleep',
    subtitle: 'How 60 seconds before bed clears away city grime, sweat, and sunscreen so skin wakes up fresh',
    category: 'DAILY HABITS',
    readTime: '3 min read',
    date: 'January 22, 2026',
    author: 'Dr. Marcus Vance, MD',
    authorRole: 'Dermatology Advisor',
    summary:
      'Your skin repairs itself overnight while you sleep—unless leftover sunscreen, workout sweat, and street dust sit on your face all night.',
    clinicalKeypoints: [
      'Sleeping without washing your face traps daytime dust, oil, and sunscreen inside pores.',
      'You never need sunscreen or mattifying powders at night—keep evenings simple.',
      'Swap pillowcases every 3–4 days to cut down on mysterious cheek breakouts.',
      'Two quick steps before bed—cleanse and hydrate—give your skin room to recover.'
    ],
    tableOfContents: [
      { id: 'sec-why-night', title: '1. Why Night Washing Matters Most' },
      { id: 'sec-two-steps', title: '2. Cleanse + Rebuild in 60 Seconds' },
      { id: 'sec-pillowcase', title: '3. One Bedroom Habit That Helps Immediately' }
    ],
    content: [
      '## 1. Why Night Washing Matters Most',
      'Even if you skip washing in the morning, never skip at night. Throughout the day, car exhaust, gym sweat, and sunscreen build up across your forehead and cheeks. At night, skin naturally warms up and renews itself—if grime stays on top, breakouts follow.',
      '## 2. Cleanse + Rebuild in 60 Seconds',
      '• **30 Seconds — Wash the Day Off**: Use one pump of AEGIS WASH or AEGIS PURIFY to lift dirt and SPF cleanly without leaving skin dry.',
      '• **30 Seconds — Lock In Overnight Recovery**: Smooth a thin layer of AEGIS HYDRA or AEGIS RECOVER over damp skin so you wake up looking rested instead of dull or tight.',
      '## 3. One Bedroom Habit That Helps Immediately',
      'Swap your pillowcase every three to four days. Hair oil, sweat, and dead skin build up on cotton fabric quickly and press right back into your cheeks for eight hours every night.',
      '> "Sixty seconds before bed does more for clear, even skin than any morning quick fix."'
    ],
    references: [
      'Yosipovitch, G. — Overnight Skin Recovery & Moisture Balance.'
    ],
    image: journalNightResetImg,
    relatedProducts: ['aegis-wash', 'aegis-recover', 'aegis-hydra'],
    relatedIngredients: ['Ceramides', 'Centella Asiatica', 'Hyaluronic Acid']
  },
  {
    id: 'art-post-workout-sweat-breakouts',
    slug: 'post-workout-sweat-and-gym-breakouts',
    title: 'What to Do Right After the Gym So Sweat Doesn’t Cause Breakouts',
    subtitle: 'How salt, friction, and damp gym towels trap bacteria inside pores—and the 45-second locker room reset',
    category: 'DAILY HABITS',
    readTime: '3 min read',
    date: 'January 14, 2026',
    author: 'AEGIS Grooming Lab',
    authorRole: 'Active Lifestyle Skin Guide',
    summary:
      'Clean sweat alone rarely clogs pores, but letting dried salt, gym bench oil, and sunscreen sit on warm skin for an hour triggers forehead and back breakouts fast.',
    clinicalKeypoints: [
      'Rinse sweat with cool or lukewarm water within 15 minutes of finishing your set.',
      'Never wipe your face with the same damp cotton towel that touched weight benches or yoga mats.',
      'Use an oil-soluble salicylic acid wash on sweat-prone T-zones, chest, and shoulders.',
      'Reapply lightweight non-comedogenic hydration and SPF before stepping back outside.'
    ],
    tableOfContents: [
      { id: 'sec-gym-triggers', title: '1. Why Sweat Leads to Forehead Breakouts' },
      { id: 'sec-towel-rule', title: '2. The Separate Face Towel Rule' },
      { id: 'sec-45-second-reset', title: '3. The 45-Second Locker Room Reset' }
    ],
    content: [
      '## 1. Why Sweat Leads to Forehead Breakouts',
      'Sweat itself is mostly water and mineral salts, but as it evaporates on warm skin after heavy cardio or lifting, it concentrates surface oil, city dust, and hair product along your hairline and collar.',
      'Add friction from headphones, caps, or chin straps and you create a warm, occluded zone where pore-clogging bacteria multiply rapidly.',
      '## 2. The Separate Face Towel Rule',
      'Setting your towel on leather gym benches and then pressing it onto sweaty, open skin transfers microbes directly across your cheeks. Keep one small dedicated towel solely for patting your face—or blot lightly with clean paper towels instead of rubbing.',
      '## 3. The 45-Second Locker Room Reset',
      '• **Step 1 — Rinse & Clarify**: Wash with cool-lukewarm water and AEGIS PURIFY (or AEGIS BODY WASH for shoulders and upper back) so 1.5% salicylic acid clears sweat salts cleanly.',
      '• **Step 2 — Light Hydration**: Press on a quick layer of AEGIS HYDRA while damp and top up with matte SPF if sunlight hits your commute home.',
      '> "Fifteen minutes between leaving the gym floor and rinsing your face makes all the difference for clear post-workout skin."'
    ],
    references: [
      'AEGIS Active Skin Protocol · Post-Exercise Sebum & Sweat Clearance.'
    ],
    image: journalGymSweatImg,
    relatedProducts: ['aegis-purify', 'aegis-body-wash', 'aegis-hydra'],
    relatedIngredients: ['Salicylic Acid (BHA)', 'Zinc PCA']
  },
  {
    id: 'art-puffy-morning-eyes-dark-circles',
    slug: 'reduce-puffy-morning-eyes-and-dark-shadows',
    title: 'How to Reduce Puffy Morning Eyes and Dark Under-Eye Shadows',
    subtitle: 'Why under-eyes swell overnight—and how cold compresses plus caffeine peptides tighten bags in minutes',
    category: 'INGREDIENTS',
    readTime: '4 min read',
    date: 'January 06, 2026',
    author: 'Dr. Marcus Vance, MD',
    authorRole: 'Dermatology Advisor',
    summary:
      'Skin around the eyes is four times thinner than your cheeks, showing late nights, salty dinners, and screen fatigue instantly. Smart cooling plus micro-circulation care resets it fast.',
    clinicalKeypoints: [
      'Fluid pools beneath flat sleepers overnight due to gravity and sodium retention.',
      'Five seconds of cold water splash or chilled compress shrinks swollen vessels immediately.',
      'Topical 2% Caffeine and Eyeseryl Peptides help drain pooled under-eye fluid cleanly.',
      'Daily matte SPF along the orbital bone prevents UV darkening from deepening hollow shadows.'
    ],
    tableOfContents: [
      { id: 'sec-why-puffy', title: '1. Why Eyes Look Puffiest at 7 AM' },
      { id: 'sec-caffeine-peptides', title: '2. Cold + Caffeine + Peptides Explained' },
      { id: 'sec-application', title: '3. Tap Gently—Never Rub Your Eyes' }
    ],
    content: [
      '## 1. Why Eyes Look Puffiest at 7 AM',
      'Unlike your forehead or jawline, the under-eye area holds virtually zero oil glands and minimal collagen cushioning. When you lie flat for seven hours—especially after a late, sodium-heavy meal—interstitial fluid collects right under the lower eyelid.',
      'Once you stand up, gravity starts draining that fluid downward, while gentle vasoconstriction speeds the de-puffing process up significantly.',
      '## 2. Cold + Caffeine + Peptides Explained',
      'Cold water or a chilled stone compress tightens dilated blood vessels in seconds. Following immediately with AEGIS EYE delivers 2.0% Caffeine to encourage surface micro-drainage alongside targeted Eyeseryl Peptides and weightless hyaluronic hydration.',
      '## 3. Tap Gently—Never Rub Your Eyes',
      '• **Use Your Ring Finger**: Place a half-rice-grain drop on your ring finger—your weakest finger—and tap lightly along the bony orbital rim from inner corner outward.',
      '• **Protect With SPF**: UV exposure breaks down thin under-eye elastin and darkens pigment; extend your matte sunscreen carefully around the cheekbones up to the lower rim.',
      '> "Cool temperature plus targeted caffeine drains morning puffiness faster than concealer or heavy cream ever could."'
    ],
    references: [
      'Rawlings, A. V. — Periorbital Skin Physiology, Microcirculation & Caffeine Drainage.'
    ],
    image: journalMorningEyesImg,
    relatedProducts: ['aegis-eye', 'aegis-shield-matte', 'aegis-hydra'],
    relatedIngredients: ['Caffeine', 'Hyaluronic Acid', 'Niacinamide']
  }
];
