
export enum Theme {
  LIGHT = 'light',
  DARK = 'dark'
}

export interface Service {
  id: string;
  title: string;
  target: string;
  description: string;
  duration: string;
  isPopular?: boolean;
}

export interface FormState {
  name: string;
  email: string;
  phone: string;
  challenge: string;
  relationshipsStart: string;
  triedSoFar: string;
  readinessScale: string;
  privacy: boolean;
}

export interface QuizQuestion {
  id: number;
  text: string;
}

export interface QuizResult {
  score: number;
  title: string;
  description: string;
  icon: string;
}
