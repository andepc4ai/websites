/* Everything the salon may want to change lives in this one file. */

export const SALON = {
  phone: '+917396444987',
  whatsapp: '917396444987',          // confirm with the owner that this number is on WhatsApp
  opens: 8, closes: 22,              // every day, IST
  maps: 'https://maps.google.com/maps?cid=4587770420451721806',
  // Google listing, read on 24 December 2026
  reviews: { five: 153, four: 4, three: 1 },
  mentions: [
    ['Sridevi', 'శ్రీదేవి', 15], ['Haircut', 'హెయిర్‌కట్', 9], ['Ambience', 'వాతావరణం', 8],
    ['Makeup', 'మేకప్', 5], ['Friendly nature', 'స్నేహభావం', 4],
  ],
};

/* The service names come from customer reviews. The prices and minutes are
   SAMPLES. Put the salon's real rates here, then set pricesConfirmed to true
   and the "sample" notes disappear from the page. */
export const pricesConfirmed = false;
export const SERVICES = [
  { id: 'hair', en: 'Hair', te: 'జుట్టు', items: [
    ['Haircut', 'హెయిర్‌కట్', 400, 40], ['Hair spa', 'హెయిర్ స్పా', 900, 60],
    ['Protein treatment', 'ప్రోటీన్ ట్రీట్‌మెంట్', 1800, 90], ['Hair colour', 'హెయిర్ కలర్', 1500, 90] ] },
  { id: 'skin', en: 'Skin', te: 'చర్మం', items: [
    ['Facial', 'ఫేషియల్', 900, 60], ['De-tan', 'డీ-ట్యాన్', 500, 30],
    ['Face pack', 'ఫేస్ ప్యాక్', 350, 25] ] },
  { id: 'thread', en: 'Threading and waxing', te: 'థ్రెడింగ్, వ్యాక్సింగ్', items: [
    ['Eyebrows', 'కనుబొమ్మలు', 50, 10], ['Waxing', 'వ్యాక్సింగ్', 450, 40] ] },
  { id: 'makeup', en: 'Makeup', te: 'మేకప్', items: [
    ['Occasion makeup', 'వేడుకల మేకప్', 2500, 90] ] },
];

/* Free photos from Pexels (commercial use allowed). Swap these for the salon's
   own photos: any image address works, for example 'photos/bride.jpg'. */
const px = (id, w) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;
export const PHOTOS = {
  hero: px(19672985, 1920), makeup: px(30574731, 1200), jasmine: px(13786772, 900),
};
// small copies shown while the full photo loads
export const SMALL = { hero: 'photos/hero-small.jpg', makeup: 'photos/makeup-small.jpg', jasmine: 'photos/jasmine-small.jpg' };

export const COLOURS = [
  { en: 'Natural black', te: 'సహజ నలుపు', base: [.085,.045,.065], hi: [.56,.36,.42], css: '#1f0f17' },
  { en: 'Deep brown',    te: 'ముదురు గోధుమ', base: [.21,.095,.05],  hi: [.80,.50,.30], css: '#4a2413' },
  { en: 'Burgundy',      te: 'బర్గండీ',      base: [.30,.02,.085], hi: [.90,.25,.34], css: '#6d0a20' },
  { en: 'Copper',        te: 'రాగి రంగు',    base: [.47,.155,.04], hi: [1.,.62,.28],  css: '#a83f12' },
];

