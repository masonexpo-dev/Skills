// Content for "The 40+ Muscle Playbook" (Stronger By Choice lead magnet).
// Every stat carries a source number that maps to SOURCES below.

module.exports = {
  title: ['THE 40+', 'MUSCLE', 'PLAYBOOK'],   // cover lines; the middle one is orange
  shortTitle: 'The 40+ Muscle Playbook',     // page header + PDF title
  fileName: 'SBC-40-Plus-Muscle-Playbook.pdf',
  subtitle: '15 moves to build muscle, keep your strength and protect your blood sugar after 40.',
  keyword: 'STRONGER',
  coach: { name: 'Coach Mason Denham', tagline: '40 More Summers', cover: 'photos/cover.jpg', headshot: 'photos/headshot.jpg' },
  photoPages: [
    { src: 'photos/dumbbells.jpg', after: 0, kicker: 'Let\'s get to work.', line: 'EVERY REP IS A DEPOSIT.' },
    { src: 'photos/lean.jpg', after: 8, kicker: 'Halfway there, big dog.', line: 'STRONGER IS A CHOICE.' },
  ],

  intro: {
    stamps: [{ big: '2×', label: 'STRENGTH DAYS A WEEK' }], // optional extra stat tiles on the intro page
    lead: 'Let me put you on game, big dog.',
    paragraphs: [
      'Nobody told you this at 25: muscle doesn\'t stick around just because you had it once. Starting around 30, the body loses muscle a little at a time, every single decade. Most folks don\'t notice until the stairs get steeper, the grocery bags get heavier and the jeans fit different.',
      'Here\'s the good news, and I need you to hear me LOUD. That slide is not a sentence. It\'s a choice. Research on adults 50 and older shows lifting adds real muscle back. Not someday. In weeks.',
      'This playbook is 15 plays. Each one tells you why it matters and gives you 4 things you can do TODAY. No fluff. No 90-minute workouts. No giving up the foods you love.',
    ],
    how: [
      'Read one play a day. Do the 4 steps.',
      'Check the box when you\'ve done it. Momentum is a muscle too.',
      'Stuck? DM me STRONGER on Instagram and I\'ll help you build your plan.',
    ],
  },

  sections: [
    {
      title: 'Know What You\'re Up Against',
      stat: '3–5%', statLabel: 'of muscle mass lost per decade, starting around age 30', src: [1],
      why: 'You don\'t lose muscle all at once. You lose it quietly, decade after decade, until one day getting off the floor is a whole production. Knowing the enemy is half the fight.',
      punch: "Muscle loss is quiet. Your comeback doesn't have to be.",
      steps: [
        'Do the chair test: stand up and sit down from a chair 5 times, arms crossed. Time it. Write it down.',
        'Take a full-body photo, front and side. This is your "before". You\'re gonna want it.',
        'Write down 3 things you want to still do at 80. Carry grandkids? Hike? Get up off the floor with no hands?',
        'Tell one person you\'re starting. Out loud. Accountability ain\'t optional.',
      ],
    },
    {
      title: 'Most People 45+ Aren\'t Lifting. Be Different.',
      stat: '1 in 4', statLabel: 'women 45–64 meet the muscle-strengthening guideline. For men it\'s under 1 in 3.', src: [2],
      why: 'The guideline is simple: strength training at least 2 days a week. Only 23.8% of women and 29.9% of men aged 45–64 hit it. That means doing the basics puts you ahead of most of your age group.',
      punch: "Two days a week. That's the whole price of admission.",
      steps: [
        'Put 2 strength sessions on your calendar this week. Treat them like doctor\'s appointments.',
        'Pick the days now. Monday and Thursday works. So does Tuesday and Saturday.',
        'Lay out your shoes and clothes the night before. Remove every excuse.',
        'If you only have 20 minutes, that counts. Done beats perfect every time.',
      ],
    },
    {
      title: 'It Is NOT Too Late',
      stat: '+1.1 kg', statLabel: 'average lean mass gained by adults 50+ from resistance training (49 studies)', src: [3, 12],
      why: 'A meta-analysis of 49 studies and 1,328 people aged 50 and up found resistance training added about 1.1 kg (2.4 lb) of lean mass on average, in roughly 20 weeks of training. Your body still listens. You just gotta give it a reason.',
      punch: 'Age is a number. Strength is a decision.',
      steps: [
        'Stop saying "I\'m too old for that." Say "I\'m just getting started."',
        'Do 10 wall push-ups right now. Yes, right now. That\'s day one.',
        'Do 10 chair squats. Sit back slow, stand up strong.',
        'Set a 20-week goal date on your phone. That\'s your first finish line.',
      ],
    },
    {
      title: 'Lift Smart: 30–60 Minutes a Week',
      stat: '10–20%', statLabel: 'lower risk of death from all causes, peaking at about 30–60 min/week of strength training', src: [4],
      why: 'A big 2022 review in the British Journal of Sports Medicine linked muscle-strengthening activity with lower risk of early death, heart disease, cancer and diabetes. The sweet spot? About 30 to 60 minutes a WEEK. Not a day. A week.',
      punch: "You don't need more time. You need a better 30 minutes.",
      steps: [
        'Plan two 25–30 minute sessions this week. That\'s your 60.',
        'Pick 4 moves: a squat, a push, a pull and a carry. That\'s a full workout.',
        'Do 2–3 sets of 8–12 reps each. Stop with 1–2 good reps left in the tank.',
        'Add a brisk walk on the other days. Strength plus cardio beats either one alone.',
      ],
    },
    {
      title: 'Progressive Overload: Do a Little More',
      stat: 'MORE', statLabel: 'training volume was linked with bigger lean-mass gains in adults 50+', src: [3],
      why: 'Muscle grows when you ask it to do slightly more than last time. Higher-volume programs were linked with bigger muscle gains in the research. Same weight, same reps, forever? Your body says "we good" and stops changing.',
      punch: 'Same workout every week? Same body every year.',
      steps: [
        'Write every workout down: exercise, weight, reps. Phone notes is fine.',
        'Next session, beat ONE number. One more rep counts.',
        'When you hit 12 reps easy on all sets, go up in weight next time.',
        'Slow the lowering part to 3 seconds. Same weight, way harder, zero extra equipment.',
      ],
    },
    {
      title: 'Your Legs Are Your Insurance Policy',
      stat: '1 in 4', statLabel: 'U.S. adults 65+ report falling each year', src: [5],
      why: 'Falls are the leading cause of injury for adults 65 and older. Strong legs and good balance are how you stay on your feet and stay independent. Every squat you do at 45 is a deposit for 75.',
      punch: 'Every squat at 45 is a deposit you cash at 75.',
      steps: [
        'Do 3 sets of chair squats today. Sit down slow, stand up fast.',
        'Brush your teeth standing on one foot. Switch feet halfway.',
        'Take the stairs every chance you get this week.',
        'Add step-ups onto a low, sturdy step: 10 each leg, 2 rounds.',
      ],
    },
    {
      title: 'Grip Strength Is a Vital Sign',
      stat: '16%', statLabel: 'higher risk of death for every 5 kg lower grip strength (PURE study, 139,691 people)', src: [6],
      why: 'A Lancet study across 17 countries found weaker grip tracked with higher risk of death, and it predicted it better than systolic blood pressure. Grip isn\'t just your hands. It\'s a window into your whole-body strength.',
      punch: "Strong hands, strong body. Don't let go.",
      steps: [
        'Do farmer carries: hold something heavy in each hand and walk 30–60 seconds. 3 rounds.',
        'Carry all the groceries in one trip (safely). That\'s training.',
        'Dead hang from a bar or sturdy frame for 10–20 seconds, feet able to touch down.',
        'Squeeze a tennis ball 20 times each hand while you watch TV.',
      ],
    },
    {
      title: 'Eat Your Protein Like You Mean It',
      stat: '1.0–1.2 g', statLabel: 'protein per kg of body weight per day, recommended for older adults by the PROT-AGE group', src: [7],
      why: 'The standard 0.8 g/kg recommendation is considered too low for older people by expert groups like PROT-AGE and ESPEN. Active folks may need about 1.2 g/kg or more. You can\'t build a house without bricks, and protein is the bricks.',
      punch: 'No bricks, no house. No protein, no muscle.',
      steps: [
        'Do the math: your weight in pounds ÷ 2.2 × 1.0 to 1.2. That\'s your daily grams.',
        'Track protein only for 3 days. Just look. Most people are shocked.',
        'Add one protein to every snack: Greek yogurt, eggs, jerky, cottage cheese.',
        'Have kidney disease? Check with your doctor before raising protein.',
      ],
    },
    {
      title: '25–30 Grams Per Meal. Every Meal.',
      stat: '25–30 g', statLabel: 'protein per meal, the higher threshold older muscles respond to', src: [7],
      why: 'Older muscles need a bigger "dose" of protein per meal to get the build signal. A coffee and a muffin at breakfast? That\'s a missed rep. Spread it across the day so every meal works for you.',
      punch: 'Coffee is not breakfast, big dog. Protein is.',
      steps: [
        'Fix breakfast first: 3 eggs plus a cup of Greek yogurt gets you there.',
        'Build every plate protein-first, then add veggies, then carbs.',
        'Palm-size portion of meat or fish is about 25–30 g for most people.',
        'Keep a backup: protein shake, canned tuna or chicken in the fridge.',
      ],
    },
    {
      title: 'Muscle Is Your Blood Sugar Gas Tank',
      stat: '~80%', statLabel: 'of glucose taken up from the blood after a meal goes into skeletal muscle', src: [8],
      why: 'Think of muscle as a gas tank for sugar. The bigger and more active the tank, the more room you have to park glucose after you eat. Building muscle, combined with healthy eating, supports better blood sugar control over time.',
      punch: 'Build the tank. Give the sugar somewhere to go.',
      steps: [
        'Walk 10 minutes after your biggest meal today. Give that sugar an off-ramp.',
        'Do 20 bodyweight squats after dinner. Your legs are the biggest tank you got.',
        'Pair carbs with protein and fiber. Never eat naked carbs.',
        'On meds for blood sugar? Talk with your doctor before big changes to diet or training.',
      ],
    },
    {
      title: 'Sleep Is Where Muscle Gets Built',
      stat: '34.5%', statLabel: 'of U.S. adults aged 50–64 sleep less than 7 hours a night', src: [9],
      why: 'You train in the gym, you GROW in the bed. In one study, 5 nights of 4-hour sleep lowered muscle protein synthesis versus 8 hours in bed (in young men). Short sleep means you\'re leaving gains on the nightstand.',
      punch: 'You train in the gym. You grow in the bed.',
      steps: [
        'Pick a bedtime that gives you 7+ hours. Set an alarm to go TO bed.',
        'Phone off and out of the bedroom 30 minutes before lights out.',
        'Keep the room cool, dark and quiet.',
        'Cut caffeine after 2 p.m. starting today.',
      ],
    },
    {
      title: 'Ladies: Menopause Is a Muscle Moment',
      stat: '5.7%', statLabel: 'lower lean/muscle mass reported in postmenopausal vs. premenopausal women', src: [10],
      why: 'Research shows lean mass drops through the menopause transition, about 2.5% lower in perimenopause and 5.7% after. The good part: in one trial, women gained lean mass and strength from resistance training whether they were pre, peri or post. Lifting works at every stage.',
      punch: "The dumbbells don't know how old you are.",
      steps: [
        'Make strength training non-negotiable: 2 days a week minimum.',
        'Don\'t fear the heavier dumbbells. Pick weights that make the last 2 reps hard.',
        'Hit your protein target at every meal. Plays 8 and 9 show you how.',
        'Talk with your doctor about menopause symptoms and options that fit you.',
      ],
    },
    {
      title: 'Creatine: The Most-Studied Helper',
      stat: '22 trials', statLabel: '721 older adults: creatine + lifting beat lifting alone for lean mass and strength', src: [11],
      why: 'Meta-analyses in older adults found creatine paired with resistance training increased lean tissue mass and upper and lower body strength more than training alone. Key word: PAIRED. Creatine alone, without training, does little.',
      punch: 'A supplement supports the work. It never replaces it.',
      steps: [
        'Ask your doctor if creatine monohydrate is right for you, especially with kidney issues.',
        'If cleared, the common studied dose is 3–5 g a day.',
        'Pick a plain creatine monohydrate with third-party testing.',
        'Keep lifting. The supplement only helps the work you actually do.',
      ],
    },
    {
      title: 'Recovery Is Part of the Plan',
      stat: 'REST', statLabel: 'is when the muscle actually gets built. Train it, then let it recover.', src: [],
      why: 'Muscle doesn\'t grow during the workout. It grows during recovery. Train hard, rest smart, and come back stronger. Grinding every single day with no rest is how 40+ bodies get hurt and sidelined.',
      punch: "Rest isn't lazy. Rest is where you level up.",
      steps: [
        'Never train the same muscles hard two days in a row.',
        'On rest days, walk. Active recovery beats couch recovery.',
        'Sore for more than 3 days? Next time, do one less set.',
        'Sharp pain means stop. Dull effort is good. Know the difference.',
      ],
    },
    {
      title: 'Consistency Is the Whole Game',
      stat: '20 wks', statLabel: 'roughly how long the average training studies in adults 50+ ran to show real gains', src: [3, 12],
      why: 'Nobody gets strong in a week. Nobody. You get strong by showing up on the days you don\'t feel like it. Stronger is a choice you make 2 days a week, every week, for the rest of your life. Let\'s go.',
      punch: 'Stronger is a choice. Make it again tomorrow.',
      steps: [
        'Never miss twice. Missed a workout? The next one is mandatory.',
        'Redo the chair test and photo every 4 weeks. Watch the numbers move.',
        'Celebrate the small wins: more reps, heavier weight, easier stairs.',
        'DM me STRONGER on Instagram and I\'ll help you build your plan.',
      ],
    },
  ],

  sources: [
    'Office on Women\'s Health (HHS). About sarcopenia. womenshealth.gov/sarcopenia/about-sarcopenia',
    'CDC NCHS. QuickStats: Percentage of adults who met the federal guideline for muscle-strengthening physical activity, by age group and sex, 2020 (NHIS). MMWR 2022;71(18). cdc.gov/mmwr/volumes/71/wr/mm7118a6.htm',
    'Peterson MD, Sen A, Gordon PM. Influence of resistance exercise on lean body mass in aging adults: a meta-analysis. Med Sci Sports Exerc. 2011;43(2):249–258. pubmed.ncbi.nlm.nih.gov/20543750',
    'Momma H, et al. Muscle-strengthening activities are associated with lower risk and mortality in major non-communicable diseases: a systematic review and meta-analysis. Br J Sports Med. 2022;56:755–763. pubmed.ncbi.nlm.nih.gov/35228201',
    'CDC. Older Adult Falls Data / Facts and stats. cdc.gov/falls/data-research',
    'Leong DP, et al. Prognostic value of grip strength: findings from the Prospective Urban Rural Epidemiology (PURE) study. Lancet. 2015;386:266–273. pubmed.ncbi.nlm.nih.gov/25982160',
    'Bauer J, et al. Evidence-based recommendations for optimal dietary protein intake in older people: a position paper from the PROT-AGE Study Group. J Am Med Dir Assoc. 2013;14(8):542–559. pubmed.ncbi.nlm.nih.gov/23867520',
    'Merz KE, Thurmond DC. Role of skeletal muscle in insulin resistance and glucose uptake. Compr Physiol. 2020;10(3):785–809. pubmed.ncbi.nlm.nih.gov/32940941',
    'CDC NCHS. Short sleep duration and sleep difficulties among adults: United States, 2024. NCHS Data Brief No. 559. cdc.gov/nchs/products/databriefs/db559.htm. Also: Saner NJ, et al. The effect of sleep restriction, with or without high-intensity interval exercise, on myofibrillar protein synthesis in healthy young men. J Physiol. 2020;598(8):1523–1536. pmc.ncbi.nlm.nih.gov/articles/PMC7217042',
    'Narrative review of muscle changes across menopause (2025). pmc.ncbi.nlm.nih.gov/articles/PMC11801421. Also: Juppi HK, et al. Role of menopausal transition and physical activity in loss of lean and muscle mass. J Clin Med. 2020;9(5):1588. pmc.ncbi.nlm.nih.gov/articles/PMC7290663',
    'Chilibeck PD, et al. Effect of creatine supplementation during resistance training on lean tissue mass and muscular strength in older adults: a meta-analysis. Open Access J Sports Med. 2017;8:213–226. pmc.ncbi.nlm.nih.gov/articles/PMC5679696',
    'Medical News Today. Resistance training helps older adults gain lean muscle mass (coverage of Peterson et al., about 20 weeks of training on average). medicalnewstoday.com/articles/215566.php',
  ],
};
