import { DepartmentsService } from '../../src/modules/departments/departments.service';
import {
  DepartmentsRepository,
  DepartmentWithRelations,
} from '../../src/modules/departments/departments.repository';
import { TeamsService } from '../../src/modules/teams/teams.service';
import {
  TeamsRepository,
  TeamWithRelations,
} from '../../src/modules/teams/teams.repository';
import { DesignationsService } from '../../src/modules/designations/designations.service';
import {
  DesignationsRepository,
  DesignationWithCounts,
} from '../../src/modules/designations/designations.repository';
import { EmployeesService } from '../../src/modules/employees/employees.service';
import {
  EmployeesRepository,
  EmployeeWithRelations,
} from '../../src/modules/employees/employees.repository';
import { FeaturesService } from '../../src/modules/features/features.service';
import { CloudinaryStorageService } from '../../src/core/storage/cloudinary.service';
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from '../../src/core/exceptions/app-error';
import { ErrorCode } from '../../src/core/exceptions/error-codes';

describe('Sprint 2 HRMS Core Foundation Unit Tests', () => {
  const orgId = '22222222-2222-4222-8222-222222222222';
  const deptId = '33333333-3333-4333-8333-333333333333';
  const teamId = '44444444-4444-4444-8444-444444444444';
  const desigId = '55555555-5555-4555-8555-555555555555';
  const emp1Id = '66666666-6666-4666-8666-666666666666';
  const emp2Id = '77777777-7777-4777-8777-777777777777';
  const userId = '11111111-1111-4111-8111-111111111111';
  const now = new Date();

  let mockFeatures: jest.Mocked<FeaturesService>;
  let mockDeptRepo: jest.Mocked<DepartmentsRepository>;
  let mockTeamRepo: jest.Mocked<TeamsRepository>;
  let mockDesigRepo: jest.Mocked<DesignationsRepository>;
  let mockEmpRepo: jest.Mocked<EmployeesRepository>;
  let mockCloudinary: jest.Mocked<CloudinaryStorageService>;

  const sampleDepartment: DepartmentWithRelations = {
    id: deptId,
    organizationId: orgId,
    parentDepartmentId: null,
    name: 'Engineering',
    description: 'Core Engineering',
    status: 'ACTIVE',
    createdAt: now,
    updatedAt: now,
    parentDepartment: null,
    subDepartments: [],
    _count: { teams: 1, employees: 2 },
  };

  const sampleTeam: TeamWithRelations = {
    id: teamId,
    organizationId: orgId,
    departmentId: deptId,
    name: 'AI Platform Squad',
    description: 'AI Core Team',
    teamLeadId: emp1Id,
    status: 'ACTIVE',
    createdAt: now,
    updatedAt: now,
    department: { id: deptId, name: 'Engineering' },
    _count: { employees: 2 },
  };

  const sampleDesignation: DesignationWithCounts = {
    id: desigId,
    organizationId: orgId,
    title: 'Principal Engineer',
    level: 8,
    description: 'Staff/Principal track',
    createdAt: now,
    updatedAt: now,
    _count: { employees: 1 },
  };

  const createMockEmployee = (
    overrides?: Partial<EmployeeWithRelations>
  ): EmployeeWithRelations => ({
    id: emp1Id,
    organizationId: orgId,
    userId,
    employeeCode: 'EMP-000001',
    departmentId: deptId,
    teamId,
    designationId: desigId,
    managerId: null,
    shiftId: null,
    joiningDate: now,
    employmentType: 'FULL_TIME',
    status: 'ACTIVE',
    createdAt: now,
    updatedAt: now,
    user: {
      id: userId,
      email: 'ada@nexus-ai.io',
      firstName: 'Ada',
      lastName: 'Lovelace',
      status: 'ACTIVE',
    },
    department: { id: deptId, name: 'Engineering' },
    team: { id: teamId, name: 'AI Platform Squad' },
    designation: { id: desigId, title: 'Principal Engineer', level: 8 },
    manager: null,
    skills: [],
    documents: [],
    assets: [],
    _count: { directReports: 1 },
    ...overrides,
  });

  beforeEach(() => {
    mockFeatures = {
      assertFeatureEnabled: jest.fn().mockResolvedValue(undefined),
      isFeatureEnabled: jest.fn().mockResolvedValue(true),
    } as unknown as jest.Mocked<FeaturesService>;

    mockDeptRepo = {
      findAllByOrganization: jest
        .fn()
        .mockResolvedValue({ departments: [sampleDepartment], total: 1 }),
      findByIdAndOrganization: jest.fn().mockResolvedValue(sampleDepartment),
      findByNameAndOrganization: jest.fn().mockResolvedValue(null),
      create: jest.fn().mockResolvedValue(sampleDepartment),
      update: jest.fn().mockResolvedValue(sampleDepartment),
      delete: jest.fn().mockResolvedValue(undefined),
    } as unknown as jest.Mocked<DepartmentsRepository>;

    mockTeamRepo = {
      findAllByOrganization: jest
        .fn()
        .mockResolvedValue({ teams: [sampleTeam], total: 1 }),
      findByIdAndOrganization: jest.fn().mockResolvedValue(sampleTeam),
      findByNameInDepartment: jest.fn().mockResolvedValue(null),
      create: jest.fn().mockResolvedValue(sampleTeam),
      update: jest.fn().mockResolvedValue(sampleTeam),
      delete: jest.fn().mockResolvedValue(undefined),
    } as unknown as jest.Mocked<TeamsRepository>;

    mockDesigRepo = {
      findAllByOrganization: jest
        .fn()
        .mockResolvedValue({ designations: [sampleDesignation], total: 1 }),
      findByIdAndOrganization: jest.fn().mockResolvedValue(sampleDesignation),
      findByTitleAndOrganization: jest.fn().mockResolvedValue(null),
      create: jest.fn().mockResolvedValue(sampleDesignation),
      update: jest.fn().mockResolvedValue(sampleDesignation),
      delete: jest.fn().mockResolvedValue(undefined),
    } as unknown as jest.Mocked<DesignationsRepository>;

    mockEmpRepo = {
      generateNextEmployeeCode: jest.fn().mockResolvedValue('EMP-000001'),
      findAllByOrganization: jest
        .fn()
        .mockResolvedValue({ employees: [createMockEmployee()], total: 1 }),
      findAllHierarchyNodesByOrganization: jest.fn().mockResolvedValue([
        createMockEmployee({ id: emp1Id, managerId: null }),
        createMockEmployee({
          id: emp2Id,
          employeeCode: 'EMP-000002',
          managerId: emp1Id,
          user: {
            id: 'u-2',
            email: 'grace@nexus-ai.io',
            firstName: 'Grace',
            lastName: 'Hopper',
            status: 'ACTIVE',
          },
        }),
      ]),
      findByIdAndOrganization: jest.fn().mockResolvedValue(createMockEmployee()),
      findByUserId: jest.fn().mockResolvedValue(null),
      findUserInOrganization: jest.fn().mockResolvedValue({ id: userId }),
      create: jest.fn().mockResolvedValue(createMockEmployee()),
      update: jest.fn().mockResolvedValue(createMockEmployee()),
      delete: jest.fn().mockResolvedValue(undefined),
      listSkills: jest.fn().mockResolvedValue([]),
      findSkillById: jest.fn().mockResolvedValue({
        id: 'sk-1',
        employeeId: emp1Id,
        skillName: 'TypeScript',
        skillLevel: 'EXPERT',
        createdAt: now,
        updatedAt: now,
      }),
      findSkillByName: jest.fn().mockResolvedValue(null),
      createSkill: jest.fn().mockResolvedValue({
        id: 'sk-1',
        employeeId: emp1Id,
        skillName: 'TypeScript',
        skillLevel: 'EXPERT',
        createdAt: now,
        updatedAt: now,
      }),
      updateSkill: jest.fn().mockResolvedValue({
        id: 'sk-1',
        employeeId: emp1Id,
        skillName: 'TypeScript',
        skillLevel: 'EXPERT',
        createdAt: now,
        updatedAt: now,
      }),
      deleteSkill: jest.fn().mockResolvedValue(undefined),
      listDocuments: jest.fn().mockResolvedValue([]),
      findDocumentById: jest.fn().mockResolvedValue({
        id: 'doc-1',
        employeeId: emp1Id,
        documentType: 'OFFER_LETTER',
        fileUrl: 'https://res.cloudinary.com/nexus-ai/offer.pdf',
        uploadedAt: now,
      }),
      createDocument: jest.fn().mockResolvedValue({
        id: 'doc-1',
        employeeId: emp1Id,
        documentType: 'OFFER_LETTER',
        fileUrl: 'https://res.cloudinary.com/nexus-ai/offer.pdf',
        uploadedAt: now,
      }),
      deleteDocument: jest.fn().mockResolvedValue(undefined),
      listAssets: jest.fn().mockResolvedValue([]),
      findAssetById: jest.fn().mockResolvedValue({
        id: 'ast-1',
        employeeId: emp1Id,
        assetName: 'Laptop',
        assetSerial: 'SN-001',
        assignedDate: now,
      }),
      createAsset: jest.fn().mockResolvedValue({
        id: 'ast-1',
        employeeId: emp1Id,
        assetName: 'Laptop',
        assetSerial: 'SN-001',
        assignedDate: now,
      }),
      updateAsset: jest.fn().mockResolvedValue({
        id: 'ast-1',
        employeeId: emp1Id,
        assetName: 'MacBook Pro',
        assetSerial: 'SN-001',
        assignedDate: now,
      }),
      deleteAsset: jest.fn().mockResolvedValue(undefined),
    } as unknown as jest.Mocked<EmployeesRepository>;

    mockCloudinary = {
      uploadEmployeeDocument: jest.fn().mockResolvedValue({
        publicId: 'pub-1',
        secureUrl: 'https://res.cloudinary.com/nexus-ai/offer.pdf',
        provider: 'cloudinary',
        uploadedAt: now,
      }),
      deleteDocument: jest.fn().mockResolvedValue(true),
    } as unknown as jest.Mocked<CloudinaryStorageService>;
  });

  describe('DepartmentsService', () => {
    it('lists, gets, creates, updates, and deletes departments', async () => {
      const svc = new DepartmentsService(mockDeptRepo, mockFeatures);

      const list = await svc.listDepartments(orgId, { page: 1, limit: 10 });
      expect(list.items).toHaveLength(1);

      const single = await svc.getDepartmentById(orgId, deptId);
      expect(single.name).toBe('Engineering');

      const created = await svc.createDepartment(orgId, {
        name: 'Engineering',
        description: 'Core Engineering',
      });
      expect(created.id).toBe(deptId);

      const updated = await svc.updateDepartment(orgId, deptId, {
        name: 'Platform Engineering',
      });
      expect(updated.id).toBe(deptId);

      await expect(
        svc.updateDepartment(orgId, deptId, { parentDepartmentId: deptId })
      ).rejects.toThrow(BadRequestError);

      const deleted = await svc.deleteDepartment(orgId, deptId);
      expect(deleted.deleted).toBe(true);
    });

    it('rejects when FeatureFlagKey.HRMS is disabled', async () => {
      mockFeatures.assertFeatureEnabled.mockRejectedValueOnce(
        new ForbiddenError('HRMS module is not enabled.', ErrorCode.FEATURE_DISABLED)
      );
      const svc = new DepartmentsService(mockDeptRepo, mockFeatures);

      await expect(svc.listDepartments(orgId, {})).rejects.toThrow(
        'HRMS module is not enabled.'
      );
    });
  });

  describe('TeamsService', () => {
    it('lists, gets, creates, updates, and deletes teams', async () => {
      const svc = new TeamsService(mockTeamRepo, mockDeptRepo, mockFeatures);

      const list = await svc.listTeams(orgId, { page: 1, limit: 10 });
      expect(list.items).toHaveLength(1);

      const single = await svc.getTeamById(orgId, teamId);
      expect(single.name).toBe('AI Platform Squad');

      const created = await svc.createTeam(orgId, {
        departmentId: deptId,
        name: 'AI Platform Squad',
      });
      expect(created.id).toBe(teamId);

      const updated = await svc.updateTeam(orgId, teamId, {
        name: 'Core AI Squad',
      });
      expect(updated.id).toBe(teamId);

      const deleted = await svc.deleteTeam(orgId, teamId);
      expect(deleted.deleted).toBe(true);
    });
  });

  describe('DesignationsService', () => {
    it('lists, gets, creates, updates, and deletes designations', async () => {
      const svc = new DesignationsService(mockDesigRepo, mockFeatures);

      const list = await svc.listDesignations(orgId, { page: 1, limit: 10 });
      expect(list.items).toHaveLength(1);

      const single = await svc.getDesignationById(orgId, desigId);
      expect(single.title).toBe('Principal Engineer');

      const created = await svc.createDesignation(orgId, {
        title: 'Principal Engineer',
        level: 8,
      });
      expect(created.level).toBe(8);

      const updated = await svc.updateDesignation(orgId, desigId, {
        level: 9,
      });
      expect(updated.id).toBe(desigId);

      const deleted = await svc.deleteDesignation(orgId, desigId);
      expect(deleted.deleted).toBe(true);
    });
  });

  describe('EmployeesService (Directory, Reporting Tree, Skills, Documents, Assets)', () => {
    it('creates employee with auto-generated EMP-000001 code, searches, updates, and deletes', async () => {
      const svc = new EmployeesService(
        mockEmpRepo,
        mockDeptRepo,
        mockTeamRepo,
        mockDesigRepo,
        mockFeatures,
        mockCloudinary
      );

      const list = await svc.listEmployees(orgId, {
        search: 'Ada',
        departmentId: deptId,
        teamId,
        designationId: desigId,
      });
      expect(list.items[0].employeeCode).toBe('EMP-000001');

      const created = await svc.createEmployee(orgId, {
        userId,
        departmentId: deptId,
        teamId,
        designationId: desigId,
        joiningDate: now.toISOString(),
        employmentType: 'FULL_TIME',
      });
      expect(created.employeeCode).toBe('EMP-000001');

      const updated = await svc.updateEmployee(orgId, emp1Id, {
        status: 'ON_LEAVE',
      });
      expect(updated.id).toBe(emp1Id);

      // Self-manager circular hierarchy check
      await expect(
        svc.updateEmployee(orgId, emp1Id, { managerId: emp1Id })
      ).rejects.toThrow(BadRequestError);

      // Two-node cycle check (emp1 -> emp2 when emp2 already reports to emp1)
      await expect(
        svc.updateEmployee(orgId, emp1Id, { managerId: emp2Id })
      ).rejects.toThrow(BadRequestError);

      const deleted = await svc.deleteEmployee(orgId, emp1Id);
      expect(deleted.deleted).toBe(true);
    });

    it('builds recursive reporting tree and upward manager chain', async () => {
      const svc = new EmployeesService(
        mockEmpRepo,
        mockDeptRepo,
        mockTeamRepo,
        mockDesigRepo,
        mockFeatures,
        mockCloudinary
      );

      const treeFromRoot = await svc.getReportingTree(orgId, emp1Id);
      expect(treeFromRoot.employee.employeeCode).toBe('EMP-000001');
      expect(treeFromRoot.employee.directReports).toHaveLength(1);
      expect(treeFromRoot.employee.directReports[0].employeeCode).toBe('EMP-000002');

      const treeFromReport = await svc.getReportingTree(orgId, emp2Id);
      expect(treeFromReport.managerChain).toHaveLength(1);
      expect(treeFromReport.managerChain[0].employeeCode).toBe('EMP-000001');
    });

    it('manages employee skills, documents (via Cloudinary), and assets', async () => {
      const svc = new EmployeesService(
        mockEmpRepo,
        mockDeptRepo,
        mockTeamRepo,
        mockDesigRepo,
        mockFeatures,
        mockCloudinary
      );

      // Skills
      await svc.listSkills(orgId, emp1Id);
      const skill = await svc.addSkill(orgId, emp1Id, {
        skillName: 'TypeScript',
        skillLevel: 'EXPERT',
      });
      expect(skill.skillName).toBe('TypeScript');
      await svc.updateSkill(orgId, emp1Id, 'sk-1', { skillLevel: 'EXPERT' });
      await svc.deleteSkill(orgId, emp1Id, 'sk-1');

      // Documents
      await svc.listDocuments(orgId, emp1Id);
      const doc = await svc.uploadDocument(orgId, emp1Id, {
        documentType: 'OFFER_LETTER',
        fileName: 'offer.pdf',
      });
      expect(doc.fileUrl).toContain('cloudinary.com');
      expect(mockCloudinary.uploadEmployeeDocument).toHaveBeenCalledTimes(1);
      await svc.deleteDocument(orgId, emp1Id, 'doc-1');
      expect(mockCloudinary.deleteDocument).toHaveBeenCalledTimes(1);

      // Assets
      await svc.listAssets(orgId, emp1Id);
      const asset = await svc.assignAsset(orgId, emp1Id, {
        assetName: 'Laptop',
        assetSerial: 'SN-001',
      });
      expect(asset.assetName).toBe('Laptop');
      await svc.updateAsset(orgId, emp1Id, 'ast-1', { assetName: 'MacBook Pro' });
      await svc.deleteAsset(orgId, emp1Id, 'ast-1');
    });

    it('verifies ConflictError and NotFoundError branches', async () => {
      const svc = new EmployeesService(
        mockEmpRepo,
        mockDeptRepo,
        mockTeamRepo,
        mockDesigRepo,
        mockFeatures,
        mockCloudinary
      );

      mockEmpRepo.findByUserId.mockResolvedValueOnce({ id: emp1Id });
      await expect(
        svc.createEmployee(orgId, {
          userId,
          joiningDate: now.toISOString(),
        })
      ).rejects.toThrow(ConflictError);

      mockEmpRepo.findByIdAndOrganization.mockResolvedValueOnce(null);
      await expect(svc.getEmployeeById(orgId, 'missing')).rejects.toThrow(NotFoundError);
    });
  });
});
