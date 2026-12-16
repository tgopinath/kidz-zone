/**
 * Stories and rhymes. Every story text here was written for KidZone; the folk-tale ones retell old public-domain
 * plots (the thirsty crow, the monkey and the crocodile from the Panchatantra) in new words, and the rest are new.
 * Rhymes are traditional and in the public domain (English nursery rhymes first printed in the 18th and early 19th
 * centuries; "Nila Nila Odi Vaa" is a traditional Tamil folk rhyme) or were written for KidZone.
 * Pictures are drawn by the app (src/worlds/stories/Scene.tsx) from Fluent Emoji 3D (MIT) and simple SVG.
 */

export type Backdrop = 'day' | 'night' | 'river' | 'rain' | 'forest' | 'village' | 'evening'

/** A picture on a page: an emoji (3D picture) or one of the app's own drawings. x, y: centre in % of the scene. */
export interface Prop {
  e: string
  x: number
  y: number
  /** height in % of the scene */
  s?: number
  flip?: boolean
}

export interface Page {
  text: string
  bg: Backdrop
  props: Prop[]
}

export interface Story {
  id: string
  title: string
  /** shown as "A Tamil folk tale", "From the Panchatantra", "A KidZone story" */
  from: string
  ages: string
  pages: Page[]
}

const P = (text: string, bg: Backdrop, props: Prop[]): Page => ({ text, bg, props })

