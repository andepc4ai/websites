/* Everything the shop may want to change on the website is in this file. */
export const SHOP = {
  phone: '+919550322786', whatsapp: '919550322786', // confirm that this number is on WhatsApp
  opens: 9, closes: 24, // every day, India time, as shown on Google. Confirm with the shop.
  maps: 'https://maps.google.com/maps?cid=9948103850465187660',
};
/* The shop's own photos. Put files in photos/ and list them here, for example
   { src: 'photos/creta-on-lift.jpg', alt: 'Black SUV covered in foam on the lift' }.
   The gallery appears by itself once this list has something in it. */
export const PHOTOS = [];

/* SAMPLE prices in rupees and minutes. The services come from the shop's Google reviews and photos.
   Put real rates here (and in data/sys-data.xlsx), then set pricesConfirmed to true.
   price: [hatchback, sedan, SUV, bike]; null = not offered. */
export const pricesConfirmed = false;
export const SERVICES = [
  { id: 'foam', en: 'Foam body wash', te: 'ఫోమ్ బాడీ వాష్', d: ['Body, wheels and glass', 'బాడీ, వీల్స్, గ్లాస్'], price: [500, 600, 700, 150], min: 40 },
  { id: 'under', en: 'Underbody wash on the lift', te: 'లిఫ్ట్‌పై అండర్‌బాడీ వాష్', d: ['Mud and grit from below', 'కింద పేరుకున్న మట్టి, ఇసుక'], price: [250, 300, 350, null], min: 20 },
  { id: 'vacuum', en: 'Interior vacuum', te: 'ఇంటీరియర్ వాక్యూమ్', d: ['Seats, mats and boot', 'సీట్లు, మ్యాట్లు, డిక్కీ'], price: [250, 300, 350, null], min: 25 },
  { id: 'deep', en: 'Interior deep clean', te: 'ఇంటీరియర్ డీప్ క్లీన్', d: ['Stains, roof, doors and smell', 'మరకలు, రూఫ్, డోర్లు, వాసన'], price: [1500, 1800, 2200, null], min: 180 },
  { id: 'door', en: 'Waterless wash at your home', te: 'మీ ఇంటి దగ్గర వాటర్‌లెస్ వాష్', d: ['Ask if it is available in your area', 'మీ ఏరియాలో ఉందో లేదో అడగండి'], price: [0, 0, 0, null], min: 0, ask: true },
];
export const SIZES = [['hatch', 'Hatchback', 'హ్యాచ్‌బ్యాక్'], ['sedan', 'Sedan', 'సెడాన్'], ['suv', 'SUV', 'SUV'], ['bike', 'Bike', 'బైక్']];

