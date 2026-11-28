export type ScreenState =
  | 'menu'
  | 'dictionary'
  | 'srs-trainer'
  | 'auth'
  | 'train-gender'
  | 'train-plural-nouns'
  | 'train-plural-adj'
  | 'train-plural-phrases'
  | 'train-virile-nouns'
  | 'train-virile-adj'
  | 'train-virile-phrases'
  | 'train-biernik'
  | 'train-biernik-nouns'
  | 'train-biernik-adj'
  | 'train-biernik-phrases'
  | 'train-biernik-pronouns'
  | 'train-dopelniacz-blitz'
  | 'train-dopelniacz'
  | 'train-dopelniacz-nouns'
  | 'train-dopelniacz-adj'
  | 'train-dopelniacz-phrases'
  | 'train-dopelniacz-pronouns'
  | 'train-dopelniacz-plural'
  | 'train-negation'
  | 'train-mega-mode'
  | 'rules-gender'
  | 'rules-plural'
  | 'rules-virile'
  | 'rules-biernik'
  | 'rules-dopelniacz'
  | 'rules-negation';

export type PluralSubMode = 'nouns' | 'adjectives' | 'phrases';
export type VirileSubMode = 'nouns' | 'adjectives' | 'phrases';
export type BiernikSubMode = 'nouns' | 'adjectives' | 'phrases' | 'pronouns';
export type DopelniaczSubMode = 'nouns' | 'adjectives' | 'phrases' | 'pronouns';
export type DopelniaczPluralCategory = 'all' | 'męski' | 'żeński' | 'nijaki' | 'przymiotnik';
export type DopelniaczPluralEnding = '-ów' | '-i' | '-y' | 'ø' | '-ych' | '-ich';

export interface DopelniaczPluralItem {
  id: string;
  triggerPhrase: string;
  baseWord: string;
  correct: string;
  translation: string;
  genderCategory: 'męski' | 'żeński' | 'nijaki' | 'przymiotnik';
  ending: DopelniaczPluralEnding;
  stemType: string;
  ruleExplanation: string;
  options: string[];
}
export type NegationCategory = 'all' | 'żeński' | 'męski' | 'nijaki' | 'mnoga';

export type PolishCase =
  | 'biernik'
  | 'dopelniacz'
  | 'narzednik'
  | 'miejscownik'
  | 'celownik';

export interface CaseSentenceItem {
  id: string;
  sentenceTemplate: string; // e.g. "Codziennie rano piję {slot}."
  lemma: string;            // e.g. "czarna kawa"
  targetCase: PolishCase;
  targetCaseLabel: string;   // e.g. "Biernik (kogo? co?)"
  correct: string;          // e.g. "czarną kawę"
  translation: string;      // e.g. "Каждое утро я пью черный кофе."
  triggerWord: string;      // e.g. "piję (прямой объект)"
  triggerExplanation: string; // e.g. "Глагол piję требует прямого объекта в винительном падеже: czarna kawa → czarną kawę."
  options: string[];        // 4 options with hotkeys 1..4
}

export interface NegationTransformationItem {
  id: string;
  affirmativeSentence: string;
  affirmativeObject: string;
  negativeLeadIn: string;
  negativeCorrect: string;
  translation: string;
  category: 'żeński' | 'męski' | 'nijaki' | 'mnoga';
  ruleExplanation: string;
  options: string[];
}

export interface DopelniaczItem {
  id: string;
  leadIn: string;
  baseText: string;
  correct: string;
  translation: string;
  genderOrCategory: 'żeński' | 'męski' | 'nijaki' | 'zaimek';
  triggerType: 'brak' | 'ilosc' | 'przyimek' | 'czasownik' | 'zaimek';
  ruleExplanation: string;
  options: string[];
}

export interface DopełniaczNounBlitzItem {
  id: string;
  word: string;
  translation: string;
  correctEnding: '-a' | '-u';
  correctForm: string;
  incorrectForm: string;
  category: string;
  containerPhrase?: {
    container: string;
    fullPhrase: string;
    translation: string;
  };
  hasFleetingE?: boolean;
  eRuchomeHint?: string;
  ruleExplanation: string;
}

export interface BiernikItem {
  id: string;
  leadIn: string; // e.g. "Kupuję", "Piję", "Widzę", "Czekam na"
  baseText: string; // e.g. "kawa", "czarna", "nowy samochód", "ona"
  correct: string; // e.g. "kawę", "czarną", "nowy samochód", "ją"
  translation: string;
  genderOrCategory: 'żeński' | 'męski_nieożywiony' | 'męski_ożywiony' | 'nijaki' | 'zaimek';
  ruleExplanation: string;
  options: string[]; // 4 options
}

export type RulesMode = 'short' | 'long';

export type GrammaticalGender = 'męski' | 'żeński' | 'nijaki';

export interface UserWord {
  id: string;
  user_id: string;
  word: string;
  translation: string;
  notes?: string | null;
  interval_days: number;
  repetition_count: number;
  ease_factor: number;
  next_review_at: string;
  created_at: string;
}

export interface VirileNounWord {
  id: string;
  singular: string;
  plural: string;
  correctEnding: '-i' | '-y' | '-e' | '-owie';
  translation: string;
  ruleExplanation: string;
  detail: string;
  alternation?: string;
  isException?: boolean;
}

export interface VirileAdjectiveWord {
  id: string;
  singular: string;
  plural: string;
  translation: string;
  alternation: string;
  group: 'k_g_r_c' | 'other_consonants';
  ruleExplanation: string;
  options: string[];
}

export interface VirilePhraseItem {
  id: string;
  adjSingular: string;
  adjPlural: string;
  adjExplanation: string;
  adjOptions: string[];

  nounSingular: string;
  nounPlural: string;
  nounEnding: '-i' | '-y' | '-e' | '-owie';
  nounExplanation: string;

  translation: string;
  fullPlural: string;
}

export interface GenderWord {
  id: string;
  word: string;
  translation: string;
  gender: GrammaticalGender;
  ruleExplanation: string;
  detail: string;
}

export interface NounWord {
  id: string;
  singular: string;
  plural: string;
  correctEnding: '-y' | '-i' | '-e' | '-a';
  translation: string;
  ruleExplanation: string;
  detail: string;
  isException?: boolean;
}

export interface AdjectiveWord {
  id: string;
  singular: string;
  plural: string;
  correctEnding: '-e' | '-ie';
  translation: string;
  ruleExplanation: string;
  detail: string;
}

export interface PhraseItem {
  id: string;
  adjSingular: string;
  adjEnding: '-e' | '-ie';
  adjExplanation: string;

  nounSingular: string;
  nounEnding: '-y' | '-i' | '-e' | '-a';
  nounExplanation: string;

  translation: string;
  fullPlural: string;
  isException?: boolean;
}
