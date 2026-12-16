/**
 * Indian festivals and national symbols, one short fact each, written for children. Months are when the festival
 * usually falls; many follow lunar or solar calendars, so the date moves a little each year.
 */
export interface Festival {
  id: string
  name: string
  /** in Tamil and Hindi script */
  ta: string
  hi: string
  when: string
  where: string
  fact: string
  emoji: string
  /** a short clue for the quiz that does not name the festival */
  clue: string
}

export const FESTIVALS: Festival[] = [
  { id: 'pongal', name: 'Pongal', ta: 'பொங்கல்', hi: 'पोंगल', when: 'January', where: 'Tamil Nadu', emoji: '🌾', fact: 'Tamil Nadu’s harvest festival, when families cook sweet pongal rice in a new pot until it boils over, a sign of plenty.', clue: 'Rice and milk are boiled in a new pot until they bubble over, to thank the sun for the harvest.' },
  { id: 'sankranti', name: 'Makar Sankranti', ta: 'மகர சங்கராந்தி', hi: 'मकर संक्रांति', when: 'January', where: 'All over India', emoji: '🪁', fact: 'Marks the sun moving into Makara (Capricorn); in Gujarat the sky fills with kites for Uttarayan.', clue: 'In January the sky in Gujarat fills with thousands of kites.' },
  { id: 'holi', name: 'Holi', ta: 'ஹோலி', hi: 'होली', when: 'March', where: 'All over India', emoji: '🎨', fact: 'The festival of colours welcomes spring; people throw coloured powder and water and share sweets like gujiya.', clue: 'Friends throw bright coloured powder at each other to welcome spring.' },
  { id: 'baisakhi', name: 'Baisakhi', ta: 'வைசாகி', hi: 'बैसाखी', when: 'April', where: 'Punjab', emoji: '🥁', fact: 'Punjab’s harvest festival and the day the Khalsa was founded by Guru Gobind Singh in 1699; people dance bhangra.', clue: 'Farmers in Punjab dance bhangra to celebrate the wheat harvest in April.' },
  { id: 'bihu', name: 'Rongali Bihu', ta: 'பிஹு', hi: 'बिहू', when: 'April', where: 'Assam', emoji: '💃', fact: 'The Assamese New Year in spring, with Bihu dances, songs and pitha rice cakes.', clue: 'Assam welcomes its new year in April with a joyful dance of the same name.' },
  { id: 'buddha-purnima', name: 'Buddha Purnima', ta: 'புத்த பூர்ணிமா', hi: 'बुद्ध पूर्णिमा', when: 'April or May', where: 'All over India', emoji: '🌕', fact: 'Remembers the birth of Gautama Buddha, on the full moon of the month of Vaishakha.', clue: 'On a full moon in spring, people remember the birth of a prince who became a great teacher of peace.' },
  { id: 'mahavir-jayanti', name: 'Mahavir Jayanti', ta: 'மகாவீர் ஜெயந்தி', hi: 'महावीर जयंती', when: 'March or April', where: 'All over India', emoji: '🕊️', fact: 'Jains celebrate the birth of Mahavira, the 24th Tirthankara, who taught kindness to every living thing.', clue: 'Jains celebrate the birthday of a teacher who said: do not hurt any living thing.' },
  { id: 'eid', name: 'Eid al-Fitr', ta: 'ரமலான் (ஈதுல் ஃபித்ர்)', hi: 'ईद-उल-फ़ित्र', when: 'Moves each year', where: 'All over India', emoji: '🌙', fact: 'Marks the end of Ramadan, the month of fasting; families pray, wear new clothes and share sweet sevaiyan.', clue: 'After a month of fasting, the new moon is seen and families share sweet vermicelli.' },
  { id: 'raksha-bandhan', name: 'Raksha Bandhan', ta: 'ரக்ஷா பந்தன்', hi: 'रक्षा बंधन', when: 'August', where: 'North and west India', emoji: '🎁', fact: 'Sisters tie a rakhi thread on their brothers’ wrists, and brothers promise to look after them.', clue: 'A sister ties a colourful thread on her brother’s wrist.' },
  { id: 'onam', name: 'Onam', ta: 'ஓணம்', hi: 'ओणम', when: 'August or September', where: 'Kerala', emoji: '🌸', fact: 'Kerala’s harvest festival, with pookalam flower carpets, snake-boat races and a big Onam sadya feast on a banana leaf.', clue: 'Families in Kerala make carpets of flowers and eat a feast on a banana leaf.' },
  { id: 'ganesh-chaturthi', name: 'Ganesh Chaturthi', ta: 'விநாயகர் சதுர்த்தி', hi: 'गणेश चतुर्थी', when: 'August or September', where: 'Maharashtra and all over India', emoji: '🐘', fact: 'Celebrates Lord Ganesha’s birthday; families bring home clay Ganesha idols and make modak sweets.', clue: 'Clay idols of an elephant-headed god are brought home, with sweet modaks.' },
  { id: 'navratri', name: 'Navratri and Durga Puja', ta: 'நவராத்திரி', hi: 'नवरात्रि', when: 'September or October', where: 'All over India', emoji: '💃', fact: 'Nine nights of worship of the goddess; Gujarat dances garba and dandiya, Bengal celebrates Durga Puja, Tamil Nadu sets up golu dolls.', clue: 'For nine nights people dance garba with sticks, and in Tamil Nadu dolls are arranged on steps.' },
  { id: 'diwali', name: 'Diwali', ta: 'தீபாவளி', hi: 'दीवाली', when: 'October or November', where: 'All over India', emoji: '🕯️', fact: 'The festival of lights: homes glow with clay diyas, families draw rangoli and share sweets.', clue: 'Homes are lit with little clay lamps to show light winning over darkness.' },
  { id: 'gurpurab', name: 'Guru Nanak Jayanti', ta: 'குரு நானக் ஜெயந்தி', hi: 'गुरु नानक जयंती', when: 'November', where: 'Punjab and all over India', emoji: '🍲', fact: 'Sikhs celebrate the birth of Guru Nanak, the first Sikh Guru; gurdwaras serve free langar meals to everyone.', clue: 'Gurdwaras serve a free meal to everyone on the birthday of the first Sikh teacher.' },
  { id: 'christmas', name: 'Christmas', ta: 'கிறிஸ்துமஸ்', hi: 'क्रिसमस', when: '25 December', where: 'All over India', emoji: '🎄', fact: 'Celebrates the birth of Jesus; homes hang paper stars, build cribs, bake cake and sing carols.', clue: 'On 25 December, paper stars hang outside homes and carols are sung.' },
]