export const STORIES: Story[] = [
  {
    id: 'crow-pot',
    title: 'The Clever Crow and the Pot',
    from: 'A folk tale told all over India, retold',
    ages: '4+',
    pages: [
      P('It was a hot summer day in a little village. Kaakam the crow flew over the fields, looking for water.', 'village', [{ e: '🐦‍⬛', x: 40, y: 30, s: 26 }, { e: '🌞', x: 85, y: 16, s: 22 }]),
      P('His throat was dry. The ponds were empty and the wells were deep. "Caw, caw! I am so thirsty," he said.', 'day', [{ e: '🐦‍⬛', x: 50, y: 50, s: 34 }, { e: '🌞', x: 82, y: 18, s: 24 }]),
      P('Then he saw a clay pot under a neem tree. He peeped inside. There was water, but only a little, right at the bottom.', 'village', [{ e: '🌳', x: 22, y: 50, s: 60 }, { e: 'pot', x: 58, y: 70, s: 34 }, { e: '🐦‍⬛', x: 64, y: 38, s: 22 }]),
      P('His beak could not reach it. But Kaakam did not give up. He looked around and saw a heap of small pebbles.', 'day', [{ e: 'pot', x: 40, y: 70, s: 34 }, { e: '🪨', x: 76, y: 80, s: 16 }, { e: '🐦‍⬛', x: 70, y: 52, s: 24, flip: true }]),
      P('One by one, he dropped the pebbles into the pot. Plop! Plop! Plop! Slowly, the water came up, up, up.', 'day', [{ e: 'pot', x: 50, y: 70, s: 36 }, { e: '🐦‍⬛', x: 56, y: 34, s: 24 }, { e: '💧', x: 46, y: 50, s: 10 }]),
      P('At last the water reached the top. Kaakam drank and drank. "A little thinking goes a long way," he sang, and flew home happy.', 'evening', [{ e: 'pot', x: 40, y: 72, s: 34 }, { e: '🐦‍⬛', x: 70, y: 30, s: 26 }]),
    ],
  },
  {
    id: 'monkey-crocodile',
    title: 'The Monkey and the Crocodile',
    from: 'From the Panchatantra, retold',
    ages: '5+',
    pages: [
      P('A monkey named Mandu lived in a jamun tree beside a wide river. Every day he ate the sweet purple fruit.', 'river', [{ e: '🌳', x: 24, y: 42, s: 62 }, { e: '🐒', x: 30, y: 34, s: 22 }]),
      P('One day a crocodile swam up to the tree. Mandu threw him some jamun fruit. Soon the two became good friends.', 'river', [{ e: '🌳', x: 22, y: 42, s: 60 }, { e: '🐒', x: 28, y: 36, s: 20 }, { e: '🐊', x: 66, y: 78, s: 24 }]),
      P('But the crocodile’s wife was greedy. "Bring your friend home," she said. "I want to eat his sweet heart!"', 'river', [{ e: '🐊', x: 38, y: 74, s: 26 }, { e: '🐊', x: 66, y: 76, s: 22, flip: true }]),
      P('So the crocodile said, "Come, ride on my back to my home." Halfway across the river, he told Mandu the truth.', 'river', [{ e: '🐊', x: 50, y: 74, s: 28 }, { e: '🐒', x: 52, y: 58, s: 20 }]),
      P('Mandu thought fast. "Oh no! I left my heart up in the tree. Take me back and I will fetch it for you."', 'river', [{ e: '🐒', x: 50, y: 56, s: 24 }, { e: '🐊', x: 50, y: 76, s: 26 }, { e: '🌳', x: 12, y: 40, s: 50 }]),
      P('The crocodile swam back. Mandu leapt up into the tree, safe at last. "A true friend never tricks you," he called, and he never rode on the crocodile again.', 'river', [{ e: '🌳', x: 30, y: 42, s: 62 }, { e: '🐒', x: 34, y: 28, s: 22 }, { e: '🐊', x: 76, y: 80, s: 20, flip: true }]),
    ],
  },
  {
    id: 'sparrow-grain',
    title: 'Kuruvi and the Grain of Rice',
    from: 'A Tamil folk-style story, written for KidZone',
    ages: '4+',
    pages: [
      P('Kuruvi the little sparrow found one grain of rice on the road. "I will plant it," she chirped.', 'village', [{ e: '🐦', x: 46, y: 62, s: 26 }, { e: '🍚', x: 62, y: 80, s: 10 }]),
      P('She dug a tiny hole with her beak and pushed the grain in. Every morning she brought a drop of water from the well.', 'day', [{ e: '🐦', x: 40, y: 56, s: 24 }, { e: '💧', x: 54, y: 70, s: 10 }, { e: '🌞', x: 84, y: 16, s: 20 }]),
      P('The rain came, and a green shoot came up. It grew taller and taller, until it was full of golden grains.', 'rain', [{ e: '🌾', x: 50, y: 60, s: 48 }, { e: '🐦', x: 76, y: 66, s: 18 }]),
      P('Kuruvi could not cut it all alone. She asked the parrot, the hen and the rabbit. Each one came to help.', 'village', [{ e: '🌾', x: 18, y: 58, s: 42 }, { e: '🦜', x: 44, y: 62, s: 22 }, { e: '🐔', x: 64, y: 70, s: 22 }, { e: '🐇', x: 84, y: 72, s: 20 }]),
      P('Together they cut the paddy, beat out the grains and cooked a big pot of sweet pongal.', 'village', [{ e: 'pot', x: 50, y: 70, s: 34 }, { e: '🐦', x: 24, y: 70, s: 18 }, { e: '🦜', x: 76, y: 66, s: 20 }]),
      P('They all sat down and ate together. "One grain and many friends make a feast," said Kuruvi.', 'evening', [{ e: '🐦', x: 30, y: 66, s: 20 }, { e: '🐔', x: 50, y: 70, s: 20 }, { e: '🦜', x: 70, y: 64, s: 20 }, { e: '🐇', x: 86, y: 72, s: 18 }]),
    ],
  },
  {
    id: 'elephant-shade',
    title: 'The Elephant Who Shared Her Shade',
    from: 'A KidZone story',
    ages: '4+',
    pages: [
      P('In the middle of a dry forest stood a big banyan tree. Under it rested Yaanai, a kind old elephant.', 'forest', [{ e: '🌳', x: 50, y: 40, s: 70 }, { e: '🐘', x: 50, y: 74, s: 30 }, { e: '🌞', x: 88, y: 14, s: 18 }]),
      P('The sun was very hot. A rabbit came hopping, then a deer, then a family of ducks. "May we sit in the shade?" they asked.', 'forest', [{ e: '🐘', x: 30, y: 72, s: 28 }, { e: '🐇', x: 58, y: 80, s: 14 }, { e: '🦌', x: 72, y: 70, s: 24 }, { e: '🦆', x: 88, y: 82, s: 12 }]),
      P('"Of course!" said Yaanai. But soon the shade was full, and the little ones were pushed out into the sun.', 'day', [{ e: '🌳', x: 30, y: 42, s: 56 }, { e: '🐘', x: 30, y: 74, s: 26 }, { e: '🦆', x: 74, y: 80, s: 14 }, { e: '🌞', x: 84, y: 18, s: 22 }]),
      P('Yaanai had an idea. She stood up, flapped her big ears and stretched out wide. Her body made a second shade.', 'forest', [{ e: '🐘', x: 54, y: 66, s: 44 }, { e: '🐇', x: 30, y: 82, s: 12 }]),
      P('Now there was room for everyone. The ducks even got a cool splash from Yaanai’s trunk.', 'forest', [{ e: '🐘', x: 40, y: 68, s: 36 }, { e: '💧', x: 64, y: 54, s: 10 }, { e: '🦆', x: 74, y: 80, s: 14 }, { e: '🦌', x: 88, y: 72, s: 20 }]),
      P('"There is always room when we share," said Yaanai, and everyone rested until the cool evening breeze.', 'evening', [{ e: '🌳', x: 50, y: 40, s: 66 }, { e: '🐘', x: 46, y: 74, s: 28 }, { e: '🐇', x: 70, y: 82, s: 12 }]),
    ],
  },
  {
    id: 'ant-rain',
    title: 'Little Ant and the Big Rain',
    from: 'A KidZone story',
    ages: '4+',
    pages: [
      P('Little Ant was carrying a sugar crumb home when a big drop of rain went SPLASH!', 'rain', [{ e: '🐜', x: 50, y: 76, s: 18 }, { e: '💧', x: 50, y: 40, s: 14 }]),
      P('More drops fell. The path turned into a stream. Little Ant held on to a leaf and floated away.', 'rain', [{ e: '🍃', x: 50, y: 74, s: 24 }, { e: '🐜', x: 50, y: 66, s: 12 }]),
      P('"Help!" she cried. A dove on a branch heard her, and dropped a long twig into the water.', 'rain', [{ e: '🕊️', x: 66, y: 28, s: 24 }, { e: '🍃', x: 40, y: 76, s: 20 }, { e: '🐜', x: 40, y: 70, s: 10 }]),
      P('Little Ant climbed along the twig to the dry ground. "Thank you, dove!" she called.', 'day', [{ e: '🐜', x: 40, y: 76, s: 14 }, { e: '🕊️', x: 64, y: 40, s: 24 }]),
      P('The next day, the dove’s foot got tangled in some string. Little Ant and her friends nibbled and nibbled until it broke.', 'day', [{ e: '🕊️', x: 50, y: 60, s: 26 }, { e: '🐜', x: 36, y: 80, s: 10 }, { e: '🐜', x: 64, y: 80, s: 10 }]),
      P('The dove flapped up into the sky. "Big or small, friends help each other," she cooed.', 'evening', [{ e: '🕊️', x: 56, y: 30, s: 26 }, { e: '🐜', x: 40, y: 80, s: 10 }, { e: '🌈', x: 78, y: 20, s: 22 }]),
    ],
  },
  {
    id: 'kili-kolam',
    title: 'Kili and the Kolam',
    from: 'A KidZone story',
    ages: '4+',
    pages: [
      P('Early one morning, Kili the parrot saw Paati drawing a kolam outside her door with white rice flour.', 'village', [{ e: 'kili', x: 72, y: 46, s: 30 }, { e: '👵', x: 30, y: 62, s: 32 }, { e: 'kolam', x: 50, y: 84, s: 22 }]),
      P('Paati made rows of dots. Then she joined them with curving lines, round and round, like a flower.', 'day', [{ e: 'kolam', x: 50, y: 64, s: 50 }, { e: 'kili', x: 84, y: 30, s: 24 }]),
      P('"Why rice flour, Paati?" asked Kili. "So the ants and the birds get breakfast too," Paati smiled.', 'village', [{ e: '👵', x: 30, y: 60, s: 32 }, { e: 'kili', x: 66, y: 50, s: 28 }, { e: 'kolam', x: 50, y: 86, s: 20 }]),
      P('Soon the ants came for a nibble, and then the sparrows. Kili called her friends to come too.', 'day', [{ e: 'kolam', x: 50, y: 70, s: 40 }, { e: '🐜', x: 34, y: 80, s: 8 }, { e: '🐦', x: 70, y: 56, s: 16 }, { e: 'kili', x: 84, y: 30, s: 22 }]),
      P('By noon the kolam was nearly gone, eaten up by many little guests. Kili felt a little sad.', 'day', [{ e: 'kili', x: 50, y: 52, s: 34 }, { e: '🌞', x: 84, y: 16, s: 20 }]),
      P('"Don’t worry," said Paati. "Tomorrow we will draw a new one together." And they did, every single morning.', 'evening', [{ e: '👵', x: 32, y: 62, s: 32 }, { e: 'kili', x: 64, y: 54, s: 28 }, { e: 'kolam', x: 50, y: 86, s: 20 }]),
    ],
  },
  {
    id: 'moon-kite',
    title: 'Meena’s Kite and the Moon',
    from: 'A KidZone story for kite day (Makar Sankranti)',
    ages: '5+',
    pages: [
      P('It was kite day! Meena had a bright orange kite with a long, long tail.', 'day', [{ e: '👧', x: 36, y: 70, s: 34 }, { e: '🪁', x: 70, y: 30, s: 26 }]),
      P('She ran across the terrace, and the wind lifted her kite up, up into the blue sky.', 'day', [{ e: '🪁', x: 64, y: 22, s: 24 }, { e: '👧', x: 28, y: 74, s: 28 }]),
      P('All day she flew it, dipping and swirling with the other kites. The sky looked like a garden of colours.', 'day', [{ e: '🪁', x: 30, y: 24, s: 18 }, { e: '🪁', x: 56, y: 16, s: 20 }, { e: '🪁', x: 80, y: 30, s: 16 }]),
      P('In the evening the wind dropped. Meena’s kite floated down and got stuck high up in a coconut tree.', 'evening', [{ e: '🌴', x: 60, y: 46, s: 70 }, { e: '🪁', x: 60, y: 22, s: 14 }, { e: '👧', x: 24, y: 76, s: 26 }]),
      P('A big round moon rose behind the tree. "Moon, will you look after my kite tonight?" Meena whispered.', 'night', [{ e: '🌕', x: 70, y: 20, s: 26 }, { e: '🌴', x: 56, y: 50, s: 64 }, { e: '🪁', x: 56, y: 26, s: 12 }]),
      P('In the morning, her brother helped her free it with a long stick. "Thank you, Moon!" said Meena, and off the kite flew again.', 'day', [{ e: '🪁', x: 70, y: 24, s: 24 }, { e: '👧', x: 34, y: 72, s: 30 }]),
    ],
  },
  {
    id: 'peacock-dance',
    title: 'The Peacock Who Waited for Rain',
    from: 'A KidZone story',
    ages: '4+',
    pages: [
      P('Mayil the peacock had beautiful blue and green feathers, but he only danced when it rained.', 'forest', [{ e: '🦚', x: 50, y: 64, s: 44 }]),
      P('The summer was long. The grass was brown and the frogs were quiet. Everyone waited for the rain.', 'day', [{ e: '🦚', x: 34, y: 66, s: 32 }, { e: '🐸', x: 70, y: 82, s: 14 }, { e: '🌞', x: 84, y: 16, s: 22 }]),
      P('One afternoon, dark clouds rolled in. Thunder rumbled. BOOM! BOOM!', 'rain', [{ e: '☁️', x: 30, y: 20, s: 22 }, { e: '⚡', x: 60, y: 30, s: 24 }, { e: '🦚', x: 50, y: 72, s: 30 }]),
      P('Pitter-patter came the first drops. Mayil spread his tail like a giant fan and began to dance.', 'rain', [{ e: '🦚', x: 50, y: 62, s: 52 }]),
      P('The frogs sang, the trees swayed, and the children came out to splash in the puddles.', 'rain', [{ e: '🐸', x: 24, y: 82, s: 14 }, { e: '👧', x: 52, y: 70, s: 30 }, { e: '🌳', x: 84, y: 44, s: 50 }]),
      P('"Thank you, rain!" called Mayil, and he danced until the sun came back with a rainbow.', 'day', [{ e: '🌈', x: 50, y: 22, s: 36 }, { e: '🦚', x: 50, y: 68, s: 40 }]),
    ],
  },
]

