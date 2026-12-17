/** Topics a text can have. The order is the order in the topic filter. */
export const TOPICS = {
  home: 'Home',
  family: 'Family',
  food: 'Food and shopping',
  freetime: 'Friends and free time',
  travel: 'Travel',
  nature: 'Nature',
  health: 'Health',
  work: 'Work',
  culture: 'Language and culture',
  ideas: 'Ideas and society',
} as const;

export type Topic = keyof typeof TOPICS;
