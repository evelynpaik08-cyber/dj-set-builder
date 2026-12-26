type Word = { word: string; meaning: string; find: RegExp };

/** DJ words the guide uses, in plain English. */
const WORDS: Word[] = [
  { word: "Phrase", find: /\bphrases?\b/i, meaning: "a section of a song, usually 32 beats, after which something changes." },
  { word: "Low EQ knob", find: /\blow EQ/i, meaning: "turns one song's bass up or down." },
  { word: "Mid EQ knob", find: /\bmid EQ/i, meaning: "turns one song's vocals and melody up or down." },
  { word: "High EQ knob", find: /\bhigh EQ/i, meaning: "turns one song's hi-hats and other bright sounds up or down." },
  { word: "Hot cue", find: /\bcues?\b/i, meaning: "a saved spot in a song that a button jumps to." },
  { word: "Crossfader", find: /\bcrossfader\b/i, meaning: "the sideways slider that moves the sound from one song to the other." },
  { word: "Jog wheel", find: /\bjog wheel\b/i, meaning: "the big round platter you turn by hand." },
  { word: "CFX knob", find: /\bCFX\b/, meaning: "one knob that adds an effect, such as a filter, to a song." },
  { word: "Loop", find: /\bloops?\b/i, meaning: "a few beats that repeat until you let them go." },
  { word: "Drop", find: /\bdrops?\b/i, meaning: "the moment the beat and bass come back in full." },
  { word: "Outro", find: /\boutro\b/i, meaning: "the ending of a song, often just drums." },
  { word: "Intro", find: /\bintro\b/i, meaning: "the opening of a song, often just drums." },
  { word: "Bar", find: /\bbars?\b/i, meaning: "four beats." },
];

/** The DJ words in a text, with their meanings. */
export const wordsIn = (text: string) => WORDS.filter(({ find }) => find.test(text));
