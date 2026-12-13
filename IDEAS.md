# Pip's Playland: game proposals and plan

Ages 5 to 7. **Fun first, learning second.** Each idea takes a game mechanic that is a proven hit on phones and turns it into a learning game. The names, art and characters are all our own.

## Design rules for every game
- **No reading needed.** Pip, the mascot, reads every instruction aloud, and 🔊 repeats it. Icons are used instead of words.
- **No harsh failure.** Mistakes get a funny "bleh" and another try, never a game-over screen. Every level can be finished.
- **Short rounds.** A level takes 1 to 3 minutes, so a 5-year-old feels "one more!" rather than boredom.
- **Lots of juice.** Pops, wobbles, confetti and sound on every action.
- **Rewards.** 1 to 3 ⭐ per level. Every 5 ⭐ unlocks a sticker in the Sticker Book.
- **Difficulty climbs slowly.** The first level of each game is very easy, and each level adds one new idea.

## The 10 games

| # | Game | Inspired by (mechanic) | Genre | Learns | Status |
|---|------|------------------------|-------|--------|--------|
| 1 | **Critter Crowd Run** | Gate runners (Count Masters, Mob Control ads) | Arcade | Adding, comparing numbers, doubling | ✅ Built |
| 2 | **Gobble Hole** | Hole.io | Action | Science categories, colors, first letters | ✅ Built |
| 3 | **Letter Pals** | Triple tile match (Match Factory, Tile Explorer) | Puzzle | Upper/lowercase letters, letter sounds | ✅ Built |
| 4 | **Number Drop** | Drop-and-merge (Suika / watermelon game) | Puzzle | Counting up, number order, ten-frames | 💡 Later |
| 5 | **Block Party** | Block Blast (No. 1 downloaded game of 2025 and 2026) | Puzzle | Shapes, counting squares, spatial thinking | 💡 Later |
| 6 | **Rocket Workshop** | Merge-2 builders (Gossip Harbor, Travel Town) | Build | Planets, space facts, sequencing | 💡 Later |
| 7 | **Sky Postman** | Idle airline / delivery games | Strategy | Continents, oceans, animals and their homes | 💡 Later |
| 8 | **Word Garden** | Letter swipe (Wordscapes) | Word | Spelling 3-letter words (cat, sun, dog) | 💡 Later |
| 9 | **Castle Count** | Tower defense / Mob Control | Strategy | Number bonds to 10, subtraction | 💡 Later |
| 10 | **Critter Café** | Cooking tycoon (Good Pizza, Great Pizza) | Tycoon | Counting toppings, coins, patterns | 💡 Later |

## Rough plans

### 1. Critter Crowd Run (built)
A conga line of fluffy critters runs down a candy road. Pairs of gates rush toward you, such as **+3** or **+1**, and you steer to the better one. At the finish your crowd meets a grumpy gang, and the bigger number wins.
- Levels: plus only (small numbers) → minus gates (pick the best result) → ×2 gates → a bigger finish gang.
- Learning: quick addition, "which is more?", doubling.

### 2. Gobble Hole (built)
You are a hungry hole in the ground. Pip names a mission, such as "Eat only the ANIMALS!" Slide around to swallow matching things. Wrong things get spat out with a funny noise. Eating makes you grow, and growing lets you eat bigger things.
- Missions: animals, fruit, red things, things that fly, ocean animals, living vs. non-living, hot things, things starting with B, numbers bigger than 5.
- Learning: sorting by category (early science), colors, letter sounds.

### 3. Letter Pals (built)
A pile of tiles. Tap a tile to move it to the tray, and three that belong together pop. Early levels match identical letters. Later levels match **A + a + 🍎 apple**.
- The tray holds 7 tiles. If it fills up, the last tiles hop back to the pile, so there is never a game over.
- Learning: letter recognition, upper/lowercase, the first sound of a word.

### 4. Number Drop
Drop bubbles into a jar. Two bubbles with the same number squish into the next number (1+1 → 2-bubble, 2 → 3 ...). Each bubble shows the numeral and its dots. Get to 10 to win a rainbow bubble.
- Tech: a simple circle physics engine (verlet) on a canvas.

### 5. Block Party
Drag chunky shapes onto an 8×8 grid and fill rows to clear them. Every piece shows how many squares it has. Clearing rows reveals a hidden animal picture, and a sticker if it's finished.
- Kid mode: a smaller 6×6 grid and pieces of at most 4 squares, with no "no moves" game over (new pieces are always placeable).

### 6. Rocket Workshop
Merge two of the same part into a better part (bolt → gear → engine...). Build rockets to fly to each planet. Each planet unlocks a talking fact card ("Mars is red because of rusty dust!").

### 7. Sky Postman
Fly a little plane over a cartoon world map. Animals need lifts home: a penguin to Antarctica, a kangaroo to Australia. Upgrade your plane with stars.
- Learning: 7 continents, 5 oceans, where animals live.

### 8. Word Garden
Letters sit on petals. Swipe across them to spell the picture word (🐱 → C-A-T). Correct words make flowers bloom in your garden.
- Levels: 3-letter words with a picture hint → word families (cat, hat, bat) → 4-letter words.

### 9. Castle Count
Monsters with a number on their belly march toward your castle. Tap number blocks that **make 10** with it (7 needs 3) to zap them. Defend your castle for 5 waves.

### 10. Critter Café
Animal customers order food ("3 strawberries on my pancake!"). Drag the right number of toppings, then take payment with coins. Earn money to decorate your café.

## Platform plan
- **Now:** hub with big game cards, the Sticker Book, sound/voice toggles, saved progress, and installing as an app (PWA icon on the home screen, works offline).
- **Next:** games 4 and 5 (the strongest puzzle hooks), then 8 (reading), then 7 (geography).
- **Later:** a parent page with time played and skills practiced, a daily "surprise sticker", and a difficulty slider for ages 5, 6 and 7.
