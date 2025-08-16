import type { RouteNamedMap } from 'vue-router/auto-routes';

export interface MenuItem {
  name: keyof RouteNamedMap;
  title: string;
}

export interface CertificationQuestionOption { a: string; b: string; c: string; d: string };

export interface CertificationQuestion {
  question: string;
  options: CertificationQuestionOption;
  answer: keyof CertificationQuestionOption;
}

export interface CertificationQuestionWithHash extends CertificationQuestion {
  hash: string;
}
