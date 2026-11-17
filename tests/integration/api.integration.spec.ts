import request from 'supertest';
import { app } from '../../src/app';
import { prisma } from '../../src/config/database';
import { jwtService } from '../../src/core/auth/jwt.service';
import { authService } from '../../src/modules/auth/auth.service';
import { organizationsService } from '../../src/modules/organizations/organizations.service';
import { rolesService } from '../../src/modules/roles/roles.service';
import { usersService } from '../../src/modules/users/users.service';
import { featuresService } from '../../src/modules/features/features.service';
import { settingsService } from '../../src/modules/settings/settings.service';
import { auditService } from '../../src/modules/audit/audit.service';
import { departmentsService } from '../../src/modules/departments/departments.service';
import { teamsService } from '../../src/modules/teams/teams.service';
import { designationsService } from '../../src/modules/designations/designations.service';
import { employeesService } from '../../src/modules/employees/employees.service';
import { shiftsService } from '../../src/modules/shifts/shifts.service';
import { holidaysService } from '../../src/modules/holidays/holidays.service';
import { attendanceService } from '../../src/modules/attendance/attendance.service';
import { leavesService } from '../../src/modules/leaves/leaves.service';
import { ALL_PERMISSIONS, SystemRole } from '../../src/core/rbac/rbac.constants';