export interface NationalSymbol {
  what: string
  name: string
  emoji: string
  fact: string
}

export const SYMBOLS: NationalSymbol[] = [
  { what: 'National animal', name: 'Bengal tiger', emoji: '🐅', fact: 'The tiger stands for strength; India has more wild tigers than any other country.' },
  { what: 'National bird', name: 'Indian peacock', emoji: '🦚', fact: 'The peacock’s tail can have more than a hundred shining “eyes”.' },
  { what: 'National flower', name: 'Lotus', emoji: '🪷', fact: 'The lotus grows in muddy water yet stays clean and beautiful.' },
  { what: 'National fruit', name: 'Mango', emoji: '🥭', fact: 'India grows more mangoes than any other country, in hundreds of kinds.' },
  { what: 'National tree', name: 'Banyan', emoji: '🌳', fact: 'A banyan grows roots down from its branches, so one tree can look like a forest.' },
  { what: 'National river', name: 'Ganga', emoji: '🌊', fact: 'The Ganga flows from the Himalayas to the Bay of Bengal.' },
  { what: 'National aquatic animal', name: 'Ganges river dolphin', emoji: '🐬', fact: 'This dolphin is almost blind and finds its way with sound.' },
  { what: 'National heritage animal', name: 'Indian elephant', emoji: '🐘', fact: 'Elephants are clever, gentle and remember things for a very long time.' },
]
