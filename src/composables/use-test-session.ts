import type { CertificationQuestionWithHash } from '@/types';
import type { TestConfig, TestSession as TestSessionType } from '@/types/test-session';
import { computed, ref } from 'vue';
import { useCertifications } from './use-certifications';

export function useTestSession() {
  const session = ref<TestSessionType | null>(null);
  const isLoading = ref(false);
  const error = ref<string | null>(null);

  // Computed properties
  const currentQuestion = computed(() => {
    if (!session.value) {
      return null;
    }
    return session.value.questions[session.value.currentQuestionIndex];
  });

  const isActive = computed(() => {
    return session.value?.status === 'active';
  });

  const canNavigateNext = computed(() => {
    if (!session.value) {
      return false;
    }
    return session.value.currentQuestionIndex < session.value.questions.length - 1;
  });

  const canNavigatePrevious = computed(() => {
    if (!session.value) {
      return false;
    }
    return session.value.currentQuestionIndex > 0;
  });

  const progress = computed(() => {
    if (!session.value) {
      return 0;
    }
    return Math.round(((session.value.currentQuestionIndex + 1) / session.value.questions.length) * 100);
  });

  // Session management
  async function createSession(config: TestConfig): Promise<TestSessionType> {
    try {
      isLoading.value = true;
      error.value = null;

      // Get certification questions
      const certifications = useCertifications(config.certificationId as any);
      const allQuestions = await certifications.get();

      // Filter and shuffle questions based on config
      const filteredQuestions = await filterQuestions(allQuestions, config);
      const selectedQuestions = selectQuestions(filteredQuestions, config);

      // Create new session
      const newSession: TestSessionType = {
        id: generateSessionId(),
        certificationId: config.certificationId,
        questions: selectedQuestions,
        currentQuestionIndex: 0,
        answers: {},
        startTime: new Date(),
        timeLimit: config.timeLimit,
        config,
        status: 'active',
      };

      session.value = newSession;
      return newSession;
    }
    catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to create session';
      throw err;
    }
    finally {
      isLoading.value = false;
    }
  }

  function navigateNext(): boolean {
    if (!session.value || !canNavigateNext.value) {
      return false;
    }

    session.value.currentQuestionIndex += 1;
    return true;
  }

  function navigatePrevious(): boolean {
    if (!session.value || !canNavigatePrevious.value) {
      return false;
    }

    session.value.currentQuestionIndex -= 1;
    return true;
  }

  function navigateToQuestion(index: number): boolean {
    if (!session.value || index < 0 || index >= session.value.questions.length) {
      return false;
    }

    session.value.currentQuestionIndex = index;
    return true;
  }

  function selectAnswer(questionHash: string, answer: string): void {
    if (!session.value) {
      return;
    }

    session.value.answers[questionHash] = answer;
  }

  function pauseSession(): void {
    if (session.value?.status === 'active') {
      session.value.status = 'paused';
    }
  }

  function resumeSession(): void {
    if (session.value?.status === 'paused') {
      session.value.status = 'active';
    }
  }

  function completeSession(): void {
    if (!session.value) {
      return;
    }

    session.value.status = 'completed';
    session.value.endTime = new Date();
  }

  // Helper functions
  function generateSessionId(): string {
    return `session-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
  }

  async function filterQuestions(
    questions: CertificationQuestionWithHash[],
    _config: TestConfig,
  ): Promise<CertificationQuestionWithHash[]> {
    // For now, just return all questions
    // TODO: Implement filtering based on _config.filter and question history
    return questions;
  }

  function selectQuestions(
    questions: CertificationQuestionWithHash[],
    config: TestConfig,
  ): CertificationQuestionWithHash[] {
    let selectedQuestions = [...questions];

    // Shuffle if required
    if (config.shuffleQuestions) {
      selectedQuestions = shuffleArray(selectedQuestions);
    }

    // Limit to requested count
    return selectedQuestions.slice(0, config.questionCount);
  }

  function shuffleArray<T>(array: T[]): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  return {
    // State
    session: computed(() => session.value),
    isLoading: computed(() => isLoading.value),
    error: computed(() => error.value),

    // Computed
    currentQuestion,
    isActive,
    canNavigateNext,
    canNavigatePrevious,
    progress,

    // Actions
    createSession,
    navigateNext,
    navigatePrevious,
    navigateToQuestion,
    selectAnswer,
    pauseSession,
    resumeSession,
    completeSession,
  };
}
