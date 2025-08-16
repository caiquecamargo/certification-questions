import type { CertificationQuestion, CertificationQuestionWithHash } from '@/types';
import type { CertificationTypes } from '@/types/enums';
import { hashObject } from '@/utils/object';

export function useCertifications(type: CertificationTypes) {
  const get = async () => {
    const questions = (await import(`@/content/questions/${type}.json`)).default as CertificationQuestion[];

    const questionsWithHash = await Promise.all(questions.map(async (question) => {
      const hash = await hashObject(question);

      return { ...question, hash } as CertificationQuestionWithHash;
    }));

    return questionsWithHash;
  };

  return { get };
}