export interface Rhyme {
  id: string
  title: string
  source: string
  lines: string[]
  /** English meaning, for rhymes in Tamil */
  meaning?: string[]
  emoji: string
}

export const RHYMES: Rhyme[] = [
  { id: 'twinkle', title: 'Twinkle, Twinkle, Little Star', source: 'Jane Taylor, 1806 (public domain)', emoji: '⭐', lines: ['Twinkle, twinkle, little star,', 'How I wonder what you are!', 'Up above the world so high,', 'Like a diamond in the sky.', 'Twinkle, twinkle, little star,', 'How I wonder what you are!'] },
  { id: 'baa-baa', title: 'Baa, Baa, Black Sheep', source: 'Traditional, 1744 (public domain)', emoji: '🐑', lines: ['Baa, baa, black sheep,', 'Have you any wool?', 'Yes sir, yes sir,', 'Three bags full.', 'One for the master,', 'One for the dame,', 'And one for the little boy', 'Who lives down the lane.'] },
  { id: 'humpty', title: 'Humpty Dumpty', source: 'Traditional, 1797 (public domain)', emoji: '🥚', lines: ['Humpty Dumpty sat on a wall,', 'Humpty Dumpty had a great fall.', 'All the king’s horses and all the king’s men', 'Couldn’t put Humpty together again.'] },
  { id: 'hickory', title: 'Hickory Dickory Dock', source: 'Traditional, 1744 (public domain)', emoji: '🐭', lines: ['Hickory, dickory, dock,', 'The mouse ran up the clock.', 'The clock struck one,', 'The mouse ran down,', 'Hickory, dickory, dock.'] },
  { id: 'rain-rain', title: 'Rain, Rain, Go Away', source: 'Traditional (public domain)', emoji: '🌧️', lines: ['Rain, rain, go away,', 'Come again another day.', 'Little children want to play,', 'Rain, rain, go away.'] },
  { id: 'row-boat', title: 'Row, Row, Row Your Boat', source: 'Traditional, 19th century (public domain)', emoji: '⛵', lines: ['Row, row, row your boat,', 'Gently down the stream.', 'Merrily, merrily, merrily, merrily,', 'Life is but a dream.'] },
  { id: 'nila', title: 'Nila Nila Odi Vaa', source: 'Traditional Tamil folk rhyme (public domain)', emoji: '🌕', lines: ['நிலா நிலா ஓடி வா', 'நில்லாமல் ஓடி வா', 'மலை மேலே ஏறி வா', 'மல்லிகைப் பூ கொண்டு வா'], meaning: ['Moon, moon, come running,', 'Come running without stopping,', 'Climb up over the hill,', 'And bring jasmine flowers with you.'] },
  { id: 'mango', title: 'Mango, Mango, Yellow and Sweet', source: 'Written for KidZone', emoji: '🥭', lines: ['Mango, mango, yellow and sweet,', 'Hanging on the tree for me to eat.', 'Summer sun has made you ripe,', 'Juicy drops go drip, drip, drip!'] },
  { id: 'elephant-walk', title: 'Big Grey Elephant', source: 'Written for KidZone', emoji: '🐘', lines: ['Big grey elephant, walking slow,', 'Swinging his trunk to and fro.', 'Stomp to the left, stomp to the right,', 'Splash in the river, then sleep at night.'] },
]
