import request from 'supertest';
import { app } from '../../src/app';
import { prisma } from '../../src/config/database';
import { jwtService } from '../../src/core/auth/jwt.service';
import { ALL_PERMISSIONS, SystemRole } from '../../src/core/rbac/rbac.constants';
import { auditService } from '../../src/modules/audit/audit.service';
import { featuresService } from '../../src/modules/features/features.service';
import { coursesService } from '../../src/modules/courses/courses.service';
import { enrollmentsService } from '../../src/modules/enrollments/enrollments.service';
import { learningPathsService } from '../../src/modules/learning-paths/learning-paths.service';
import { certificationsService } from '../../src/modules/certifications/certifications.service';
import { trainingEventsService } from '../../src/modules/training-events/training-events.service';
import { skillsIntelligenceService } from '../../src/modules/skills-intelligence/skills-intelligence.service';
import { leadershipDevelopmentService } from '../../src/modules/leadership-development/leadership-development.service';
import { learningAnalyticsService } from '../../src/modules/learning-analytics/learning-analytics.service';

describe('Sprint 8: Learning & Development Suite Integration Tests (Supertest)', () => {
  const orgId = '11111111-1111-4111-8111-111111111111';
  const userId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
  const sessionId = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
  const restrictedSessionId = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';

  const courseId = '22222222-2222-4222-8222-222222222222';
  const categoryId = '33333333-3333-4333-8333-333333333333';
  const employeeId = '44444444-4444-4444-8444-444444444444';
  const enrollmentId = '55555555-5555-4555-8555-555555555555';
  const pathId = '66666666-6666-4666-8666-666666666666';
  const certId = '77777777-7777-4777-8777-777777777777';
  const eventId = '88888888-8888-4888-8888-888888888888';
  const programId = '99999999-9999-4999-8999-999999999999';
  const assessmentId = 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee';

  let ownerToken: string;
  let restrictedToken: string;

  beforeEach(() => {
    ownerToken = jwtService.generateAccessToken({
      sub: userId,
      orgId,
      email: 'chief-learning-officer@nexus-ai.io',
      sessionId,
      roles: [SystemRole.ORGANIZATION_OWNER],
      permissions: ALL_PERMISSIONS.map((p) => p.name),
    });

    restrictedToken = jwtService.generateAccessToken({
      sub: userId,
      orgId,
      email: 'junior-dev@nexus-ai.io',
      sessionId: restrictedSessionId,
      roles: [SystemRole.EMPLOYEE],
      permissions: ['course.read'],
    });

    (jest.spyOn(prisma.userSession, 'findUnique') as any).mockImplementation((args: any) => {
      const isRestricted = args.where.id === restrictedSessionId;
      const rolePerms = isRestricted
        ? [{ permission: { name: 'course.read' } }]
        : ALL_PERMISSIONS.map((p) => ({ permission: { name: p.name } }));

      return Promise.resolve({
        id: args.where.id,
        userId,
        organizationId: orgId,
        refreshTokenHash: 'hash',
        tokenFamily: 'fam-learning',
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
          email: 'admin@nexus-ai.io',
          status: 'ACTIVE',
          organization: {
            id: orgId,
            name: 'NEXUS Learning Enterprise',
            slug: 'nexus-learning',
            isActive: true,
          },
          userRoles: [
            {
              role: {
                id: 'role-admin',
                name: isRestricted ? SystemRole.EMPLOYEE : SystemRole.ORGANIZATION_OWNER,
                rolePermissions: rolePerms,
              },
            },
          ],
        },
      });
    });

    (jest.spyOn(prisma.user, 'findUnique') as any).mockImplementation((args: any) => {
      if (args.where?.id === userId) {
        return Promise.resolve({
          id: userId,
          organizationId: orgId,
          email: 'test@nexus-ai.io',
          status: 'ACTIVE',
        });
      }
      return Promise.resolve(null);
    });

    jest.spyOn(featuresService, 'isFeatureEnabled').mockResolvedValue(true);
    jest.spyOn(auditService, 'record').mockResolvedValue(null);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  // =========================================================================
  // 1. SECURITY, FEATURE FLAGS & RBAC
  // =========================================================================
  describe('Security, Feature Flags & RBAC Controls', () => {
    it('should return 403 when LEARNING feature flag is disabled', async () => {
      jest.spyOn(featuresService, 'isFeatureEnabled').mockImplementation(async (_orgId, flag) => {
        return flag !== 'LEARNING';
      });

      const res = await request(app)
        .get('/api/v1/courses')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });

    it('should return 403 when user lacks required permission (RBAC)', async () => {
      const res = await request(app)
        .post('/api/v1/courses')
        .set('Authorization', `Bearer ${restrictedToken}`)
        .send({ title: 'Unauthorized Course' });

      expect(res.status).toBe(403);
    });
  });

  // =========================================================================
  // 2. COURSES API
  // =========================================================================
  describe('Courses API (/api/v1/courses)', () => {
    it('GET /api/v1/courses/categories - should list course categories', async () => {
      jest.spyOn(coursesService, 'getCategories').mockResolvedValue([
        { id: categoryId, name: 'Cloud Architecture' } as any,
      ]);

      const res = await request(app)
        .get('/api/v1/courses/categories')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data[0].id).toBe(categoryId);
    });

    it('POST /api/v1/courses/categories - should create category', async () => {
      jest.spyOn(coursesService, 'createCategory').mockResolvedValue({
        id: categoryId,
        name: 'Distributed Systems',
      } as any);

      const res = await request(app)
        .post('/api/v1/courses/categories')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ name: 'Distributed Systems', code: 'CAT-DIST' });

      expect(res.status).toBe(201);
      expect(res.body.data.id).toBe(categoryId);
    });

    it('GET /api/v1/courses - should list courses', async () => {
      jest.spyOn(coursesService, 'listCourses').mockResolvedValue({
        courses: [{ id: courseId, title: 'Prisma Mastery' } as any],
        total: 1,
      });

      const res = await request(app)
        .get('/api/v1/courses')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.courses).toHaveLength(1);
    });

    it('POST /api/v1/courses - should create course', async () => {
      jest.spyOn(coursesService, 'createCourse').mockResolvedValue({
        id: courseId,
        title: 'Prisma Mastery',
        code: 'CS-PRISMA-101',
      } as any);

      const res = await request(app)
        .post('/api/v1/courses')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          title: 'Prisma Mastery',
          code: 'CS-PRISMA-101',
          level: 'ADVANCED',
          format: 'SELF_PACED',
          durationMinutes: 180,
          passingScore: 80,
        });

      expect(res.status).toBe(201);
      expect(res.body.data.id).toBe(courseId);
    });

    it('GET /api/v1/courses/:id - should get course details', async () => {
      jest.spyOn(coursesService, 'getCourseById').mockResolvedValue({
        id: courseId,
        title: 'Prisma Mastery',
        modules: [],
      });

      const res = await request(app)
        .get(`/api/v1/courses/${courseId}`)
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.id).toBe(courseId);
    });

    it('PATCH /api/v1/courses/:id/publish - should publish course', async () => {
      jest.spyOn(coursesService, 'publishCourse').mockResolvedValue({
        id: courseId,
        status: 'PUBLISHED',
      } as any);

      const res = await request(app)
        .patch(`/api/v1/courses/${courseId}/publish`)
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe('PUBLISHED');
    });

    it('POST /api/v1/courses/:id/modules - should add module to course', async () => {
      jest.spyOn(coursesService, 'addModule').mockResolvedValue({
        id: 'mod-1',
        title: 'Module 1: Query Optimization',
      } as any);

      const res = await request(app)
        .post(`/api/v1/courses/${courseId}/modules`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ title: 'Module 1: Query Optimization', orderIndex: 1 });

      expect(res.status).toBe(201);
      expect(res.body.data.id).toBe('mod-1');
    });

    it('POST /api/v1/courses/modules/:moduleId/content - should add content to module', async () => {
      jest.spyOn(coursesService, 'addContent').mockResolvedValue({
        id: 'cnt-1',
        title: 'Index Analysis Video',
        contentType: 'VIDEO',
      } as any);

      const sampleModuleId = '11111111-2222-4333-8444-555555555555';
      const res = await request(app)
        .post(`/api/v1/courses/modules/${sampleModuleId}/content`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          title: 'Index Analysis Video',
          contentType: 'VIDEO',
          contentUrl: 'https://cdn.nexus-ai.io/video1.mp4',
          durationMinutes: 45,
        });

      expect(res.status).toBe(201);
      expect(res.body.data.id).toBe('cnt-1');
    });

    it('POST /api/v1/courses/:id/assessments - should add assessment', async () => {
      jest.spyOn(coursesService, 'addAssessment').mockResolvedValue({
        id: assessmentId,
        title: 'Midterm Exam',
      } as any);

      const res = await request(app)
        .post(`/api/v1/courses/${courseId}/assessments`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          title: 'Midterm Exam',
          passingScore: 75,
          maxAttempts: 3,
        });

      expect(res.status).toBe(201);
      expect(res.body.data.id).toBe(assessmentId);
    });
  });

  // =========================================================================
  // 3. ENROLLMENTS & PROGRESS API
  // =========================================================================
  describe('Enrollments & Progress API (/api/v1/enrollments)', () => {
    it('POST /api/v1/enrollments - should enroll employee', async () => {
      jest.spyOn(enrollmentsService, 'enroll').mockResolvedValue({
        id: enrollmentId,
        courseId,
        employeeId,
        status: 'ENROLLED',
      } as any);

      const res = await request(app)
        .post('/api/v1/enrollments')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ courseId, employeeId });

      expect(res.status).toBe(201);
      expect(res.body.data.id).toBe(enrollmentId);
    });

    it('GET /api/v1/enrollments/my - should get my enrollments', async () => {
      jest.spyOn(enrollmentsService, 'listEnrollments').mockResolvedValue({
        enrollments: [{ id: enrollmentId, courseId }] as any,
        total: 1,
      });

      const res = await request(app)
        .get('/api/v1/enrollments/my')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.enrollments).toHaveLength(1);
    });

    it('GET /api/v1/enrollments/:id - should get enrollment details', async () => {
      jest.spyOn(enrollmentsService, 'getEnrollmentById').mockResolvedValue({
        id: enrollmentId,
        completionPercentage: 50,
      } as any);

      const res = await request(app)
        .get(`/api/v1/enrollments/${enrollmentId}`)
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.id).toBe(enrollmentId);
    });

    it('PATCH /api/v1/enrollments/:id/progress - should update content progress', async () => {
      jest.spyOn(enrollmentsService, 'updateProgress').mockResolvedValue({
        progress: { id: 'prg-1', status: 'COMPLETED' } as any,
        enrollment: { id: enrollmentId, progressPercentage: 100 } as any,
      });

      const sampleContentId = '22222222-3333-4444-8555-666666666666';
      const res = await request(app)
        .patch(`/api/v1/enrollments/${enrollmentId}/progress`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          contentId: sampleContentId,
          status: 'COMPLETED',
          timeSpentMinutes: 30,
        });

      expect(res.status).toBe(200);
      expect(res.body.data.enrollment.progressPercentage).toBe(100);
    });

    it('POST /api/v1/enrollments/:id/assessments/:assessmentId/submit - should submit attempt', async () => {
      jest.spyOn(enrollmentsService, 'submitAssessmentAttempt').mockResolvedValue({
        id: 'att-1',
        score: 95,
        passed: true,
      } as any);

      const sampleQuestionId = '33333333-4444-4555-8666-777777777777';
      const res = await request(app)
        .post(`/api/v1/enrollments/${enrollmentId}/assessments/${assessmentId}/submit`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          answers: [{ questionId: sampleQuestionId, candidateAnswer: 'B' }],
        });

      expect(res.status).toBe(201);
      expect(res.body.data.score).toBe(95);
      expect(res.body.data.passed).toBe(true);
    });
  });

  // =========================================================================
  // 4. LEARNING PATHS API
  // =========================================================================
  describe('Learning Paths API (/api/v1/learning-paths)', () => {
    it('POST /api/v1/learning-paths - should create learning path', async () => {
      jest.spyOn(learningPathsService, 'createPath').mockResolvedValue({
        id: pathId,
        title: 'Cloud Architect Path',
      } as any);

      const res = await request(app)
        .post('/api/v1/learning-paths')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ title: 'Cloud Architect Path', level: 'ADVANCED' });

      expect(res.status).toBe(201);
      expect(res.body.data.id).toBe(pathId);
    });

    it('POST /api/v1/learning-paths/:id/steps - should add step', async () => {
      jest.spyOn(learningPathsService, 'addStep').mockResolvedValue({
        id: 'step-1',
        stepOrder: 1,
      } as any);

      const res = await request(app)
        .post(`/api/v1/learning-paths/${pathId}/steps`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ courseId, stepOrder: 1 });

      expect(res.status).toBe(201);
      expect(res.body.data.stepOrder).toBe(1);
    });

    it('POST /api/v1/learning-paths/:id/enroll - should enroll in learning path', async () => {
      jest.spyOn(learningPathsService, 'enroll').mockResolvedValue({
        id: 'lpe-1',
        learningPathId: pathId,
      } as any);

      const res = await request(app)
        .post(`/api/v1/learning-paths/${pathId}/enroll`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ employeeId });

      expect(res.status).toBe(201);
      expect(res.body.data.id).toBe('lpe-1');
    });
  });

  // =========================================================================
  // 5. CERTIFICATIONS API
  // =========================================================================
  describe('Certifications API (/api/v1/certifications)', () => {
    it('POST /api/v1/certifications - should create certification', async () => {
      jest.spyOn(certificationsService, 'createCertification').mockResolvedValue({
        id: certId,
        name: 'Kubernetes Administrator',
      } as any);

      const res = await request(app)
        .post('/api/v1/certifications')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ name: 'Kubernetes Administrator', validityMonths: 36 });

      expect(res.status).toBe(201);
      expect(res.body.data.id).toBe(certId);
    });

    it('POST /api/v1/certifications/issue - should issue certificate', async () => {
      jest.spyOn(certificationsService, 'issueCertification').mockResolvedValue({
        id: 'ec-1',
        certificateNumber: 'NX-CERT-2026-9999',
      } as any);

      const res = await request(app)
        .post('/api/v1/certifications/issue')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ certificationId: certId, employeeId });

      expect(res.status).toBe(201);
      expect(res.body.data.certificateNumber).toBe('NX-CERT-2026-9999');
    });

    it('GET /api/v1/certifications/verify/:certificateNumber - should verify certificate', async () => {
      jest.spyOn(certificationsService, 'verifyCertificate').mockResolvedValue({
        certificateNumber: 'NX-CERT-2026-9999',
        isValid: true,
        status: 'ACTIVE',
      });

      const res = await request(app)
        .get('/api/v1/certifications/verify/NX-CERT-2026-9999');

      expect(res.status).toBe(200);
      expect(res.body.data.isValid).toBe(true);
    });

    it('POST /api/v1/certifications/:id/renew - should renew certification', async () => {
      jest.spyOn(certificationsService, 'renewCertification').mockResolvedValue({
        id: 'ec-1',
        status: 'ACTIVE',
      } as any);

      const res = await request(app)
        .post(`/api/v1/certifications/${certId}/renew`)
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe('ACTIVE');
    });
  });

  // =========================================================================
  // 6. TRAINING EVENTS API
  // =========================================================================
  describe('Training Events API (/api/v1/training-events)', () => {
    it('POST /api/v1/training-events - should create event', async () => {
      const startTime = new Date(Date.now() + 3600000).toISOString();
      const endTime = new Date(Date.now() + 7200000).toISOString();

      jest.spyOn(trainingEventsService, 'createEvent').mockResolvedValue({
        id: eventId,
        title: 'Distributed Systems Summit',
      } as any);

      const res = await request(app)
        .post('/api/v1/training-events')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          title: 'Distributed Systems Summit',
          startTime,
          endTime,
          capacity: 50,
        });

      expect(res.status).toBe(201);
      expect(res.body.data.id).toBe(eventId);
    });

    it('GET /api/v1/training-events/calendar - should get calendar', async () => {
      jest.spyOn(trainingEventsService, 'getCalendar').mockResolvedValue([
        { id: eventId, title: 'Distributed Systems Summit' } as any,
      ]);

      const res = await request(app)
        .get('/api/v1/training-events/calendar?month=10&year=2026')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
    });

    it('POST /api/v1/training-events/:id/register - should register employee', async () => {
      jest.spyOn(trainingEventsService, 'registerEmployee').mockResolvedValue({
        id: 'att-1',
        eventId,
      } as any);

      const res = await request(app)
        .post(`/api/v1/training-events/${eventId}/register`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ employeeId });

      expect(res.status).toBe(201);
      expect(res.body.data.id).toBe('att-1');
    });

    it('POST /api/v1/training-events/:id/attendance - should record attendance', async () => {
      jest.spyOn(trainingEventsService, 'recordAttendance').mockResolvedValue({
        id: 'att-1',
        status: 'ATTENDED',
      } as any);

      const res = await request(app)
        .post(`/api/v1/training-events/${eventId}/attendance`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          employeeId,
          status: 'ATTENDED',
          feedbackRating: 5,
        });

      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe('ATTENDED');
    });
  });

  // =========================================================================
  // 7. SKILLS INTELLIGENCE API
  // =========================================================================
  describe('Skills Intelligence API (/api/v1/skills-intelligence)', () => {
    it('POST /api/v1/skills-intelligence/gap-analysis - should evaluate skill gap', async () => {
      jest.spyOn(skillsIntelligenceService, 'evaluateSkillGap').mockResolvedValue({
        overallGapScore: 25.0,
        criticalGapsCount: 1,
        readinessLevel: 'READY_IN_1_YEAR',
        items: [],
      } as any);

      const res = await request(app)
        .post('/api/v1/skills-intelligence/gap-analysis')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          employeeId,
          benchmarks: [{ skillName: 'Kubernetes', requiredLevel: 'ADVANCED' }],
        });

      expect(res.status).toBe(201);
      expect(res.body.data.overallGapScore).toBe(25.0);
    });

    it('GET /api/v1/skills-intelligence/profiles/:employeeId - should get profile', async () => {
      jest.spyOn(skillsIntelligenceService, 'getSkillGapProfile').mockResolvedValue({
        employeeId,
        overallGapScore: 25.0,
      });

      const res = await request(app)
        .get(`/api/v1/skills-intelligence/profiles/${employeeId}`)
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.overallGapScore).toBe(25.0);
    });

    it('GET /api/v1/skills-intelligence/recommendations/:employeeId - should get recommendations', async () => {
      jest.spyOn(skillsIntelligenceService, 'getRecommendations').mockResolvedValue([
        { courseId, reason: 'Skill gap bridge', score: 95 } as any,
      ]);

      const res = await request(app)
        .get(`/api/v1/skills-intelligence/recommendations/${employeeId}`)
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
    });

    it('GET /api/v1/skills-intelligence/promotion-readiness/:employeeId - should evaluate promotion readiness', async () => {
      jest.spyOn(skillsIntelligenceService, 'evaluatePromotionReadiness').mockResolvedValue({
        overallScore: 88,
        courseReadinessPct: 90,
        certificationReadinessPct: 85,
        skillProficiencyPct: 88,
        performanceReadinessPct: 90,
        readinessLevel: 'READY_NOW',
        recommendationSummary: 'Recommended for promotion',
        isEligibleForPromotion: true,
      });

      const res = await request(app)
        .get(`/api/v1/skills-intelligence/promotion-readiness/${employeeId}`)
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.overallScore).toBe(88);
      expect(res.body.data.readinessLevel).toBe('READY_NOW');
    });
  });

  // =========================================================================
  // 8. LEADERSHIP DEVELOPMENT API
  // =========================================================================
  describe('Leadership Development API (/api/v1/leadership-development)', () => {
    it('POST /api/v1/leadership-development/programs - should create program', async () => {
      jest.spyOn(leadershipDevelopmentService, 'createProgram').mockResolvedValue({
        id: programId,
        title: 'Executive Fellows Program',
      } as any);

      const res = await request(app)
        .post('/api/v1/leadership-development/programs')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          title: 'Executive Fellows Program',
          cohortName: '2026-Batch-1',
          startDate: '2026-01-01T00:00:00.000Z',
          endDate: '2026-06-30T00:00:00.000Z',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.id).toBe(programId);
    });

    it('POST /api/v1/leadership-development/programs/:id/enroll - should enroll participant', async () => {
      jest.spyOn(leadershipDevelopmentService, 'enrollParticipant').mockResolvedValue({
        id: 'part-1',
        programId,
      } as any);

      const res = await request(app)
        .post(`/api/v1/leadership-development/programs/${programId}/enroll`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ employeeId });

      expect(res.status).toBe(201);
      expect(res.body.data.id).toBe('part-1');
    });

    it('POST /api/v1/leadership-development/profiles - should save leadership profile', async () => {
      jest.spyOn(leadershipDevelopmentService, 'saveProfile').mockResolvedValue({
        id: 'lp-1',
        employeeId,
      } as any);

      const res = await request(app)
        .post('/api/v1/leadership-development/profiles')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          employeeId,
          targetRole: 'VP of Platform Engineering',
        });

      expect(res.status).toBe(200);
      expect(res.body.data.id).toBe('lp-1');
    });

    it('POST /api/v1/leadership-development/evaluate/:employeeId - should evaluate leadership readiness', async () => {
      jest.spyOn(leadershipDevelopmentService, 'evaluateReadiness').mockResolvedValue({
        readinessScore: 86.5,
        competencyAverage: 86.0,
        programMilestoneScore: 85.0,
        tenureScore: 90.0,
        retentionConfidenceScore: 85.0,
        readinessLevel: 'READY_NOW',
        flightRisk: 'LOW',
        strengths: ['Execution', 'Strategy'],
        developmentAreas: ['Mentorship'],
      });

      const res = await request(app)
        .post(`/api/v1/leadership-development/evaluate/${employeeId}`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({
          strategicThinking: 90,
          peopleManagement: 85,
          conflictResolution: 85,
          deliveryExecution: 90,
          executiveCommunication: 80,
        });

      expect(res.status).toBe(200);
      expect(res.body.data.readinessScore).toBe(86.5);
      expect(res.body.data.readinessLevel).toBe('READY_NOW');
    });
  });

  // =========================================================================
  // 9. LEARNING ANALYTICS API
  // =========================================================================
  describe('Learning Analytics API (/api/v1/learning-analytics)', () => {
    it('GET /api/v1/learning-analytics/summary - should get summary', async () => {
      jest.spyOn(learningAnalyticsService, 'getSummary').mockResolvedValue({
        totalCourses: 50,
        publishedCourses: 45,
        totalEnrollments: 200,
        completedEnrollments: 170,
        courseCompletionRate: 85.0,
        totalCertificationsIssued: 50,
        activeCertificationsRate: 90.0,
        totalTrainingHours: 1250,
        avgTrainingHoursPerEmployee: 25.0,
        learningAdoptionRate: 80.0,
        skillGrowthIndex: 75.0,
        leadershipReadinessIndex: 78.5,
        complianceRate: 96.0,
        auditRiskLevel: 'LOW_RISK',
      });

      const res = await request(app)
        .get('/api/v1/learning-analytics/summary')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.totalCourses).toBe(50);
      expect(res.body.data.courseCompletionRate).toBe(85.0);
    });

    it('GET /api/v1/learning-analytics/compliance-audit - should get compliance audit', async () => {
      jest.spyOn(learningAnalyticsService, 'getComplianceAudit').mockResolvedValue({
        overallComplianceRate: 95.0,
        auditRiskLevel: 'LOW_RISK',
        totalMandatoryAssigned: 100,
        totalCompleted: 95,
        totalOverdue: 5,
        totalExpiringSoon: 2,
        departmentSummaries: [],
        overdueEmployees: [],
      });

      const res = await request(app)
        .get('/api/v1/learning-analytics/compliance-audit')
        .set('Authorization', `Bearer ${ownerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.overallComplianceRate).toBe(95.0);
      expect(res.body.data.auditRiskLevel).toBe('LOW_RISK');
    });
  });
});
