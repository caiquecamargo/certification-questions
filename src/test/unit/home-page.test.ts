import type { CertificationConfig } from '@/types/test-session';
import { mount } from '@vue/test-utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createRouter, createWebHistory } from 'vue-router';
import HomeView from '@/pages/index.vue';

// Mock certification data
const mockCertifications: CertificationConfig[] = [
  {
    id: 'lpi-linux-essentials',
    title: 'LPI Linux Essentials',
    description: 'Certificação que cobre os fundamentos do Linux, incluindo comandos básicos, gerenciamento de arquivos e conceitos de rede.',
    image: '/lpi-essentials.webp',
    url: 'https://www.lpi.org/our-certifications/linux-essentials-overview',
    passingScore: 70,
    defaultQuestionCount: 40,
    defaultTimeLimit: 3600,
    topics: ['Linux Basics', 'Command Line', 'File System'],
  },
  {
    id: 'aws-cloud-practitioner',
    title: 'AWS Cloud Practitioner',
    description: 'Foundational AWS certification covering cloud concepts and services.',
    image: '/aws-cloud-practitioner.webp',
    url: 'https://aws.amazon.com/certification/certified-cloud-practitioner/',
    passingScore: 70,
    defaultQuestionCount: 65,
    defaultTimeLimit: 5400,
    topics: ['Cloud Concepts', 'AWS Services', 'Security', 'Pricing'],
  },
];

// Create mock functions
const mockGetCertifications = vi.fn();
const mockGetCertificationById = vi.fn();

// Mock the certifications composable
vi.mock('@/composables/use-certifications-config', () => ({
  useCertificationsConfig: () => ({
    getCertifications: mockGetCertifications,
    getCertificationById: mockGetCertificationById,
  }),
}));

describe('home Page', () => {
  let router: any;

  beforeEach(() => {
    // Reset mocks before each test
    vi.clearAllMocks();

    // Set default mock behavior
    mockGetCertifications.mockResolvedValue(mockCertifications);
    mockGetCertificationById.mockImplementation((id: string) =>
      mockCertifications.find(cert => cert.id === id),
    );

    router = createRouter({
      history: createWebHistory(),
      routes: [
        { path: '/', component: HomeView },
        { path: '/certifications/:type', component: { template: '<div>Test Page</div>' } },
      ],
    });
  });

  describe('component rendering', () => {
    it('should render the page title', async () => {
      const wrapper = mount(HomeView, {
        global: {
          plugins: [router],
        },
      });

      await wrapper.vm.$nextTick();

      expect(wrapper.find('h1').text()).toContain('Certification Questions');
    });

    it('should display certification cards', async () => {
      const wrapper = mount(HomeView, {
        global: {
          plugins: [router],
        },
      });

      await new Promise(resolve => setTimeout(resolve, 100)); // Wait for async data

      const certificationCards = wrapper.findAll('[data-testid="certification-card"]');
      expect(certificationCards.length).toBe(2);
    });

    it('should display certification information correctly', async () => {
      const wrapper = mount(HomeView, {
        global: {
          plugins: [router],
        },
      });

      await new Promise(resolve => setTimeout(resolve, 100));

      const firstCard = wrapper.find('[data-testid="certification-card"]');
      expect(firstCard.text()).toContain('LPI Linux Essentials');
      expect(firstCard.text()).toContain('40 questões');
      expect(firstCard.text()).toContain('60 minutos');
    });
  });

  describe('navigation', () => {
    it('should navigate to certification page when card is clicked', async () => {
      const wrapper = mount(HomeView, {
        global: {
          plugins: [router],
        },
      });

      await new Promise(resolve => setTimeout(resolve, 100));

      const firstCard = wrapper.findComponent({ name: 'RouterLink' });

      // Router navigation is handled by router-link, so check the 'to' prop
      expect(firstCard.props('to')).toBe('/certifications/lpi-linux-essentials');
    });

    it('should have correct router-link for each certification', async () => {
      const wrapper = mount(HomeView, {
        global: {
          plugins: [router],
        },
      });

      await new Promise(resolve => setTimeout(resolve, 100));

      const links = wrapper.findAllComponents({ name: 'RouterLink' });
      expect(links[0].props('to')).toBe('/certifications/lpi-linux-essentials');
      expect(links[1].props('to')).toBe('/certifications/aws-cloud-practitioner');
    });
  });

  describe('loading states', () => {
    it('should show loading state while fetching certifications', async () => {
      const wrapper = mount(HomeView, {
        global: {
          plugins: [router],
        },
      });

      // Should show loading initially
      expect(wrapper.find('[data-testid="loading"]').exists()).toBe(true);
    });

    it('should hide loading state after data is loaded', async () => {
      const wrapper = mount(HomeView, {
        global: {
          plugins: [router],
        },
      });

      await new Promise(resolve => setTimeout(resolve, 100));

      expect(wrapper.find('[data-testid="loading"]').exists()).toBe(false);
    });
  });

  describe('responsive design', () => {
    it('should render grid layout for certification cards', async () => {
      const wrapper = mount(HomeView, {
        global: {
          plugins: [router],
        },
      });

      await new Promise(resolve => setTimeout(resolve, 100));

      const grid = wrapper.find('[data-testid="certifications-grid"]');
      expect(grid.classes()).toContain('grid');
    });
  });

  describe('accessibility', () => {
    it('should have proper headings hierarchy', async () => {
      const wrapper = mount(HomeView, {
        global: {
          plugins: [router],
        },
      });

      // Wait for certifications to load
      await new Promise(resolve => setTimeout(resolve, 100));

      const h1 = wrapper.find('h1');
      expect(h1.exists()).toBe(true);

      const h2s = wrapper.findAll('h2');
      expect(h2s.length).toBeGreaterThan(0);
    });

    it('should have alt text for certification images', async () => {
      const wrapper = mount(HomeView, {
        global: {
          plugins: [router],
        },
      });

      await new Promise(resolve => setTimeout(resolve, 100));

      const images = wrapper.findAll('img');
      images.forEach((img) => {
        expect(img.attributes('alt')).toBeDefined();
      });
    });

    it('should be keyboard navigable', async () => {
      const wrapper = mount(HomeView, {
        global: {
          plugins: [router],
        },
      });

      await new Promise(resolve => setTimeout(resolve, 100));

      const cards = wrapper.findAll('[data-testid="certification-card"]');
      cards.forEach((card) => {
        expect(card.attributes('tabindex')).toBeDefined();
      });
    });
  });

  describe('error handling', () => {
    it('should handle empty certifications list', async () => {
      // Override mock for this test
      mockGetCertifications.mockResolvedValue([]);

      const wrapper = mount(HomeView, {
        global: {
          plugins: [router],
        },
      });

      await new Promise(resolve => setTimeout(resolve, 100));

      expect(wrapper.find('[data-testid="empty-state"]').exists()).toBe(true);
    });

    it('should handle certification loading error', async () => {
      // Override mock for this test
      mockGetCertifications.mockRejectedValue(new Error('Failed to load'));

      const wrapper = mount(HomeView, {
        global: {
          plugins: [router],
        },
      });

      await new Promise(resolve => setTimeout(resolve, 100));

      expect(wrapper.find('[data-testid="error-state"]').exists()).toBe(true);
    });
  });
});