export const T = {
  en: {
    concept: 'Concept by Anudeep for SYS Foam Car Wash to review. Not the official website.',
    prices: 'Prices', how: 'Track your car', visit: 'Visit', login: 'Log in',
    h1: 'Open till midnight.', lead: 'Bring it after work. SYS Foam Car Wash in Chanda Nagar lifts your car up and washes it from below too.',
    seePrices: 'See prices', track: 'Track my car', scroll: 'Rub the car clean, or scroll', start: 'Start the engine', rev: 'Rev the engine', sndOn: 'Sound on', sndOff: 'Sound off', curWash: 'Wash it', curTurn: 'Drag to turn', turn: 'Drag the car to turn it around.',
    c1h: 'All that road has to go somewhere.', c1p: 'Most of it sticks to the doors, the wheels and the part you never see.',
    c2h: 'Inside, it is no better.', c2p: 'Crumbs in the seams, wrappers on the seat, and that smell.',
    c3h: 'So we lift it.', c3p: 'Now the foam can reach the underbody, where the mud hides.',
    c4h: 'Water takes the rest.', c4p: 'Wheels, arches and underneath, before it comes down.',
    c5h: 'Then the inside.', c5p: 'Vacuumed and wiped down. The smell leaves with the dust.',
    c6h: 'Drive home clean.', drag: 'Drag to compare', dirty: 'Before', clean: 'After', book: 'Book a slot',
    pH: 'The price you see is the price you pay', pP: 'Pick your vehicle and the work. We agree on this amount before we start.',
    sample: 'Sample prices. The shop will confirm the real rates.', ask: 'Ask the shop', total: 'You pay', time: 'About', none: 'Choose the work you want.', bookThis: 'Book this', min: 'min', hr: 'hr', day: 'day',
    hH: 'Go have dinner. Watch your car from there.', hP: 'This is the real app, so tap it. You would see your own car here.',
    s1: 'One price, agreed first', s1p: 'It is saved before work starts and stays the same at the counter.',
    s2: 'Old scratches marked', s2p: 'We mark them on a drawing with you, before the car goes up.',
    s3: 'Live progress', s3p: 'Waiting, washing, interior, checking, ready.',
    s4: 'Late evening slots', s4p: 'Book a time up to 11 pm and skip the queue.',
    openApp: 'Open the app', owner: 'Shop owner? Log in here',
    rQ: '“Wash is very perfect and they treat like their own car.”', rBy: 'Raja Sekhar, on Google', rP: '193 people reviewed the shop on Google. The average is 4.5, and 143 gave five stars.', star: 'stars', photos: 'See real photos on Google', gal: 'From our shed',
    vH: 'Near Hanuman Temple, Citizens Colony', vA: 'Sivaji Nagar, Chanda Nagar, Serilingampalle, Hyderabad 500019', vT: 'Every day, 9 am to 12 midnight', vQ: 'Wednesday evenings are usually the busiest.', dir: 'Get directions', wa: 'WhatsApp us', open: 'Open now, till midnight', shut: 'Closed now, opens at 9 am',
    credit: 'Reviews read on Google on 24 December 2026. The car and shed in the film are computer-made. Car model: “Hot Hatchback” by vinish.dev, CC BY 4.0, recoloured and changed to right-hand drive. Engine: a real car recorded by jackthemurray, Freesound, CC0.',
    loading: 'Bringing the car in', msg: 'Hi SYS Foam Car Wash, I would like to know when I can bring my vehicle.',
  },
  te: {
    concept: 'SYS ఫోమ్ కార్ వాష్ పరిశీలన కోసం అనుదీప్ చేసిన నమూనా. ఇది అధికారిక వెబ్‌సైట్ కాదు.',
    prices: 'ధరలు', how: 'కారు స్టేటస్', visit: 'చిరునామా', login: 'లాగిన్',
    h1: 'అర్ధరాత్రి 12 వరకు ఓపెన్.', lead: 'ఆఫీస్ అయ్యాక తీసుకురండి. చందానగర్‌లోని SYS ఫోమ్ కార్ వాష్లో కారును లిఫ్ట్‌పై ఎత్తి కింద కూడా కడుగుతారు.',
    seePrices: 'ధరలు చూడండి', track: 'నా కారు స్టేటస్', scroll: 'కారును రుద్ది కడగండి, లేదా స్క్రోల్ చేయండి', start: 'ఇంజిన్ స్టార్ట్ చేయండి', rev: 'ఇంజిన్ రేజ్ చేయండి', sndOn: 'సౌండ్ ఆన్', sndOff: 'సౌండ్ ఆఫ్', curWash: 'కడగండి', curTurn: 'తిప్పి చూడండి', turn: 'కారును తిప్పి చూడటానికి పక్కకు లాగండి.',
    c1h: 'రోడ్డు దుమ్మంతా కారు మీదే.', c1p: 'ఎక్కువ భాగం డోర్లకు, వీల్స్‌కు, మనకు కనిపించని కింది భాగానికి అంటుకుంటుంది.',
    c2h: 'లోపల కూడా అంతే.', c2p: 'సీట్ల మధ్య తినుబండారాలు, కవర్లు, ఆ వాసన.',
    c3h: 'అందుకే లిఫ్ట్‌పై ఎత్తుతాం.', c3p: 'మట్టి దాక్కునే కింది భాగానికి కూడా ఫోమ్ చేరుతుంది.',
    c4h: 'మిగిలింది నీరు కడిగేస్తుంది.', c4p: 'వీల్స్, మడ్‌గార్డ్‌లు, కింది భాగం. ఆ తర్వాతే కారు కిందికి దిగుతుంది.',
    c5h: 'తర్వాత లోపలి భాగం.', c5p: 'వాక్యూమ్ చేసి తుడుస్తారు. దుమ్ముతో పాటు వాసన కూడా పోతుంది.',
    c6h: 'శుభ్రమైన కారుతో ఇంటికి.', drag: 'తేడా చూడటానికి జరపండి', dirty: 'ముందు', clean: 'తర్వాత', book: 'స్లాట్ బుక్ చేయండి',
    pH: 'ఇక్కడ చూసిన ధరే మీరు చెల్లించే ధర', pP: 'మీ వాహనం, కావాల్సిన పని ఎంచుకోండి. పని మొదలయ్యే ముందే ఈ ధర ఒప్పుకుంటాం.',
    sample: 'ఇవి నమూనా ధరలు. అసలు ధరలు షాప్ నిర్ధారిస్తుంది.', ask: 'షాప్‌ను అడగండి', total: 'మీరు చెల్లించేది', time: 'సుమారు', none: 'కావాల్సిన పని ఎంచుకోండి.', bookThis: 'ఇది బుక్ చేయండి', min: 'నిమి', hr: 'గం', day: 'రోజు',
    hH: 'మీరు భోజనం చేయండి. కారును ఫోన్‌లో చూడండి.', hP: 'ఇది నిజమైన యాప్, నొక్కి చూడండి. ఇక్కడ మీ కారు కనిపిస్తుంది.',
    s1: 'ముందే ఒప్పుకున్న ఒకే ధర', s1p: 'పని మొదలయ్యే ముందే నమోదవుతుంది. తర్వాత మారదు.',
    s2: 'పాత గీతల నమోదు', s2p: 'కారు ఎత్తే ముందే మీతో కలిసి బొమ్మపై గుర్తిస్తాం.',
    s3: 'ఎప్పటికప్పుడు స్టేటస్', s3p: 'వెయిటింగ్, వాషింగ్, ఇంటీరియర్, చెకింగ్, రెడీ.',
    s4: 'రాత్రి స్లాట్లు', s4p: 'రాత్రి 11 వరకు టైమ్ బుక్ చేసుకోండి. క్యూ అవసరం లేదు.',
    openApp: 'యాప్ తెరవండి', owner: 'షాప్ ఓనరా? ఇక్కడ లాగిన్ అవ్వండి',
    rQ: '“Wash is very perfect and they treat like their own car.”', rBy: 'రాజా శేఖర్, గూగుల్‌లో', rP: 'గూగుల్‌లో 193 మంది రివ్యూ ఇచ్చారు. సగటు 4.5. 143 మంది ఐదు స్టార్లు ఇచ్చారు.', star: 'స్టార్లు', photos: 'గూగుల్‌లో అసలు ఫోటోలు చూడండి', gal: 'మా షెడ్ నుంచి',
    vH: 'హనుమాన్ గుడి దగ్గర, సిటిజన్స్ కాలనీ', vA: 'శివాజీ నగర్, చందానగర్, శేరిలింగంపల్లి, హైదరాబాద్ 500019', vT: 'ప్రతిరోజూ, ఉదయం 9 నుంచి అర్ధరాత్రి 12', vQ: 'బుధవారం సాయంత్రం రద్దీ ఎక్కువ.', dir: 'దారి చూపించు', wa: 'వాట్సాప్ చేయండి', open: 'ఇప్పుడు తెరిచి ఉంది, అర్ధరాత్రి వరకు', shut: 'ఇప్పుడు మూసి ఉంది, ఉదయం 9కి తెరుస్తారు',
    credit: 'రివ్యూలు 2026 డిసెంబర్ 24న గూగుల్‌లో చూసినవి. ఫిల్మ్‌లోని కారు, షెడ్ కంప్యూటర్‌తో చేసినవి. Car model: “Hot Hatchback” by vinish.dev, CC BY 4.0, recoloured and changed to right-hand drive. Engine: a real car recorded by jackthemurray, Freesound, CC0.',
    loading: 'కారు వస్తోంది', msg: 'నమస్తే SYS ఫోమ్ కార్ వాష్, నా వాహనం ఎప్పుడు తీసుకురావచ్చు?',
  },
};
