/* Everything the shop may want to change on the website is in this file. */
export const SHOP = {
  phone: '+919490901931', whatsapp: '919490901931', // confirm that this number is on WhatsApp
  opens: 9, closes: 20, // every day, India time. Confirm with the shop.
  maps: 'https://maps.google.com/maps?cid=7212548041784565690',
};
/* The shop's own photos. Put files in photos/ and list them here, for example
   { src: 'photos/creta-ceramic.jpg', alt: 'Black SUV after ceramic coating' }.
   The gallery appears by itself once this list has something in it. */
export const PHOTOS = [];

/* SAMPLE prices in rupees and minutes. The names come from the shop's boards and
   reviews. Put real rates here (and in data/manikanta-data.xlsx), then set
   pricesConfirmed to true. price: [hatchback, sedan, SUV, bike]; null = not offered. */
export const pricesConfirmed = false;
export const SERVICES = [
  { id: 'foam', en: 'Foam wash', te: 'ఫోమ్ వాష్', d: ['Body, wheels and glass', 'బాడీ, వీల్స్, గ్లాస్'], price: [500, 600, 700, 150], min: 40 },
  { id: 'under', en: 'Underbody wash', te: 'అండర్‌బాడీ వాష్', d: ['Mud and salt from below', 'కింద పేరుకున్న మట్టి'], price: [200, 250, 300, null], min: 15 },
  { id: 'vacuum', en: 'Interior vacuum', te: 'ఇంటీరియర్ వాక్యూమ్', d: ['Seats, mats and boot', 'సీట్లు, మ్యాట్లు, డిక్కీ'], price: [250, 300, 350, null], min: 25 },
  { id: 'deep', en: 'Interior deep clean', te: 'ఇంటీరియర్ డీప్ క్లీన్', d: ['Stains, roof, doors and smell', 'మరకలు, రూఫ్, డోర్లు, వాసన'], price: [1500, 1800, 2200, null], min: 180 },
  { id: 'teflon', en: 'Teflon coating', te: 'టెఫ్లాన్ కోటింగ్', d: ['Shine that lasts for months', 'నెలల పాటు నిలిచే మెరుపు'], price: [2500, 3000, 3500, 800], min: 240 },
  { id: 'ceramic', en: 'Ceramic coating', te: 'సిరామిక్ కోటింగ్', d: ['Hard, glossy, water runs off', 'గట్టి మెరుపు, నీరు నిలవదు'], price: [12000, 14000, 17000, 4000], min: 1440 },
  { id: 'service', en: 'Service and repair', te: 'సర్వీస్, రిపేర్', d: ['All brands. Price after inspection', 'అన్ని బ్రాండ్లు. చూశాక ధర చెప్తారు'], price: [0, 0, 0, 0], min: 0, ask: true },
];
export const SIZES = [['hatch', 'Hatchback', 'హ్యాచ్‌బ్యాక్'], ['sedan', 'Sedan', 'సెడాన్'], ['suv', 'SUV', 'SUV'], ['bike', 'Bike', 'బైక్']];

