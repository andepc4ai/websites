/* Everything the boutique may want to change is in this file. */
export const SHOP = {
  phone: '+919391520263',
  whatsapp: '919391520263',       // confirm with the owner that this number is on WhatsApp
  open: [10, 30], close: [20, 0], // Monday to Saturday, India time. Sunday closed.
};

/* SAMPLE prices, in rupees. Put the real rates here, then set pricesConfirmed
   to true and the "sample" notes disappear. */
export const pricesConfirmed = false;
export const COST = {
  stitching: 600,
  neck: { round: 0, deep: 50, pot: 150, keyhole: 150 },
  sleeves: { cap: 0, elbow: 50, long: 100 },
  work: { plain: 0, border: 1500, heavy: 3500 },
};

export const SILKS = [
  { id: 'brinjal', en: 'Brinjal', te: 'వంకాయ రంగు', rgb: [.25, .04, .23], css: '#5a1450' },
  { id: 'green', en: 'Bottle green', te: 'ముదురు ఆకుపచ్చ', rgb: [.02, .25, .20], css: '#0b4f3f' },
  { id: 'rani', en: 'Rani pink', te: 'రాణి పింక్', rgb: [.62, .03, .24], css: '#b80f4e' },
  { id: 'peacock', en: 'Peacock blue', te: 'నెమలి నీలం', rgb: [.01, .20, .40], css: '#08467e' },
  { id: 'mustard', en: 'Mustard', te: 'ఆవపిండి పసుపు', rgb: [.72, .40, .03], css: '#c67a10' },
  { id: 'maroon', en: 'Maroon', te: 'మెరూన్', rgb: [.34, .015, .05], css: '#6f0816' },
];

