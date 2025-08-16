import type { CertificationConfig } from '@/types/test-session';
import configurationsData from '@/content/certifications-config.json';

export function useCertificationsConfig() {
  const getCertifications = async (): Promise<CertificationConfig[]> => {
    // Transform the existing config format to our new extended format
    const certifications: CertificationConfig[] = configurationsData.map(cert => ({
      id: cert.slug,
      title: cert.title,
      description: cert.description,
      image: cert.image,
      url: cert.url,
      passingScore: 70, // Default passing score
      defaultQuestionCount: cert.config.questionsPerTest,
      defaultTimeLimit: cert.config.timeLimit * 60, // Convert minutes to seconds
      topics: [], // Will be populated later from question data
    }));

    return certifications;
  };

  const getCertificationById = (id: string): CertificationConfig | undefined => {
    const cert = configurationsData.find(c => c.slug === id);
    if (!cert)
      return undefined;

    return {
      id: cert.slug,
      title: cert.title,
      description: cert.description,
      image: cert.image,
      url: cert.url,
      passingScore: 70,
      defaultQuestionCount: cert.config.questionsPerTest,
      defaultTimeLimit: cert.config.timeLimit * 60,
      topics: [],
    };
  };

  return {
    getCertifications,
    getCertificationById,
  };
}