describe('NEXUS AI API Integration Tests (Supertest)', () => {
  jest.setTimeout(30000);
  const orgId = '22222222-2222-4222-8222-222222222222';
  const userId = '11111111-1111-4111-8111-111111111111';
  const sessionId = '99999999-9999-4999-8999-999999999999';
  let validAccessToken: string;

  beforeEach(() => {
    validAccessToken = jwtService.generateAccessToken({
      sub: userId,
      orgId,
      email: 'owner@nexus-ai.io',
      sessionId,
      roles: [SystemRole.ORGANIZATION_OWNER],
      permissions: ALL_PERMISSIONS.map((p) => p.name),
    });

    jest.spyOn(prisma.userSession, 'findUnique').mockResolvedValue({
      id: sessionId,
      userId,
      organizationId: orgId,
      refreshTokenHash: 'hash',
      tokenFamily: 'fam-1',
      userAgent: 'Supertest',
      ipAddress: '127.0.0.1',
      isRevoked: false,
      revokedAt: null,
      revokedReason: null,
      replacedBySessionId: null,
      expiresAt: new Date(Date.now() + 86400000),
      createdAt: new Date(),
      updatedAt: new Date(),
      user: {
        id: userId,
        organizationId: orgId,
        email: 'owner@nexus-ai.io',
        status: 'ACTIVE',
        organization: {
          id: orgId,
          name: 'Acme Robotics',
          slug: 'acme-robotics',
          isActive: true,
        },
        userRoles: [
          {
            role: {
              name: SystemRole.ORGANIZATION_OWNER,
              rolePermissions: ALL_PERMISSIONS.map((p) => ({
                permission: { name: p.name },
              })),
            },
          },
        ],
      },
    } as unknown as Awaited<ReturnType<typeof prisma.userSession.findUnique>>);

    jest.spyOn(auditService, 'record').mockResolvedValue(null);
    jest.spyOn(featuresService, 'isFeatureEnabled').mockResolvedValue(true);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('Health Check Endpoints & Request Tracking', () => {
    it('GET /health returns { success: true, status: "healthy" } and X-Request-Id header', async () => {
      const response = await request(app)
        .get('/health')
        .set('X-Request-Id', 'custom-req-id-001');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.status).toBe('healthy');
      expect(response.headers['x-request-id']).toBe('custom-req-id-001');
      expect(response.body.request_id).toBe('custom-req-id-001');
    });

    it('GET /health/application returns runtime metrics', async () => {
      const response = await request(app).get('/health/application');
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.status).toBe('healthy');
      expect(response.body.data.details).toHaveProperty('nodeVersion');
    });

    it('GET /health/database returns healthy when DB query succeeds', async () => {
      jest.spyOn(prisma, '$queryRaw').mockResolvedValueOnce([1]);
      const response = await request(app).get('/health/database');
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.status).toBe('healthy');
    });
  });

  describe('Swagger / OpenAPI Documentation Endpoints', () => {
    it('GET /api/docs.json returns OpenAPI 3.0.3 specification', async () => {
      const response = await request(app).get('/api/docs.json');
      expect(response.status).toBe(200);
      expect(response.body.openapi).toBe('3.0.3');
      expect(response.body.info.title).toContain('NEXUS AI');
    });

    it('GET /api/docs/ serves Swagger UI HTML', async () => {
      const response = await request(app).get('/api/docs/');
      expect(response.status).toBe(200);
      expect(response.text).toContain('swagger-ui');
    });
  });

  describe('Auth Endpoints & Input Validation', () => {
    it('POST /api/v1/auth/register validates payload and registers organization + owner', async () => {
      jest.spyOn(authService, 'register').mockResolvedValueOnce({
        user: {
          id: userId,
          email: 'ada@acmerobotics.com',
          firstName: 'Ada',
          lastName: 'Lovelace',
          status: 'ACTIVE',
          organization: {
            id: orgId,
            name: 'Acme Robotics',
            slug: 'acme-robotics',
          },
          roles: ['ORGANIZATION_OWNER'],
          permissions: ['organization.read'],
        },
        tokens: {
          accessToken: 'jwt-access',
          refreshToken: 'jwt-refresh',
          expiresIn: '15m',
          refreshExpiresAt: new Date(),
        },
      });

      const response = await request(app).post('/api/v1/auth/register').send({
        organizationName: 'Acme Robotics',
        firstName: 'Ada',
        lastName: 'Lovelace',
        email: 'ada@acmerobotics.com',
        password: 'StrongPassword@2026!',
      });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user.roles).toContain('ORGANIZATION_OWNER');
    });

    it('POST /api/v1/auth/login returns 422 on invalid email format', async () => {
      const response = await request(app).post('/api/v1/auth/login').send({
        email: 'not-an-email',
        password: '123',
      });

      expect(response.status).toBe(422);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('GET /api/v1/auth/me returns 401 without token and 200 with valid Bearer token', async () => {
      const unauth = await request(app).get('/api/v1/auth/me');
      expect(unauth.status).toBe(401);

      jest.spyOn(authService, 'getCurrentUser').mockResolvedValueOnce({
        id: userId,
        email: 'owner@nexus-ai.io',
        firstName: 'Ada',
        lastName: 'Lovelace',
        status: 'ACTIVE',
        organization: { id: orgId, name: 'Acme Robotics', slug: 'acme-robotics' },
        roles: ['ORGANIZATION_OWNER'],
        permissions: ['organization.read'],
      });

      const authRes = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${validAccessToken}`);

      expect(authRes.status).toBe(200);
      expect(authRes.body.data.email).toBe('owner@nexus-ai.io');
    });
  });

  describe('Organizations, Roles, Users, Feature Flags, Settings & Audit Endpoints', () => {
    it('GET & PATCH /api/v1/organizations/current works with valid auth', async () => {
      const now = new Date();
      const orgDto = {
        id: orgId,
        name: 'Acme Robotics',
        slug: 'acme-robotics',
        domain: 'acmerobotics.com',
        industry: 'AI',
        size: '50',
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
      };

      jest.spyOn(organizationsService, 'getOrganizationById').mockResolvedValueOnce(orgDto);
      const getRes = await request(app)
        .get('/api/v1/organizations/current')
        .set('Authorization', `Bearer ${validAccessToken}`);
      expect(getRes.status).toBe(200);

      jest
        .spyOn(organizationsService, 'updateOrganization')
        .mockResolvedValueOnce({ ...orgDto, name: 'Acme Updated' });
      const patchRes = await request(app)
        .patch('/api/v1/organizations/current')
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({ name: 'Acme Updated' });
      expect(patchRes.status).toBe(200);
      expect(patchRes.body.data.name).toBe('Acme Updated');
    });

    it('GET & POST /api/v1/roles and PUT /api/v1/roles/:roleId/permissions work', async () => {
      const now = new Date();
      const roleId = '44444444-4444-4444-8444-444444444444';
      const roleDto = {
        id: roleId,
        organizationId: orgId,
        name: 'QA_LEAD',
        description: 'QA Role',
        isSystem: false,
        permissions: [],
        assignedUsersCount: 0,
        createdAt: now,
        updatedAt: now,
      };

      jest.spyOn(rolesService, 'listRoles').mockResolvedValueOnce([roleDto]);
      const getRes = await request(app)
        .get('/api/v1/roles')
        .set('Authorization', `Bearer ${validAccessToken}`);
      expect(getRes.status).toBe(200);

      jest.spyOn(rolesService, 'createRole').mockResolvedValueOnce(roleDto);
      const postRes = await request(app)
        .post('/api/v1/roles')
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({ name: 'QA_LEAD', description: 'QA Role' });
      expect(postRes.status).toBe(201);

      jest.spyOn(rolesService, 'assignPermissionsToRole').mockResolvedValueOnce(roleDto);
      const putRes = await request(app)
        .put(`/api/v1/roles/${roleId}/permissions`)
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({ permissions: ['user.read'] });
      expect(putRes.status).toBe(200);
    });

    it('GET /api/v1/users and POST /api/v1/users/invite work', async () => {
      const now = new Date();
      const userDto = {
        id: '77777777-7777-4777-8777-777777777777',
        organizationId: orgId,
        email: 'grace@acmerobotics.com',
        firstName: 'Grace',
        lastName: 'Hopper',
        status: 'INVITED' as const,
        roles: [{ id: 'r-1', name: 'EMPLOYEE' }],
        permissions: ['user.read'],
        lastLoginAt: null,
        createdAt: now,
        updatedAt: now,
      };

      jest.spyOn(usersService, 'listUsers').mockResolvedValueOnce({
        items: [userDto],
        pagination: { page: 1, limit: 20, total: 1, totalPages: 1 },
      });
      const listRes = await request(app)
        .get('/api/v1/users')
        .set('Authorization', `Bearer ${validAccessToken}`);
      expect(listRes.status).toBe(200);

      jest.spyOn(usersService, 'inviteUser').mockResolvedValueOnce({
        user: userDto,
        inviteExpiresAt: now,
        inviteToken: 'token-123',
      });
      const inviteRes = await request(app)
        .post('/api/v1/users/invite')
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({
          email: 'grace@acmerobotics.com',
          firstName: 'Grace',
          lastName: 'Hopper',
          roles: ['EMPLOYEE'],
        });
      expect(inviteRes.status).toBe(201);
    });

    it('GET & PATCH /api/v1/features and GET & PATCH /api/v1/settings and GET /api/v1/audit-logs work', async () => {
      const now = new Date();
      jest.spyOn(featuresService, 'getOrganizationFeatures').mockResolvedValueOnce([
        {
          id: 'f-1',
          organizationId: orgId,
          featureKey: 'HRMS',
          isEnabled: true,
          createdAt: now,
          updatedAt: now,
        },
      ]);

      const featRes = await request(app)
        .get('/api/v1/features')
        .set('Authorization', `Bearer ${validAccessToken}`);
      expect(featRes.status).toBe(200);

      jest.spyOn(featuresService, 'toggleFeatureFlag').mockResolvedValueOnce({
        id: 'f-1',
        organizationId: orgId,
        featureKey: 'HRMS',
        isEnabled: false,
        createdAt: now,
        updatedAt: now,
      });

      const toggleRes = await request(app)
        .patch('/api/v1/features/HRMS')
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({ isEnabled: false });
      expect(toggleRes.status).toBe(200);

      jest.spyOn(settingsService, 'getSettings').mockResolvedValueOnce({
        id: 's-1',
        organizationId: orgId,
        timezone: 'UTC',
        dateFormat: 'YYYY-MM-DD',
        currency: 'USD',
        language: 'en',
        theme: 'light',
        createdAt: now,
        updatedAt: now,
      });

      const getSettingsRes = await request(app)
        .get('/api/v1/settings')
        .set('Authorization', `Bearer ${validAccessToken}`);
      expect(getSettingsRes.status).toBe(200);

      jest.spyOn(settingsService, 'updateSettings').mockResolvedValueOnce({
        id: 's-1',
        organizationId: orgId,
        timezone: 'Asia/Kolkata',
        dateFormat: 'DD/MM/YYYY',
        currency: 'INR',
        language: 'en',
        theme: 'dark',
        createdAt: now,
        updatedAt: now,
      });

      const patchSettingsRes = await request(app)
        .patch('/api/v1/settings')
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({
          timezone: 'Asia/Kolkata',
          dateFormat: 'DD/MM/YYYY',
          currency: 'INR',
          theme: 'dark',
        });
      expect(patchSettingsRes.status).toBe(200);
      expect(patchSettingsRes.body.data.theme).toBe('dark');

      jest.spyOn(auditService, 'listAuditLogs').mockResolvedValueOnce({
        items: [],
        pagination: { page: 1, limit: 20, total: 0, totalPages: 1 },
      });

      const auditRes = await request(app)
        .get('/api/v1/audit-logs')
        .set('Authorization', `Bearer ${validAccessToken}`);
      expect(auditRes.status).toBe(200);
    });

    it('returns 404 standardized error for unknown routes', async () => {
      const res = await request(app).get('/api/v1/non-existent-endpoint');
      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe('RESOURCE_NOT_FOUND');
    });
  });

  describe('Sprint 2 HRMS Endpoints & Feature Flag Enforcement', () => {
    const deptId = '33333333-3333-4333-8333-333333333333';
    const teamId = '44444444-4444-4444-8444-444444444444';
    const desigId = '55555555-5555-4555-8555-555555555555';
    const empId = '66666666-6666-4666-8666-666666666666';
    const skillId = '77777777-7777-4777-8777-777777777777';
    const docId = '88888888-8888-4888-8888-888888888888';
    const assetId = '99999999-9999-4999-8999-999999999991';
    const now = new Date();

    it('returns 403 "HRMS module is not enabled." when FeatureFlagKey.HRMS is disabled', async () => {
      jest.spyOn(featuresService, 'isFeatureEnabled').mockResolvedValueOnce(false);

      const res = await request(app)
        .get('/api/v1/departments')
        .set('Authorization', `Bearer ${validAccessToken}`);

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe('FEATURE_DISABLED');
      expect(res.body.error.message).toBe('HRMS module is not enabled.');
    });

    it('CRUD /api/v1/departments endpoints work end-to-end', async () => {
      const deptDto = {
        id: deptId,
        organizationId: orgId,
        parentDepartmentId: null,
        name: 'Engineering',
        description: 'R&D',
        status: 'ACTIVE',
        counts: { teams: 1, employees: 5 },
        createdAt: now,
        updatedAt: now,
      };

      jest.spyOn(departmentsService, 'createDepartment').mockResolvedValueOnce(deptDto);
      const createRes = await request(app)
        .post('/api/v1/departments')
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({ name: 'Engineering', description: 'R&D' });
      expect(createRes.status).toBe(201);

      jest.spyOn(departmentsService, 'listDepartments').mockResolvedValueOnce({
        items: [deptDto],
        pagination: { page: 1, limit: 20, total: 1, totalPages: 1 },
      });
      const listRes = await request(app)
        .get('/api/v1/departments')
        .set('Authorization', `Bearer ${validAccessToken}`);
      expect(listRes.status).toBe(200);

      jest.spyOn(departmentsService, 'getDepartmentById').mockResolvedValueOnce(deptDto);
      const getRes = await request(app)
        .get(`/api/v1/departments/${deptId}`)
        .set('Authorization', `Bearer ${validAccessToken}`);
      expect(getRes.status).toBe(200);

      jest.spyOn(departmentsService, 'updateDepartment').mockResolvedValueOnce({
        ...deptDto,
        name: 'Core Engineering',
      });
      const patchRes = await request(app)
        .patch(`/api/v1/departments/${deptId}`)
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({ name: 'Core Engineering' });
      expect(patchRes.status).toBe(200);
      expect(patchRes.body.data.name).toBe('Core Engineering');

      jest
        .spyOn(departmentsService, 'deleteDepartment')
        .mockResolvedValueOnce({ deleted: true });
      const delRes = await request(app)
        .delete(`/api/v1/departments/${deptId}`)
        .set('Authorization', `Bearer ${validAccessToken}`);
      expect(delRes.status).toBe(200);
    });

    it('CRUD /api/v1/teams endpoints work end-to-end', async () => {
      const teamDto = {
        id: teamId,
        organizationId: orgId,
        departmentId: deptId,
        name: 'Platform Team',
        description: 'Core platform',
        teamLeadId: null,
        status: 'ACTIVE',
        department: { id: deptId, name: 'Engineering' },
        counts: { employees: 3 },
        createdAt: now,
        updatedAt: now,
      };

      jest.spyOn(teamsService, 'createTeam').mockResolvedValueOnce(teamDto);
      const createRes = await request(app)
        .post('/api/v1/teams')
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({ departmentId: deptId, name: 'Platform Team' });
      expect(createRes.status).toBe(201);

      jest.spyOn(teamsService, 'listTeams').mockResolvedValueOnce({
        items: [teamDto],
        pagination: { page: 1, limit: 20, total: 1, totalPages: 1 },
      });
      const listRes = await request(app)
        .get('/api/v1/teams')
        .set('Authorization', `Bearer ${validAccessToken}`);
      expect(listRes.status).toBe(200);

      jest.spyOn(teamsService, 'getTeamById').mockResolvedValueOnce(teamDto);
      const getRes = await request(app)
        .get(`/api/v1/teams/${teamId}`)
        .set('Authorization', `Bearer ${validAccessToken}`);
      expect(getRes.status).toBe(200);

      jest.spyOn(teamsService, 'updateTeam').mockResolvedValueOnce({
        ...teamDto,
        name: 'Cloud Platform Team',
      });
      const patchRes = await request(app)
        .patch(`/api/v1/teams/${teamId}`)
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({ name: 'Cloud Platform Team' });
      expect(patchRes.status).toBe(200);

      jest
        .spyOn(teamsService, 'deleteTeam')
        .mockResolvedValueOnce({ deleted: true });
      const delRes = await request(app)
        .delete(`/api/v1/teams/${teamId}`)
        .set('Authorization', `Bearer ${validAccessToken}`);
      expect(delRes.status).toBe(200);
    });

    it('CRUD /api/v1/designations endpoints work end-to-end', async () => {
      const desigDto = {
        id: desigId,
        organizationId: orgId,
        title: 'Principal Engineer',
        level: 7,
        description: 'Staff+',
        counts: { employees: 2 },
        createdAt: now,
        updatedAt: now,
      };

      jest.spyOn(designationsService, 'createDesignation').mockResolvedValueOnce(desigDto);
      const createRes = await request(app)
        .post('/api/v1/designations')
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({ title: 'Principal Engineer', level: 7 });
      expect(createRes.status).toBe(201);

      jest.spyOn(designationsService, 'listDesignations').mockResolvedValueOnce({
        items: [desigDto],
        pagination: { page: 1, limit: 20, total: 1, totalPages: 1 },
      });
      const listRes = await request(app)
        .get('/api/v1/designations')
        .set('Authorization', `Bearer ${validAccessToken}`);
      expect(listRes.status).toBe(200);

      jest.spyOn(designationsService, 'getDesignationById').mockResolvedValueOnce(desigDto);
      const getRes = await request(app)
        .get(`/api/v1/designations/${desigId}`)
        .set('Authorization', `Bearer ${validAccessToken}`);
      expect(getRes.status).toBe(200);

      jest.spyOn(designationsService, 'updateDesignation').mockResolvedValueOnce({
        ...desigDto,
        level: 8,
      });
      const patchRes = await request(app)
        .patch(`/api/v1/designations/${desigId}`)
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({ level: 8 });
      expect(patchRes.status).toBe(200);

      jest
        .spyOn(designationsService, 'deleteDesignation')
        .mockResolvedValueOnce({ deleted: true });
      const delRes = await request(app)
        .delete(`/api/v1/designations/${desigId}`)
        .set('Authorization', `Bearer ${validAccessToken}`);
      expect(delRes.status).toBe(200);
    });

    it('CRUD /api/v1/employees, reporting-tree, skills, documents, and assets work end-to-end', async () => {
      const empDto = {
        id: empId,
        organizationId: orgId,
        userId,
        employeeCode: 'EMP-000001',
        departmentId: deptId,
        teamId,
        designationId: desigId,
        managerId: null,
        joiningDate: now,
        employmentType: 'FULL_TIME',
        status: 'ACTIVE',
        user: {
          id: userId,
          email: 'ada@acmerobotics.com',
          firstName: 'Ada',
          lastName: 'Lovelace',
          status: 'ACTIVE',
        },
        department: { id: deptId, name: 'Engineering' },
        team: { id: teamId, name: 'Platform Team' },
        designation: { id: desigId, title: 'Principal Engineer', level: 7 },
        manager: null,
        createdAt: now,
        updatedAt: now,
      };

      jest.spyOn(employeesService, 'createEmployee').mockResolvedValueOnce(empDto);
      const createRes = await request(app)
        .post('/api/v1/employees')
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({
          userId,
          joiningDate: '2026-01-15',
          departmentId: deptId,
          teamId,
          designationId: desigId,
        });
      expect(createRes.status).toBe(201);
      expect(createRes.body.data.employeeCode).toBe('EMP-000001');

      jest.spyOn(employeesService, 'listEmployees').mockResolvedValueOnce({
        items: [empDto],
        pagination: { page: 1, limit: 20, total: 1, totalPages: 1 },
      });
      const listRes = await request(app)
        .get('/api/v1/employees?search=Ada')
        .set('Authorization', `Bearer ${validAccessToken}`);
      expect(listRes.status).toBe(200);

      jest.spyOn(employeesService, 'getEmployeeById').mockResolvedValueOnce(empDto);
      const getRes = await request(app)
        .get(`/api/v1/employees/${empId}`)
        .set('Authorization', `Bearer ${validAccessToken}`);
      expect(getRes.status).toBe(200);

      jest.spyOn(employeesService, 'updateEmployee').mockResolvedValueOnce({
        ...empDto,
        employmentType: 'CONTRACT',
      });
      const patchRes = await request(app)
        .patch(`/api/v1/employees/${empId}`)
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({ employmentType: 'CONTRACT' });
      expect(patchRes.status).toBe(200);

      jest.spyOn(employeesService, 'getReportingTree').mockResolvedValueOnce({
        employee: {
          id: empId,
          employeeCode: 'EMP-000001',
          firstName: 'Ada',
          lastName: 'Lovelace',
          email: 'ada@acmerobotics.com',
          designationTitle: 'Principal Engineer',
          departmentName: 'Engineering',
          teamName: 'Platform Team',
          status: 'ACTIVE',
          directReports: [],
        },
        managerChain: [],
      });
      const treeRes = await request(app)
        .get(`/api/v1/employees/${empId}/reporting-tree`)
        .set('Authorization', `Bearer ${validAccessToken}`);
      expect(treeRes.status).toBe(200);

      // Skills
      const skillDto = {
        id: skillId,
        employeeId: empId,
        skillName: 'TypeScript',
        skillLevel: 'EXPERT',
        createdAt: now,
        updatedAt: now,
      };
      jest.spyOn(employeesService, 'addSkill').mockResolvedValueOnce(skillDto);
      const addSkillRes = await request(app)
        .post(`/api/v1/employees/${empId}/skills`)
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({
          skillName: 'TypeScript',
          skillLevel: 'EXPERT',
        });
      expect(addSkillRes.status).toBe(201);

      jest.spyOn(employeesService, 'listSkills').mockResolvedValueOnce([skillDto]);
      const listSkillsRes = await request(app)
        .get(`/api/v1/employees/${empId}/skills`)
        .set('Authorization', `Bearer ${validAccessToken}`);
      expect(listSkillsRes.status).toBe(200);

      jest.spyOn(employeesService, 'updateSkill').mockResolvedValueOnce(skillDto);
      const patchSkillRes = await request(app)
        .patch(`/api/v1/employees/${empId}/skills/${skillId}`)
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({ skillLevel: 'ADVANCED' });
      expect(patchSkillRes.status).toBe(200);

      jest
        .spyOn(employeesService, 'deleteSkill')
        .mockResolvedValueOnce({ deleted: true });
      const delSkillRes = await request(app)
        .delete(`/api/v1/employees/${empId}/skills/${skillId}`)
        .set('Authorization', `Bearer ${validAccessToken}`);
      expect(delSkillRes.status).toBe(200);

      // Documents
      const docDto = {
        id: docId,
        employeeId: empId,
        documentType: 'OFFER_LETTER',
        fileUrl: 'https://res.cloudinary.com/nexus-ai-cloud/raw/upload/offer.pdf',
        uploadedAt: now,
      };
      jest.spyOn(employeesService, 'uploadDocument').mockResolvedValueOnce(docDto);
      const addDocRes = await request(app)
        .post(`/api/v1/employees/${empId}/documents`)
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({
          documentType: 'OFFER_LETTER',
          fileName: 'offer.pdf',
          fileUrl: 'https://res.cloudinary.com/nexus-ai-cloud/raw/upload/offer.pdf',
        });
      expect(addDocRes.status).toBe(201);

      jest.spyOn(employeesService, 'listDocuments').mockResolvedValueOnce([docDto]);
      const listDocsRes = await request(app)
        .get(`/api/v1/employees/${empId}/documents`)
        .set('Authorization', `Bearer ${validAccessToken}`);
      expect(listDocsRes.status).toBe(200);

      jest
        .spyOn(employeesService, 'deleteDocument')
        .mockResolvedValueOnce({ deleted: true });
      const delDocRes = await request(app)
        .delete(`/api/v1/employees/${empId}/documents/${docId}`)
        .set('Authorization', `Bearer ${validAccessToken}`);
      expect(delDocRes.status).toBe(200);

      // Assets
      const assetDto = {
        id: assetId,
        employeeId: empId,
        assetName: 'MacBook Pro 16',
        assetSerial: 'SN-2026-001',
        assignedDate: now,
      };
      jest.spyOn(employeesService, 'assignAsset').mockResolvedValueOnce(assetDto);
      const addAssetRes = await request(app)
        .post(`/api/v1/employees/${empId}/assets`)
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({
          assetName: 'MacBook Pro 16',
          assetSerial: 'SN-2026-001',
          assignedDate: '2026-01-15',
        });
      expect(addAssetRes.status).toBe(201);

      jest.spyOn(employeesService, 'listAssets').mockResolvedValueOnce([assetDto]);
      const listAssetsRes = await request(app)
        .get(`/api/v1/employees/${empId}/assets`)
        .set('Authorization', `Bearer ${validAccessToken}`);
      expect(listAssetsRes.status).toBe(200);

      jest.spyOn(employeesService, 'updateAsset').mockResolvedValueOnce(assetDto);
      const patchAssetRes = await request(app)
        .patch(`/api/v1/employees/${empId}/assets/${assetId}`)
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({ assetName: 'MacBook Pro 16 M3' });
      expect(patchAssetRes.status).toBe(200);

      jest
        .spyOn(employeesService, 'deleteAsset')
        .mockResolvedValueOnce({ deleted: true });
      const delAssetRes = await request(app)
        .delete(`/api/v1/employees/${empId}/assets/${assetId}`)
        .set('Authorization', `Bearer ${validAccessToken}`);
      expect(delAssetRes.status).toBe(200);

      // Delete Employee
      jest
        .spyOn(employeesService, 'deleteEmployee')
        .mockResolvedValueOnce({ deleted: true });
      const delEmpRes = await request(app)
        .delete(`/api/v1/employees/${empId}`)
        .set('Authorization', `Bearer ${validAccessToken}`);
      expect(delEmpRes.status).toBe(200);
    });
  });

  describe('Sprint 3 HRMS Time, Attendance, Leave, Shift & Holiday Endpoints', () => {
    const empId = '66666666-6666-4666-8666-666666666666';
    const shiftId = '77777777-7777-4777-8777-777777777771';
    const holidayId = '77777777-7777-4777-8777-777777777772';
    const attendanceId = '77777777-7777-4777-8777-777777777773';
    const leaveTypeId = '77777777-7777-4777-8777-777777777774';
    const leaveRequestId = '77777777-7777-4777-8777-777777777776';
    const now = new Date();

    it('CRUD /api/v1/shifts and utilization-report endpoints work end-to-end', async () => {
      const shiftDto = {
        id: shiftId,
        organizationId: orgId,
        name: 'General Shift',
        description: '9 AM to 6 PM',
        startTime: '09:00',
        endTime: '18:00',
        graceMinutes: 15,
        workingDays: ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'],
        isDefault: true,
        isActive: true,
        counts: { employees: 4, attendanceLogs: 20 },
        createdAt: now,
        updatedAt: now,
      };

      jest.spyOn(shiftsService, 'createShift').mockResolvedValueOnce(shiftDto);
      const createRes = await request(app)
        .post('/api/v1/shifts')
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({
          name: 'General Shift',
          startTime: '09:00',
          endTime: '18:00',
          isDefault: true,
        });
      expect(createRes.status).toBe(201);

      jest.spyOn(shiftsService, 'listShifts').mockResolvedValueOnce({
        items: [shiftDto],
        pagination: { page: 1, limit: 20, total: 1, totalPages: 1 },
      });
      const listRes = await request(app)
        .get('/api/v1/shifts')
        .set('Authorization', `Bearer ${validAccessToken}`);
      expect(listRes.status).toBe(200);

      jest
        .spyOn(shiftsService, 'getShiftUtilizationReport')
        .mockResolvedValueOnce({
          organizationId: orgId,
          generatedAt: now,
          shifts: [
            {
              shiftId,
              shiftName: 'General Shift',
              startTime: '09:00',
              endTime: '18:00',
              isDefault: true,
              isActive: true,
              assignedEmployeesCount: 4,
              totalAttendanceRecords: 20,
              averageWorkMinutes: 510,
              averageLateMinutes: 5,
              totalOvertimeMinutes: 120,
            },
          ],
        });
      const reportRes = await request(app)
        .get('/api/v1/shifts/utilization-report')
        .set('Authorization', `Bearer ${validAccessToken}`);
      expect(reportRes.status).toBe(200);

      jest.spyOn(shiftsService, 'getShiftById').mockResolvedValueOnce(shiftDto);
      const getRes = await request(app)
        .get(`/api/v1/shifts/${shiftId}`)
        .set('Authorization', `Bearer ${validAccessToken}`);
      expect(getRes.status).toBe(200);

      jest.spyOn(shiftsService, 'updateShift').mockResolvedValueOnce({
        ...shiftDto,
        graceMinutes: 20,
      });
      const patchRes = await request(app)
        .patch(`/api/v1/shifts/${shiftId}`)
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({ graceMinutes: 20 });
      expect(patchRes.status).toBe(200);

      jest
        .spyOn(shiftsService, 'deleteShift')
        .mockResolvedValueOnce({ deleted: true });
      const delRes = await request(app)
        .delete(`/api/v1/shifts/${shiftId}`)
        .set('Authorization', `Bearer ${validAccessToken}`);
      expect(delRes.status).toBe(200);
    });

    it('CRUD /api/v1/holidays and calendar endpoints work end-to-end', async () => {
      const holidayDto = {
        id: holidayId,
        organizationId: orgId,
        name: 'Founder Day',
        date: now,
        holidayType: 'NATIONAL',
        isOptional: false,
        description: 'Annual celebration',
        createdAt: now,
        updatedAt: now,
      };

      jest
        .spyOn(holidaysService, 'createHoliday')
        .mockResolvedValueOnce(holidayDto);
      const createRes = await request(app)
        .post('/api/v1/holidays')
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({
          name: 'Founder Day',
          date: '2026-06-17',
          holidayType: 'NATIONAL',
        });
      expect(createRes.status).toBe(201);

      jest.spyOn(holidaysService, 'listHolidays').mockResolvedValueOnce({
        items: [holidayDto],
        pagination: { page: 1, limit: 20, total: 1, totalPages: 1 },
      });
      const listRes = await request(app)
        .get('/api/v1/holidays?year=2026')
        .set('Authorization', `Bearer ${validAccessToken}`);
      expect(listRes.status).toBe(200);

      jest
        .spyOn(holidaysService, 'getHolidayCalendar')
        .mockResolvedValueOnce({
          organizationId: orgId,
          year: 2026,
          totalHolidays: 1,
          mandatoryCount: 1,
          optionalCount: 0,
          months: [{ month: 6, monthName: 'June', holidays: [holidayDto] }],
        });
      const calRes = await request(app)
        .get('/api/v1/holidays/calendar?year=2026')
        .set('Authorization', `Bearer ${validAccessToken}`);
      expect(calRes.status).toBe(200);

      jest
        .spyOn(holidaysService, 'getHolidayById')
        .mockResolvedValueOnce(holidayDto);
      const getRes = await request(app)
        .get(`/api/v1/holidays/${holidayId}`)
        .set('Authorization', `Bearer ${validAccessToken}`);
      expect(getRes.status).toBe(200);

      jest.spyOn(holidaysService, 'updateHoliday').mockResolvedValueOnce({
        ...holidayDto,
        isOptional: true,
      });
      const patchRes = await request(app)
        .patch(`/api/v1/holidays/${holidayId}`)
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({ isOptional: true });
      expect(patchRes.status).toBe(200);

      jest
        .spyOn(holidaysService, 'deleteHoliday')
        .mockResolvedValueOnce({ deleted: true });
      const delRes = await request(app)
        .delete(`/api/v1/holidays/${holidayId}`)
        .set('Authorization', `Bearer ${validAccessToken}`);
      expect(delRes.status).toBe(200);
    });

    it('/api/v1/attendance check-in, check-out, me, timeline, list, and regularize work end-to-end', async () => {
      const logDto = {
        id: attendanceId,
        organizationId: orgId,
        employeeId: empId,
        shiftId,
        attendanceDate: now,
        checkInAt: now,
        checkOutAt: now,
        workMinutes: 540,
        overtimeMinutes: 0,
        lateMinutes: 0,
        status: 'PRESENT',
        ipAddress: '127.0.0.1',
        notes: null,
        regularized: false,
        regularizedBy: null,
        regularizedAt: null,
        employee: {
          id: empId,
          employeeCode: 'EMP-000001',
          firstName: 'Ada',
          lastName: 'Lovelace',
        },
        shift: {
          id: shiftId,
          name: 'General Shift',
          startTime: '09:00',
          endTime: '18:00',
        },
        createdAt: now,
        updatedAt: now,
      };

      jest.spyOn(attendanceService, 'checkIn').mockResolvedValueOnce(logDto);
      const checkInRes = await request(app)
        .post('/api/v1/attendance/check-in')
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({ notes: 'Morning check-in' });
      expect(checkInRes.status).toBe(201);

      jest.spyOn(attendanceService, 'checkOut').mockResolvedValueOnce(logDto);
      const checkOutRes = await request(app)
        .post('/api/v1/attendance/check-out')
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({ notes: 'Done for the day' });
      expect(checkOutRes.status).toBe(200);

      jest.spyOn(attendanceService, 'getMyAttendance').mockResolvedValueOnce({
        items: [logDto],
        pagination: { page: 1, limit: 20, total: 1, totalPages: 1 },
      });
      const myRes = await request(app)
        .get('/api/v1/attendance/me')
        .set('Authorization', `Bearer ${validAccessToken}`);
      expect(myRes.status).toBe(200);

      jest
        .spyOn(attendanceService, 'getEmployeeAttendanceTimeline')
        .mockResolvedValueOnce({
          employeeId: empId,
          employeeCode: 'EMP-000001',
          startDate: '2026-06-15',
          endDate: '2026-06-21',
          summary: {
            totalDays: 7,
            presentDays: 5,
            lateDays: 0,
            halfDays: 0,
            absentDays: 0,
            onLeaveDays: 0,
            holidays: 0,
            weekOffs: 2,
            totalWorkMinutes: 2700,
            totalOvertimeMinutes: 0,
            totalLateMinutes: 0,
          },
          timeline: [],
        });
      const timelineRes = await request(app)
        .get(
          `/api/v1/attendance/timeline/${empId}?startDate=2026-06-15&endDate=2026-06-21`
        )
        .set('Authorization', `Bearer ${validAccessToken}`);
      expect(timelineRes.status).toBe(200);

      jest.spyOn(attendanceService, 'listAttendance').mockResolvedValueOnce({
        items: [logDto],
        pagination: { page: 1, limit: 20, total: 1, totalPages: 1 },
      });
      const orgRes = await request(app)
        .get('/api/v1/attendance')
        .set('Authorization', `Bearer ${validAccessToken}`);
      expect(orgRes.status).toBe(200);

      jest
        .spyOn(attendanceService, 'regularizeAttendance')
        .mockResolvedValueOnce(logDto);
      const regRes = await request(app)
        .patch(`/api/v1/attendance/${attendanceId}/regularize`)
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({
          checkInAt: '2026-06-15T09:00:00.000Z',
          checkOutAt: '2026-06-15T18:00:00.000Z',
          status: 'PRESENT',
          notes: 'Regularized by HR manager',
        });
      expect(regRes.status).toBe(200);
    });

    it('/api/v1/leaves types, balances, request, approve, reject, cancel, calendar, and history work end-to-end', async () => {
      const leaveTypeDto = {
        id: leaveTypeId,
        organizationId: orgId,
        name: 'Annual Privilege Leave',
        code: 'PL',
        description: 'Paid leave',
        annualQuota: 18,
        isPaid: true,
        carryForwardAllowed: true,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      };

      const balanceDto = {
        id: 'bal-1',
        organizationId: orgId,
        employeeId: empId,
        leaveTypeId,
        year: 2026,
        allocatedDays: 18,
        usedDays: 2,
        pendingDays: 0,
        availableDays: 16,
        leaveType: {
          id: leaveTypeId,
          name: 'Annual Privilege Leave',
          code: 'PL',
          isPaid: true,
        },
        createdAt: now,
        updatedAt: now,
      };

      const balanceSummaryDto = {
        employeeId: empId,
        year: 2026,
        totalAllocatedDays: 18,
        totalUsedDays: 2,
        totalPendingDays: 0,
        totalAvailableDays: 16,
        balances: [balanceDto],
      };

      const leaveReqDto = {
        id: leaveRequestId,
        organizationId: orgId,
        employeeId: empId,
        leaveTypeId,
        managerId: null,
        startDate: now,
        endDate: now,
        totalDays: 2,
        reason: 'Personal work',
        status: 'PENDING',
        approvedById: null,
        reviewComment: null,
        reviewedAt: null,
        employee: {
          id: empId,
          employeeCode: 'EMP-000001',
          firstName: 'Ada',
          lastName: 'Lovelace',
        },
        leaveType: {
          id: leaveTypeId,
          name: 'Annual Privilege Leave',
          code: 'PL',
        },
        manager: null,
        createdAt: now,
        updatedAt: now,
      };

      jest
        .spyOn(leavesService, 'listLeaveTypes')
        .mockResolvedValueOnce([leaveTypeDto]);
      const listTypesRes = await request(app)
        .get('/api/v1/leaves/types')
        .set('Authorization', `Bearer ${validAccessToken}`);
      expect(listTypesRes.status).toBe(200);

      jest
        .spyOn(leavesService, 'createLeaveType')
        .mockResolvedValueOnce(leaveTypeDto);
      const createTypeRes = await request(app)
        .post('/api/v1/leaves/types')
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({
          name: 'Annual Privilege Leave',
          code: 'PL',
          annualQuota: 18,
        });
      expect(createTypeRes.status).toBe(201);

      jest
        .spyOn(leavesService, 'updateLeaveType')
        .mockResolvedValueOnce(leaveTypeDto);
      const updateTypeRes = await request(app)
        .patch(`/api/v1/leaves/types/${leaveTypeId}`)
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({ annualQuota: 20 });
      expect(updateTypeRes.status).toBe(200);

      jest
        .spyOn(leavesService, 'deleteLeaveType')
        .mockResolvedValueOnce({ deleted: true });
      const delTypeRes = await request(app)
        .delete(`/api/v1/leaves/types/${leaveTypeId}`)
        .set('Authorization', `Bearer ${validAccessToken}`);
      expect(delTypeRes.status).toBe(200);

      jest
        .spyOn(leavesService, 'allocateLeaveBalance')
        .mockResolvedValueOnce(balanceDto);
      const allocBalRes = await request(app)
        .post('/api/v1/leaves/balances/allocate')
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({
          employeeId: empId,
          leaveTypeId,
          year: 2026,
          allocatedDays: 18,
        });
      expect(allocBalRes.status).toBe(201);

      jest
        .spyOn(leavesService, 'getMyLeaveBalanceSummary')
        .mockResolvedValueOnce(balanceSummaryDto);
      const getMyBalRes = await request(app)
        .get('/api/v1/leaves/balances/me?year=2026')
        .set('Authorization', `Bearer ${validAccessToken}`);
      expect(getMyBalRes.status).toBe(200);

      jest
        .spyOn(leavesService, 'getLeaveBalanceSummary')
        .mockResolvedValueOnce(balanceSummaryDto);
      const getBalRes = await request(app)
        .get(`/api/v1/leaves/balances/${empId}?year=2026`)
        .set('Authorization', `Bearer ${validAccessToken}`);
      expect(getBalRes.status).toBe(200);

      jest
        .spyOn(leavesService, 'getLeaveCalendar')
        .mockResolvedValueOnce({
          organizationId: orgId,
          startDate: '2026-06-01',
          endDate: '2026-06-30',
          totalEntries: 1,
          entries: [],
        });
      const calRes = await request(app)
        .get('/api/v1/leaves/calendar?startDate=2026-06-01&endDate=2026-06-30')
        .set('Authorization', `Bearer ${validAccessToken}`);
      expect(calRes.status).toBe(200);

      jest
        .spyOn(leavesService, 'getEmployeeLeaveHistory')
        .mockResolvedValueOnce({
          items: [leaveReqDto],
          pagination: { page: 1, limit: 20, total: 1, totalPages: 1 },
        });
      const histRes = await request(app)
        .get(`/api/v1/leaves/history/${empId}`)
        .set('Authorization', `Bearer ${validAccessToken}`);
      expect(histRes.status).toBe(200);

      jest.spyOn(leavesService, 'requestLeave').mockResolvedValueOnce(leaveReqDto);
      const reqLeaveRes = await request(app)
        .post('/api/v1/leaves')
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({
          leaveTypeId,
          startDate: '2026-06-18',
          endDate: '2026-06-19',
          reason: 'Personal trip',
        });
      expect(reqLeaveRes.status).toBe(201);

      jest
        .spyOn(leavesService, 'listLeaveRequests')
        .mockResolvedValueOnce({
          items: [leaveReqDto],
          pagination: { page: 1, limit: 20, total: 1, totalPages: 1 },
        });
      const listLeavesRes = await request(app)
        .get('/api/v1/leaves')
        .set('Authorization', `Bearer ${validAccessToken}`);
      expect(listLeavesRes.status).toBe(200);

      jest
        .spyOn(leavesService, 'getLeaveRequestById')
        .mockResolvedValueOnce(leaveReqDto);
      const getLeaveRes = await request(app)
        .get(`/api/v1/leaves/${leaveRequestId}`)
        .set('Authorization', `Bearer ${validAccessToken}`);
      expect(getLeaveRes.status).toBe(200);

      jest.spyOn(leavesService, 'approveLeave').mockResolvedValueOnce({
        ...leaveReqDto,
        status: 'APPROVED',
      });
      const approveRes = await request(app)
        .patch(`/api/v1/leaves/${leaveRequestId}/approve`)
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({ reviewComment: 'Approved' });
      expect(approveRes.status).toBe(200);

      jest.spyOn(leavesService, 'rejectLeave').mockResolvedValueOnce({
        ...leaveReqDto,
        status: 'REJECTED',
      });
      const rejectRes = await request(app)
        .patch(`/api/v1/leaves/${leaveRequestId}/reject`)
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({ reviewComment: 'Insufficient coverage' });
      expect(rejectRes.status).toBe(200);

      jest.spyOn(leavesService, 'cancelLeave').mockResolvedValueOnce({
        ...leaveReqDto,
        status: 'CANCELLED',
      });
      const cancelRes = await request(app)
        .patch(`/api/v1/leaves/${leaveRequestId}/cancel`)
        .set('Authorization', `Bearer ${validAccessToken}`)
        .send({ reviewComment: 'Cancelled' });
      expect(cancelRes.status).toBe(200);
    });
  });
});