export const T = {
  en: {
    concept: 'Concept design by Anudeep for the boutique to review. Not the official website.',
    navDesign: 'Design a blouse', navMake: 'What we stitch', navVisit: 'Visit',
    h1: 'Exactly the way you wanted it',
    lead: 'Harika Reddy notes down what you ask for, then stitches it to fit. Blouses, lehengas and maggam work on Road No. 3, PJR Enclave.',
    start: 'Design your blouse', wa: 'WhatsApp Harika', call: 'Call', rating: '4.8 on Google from 140 reviews',
    dH: 'Design your blouse', dP: 'Choose the back, the sleeves and the work. Send it to Harika and she will take it from there.',
    neck: 'Back neck', necks: { round: 'Round', deep: 'Deep U', pot: 'Pot', keyhole: 'Keyhole' },
    sleeves: 'Sleeves', sleeve: { cap: 'Short', elbow: 'Elbow', long: 'Full' },
    work: 'Maggam work', works: { plain: 'None', border: 'Light border', heavy: 'Heavy work' },
    silk: 'Silk', send: 'Send this design to Harika',
    est: 'What it could cost', eStitch: 'Stitching with lining', eNeck: 'Neck pattern', eSleeve: 'Sleeves', eWork: 'Maggam work', total: 'Total',
    sample: 'Sample prices. The boutique will confirm the real rates.',
    mH: 'What we stitch', mP: 'Bring the cloth and an idea. A screenshot or an old blouse that fits well is enough.',
    items: [
      ['Blouses', 'The most talked about in our reviews. Bring one that fits you well.'],
      ['Maggam work', 'Hand embroidery on necks, sleeves and backs. Ask early for wedding dates.'],
      ['Lehengas', 'Tell us the flare you like. Bring the heels you will wear.'],
      ['Dresses and suits', 'Stitched to your measurements from your own cloth.'],
      ['Pattu langa for girls', 'Bring her along for measuring, children grow fast.'],
      ['Saree pre-pleating', 'Pleated and ready to wear. One customer had it done at the last minute.'],
      ['Alterations', 'For clothes that no longer fit the way they should.'],
    ],
    rH: '“She made sure everything was just the way I wanted.”', rBy: 'Sruthi, on Google',
    rP: '140 customers reviewed the boutique. 128 gave five stars, seven gave four, and five gave one.',
    r1: ['36', 'write about their blouses'], r2: ['27', 'mention the friendly staff'], r3: ['19', 'mention the fitting'],
    rS: 'One customer came all the way from Sangareddy for her engagement blouse.', rAll: 'Read all reviews on Google',
    vH: 'Come with your cloth, leave with a date', vAddr: 'N N Nilayam, Road No. 3, near ICICI Bank, Madhavapuri Hills, PJR Enclave, Hyderabad 500050',
    vHours: 'Monday to Saturday, 10:30 am to 8 pm. Closed on Sunday.', vDel: 'Delivery is available. Ask when you order.', dir: 'Get directions',
    openNow: 'Open now, till 8 pm', closedNow: 'Closed now', opens: { today: 'Opens today at 10:30 am', tomorrow: 'Opens tomorrow at 10:30 am', monday: 'Opens on Monday at 10:30 am' },
    credit: 'Reviews and hours are from Google, read on 24 December 2026. The blouse and embroidery on this page are drawn by computer, not photos of the boutique’s work.',
    msgHi: 'Hi Sriya Boutique, ', msgAsk: 'I would like to get something stitched. When can I come?', msgDesign: 'I would like this blouse: ', msgEnd: '. When can I come for measurements?',
    alt: (c, n, s, w) => `${c} silk blouse, back view. Back neck: ${n}. Sleeves: ${s}. Maggam work: ${w}.`,
  },
  te: {
    concept: 'బొటీక్ పరిశీలన కోసం అనుదీప్ చేసిన నమూనా డిజైన్. ఇది అధికారిక వెబ్‌సైట్ కాదు.',
    navDesign: 'బ్లౌజ్ డిజైన్', navMake: 'ఏమేం కుడతాం', navVisit: 'చిరునామా',
    h1: 'మీరు కోరుకున్నట్టే కుట్టి ఇస్తాం',
    lead: 'మీరు చెప్పింది హారిక రెడ్డి రాసుకుని, సరిగ్గా సరిపోయేలా కుడతారు. బ్లౌజులు, లెహంగాలు, మగ్గం వర్క్. PJR ఎన్‌క్లేవ్, రోడ్ నం. 3.',
    start: 'మీ బ్లౌజ్ డిజైన్ చేయండి', wa: 'హారికకు వాట్సాప్ చేయండి', call: 'కాల్', rating: 'గూగుల్‌లో 140 రివ్యూలతో 4.8',
    dH: 'మీ బ్లౌజ్ డిజైన్ చేయండి', dP: 'వెనుక మెడ, చేతులు, వర్క్ ఎంచుకోండి. హారికకు పంపండి, మిగతాది ఆమె చూసుకుంటారు.',
    neck: 'వెనుక మెడ', necks: { round: 'రౌండ్', deep: 'డీప్ U', pot: 'పాట్', keyhole: 'కీహోల్' },
    sleeves: 'చేతులు', sleeve: { cap: 'పొట్టి', elbow: 'మోచేతి వరకు', long: 'ఫుల్' },
    work: 'మగ్గం వర్క్', works: { plain: 'వద్దు', border: 'లైట్ బోర్డర్', heavy: 'హెవీ వర్క్' },
    silk: 'పట్టు రంగు', send: 'ఈ డిజైన్‌ను హారికకు పంపండి',
    est: 'ఎంత ఖర్చు కావచ్చు', eStitch: 'లైనింగ్‌తో కుట్టు', eNeck: 'మెడ డిజైన్', eSleeve: 'చేతులు', eWork: 'మగ్గం వర్క్', total: 'మొత్తం',
    sample: 'ఇవి నమూనా ధరలు. అసలు ధరలు బొటీక్ నిర్ధారిస్తుంది.',
    mH: 'ఏమేం కుడతాం', mP: 'క్లాత్, మీ ఆలోచన తీసుకురండి. ఒక స్క్రీన్‌షాట్ లేదా బాగా సరిపోయే పాత బ్లౌజ్ ఉంటే చాలు.',
    items: [
      ['బ్లౌజులు', 'మా రివ్యూల్లో ఎక్కువమంది రాసింది వీటి గురించే. మీకు బాగా సరిపోయే ఒక బ్లౌజ్ తీసుకురండి.'],
      ['మగ్గం వర్క్', 'మెడ, చేతులు, వెనుక భాగంపై చేతి ఎంబ్రాయిడరీ. పెళ్లి తేదీలకు ముందుగానే చెప్పండి.'],
      ['లెహంగాలు', 'ఎంత ఫ్లేర్ కావాలో చెప్పండి. మీరు వేసుకునే హీల్స్ తీసుకురండి.'],
      ['డ్రెస్సులు, సూట్లు', 'మీ క్లాత్‌తో, మీ కొలతలకు కుడతాం.'],
      ['పిల్లల పట్టు లంగా', 'కొలతల కోసం పాపను తీసుకురండి, పిల్లలు త్వరగా పెరుగుతారు.'],
      ['చీర ప్రీ-ప్లీటింగ్', 'కుచ్చిళ్లు పెట్టి కట్టుకోవడానికి సిద్ధంగా ఇస్తాం. ఒక కస్టమర్‌కు చివరి నిమిషంలో చేసి ఇచ్చాం.'],
      ['ఆల్టరేషన్లు', 'ఇప్పుడు సరిగ్గా సరిపోని బట్టలకు.'],
    ],
    rH: '“She made sure everything was just the way I wanted.”', rBy: 'శ్రుతి, గూగుల్‌లో',
    rP: '140 మంది రివ్యూ ఇచ్చారు. 128 మంది ఐదు స్టార్లు, ఏడుగురు నాలుగు, ఐదుగురు ఒకటి ఇచ్చారు.',
    r1: ['36', 'మంది బ్లౌజుల గురించి రాశారు'], r2: ['27', 'మంది స్నేహంగా ఉండే స్టాఫ్ గురించి రాశారు'], r3: ['19', 'మంది ఫిట్టింగ్ గురించి రాశారు'],
    rS: 'ఒక కస్టమర్ తన ఎంగేజ్‌మెంట్ బ్లౌజ్ కోసం సంగారెడ్డి నుంచి వచ్చారు.', rAll: 'గూగుల్‌లో అన్ని రివ్యూలు చదవండి',
    vH: 'క్లాత్‌తో రండి, డెలివరీ తేదీతో వెళ్లండి', vAddr: 'N N నిలయం, రోడ్ నం. 3, ICICI బ్యాంక్ దగ్గర, మాధవపురి హిల్స్, PJR ఎన్‌క్లేవ్, హైదరాబాద్ 500050',
    vHours: 'సోమవారం నుంచి శనివారం వరకు, ఉదయం 10:30 నుంచి రాత్రి 8. ఆదివారం సెలవు.', vDel: 'డెలివరీ ఉంది. ఆర్డర్ ఇచ్చేటప్పుడు అడగండి.', dir: 'దారి చూపించు',
    openNow: 'ఇప్పుడు తెరిచి ఉంది, రాత్రి 8 వరకు', closedNow: 'ఇప్పుడు మూసి ఉంది', opens: { today: 'ఈరోజు ఉదయం 10:30కి తెరుస్తారు', tomorrow: 'రేపు ఉదయం 10:30కి తెరుస్తారు', monday: 'సోమవారం ఉదయం 10:30కి తెరుస్తారు' },
    credit: 'రివ్యూలు, సమయాలు 2026 డిసెంబర్ 24న గూగుల్‌లో చూసినవి. ఈ పేజీలోని బ్లౌజ్, ఎంబ్రాయిడరీ కంప్యూటర్‌తో గీసినవి, బొటీక్ చేసిన పని ఫోటోలు కావు.',
    msgHi: 'నమస్తే శ్రియా బొటీక్, ', msgAsk: 'నాకు కుట్టించుకోవాల్సినవి ఉన్నాయి. ఎప్పుడు రావచ్చు?', msgDesign: 'నాకు ఈ బ్లౌజ్ కావాలి: ', msgEnd: '. కొలతలకు ఎప్పుడు రావచ్చు?',
    alt: (c, n, s, w) => `${c} పట్టు బ్లౌజ్, వెనుక వైపు. మెడ: ${n}. చేతులు: ${s}. మగ్గం వర్క్: ${w}.`,
  },
};