export const T = {
  en: {
    concept: 'Concept by Anudeep for Manikanta Car Care to review. Not the official website.',
    prices: 'Prices', how: 'How it works', visit: 'Visit', login: 'Log in',
    h1: 'Bring it in like this.', lead: 'Manikanta Car Care on PJR Enclave Road washes, details, coats and services all brands of cars and bikes.',
    seePrices: 'See prices', track: 'Track my car', scroll: 'Rub the car clean, or scroll', start: 'Start the engine', rev: 'Rev the engine', sndOn: 'Sound on', sndOff: 'Sound off', curWash: 'Wash it', curTurn: 'Drag to turn', turn: 'Drag the car to turn it around.',
    c1h: 'Weeks of road, on one car.', c1p: 'Dust, mud and brake powder. Bird marks that eat into the paint if they stay.',
    c2h: 'And nobody talks about the inside.', c2p: 'Crumbs in the seams, wrappers on the seat, and a smell you stopped noticing.',
    c3h: 'Foam goes on first.', c3p: 'It softens the dirt, so nothing gets rubbed into your paint.',
    c4h: 'Then water takes it away.', c4p: 'From the bonnet to the boot, wheels included.',
    c5h: 'Every seat. Every corner.', c5p: 'Vacuumed and wiped down, and the smell goes out with the dust.',
    c6h: 'Drive it out like this.', drag: 'Drag to compare', dirty: 'Before', clean: 'After', book: 'Book a slot', 
    pH: 'Know the price before we touch the car', pP: 'Choose your vehicle and the work. The total you see is the total you agree to.',
    sample: 'Sample prices. The shop will confirm the real rates.', ask: 'After inspection', total: 'Total', time: 'About', none: 'Choose the work you want.', bookThis: 'Book this', min: 'min', hr: 'hr', day: 'day',
    hH: 'Leave the car, not your peace of mind', hP: 'Open this on your phone while your car is with us. It is the real app: tap it.',
    s1: 'Agree the price first', s1p: 'It is written down before work starts, and it does not change afterwards.',
    s2: 'Marks noted at drop-off', s2p: 'Old scratches are recorded with you standing there, so there are no arguments later.',
    s3: 'See where your car is', s3p: 'Waiting, washing, interior, checking, ready. No need to stand in the heat or keep calling.',
    s4: 'Checked before it is called ready', s4p: 'The job cannot be closed until every point on the checklist is ticked.',
    openApp: 'Open the app', owner: 'Shop owner? Log in here',
    rQ: '“Friendly people and budget-friendly.”', rBy: 'Ramasandeep, on Google', rP: '313 people reviewed the shop on Google. The average is 4.5, and 228 gave five stars.', star: 'stars', photos: 'See real photos on Google', gal: 'From our workshop',
    vH: 'PJR Enclave Road, near Ayyappa Temple', vA: 'Plot No. 5, KSR Layout, Deepthisri Nagar, Chanda Nagar, Hyderabad 500049', vT: 'Every day, 9 am to 8 pm', vQ: 'Mornings are usually quieter than evenings.', dir: 'Get directions', wa: 'WhatsApp us', open: 'Open now, till 8 pm', shut: 'Closed now, opens at 9 am',
    credit: 'Reviews read on Google on 24 December 2026. The car and garage in the film are computer-made. Car model: “Hot Hatchback” by vinish.dev, CC BY 4.0, recoloured and changed to right-hand drive. Engine: a real car recorded by jackthemurray, Freesound, CC0.',
    loading: 'Bringing the car in', msg: 'Hi Manikanta Car Care, I would like to know when I can bring my vehicle.',
  },
  te: {
    concept: 'మణికంఠ కార్ కేర్ పరిశీలన కోసం అనుదీప్ చేసిన నమూనా. ఇది అధికారిక వెబ్‌సైట్ కాదు.',
    prices: 'ధరలు', how: 'ఎలా పనిచేస్తుంది', visit: 'చిరునామా', login: 'లాగిన్',
    h1: 'ఇలా తీసుకురండి.', lead: 'PJR ఎన్‌క్లేవ్ రోడ్‌లోని మణికంఠ కార్ కేర్: అన్ని బ్రాండ్ల కార్లు, బైక్‌లకు వాష్, డీటెయిలింగ్, కోటింగ్, సర్వీస్.',
    seePrices: 'ధరలు చూడండి', track: 'నా కారు స్టేటస్', scroll: 'కారును రుద్ది కడగండి, లేదా స్క్రోల్ చేయండి', start: 'ఇంజిన్ స్టార్ట్ చేయండి', rev: 'ఇంజిన్ రేజ్ చేయండి', sndOn: 'సౌండ్ ఆన్', sndOff: 'సౌండ్ ఆఫ్', curWash: 'కడగండి', curTurn: 'తిప్పి చూడండి', turn: 'కారును తిప్పి చూడటానికి పక్కకు లాగండి.',
    c1h: 'వారాల దుమ్ము, ఒకే కారుపై.', c1p: 'దుమ్ము, మట్టి, పక్షి రెట్టలు. అలాగే వదిలేస్తే పెయింట్ పాడవుతుంది.',
    c2h: 'లోపల సంగతి ఎవరూ చెప్పరు.', c2p: 'సీట్ల మధ్య తినుబండారాలు, కవర్లు, అలవాటైపోయిన వాసన.',
    c3h: 'ముందుగా ఫోమ్.', c3p: 'మురికిని మెత్తబరుస్తుంది. పెయింట్‌పై గీతలు పడవు.',
    c4h: 'తర్వాత నీరు అంతా కడిగేస్తుంది.', c4p: 'బానెట్ నుంచి డిక్కీ వరకు, వీల్స్‌తో సహా.',
    c5h: 'ప్రతి సీటు. ప్రతి మూల.', c5p: 'వాక్యూమ్ చేసి తుడుస్తారు. దుమ్ముతో పాటు వాసన కూడా పోతుంది.',
    c6h: 'ఇలా తీసుకెళ్లండి.', drag: 'తేడా చూడటానికి జరపండి', dirty: 'ముందు', clean: 'తర్వాత', book: 'స్లాట్ బుక్ చేయండి',
    pH: 'పని మొదలయ్యే ముందే ధర తెలుసుకోండి', pP: 'మీ వాహనం, కావాల్సిన పని ఎంచుకోండి. ఇక్కడ కనిపించే మొత్తమే మీరు ఒప్పుకునే ధర.',
    sample: 'ఇవి నమూనా ధరలు. అసలు ధరలు షాప్ నిర్ధారిస్తుంది.', ask: 'చూశాక చెప్తారు', total: 'మొత్తం', time: 'సుమారు', none: 'కావాల్సిన పని ఎంచుకోండి.', bookThis: 'ఇది బుక్ చేయండి', min: 'నిమి', hr: 'గం', day: 'రోజు',
    hH: 'కారు మా దగ్గర, నిశ్చింత మీ దగ్గర', hP: 'మీ కారు మా దగ్గర ఉన్నప్పుడు మీ ఫోన్‌లో ఇది చూడండి. ఇది నిజమైన యాప్, నొక్కి చూడండి.',
    s1: 'ముందుగా ధర ఒప్పందం', s1p: 'పని మొదలయ్యే ముందే రాసి ఉంటుంది. తర్వాత మారదు.',
    s2: 'ఇచ్చేటప్పుడే గీతలు నమోదు', s2p: 'పాత గీతలు మీ ముందే రాస్తారు. తర్వాత వాదనలు ఉండవు.',
    s3: 'మీ కారు ఎక్కడుందో చూడండి', s3p: 'వెయిటింగ్, వాషింగ్, ఇంటీరియర్, చెకింగ్, రెడీ. ఎండలో నిలబడక్కర్లేదు, కాల్ చేయక్కర్లేదు.',
    s4: 'చెక్ చేశాకే రెడీ', s4p: 'చెక్‌లిస్ట్‌లో అన్నీ టిక్ అయ్యాకే పని పూర్తవుతుంది.',
    openApp: 'యాప్ తెరవండి', owner: 'షాప్ ఓనరా? ఇక్కడ లాగిన్ అవ్వండి',
    rQ: '“Friendly people and budget-friendly.”', rBy: 'రామసందీప్, గూగుల్‌లో', rP: 'గూగుల్‌లో 313 మంది రివ్యూ ఇచ్చారు. సగటు 4.5. 228 మంది ఐదు స్టార్లు ఇచ్చారు.', star: 'స్టార్లు', photos: 'గూగుల్‌లో అసలు ఫోటోలు చూడండి', gal: 'మా వర్క్‌షాప్ నుంచి',
    vH: 'PJR ఎన్‌క్లేవ్ రోడ్, అయ్యప్ప గుడి దగ్గర', vA: 'ప్లాట్ నం. 5, KSR లేఅవుట్, దీప్తిశ్రీ నగర్, చందానగర్, హైదరాబాద్ 500049', vT: 'ప్రతిరోజూ, ఉదయం 9 నుంచి రాత్రి 8', vQ: 'సాయంత్రం కంటే ఉదయం రద్దీ తక్కువ.', dir: 'దారి చూపించు', wa: 'వాట్సాప్ చేయండి', open: 'ఇప్పుడు తెరిచి ఉంది, రాత్రి 8 వరకు', shut: 'ఇప్పుడు మూసి ఉంది, ఉదయం 9కి తెరుస్తారు',
    credit: 'రివ్యూలు 2026 డిసెంబర్ 24న గూగుల్‌లో చూసినవి. ఫిల్మ్‌లోని కారు, గ్యారేజ్ కంప్యూటర్‌తో చేసినవి. Car model: “Hot Hatchback” by vinish.dev, CC BY 4.0, recoloured and changed to right-hand drive. Engine: a real car recorded by jackthemurray, Freesound, CC0.',
    loading: 'కారు వస్తోంది', msg: 'నమస్తే మణికంఠ కార్ కేర్, నా వాహనం ఎప్పుడు తీసుకురావచ్చు?',
  },
};
