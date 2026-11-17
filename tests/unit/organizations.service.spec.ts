import { OrganizationsService } from '../../src/modules/organizations/organizations.service';
import {
  OrganizationsRepository,
  OrganizationWithCounts,
} from '../../src/modules/organizations/organizations.repository';
import { ConflictError, NotFoundError } from '../../src/core/exceptions/app-error';

const createMockOrg = (
  overrides?: Partial<OrganizationWithCounts>
): OrganizationWithCounts => {
  const now = new Date();
  return {
    id: '22222222-2222-4222-8222-222222222222',
    name: 'Acme Robotics',
    slug: 'acme-robotics',
    domain: 'acmerobotics.com',
    industry: 'Robotics',
    size: '100',
    logoUrl: null,
    settings: {
      timezone: 'UTC',
      locale: 'en-US',
      mfaRequired: false,
      sessionTimeoutMinutes: 60,
      allowUserInvites: true,
      branding: { primaryColor: '#4F46E5' },
    },
    isActive: true,
    createdAt: now,
    updatedAt: now,
    _count: {
      users: 5,
      roles: 7,
    },
    ...overrides,
  };
};

describe('OrganizationsService Unit Tests', () => {
  let mockRepo: jest.Mocked<OrganizationsRepository>;
  let service: OrganizationsService;

  beforeEach(() => {
    mockRepo = {
      findById: jest.fn(),
      findBySlug: jest.fn(),
      findByDomain: jest.fn(),
      createOrganizationWithDefaultRoles: jest.fn(),
      updateOrganization: jest.fn(),
      updateSettings: jest.fn(),
    } as unknown as jest.Mocked<OrganizationsRepository>;

    service = new OrganizationsService(mockRepo);
  });

  it('creates an organization with default settings and roles', async () => {
    mockRepo.findBySlug.mockResolvedValue(null);
    mockRepo.findByDomain.mockResolvedValue(null);
    mockRepo.createOrganizationWithDefaultRoles.mockResolvedValue(createMockOrg());

    const result = await service.createOrganization({
      name: 'Acme Robotics',
      slug: 'acme-robotics',
      domain: 'acmerobotics.com',
    });

    expect(result.name).toBe('Acme Robotics');
    expect(result.stats?.totalRoles).toBe(7);
  });

  it('throws ConflictError when organization slug is already in use', async () => {
    mockRepo.findBySlug.mockResolvedValue(createMockOrg());

    await expect(
      service.createOrganization({
        name: 'Acme Robotics',
        slug: 'acme-robotics',
      })
    ).rejects.toThrow(ConflictError);
  });

  it('retrieves organization by ID or throws NotFoundError', async () => {
    mockRepo.findById.mockResolvedValueOnce(createMockOrg());
    const org = await service.getOrganizationById('22222222-2222-4222-8222-222222222222');
    expect(org.slug).toBe('acme-robotics');

    mockRepo.findById.mockResolvedValueOnce(null);
    await expect(service.getOrganizationById('missing-id')).rejects.toThrow(NotFoundError);
  });

  it('updates organization metadata and checks for slug/domain collisions', async () => {
    mockRepo.findById.mockResolvedValue(createMockOrg());
    mockRepo.findBySlug.mockResolvedValue(null);
    mockRepo.findByDomain.mockResolvedValue(null);
    mockRepo.updateOrganization.mockResolvedValue(
      createMockOrg({ name: 'Acme Global' })
    );

    const updated = await service.updateOrganization(
      '22222222-2222-4222-8222-222222222222',
      {
        name: 'Acme Global',
        slug: 'acme-global',
        domain: 'acmeglobal.com',
      }
    );

    expect(updated.name).toBe('Acme Global');
  });

  it('gets and updates organization settings JSON', async () => {
    mockRepo.findById.mockResolvedValue(createMockOrg());
    const currentSettings = await service.getOrganizationSettings(
      '22222222-2222-4222-8222-222222222222'
    );
    expect(currentSettings.timezone).toBe('UTC');

    mockRepo.updateSettings.mockResolvedValue(
      createMockOrg({
        settings: {
          timezone: 'America/New_York',
          locale: 'en-US',
          mfaRequired: true,
          sessionTimeoutMinutes: 120,
          allowUserInvites: true,
          branding: { primaryColor: '#111827' },
        },
      })
    );

    const updatedSettings = await service.updateOrganizationSettings(
      '22222222-2222-4222-8222-222222222222',
      {
        timezone: 'America/New_York',
        mfaRequired: true,
        sessionTimeoutMinutes: 120,
      }
    );

    expect(updatedSettings.timezone).toBe('America/New_York');
    expect(updatedSettings.mfaRequired).toBe(true);
  });
});