export const T = {
  en: {
    concept: 'Concept design by Anudeep for the salon to review. Not the official website.',
    photos: 'Photos show models, not customers of the salon. Photos from Pexels.',
    navPrices: 'Prices', navReviews: 'Reviews', navVisit: 'Visit', book: 'Book on WhatsApp', call: 'Call the salon',
    h1: 'You talk first. Sridevi listens.',
    lead: 'Haircuts, facials, hair spa and makeup on Road No. 7, PJR Enclave, from someone who takes her time with you.',
    rating: '5.0 on Google from 158 reviews',
    studioH: 'Show her the hair you want',
    studioP: 'Set the length, wave and colour. Then send it, so the conversation starts before you sit down.',
    length: 'Length', wave: 'Wave', colour: 'Colour', sendLook: 'Send this look to Sridevi',
    lens: ['Chin', 'Shoulder', 'Mid back', 'Waist'], waves: ['Straight', 'Soft wave', 'Full wave'],
    priceH: 'Know the cost before you come',
    priceP: 'Tap what you need. The total and the time add up as you go.',
    priceFact: 'Customers on Google report spending ₹1,500 to ₹3,000 per visit.',
    sample: 'Sample prices. The salon will confirm the real rates.',
    yourVisit: 'Your visit', none: 'Tap a service to start your list.', total: 'Total', time: 'Time', min: 'min', hr: 'hr',
    askSlot: 'Ask for a time on WhatsApp', clear: 'Clear list',
    revH: 'One flower for every review',
    revP: '158 customers reviewed the salon on Google. 153 gave five stars, four gave four, and one gave three.',
    menH: 'What they write about most', menUnit: 'reviews',
    quote: '“She takes time and gives her best work.”', quoteBy: 'Supriya, on Google', readAll: 'Read all reviews on Google',
    visitH: 'Open till ten, every day',
    visitP: 'Come after office, after school drop, or before a function.',
    addrT: 'Find us', addr: 'Road No. 7, beside MedPlus, Madhavapuri Hills, PJR Enclave, Hyderabad 500050', dir: 'Get directions',
    hoursT: 'Hours', hours: 'Monday to Sunday, 8 am to 10 pm',
    quietT: 'Want it quiet?', quiet: 'Wednesday evenings are usually calmest. Weekends are the busiest.',
    openNow: 'Open now, till 10 pm', closedNow: 'Closed now, opens at 8 am',
    msgHi: 'Hi Elegant Queens, ', msgBook: 'I would like to book a visit. Which times are free?',
    msgLook: 'I would like this look: ', msgList: 'I would like to book: ', msgWhen: '. Which times are free?',
  },
  te: {
    concept: 'సెలూన్ పరిశీలన కోసం అనుదీప్ చేసిన నమూనా డిజైన్. ఇది అధికారిక వెబ్‌సైట్ కాదు.',
    photos: 'ఫోటోల్లో ఉన్నవారు మోడల్స్, సెలూన్ కస్టమర్లు కాదు. ఫోటోలు: Pexels.',
    navPrices: 'ధరలు', navReviews: 'రివ్యూలు', navVisit: 'చిరునామా', book: 'వాట్సాప్‌లో బుక్ చేయండి', call: 'కాల్ చేయండి',
    h1: 'ముందు మీరు చెప్పండి. శ్రీదేవి వింటారు.',
    lead: 'హెయిర్‌కట్, ఫేషియల్, హెయిర్ స్పా, మేకప్. PJR ఎన్‌క్లేవ్, రోడ్ నం. 7లో, మీ కోసం సమయం తీసుకుని ఓపికగా చేస్తారు.',
    rating: 'గూగుల్‌లో 158 రివ్యూలతో 5.0',
    studioH: 'మీకు కావాల్సిన జుట్టు చూపించండి',
    studioP: 'పొడవు, వేవ్, రంగు ఎంచుకుని పంపండి. మీరు వచ్చేలోపే ఆమెకు తెలుస్తుంది.',
    length: 'పొడవు', wave: 'వేవ్', colour: 'రంగు', sendLook: 'ఈ లుక్‌ను శ్రీదేవికి పంపండి',
    lens: ['గడ్డం వరకు', 'భుజం వరకు', 'వీపు మధ్య వరకు', 'నడుము వరకు'], waves: ['స్ట్రెయిట్', 'కొద్దిగా వేవ్', 'ఫుల్ వేవ్'],
    priceH: 'వచ్చే ముందే ఖర్చు తెలుసుకోండి',
    priceP: 'మీకు కావాల్సినవి ఎంచుకోండి. మొత్తం ధర, సమయం వెంటనే కనిపిస్తాయి.',
    priceFact: 'ఒక్కసారి వస్తే ₹1,500 నుంచి ₹3,000 ఖర్చవుతుందని గూగుల్‌లో కస్టమర్లు తెలిపారు.',
    sample: 'ఇవి నమూనా ధరలు. అసలు ధరలు సెలూన్ నిర్ధారిస్తుంది.',
    yourVisit: 'మీ లిస్ట్', none: 'మొదలుపెట్టడానికి ఒక సర్వీస్ ఎంచుకోండి.', total: 'మొత్తం', time: 'సమయం', min: 'నిమి', hr: 'గం',
    askSlot: 'వాట్సాప్‌లో టైమ్ అడగండి', clear: 'లిస్ట్ తీసేయండి',
    revH: 'ఒక్కో రివ్యూకి ఒక్కో పువ్వు',
    revP: 'గూగుల్‌లో 158 మంది రివ్యూ ఇచ్చారు. 153 మంది ఐదు స్టార్లు, నలుగురు నాలుగు, ఒకరు మూడు ఇచ్చారు.',
    menH: 'ఎక్కువగా దేని గురించి రాశారు', menUnit: 'రివ్యూలు',
    quote: '“She takes time and gives her best work.”', quoteBy: 'సుప్రియ, గూగుల్‌లో', readAll: 'గూగుల్‌లో అన్ని రివ్యూలు చదవండి',
    visitH: 'ప్రతిరోజూ రాత్రి పది వరకు',
    visitP: 'ఆఫీస్ తర్వాత, పిల్లల్ని స్కూల్‌లో దింపాక, లేదా ఫంక్షన్‌కు ముందు రండి.',
    addrT: 'ఎక్కడ', addr: 'రోడ్ నం. 7, మెడ్‌ప్లస్ పక్కన, మాధవపురి హిల్స్, PJR ఎన్‌క్లేవ్, హైదరాబాద్ 500050', dir: 'దారి చూపించు',
    hoursT: 'సమయాలు', hours: 'సోమవారం నుంచి ఆదివారం వరకు, ఉదయం 8 నుంచి రాత్రి 10',
    quietT: 'రద్దీ లేకుండా కావాలా?', quiet: 'బుధవారం సాయంత్రం సాధారణంగా రద్దీ తక్కువ. శని, ఆదివారాలు ఎక్కువ.',
    openNow: 'ఇప్పుడు తెరిచి ఉంది, రాత్రి 10 వరకు', closedNow: 'ఇప్పుడు మూసి ఉంది, ఉదయం 8కి తెరుస్తారు',
    msgHi: 'నమస్తే Elegant Queens, ', msgBook: 'నేను బుక్ చేసుకోవాలనుకుంటున్నాను. ఏ టైమ్ ఖాళీగా ఉంది?',
    msgLook: 'నాకు ఈ లుక్ కావాలి: ', msgList: 'ఇవి బుక్ చేయాలి: ', msgWhen: '. ఏ టైమ్ ఖాళీగా ఉంది?',
  },
};
