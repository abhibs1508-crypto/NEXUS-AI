import { prisma } from '../../src/config/database';
import { auditService } from '../../src/modules/audit/audit.service';
import { coursesRepository } from '../../src/modules/courses/courses.repository';
import { CoursesService } from '../../src/modules/courses/courses.service';
import { enrollmentsRepository } from '../../src/modules/enrollments/enrollments.repository';
import { EnrollmentsService } from '../../src/modules/enrollments/enrollments.service';
import { learningPathsRepository } from '../../src/modules/learning-paths/learning-paths.repository';
import { LearningPathsService } from '../../src/modules/learning-paths/learning-paths.service';
import { certificationsRepository } from '../../src/modules/certifications/certifications.repository';
import { CertificationsService } from '../../src/modules/certifications/certifications.service';
import { trainingEventsRepository } from '../../src/modules/training-events/training-events.repository';
import { TrainingEventsService } from '../../src/modules/training-events/training-events.service';
import { skillsIntelligenceRepository } from '../../src/modules/skills-intelligence/skills-intelligence.repository';
import { SkillsIntelligenceService } from '../../src/modules/skills-intelligence/skills-intelligence.service';
import { leadershipDevelopmentRepository } from '../../src/modules/leadership-development/leadership-development.repository';
import { LeadershipDevelopmentService } from '../../src/modules/leadership-development/leadership-development.service';
import { LearningAnalyticsService } from '../../src/modules/learning-analytics/learning-analytics.service';
import { AppError } from '../../src/core/exceptions/app-error';

describe('Sprint 8: Learning & Development Suite Services Unit Tests', () => {
  const orgId = 'org-sprint8-uuid';
  const actorUserId = 'user-sprint8-uuid';
  const courseId = 'course-sprint8-uuid';
  const categoryId = 'cat-sprint8-uuid';
  const employeeId = 'emp-sprint8-uuid';
  const enrollmentId = 'enroll-sprint8-uuid';
  const certId = 'cert-sprint8-uuid';
  const eventId = 'event-sprint8-uuid';
  const pathId = 'path-sprint8-uuid';
  const programId = 'prog-sprint8-uuid';

  beforeEach(() => {
    jest.spyOn(auditService, 'record').mockResolvedValue(null);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  // 1. COURSES SERVICE
  describe('CoursesService', () => {
    const service = new CoursesService();

    it('should create course category and list categories', async () => {
      jest.spyOn(coursesRepository, 'createCategory').mockResolvedValue({
        id: categoryId,
        organizationId: orgId,
        name: 'Distributed Systems',
      } as any);
      jest.spyOn(coursesRepository, 'findCategories').mockResolvedValue([
        { id: categoryId, name: 'Distributed Systems' } as any,
      ]);

      const cat = await service.createCategory(orgId, { name: 'Distributed Systems' }, actorUserId);
      expect(cat.id).toBe(categoryId);

      const list = await service.getCategories(orgId);
      expect(list).toHaveLength(1);
    });

    it('should create course and check for duplicate code conflict', async () => {
      jest.spyOn(coursesRepository, 'findCourseByCode').mockResolvedValueOnce({ id: 'existing' } as any);

      await expect(
        service.createCourse(orgId, { title: 'Cloud', code: 'CLOUD-101' }, actorUserId)
      ).rejects.toThrow(AppError);

      jest.spyOn(coursesRepository, 'findCourseByCode').mockResolvedValueOnce(null);
      jest.spyOn(coursesRepository, 'createCourse').mockResolvedValue({
        id: courseId,
        title: 'Cloud',
        code: 'CLOUD-101',
      } as any);

      const created = await service.createCourse(orgId, { title: 'Cloud', code: 'CLOUD-101' }, actorUserId);
      expect(created.id).toBe(courseId);
    });

    it('should get course by ID or throw if not found', async () => {
      jest.spyOn(coursesRepository, 'findCourseById').mockResolvedValueOnce(null);
      await expect(service.getCourseById(orgId, courseId)).rejects.toThrow(AppError);

      jest.spyOn(coursesRepository, 'findCourseById').mockResolvedValueOnce({ id: courseId, title: 'Cloud' } as any);
      const found = await service.getCourseById(orgId, courseId);
      expect(found.id).toBe(courseId);
    });

    it('should update and publish a course', async () => {
      jest.spyOn(coursesRepository, 'findCourseById').mockResolvedValue({ id: courseId } as any);
      jest.spyOn(coursesRepository, 'updateCourse').mockResolvedValue({ id: courseId, status: 'PUBLISHED' } as any);

      const published = await service.publishCourse(orgId, courseId, actorUserId);
      expect(published.status).toBe('PUBLISHED');
    });

    it('should add module, content and assessment to course', async () => {
      jest.spyOn(coursesRepository, 'findCourseById').mockResolvedValue({ id: courseId } as any);
      jest.spyOn(coursesRepository, 'addModule').mockResolvedValue({ id: 'mod-1', title: 'Module 1' } as any);
      jest.spyOn(coursesRepository, 'addContent').mockResolvedValue({ id: 'cnt-1', title: 'Content 1' } as any);
      jest.spyOn(coursesRepository, 'addAssessment').mockResolvedValue({ id: 'ass-1', title: 'Quiz 1' } as any);

      const mod = await service.addModule(orgId, courseId, { title: 'Module 1' }, actorUserId);
      expect(mod.id).toBe('mod-1');

      const cnt = await service.addContent(orgId, 'mod-1', { title: 'Content 1', contentType: 'VIDEO' as any }, actorUserId);
      expect(cnt.id).toBe('cnt-1');

      const ass = await service.addAssessment(orgId, courseId, { title: 'Quiz 1', passingScore: 80 }, actorUserId);
      expect(ass.id).toBe('ass-1');
    });

    it('should list courses and delete course', async () => {
      jest.spyOn(coursesRepository, 'listCourses').mockResolvedValue({ courses: [{ id: courseId } as any], total: 1 });
      const list = await service.listCourses(orgId, { page: 1, limit: 10 });
      expect(list.total).toBe(1);

      jest.spyOn(coursesRepository, 'findCourseById').mockResolvedValueOnce({ id: courseId } as any);
      jest.spyOn(coursesRepository, 'deleteCourse').mockResolvedValueOnce({ id: courseId } as any);
      const del = await service.deleteCourse(orgId, courseId, actorUserId);
      expect(del.id).toBe(courseId);

      jest.spyOn(coursesRepository, 'findCourseById').mockResolvedValueOnce(null);
      await expect(service.deleteCourse(orgId, 'not-found', actorUserId)).rejects.toThrow(AppError);
    });

    it('should handle course update and not found checks', async () => {
      jest.spyOn(coursesRepository, 'findCourseById').mockResolvedValueOnce(null);
      await expect(service.updateCourse(orgId, 'not-found', { title: 'X' }, actorUserId)).rejects.toThrow(AppError);

      jest.spyOn(coursesRepository, 'findCourseById').mockResolvedValueOnce({ id: courseId } as any);
      jest.spyOn(coursesRepository, 'updateCourse').mockResolvedValueOnce({ id: courseId, title: 'Updated' } as any);
      const upd = await service.updateCourse(orgId, courseId, { title: 'Updated' }, actorUserId);
      expect(upd.title).toBe('Updated');

      jest.spyOn(coursesRepository, 'findCourseById').mockResolvedValueOnce(null);
      await expect(service.publishCourse(orgId, 'not-found', actorUserId)).rejects.toThrow(AppError);

      jest.spyOn(coursesRepository, 'findCourseById').mockResolvedValueOnce(null);
      await expect(service.addModule(orgId, 'not-found', { title: 'Mod' }, actorUserId)).rejects.toThrow(AppError);

      jest.spyOn(coursesRepository, 'findCourseById').mockResolvedValueOnce(null);
      await expect(service.addAssessment(orgId, 'not-found', { title: 'Quiz', passingScore: 80 }, actorUserId)).rejects.toThrow(AppError);
    });
  });

  // 2. ENROLLMENTS SERVICE
  describe('EnrollmentsService', () => {
    const service = new EnrollmentsService();

    it('should enroll employee and throw conflict if already enrolled', async () => {
      jest.spyOn(enrollmentsRepository, 'findEnrollment').mockResolvedValueOnce({ id: 'existing' } as any);
      await expect(service.enroll(orgId, { courseId }, actorUserId, employeeId)).rejects.toThrow(AppError);

      jest.spyOn(enrollmentsRepository, 'findEnrollment').mockResolvedValueOnce(null);
      jest.spyOn(enrollmentsRepository, 'createEnrollment').mockResolvedValue({ id: enrollmentId, courseId, employeeId } as any);

      const enrollment = await service.enroll(orgId, { courseId }, actorUserId, employeeId);
      expect(enrollment.id).toBe(enrollmentId);
    });

    it('should update content progress and complete enrollment if 100%', async () => {
      jest.spyOn(enrollmentsRepository, 'findEnrollmentById').mockResolvedValue({
        id: enrollmentId,
        organizationId: orgId,
        courseId,
        course: {
          modules: [
            {
              id: 'm1',
              contents: [{ id: 'c1' }, { id: 'c2' }],
            },
          ],
        },
      } as any);

      jest.spyOn(enrollmentsRepository, 'updateProgressRecord').mockResolvedValue({ id: 'prg-1' } as any);
      jest.spyOn(prisma.courseProgress, 'count').mockResolvedValue(2);
      jest.spyOn(enrollmentsRepository, 'updateEnrollment').mockResolvedValue({
        id: enrollmentId,
        progressPercentage: 100,
        status: 'COMPLETED',
      } as any);

      const result = await service.updateProgress(
        orgId,
        enrollmentId,
        { contentId: 'c2', status: 'COMPLETED' },
        actorUserId
      );
      expect(result.enrollment.progressPercentage).toBe(100);
    });

    it('should grade assessment attempt correctly and store result', async () => {
      jest.spyOn(enrollmentsRepository, 'findEnrollmentById').mockResolvedValue({
        id: enrollmentId,
        organizationId: orgId,
        courseId,
        employee: { employeeCode: 'EMP-001', user: { firstName: 'Alice', lastName: 'Smith' } },
      } as any);

      jest.spyOn(prisma.courseAssessment, 'findUnique').mockResolvedValue({
        id: 'ass-1',
        maxAttempts: 3,
        passingScore: 75,
        questions: [
          { id: 'q1', correctAnswer: 'A', points: 10 },
          { id: 'q2', correctAnswer: 'B', points: 10 },
        ],
      } as any);

      jest.spyOn(prisma.courseAssessmentAttempt, 'count').mockResolvedValue(0);
      jest.spyOn(enrollmentsRepository, 'recordAssessmentAttempt').mockResolvedValue({
        id: 'att-1',
        score: 100,
        passed: true,
      } as any);
      jest.spyOn(enrollmentsRepository, 'updateEnrollment').mockResolvedValue({
        id: enrollmentId,
        score: 100,
        status: 'COMPLETED',
      } as any);
      jest.spyOn(prisma.certification, 'findFirst').mockResolvedValue(null);

      const attempt = await service.submitAssessmentAttempt(
        orgId,
        enrollmentId,
        'ass-1',
        {
          answers: [
            { questionId: 'q1', candidateAnswer: 'A' },
            { questionId: 'q2', candidateAnswer: 'B' },
          ],
        },
        actorUserId
      );

      expect(attempt.score).toBe(100);
      expect(attempt.passed).toBe(true);
    });

    it('should get enrollment by id and list enrollments with validation', async () => {
      jest.spyOn(enrollmentsRepository, 'findEnrollmentById').mockResolvedValueOnce(null);
      await expect(service.getEnrollmentById(orgId, 'not-found')).rejects.toThrow(AppError);

      jest.spyOn(enrollmentsRepository, 'findEnrollmentById').mockResolvedValueOnce({ id: enrollmentId, organizationId: 'wrong-org' } as any);
      await expect(service.getEnrollmentById(orgId, enrollmentId)).rejects.toThrow(AppError);

      jest.spyOn(enrollmentsRepository, 'findEnrollmentById').mockResolvedValueOnce({ id: enrollmentId, organizationId: orgId } as any);
      const found = await service.getEnrollmentById(orgId, enrollmentId);
      expect(found.id).toBe(enrollmentId);

      jest.spyOn(enrollmentsRepository, 'listEnrollments').mockResolvedValue({ enrollments: [{ id: enrollmentId } as any], total: 1 });
      const list = await service.listEnrollments(orgId, { page: 1, limit: 10 });
      expect(list.total).toBe(1);
    });

    it('should auto-issue certificate if course assessment passes and certificate exists', async () => {
      jest.spyOn(enrollmentsRepository, 'findEnrollmentById').mockResolvedValue({
        id: enrollmentId,
        organizationId: orgId,
        courseId,
        employeeId,
        employee: { employeeCode: 'EMP-001', user: { firstName: 'Alice', lastName: 'Smith' } },
      } as any);

      jest.spyOn(prisma.courseAssessment, 'findUnique').mockResolvedValue({
        id: 'ass-1',
        maxAttempts: 3,
        passingScore: 75,
        questions: [{ id: 'q1', correctAnswer: 'A', points: 10 }],
      } as any);

      jest.spyOn(prisma.courseAssessmentAttempt, 'count').mockResolvedValue(0);
      jest.spyOn(enrollmentsRepository, 'recordAssessmentAttempt').mockResolvedValue({
        id: 'att-1',
        score: 100,
        passed: true,
      } as any);
      jest.spyOn(enrollmentsRepository, 'updateEnrollment').mockResolvedValue({
        id: enrollmentId,
        status: 'COMPLETED',
      } as any);

      jest.spyOn(prisma.certification, 'findFirst').mockResolvedValue({
        id: certId,
        passingScore: 75,
        validityMonths: 24,
      } as any);
      jest.spyOn(prisma.employeeCertification, 'create').mockResolvedValue({ id: 'ec-1' } as any);

      const attempt = await service.submitAssessmentAttempt(
        orgId,
        enrollmentId,
        'ass-1',
        { answers: [{ questionId: 'q1', candidateAnswer: 'A' }] },
        actorUserId
      );
      expect(attempt.passed).toBe(true);
      expect(prisma.employeeCertification.create).toHaveBeenCalled();
    });

    it('should throw error when submitting assessment if enrollment or assessment not found or attempts exceeded', async () => {
      jest.spyOn(enrollmentsRepository, 'findEnrollmentById').mockResolvedValueOnce(null);
      await expect(service.submitAssessmentAttempt(orgId, 'not-found', 'ass-1', { answers: [] }, actorUserId)).rejects.toThrow(AppError);

      jest.spyOn(enrollmentsRepository, 'findEnrollmentById').mockResolvedValueOnce({ id: enrollmentId, organizationId: orgId } as any);
      jest.spyOn(prisma.courseAssessment, 'findUnique').mockResolvedValueOnce(null);
      await expect(service.submitAssessmentAttempt(orgId, enrollmentId, 'not-found', { answers: [] }, actorUserId)).rejects.toThrow(AppError);

      jest.spyOn(enrollmentsRepository, 'findEnrollmentById').mockResolvedValueOnce({ id: enrollmentId, organizationId: orgId } as any);
      jest.spyOn(prisma.courseAssessment, 'findUnique').mockResolvedValueOnce({ id: 'ass-1', maxAttempts: 2 } as any);
      jest.spyOn(prisma.courseAssessmentAttempt, 'count').mockResolvedValueOnce(2);
      await expect(service.submitAssessmentAttempt(orgId, enrollmentId, 'ass-1', { answers: [] }, actorUserId)).rejects.toThrow(AppError);
    });
  });

  // 3. LEARNING PATHS SERVICE
  describe('LearningPathsService', () => {
    const service = new LearningPathsService();

    it('should create learning path and add sequential steps', async () => {
      jest.spyOn(learningPathsRepository, 'createPath').mockResolvedValue({ id: pathId, title: 'Architect' } as any);
      jest.spyOn(learningPathsRepository, 'findPathById').mockResolvedValue({ id: pathId } as any);
      jest.spyOn(learningPathsRepository, 'addStep').mockResolvedValue({ id: 'step-1', stepOrder: 1 } as any);

      const path = await service.createPath(orgId, { title: 'Architect' }, actorUserId);
      expect(path.id).toBe(pathId);

      const step = await service.addStep(orgId, pathId, { courseId, stepOrder: 1 }, actorUserId);
      expect(step.stepOrder).toBe(1);
    });

    it('should enroll employee in learning path', async () => {
      jest.spyOn(learningPathsRepository, 'findPathById').mockResolvedValue({ id: pathId } as any);
      jest.spyOn(learningPathsRepository, 'findEnrollment').mockResolvedValue(null);
      jest.spyOn(learningPathsRepository, 'enroll').mockResolvedValue({ id: 'lpe-1', learningPathId: pathId } as any);

      const enrollment = await service.enroll(orgId, pathId, employeeId, actorUserId);
      expect(enrollment.id).toBe('lpe-1');
    });

    it('should get path by id, update path and list paths', async () => {
      jest.spyOn(learningPathsRepository, 'findPathById').mockResolvedValueOnce(null);
      await expect(service.getPathById(orgId, 'not-found')).rejects.toThrow(AppError);

      jest.spyOn(learningPathsRepository, 'findPathById').mockResolvedValueOnce({ id: pathId, title: 'Lead Arch' } as any);
      const found = await service.getPathById(orgId, pathId);
      expect(found.id).toBe(pathId);

      jest.spyOn(learningPathsRepository, 'findPathById').mockResolvedValueOnce(null);
      await expect(service.updatePath(orgId, 'not-found', { title: 'New' }, actorUserId)).rejects.toThrow(AppError);

      jest.spyOn(learningPathsRepository, 'findPathById').mockResolvedValueOnce({ id: pathId } as any);
      jest.spyOn(learningPathsRepository, 'updatePath').mockResolvedValueOnce({ id: pathId, title: 'Updated' } as any);
      const upd = await service.updatePath(orgId, pathId, { title: 'Updated' }, actorUserId);
      expect(upd.title).toBe('Updated');

      jest.spyOn(learningPathsRepository, 'listPaths').mockResolvedValue({ paths: [{ id: pathId } as any], total: 1 });
      const list = await service.listPaths(orgId, { page: 1, limit: 10 });
      expect(list.total).toBe(1);

      jest.spyOn(learningPathsRepository, 'findPathById').mockResolvedValueOnce(null);
      await expect(service.addStep(orgId, 'not-found', { courseId, stepOrder: 1 }, actorUserId)).rejects.toThrow(AppError);

      jest.spyOn(learningPathsRepository, 'findPathById').mockResolvedValueOnce(null);
      await expect(service.enroll(orgId, 'not-found', employeeId, actorUserId)).rejects.toThrow(AppError);

      jest.spyOn(learningPathsRepository, 'findPathById').mockResolvedValueOnce({ id: pathId } as any);
      jest.spyOn(learningPathsRepository, 'findEnrollment').mockResolvedValueOnce({ id: 'existing' } as any);
      await expect(service.enroll(orgId, pathId, employeeId, actorUserId)).rejects.toThrow(AppError);
    });
  });

  // 4. CERTIFICATIONS SERVICE
  describe('CertificationsService', () => {
    const service = new CertificationsService();

    it('should create certification in catalog and issue certificate to employee', async () => {
      jest.spyOn(certificationsRepository, 'findCertificationByCode').mockResolvedValue(null);
      jest.spyOn(certificationsRepository, 'createCertification').mockResolvedValue({
        id: certId,
        name: 'AWS Solutions Architect',
        validityMonths: 24,
      } as any);

      const cert = await service.createCertification(orgId, { name: 'AWS Solutions Architect' }, actorUserId);
      expect(cert.id).toBe(certId);

      jest.spyOn(certificationsRepository, 'findCertificationById').mockResolvedValue({
        id: certId,
        validityMonths: 24,
      } as any);
      jest.spyOn(prisma.employee, 'findUnique').mockResolvedValue({
        id: employeeId,
        organizationId: orgId,
        employeeCode: 'EMP-001',
      } as any);
      jest.spyOn(certificationsRepository, 'issueEmployeeCertification').mockResolvedValue({
        id: 'ec-1',
        certificateNumber: 'NX-CERT-2026-0001',
        verificationStatus: 'VERIFIED',
      } as any);

      const issued = await service.issueCertification(orgId, { certificationId: certId, employeeId }, actorUserId);
      expect(issued.certificateNumber).toBe('NX-CERT-2026-0001');
    });

    it('should verify certificate authenticity', async () => {
      jest.spyOn(certificationsRepository, 'findByCertificateNumber').mockResolvedValue({
        certificateNumber: 'NX-CERT-2026-0001',
        expiryDate: new Date('2028-10-23'),
        verificationStatus: 'VERIFIED',
        certification: { name: 'AWS SA', issuer: 'INTERNAL' },
        employee: { employeeCode: 'EMP-001', user: { firstName: 'Alice', lastName: 'Smith', email: 'alice@nexus.io' } },
      } as any);

      const verification = await service.verifyCertificate('NX-CERT-2026-0001');
      expect(verification.isValid).toBe(true);
      expect(verification.status).toBe('ACTIVE');
    });

    it('should get certification by id, list certs, get my certs, renew and handle errors', async () => {
      jest.spyOn(certificationsRepository, 'findCertificationById').mockResolvedValueOnce(null);
      await expect(service.getCertificationById(orgId, 'not-found')).rejects.toThrow(AppError);

      jest.spyOn(certificationsRepository, 'findCertificationById').mockResolvedValueOnce({ id: certId } as any);
      const found = await service.getCertificationById(orgId, certId);
      expect(found.id).toBe(certId);

      jest.spyOn(certificationsRepository, 'listCertifications').mockResolvedValue({ certifications: [{ id: certId } as any], total: 1 });
      const list = await service.listCertifications(orgId, { page: 1, limit: 10 });
      expect(list.total).toBe(1);

      jest.spyOn(certificationsRepository, 'findEmployeeCertifications').mockResolvedValue([{ id: 'ec-1' } as any]);
      const myCerts = await service.getMyCertifications(orgId, employeeId);
      expect(myCerts).toHaveLength(1);

      jest.spyOn(certificationsRepository, 'findExpiringCertifications').mockResolvedValue([{ id: 'ec-1' } as any]);
      const expiring = await service.getExpiringSoon(orgId);
      expect(expiring).toHaveLength(1);

      // Issue error checks
      jest.spyOn(certificationsRepository, 'findCertificationById').mockResolvedValueOnce(null);
      await expect(service.issueCertification(orgId, { certificationId: 'not-found', employeeId }, actorUserId)).rejects.toThrow(AppError);

      jest.spyOn(certificationsRepository, 'findCertificationById').mockResolvedValueOnce({ id: certId, validityMonths: 12 } as any);
      jest.spyOn(prisma.employee, 'findUnique').mockResolvedValueOnce(null);
      await expect(service.issueCertification(orgId, { certificationId: certId, employeeId: 'not-found' }, actorUserId)).rejects.toThrow(AppError);

      // Verification error check
      jest.spyOn(certificationsRepository, 'findByCertificateNumber').mockResolvedValueOnce(null);
      await expect(service.verifyCertificate('INVALID-NUM')).rejects.toThrow(AppError);

      // Renew certification
      jest.spyOn(prisma.employeeCertification, 'findUnique').mockResolvedValueOnce(null);
      await expect(service.renewCertification(orgId, 'not-found', actorUserId)).rejects.toThrow(AppError);

      jest.spyOn(prisma.employeeCertification, 'findUnique').mockResolvedValueOnce({
        id: 'ec-1',
        organizationId: orgId,
        certification: { validityMonths: 12 },
        employee: { id: employeeId },
      } as any);
      jest.spyOn(certificationsRepository, 'updateEmployeeCertification').mockResolvedValueOnce({
        id: 'ec-1',
        status: 'ACTIVE',
      } as any);
      const renewed = await service.renewCertification(orgId, 'ec-1', actorUserId);
      expect(renewed.status).toBe('ACTIVE');
    });
  });

  // 5. TRAINING EVENTS SERVICE
  describe('TrainingEventsService', () => {
    const service = new TrainingEventsService();

    it('should create event and register employee with capacity checks', async () => {
      const startTime = new Date(Date.now() + 3600000).toISOString();
      const endTime = new Date(Date.now() + 7200000).toISOString();

      jest.spyOn(trainingEventsRepository, 'createEvent').mockResolvedValue({ id: eventId, title: 'Workshop' } as any);

      const ev = await service.createEvent(orgId, { title: 'Workshop', startTime, endTime }, actorUserId);
      expect(ev.id).toBe(eventId);

      jest.spyOn(trainingEventsRepository, 'findEventById').mockResolvedValue({
        id: eventId,
        capacity: 10,
        enrolledCount: 5,
      } as any);
      jest.spyOn(trainingEventsRepository, 'findAttendance').mockResolvedValue(null);
      jest.spyOn(trainingEventsRepository, 'registerEmployee').mockResolvedValue({ id: 'att-1' } as any);

      const attendance = await service.registerEmployee(orgId, eventId, employeeId, actorUserId);
      expect(attendance.id).toBe('att-1');
    });

    it('should throw error when registering for full event', async () => {
      jest.spyOn(trainingEventsRepository, 'findEventById').mockResolvedValue({
        id: eventId,
        capacity: 5,
        enrolledCount: 5,
      } as any);

      await expect(service.registerEmployee(orgId, eventId, employeeId, actorUserId)).rejects.toThrow(AppError);
    });

    it('should get event by id, update event, list events, record attendance and get calendar', async () => {
      jest.spyOn(trainingEventsRepository, 'findEventById').mockResolvedValueOnce(null);
      await expect(service.getEventById(orgId, 'not-found')).rejects.toThrow(AppError);

      jest.spyOn(trainingEventsRepository, 'findEventById').mockResolvedValueOnce({ id: eventId } as any);
      const ev = await service.getEventById(orgId, eventId);
      expect(ev.id).toBe(eventId);

      jest.spyOn(trainingEventsRepository, 'findEventById').mockResolvedValueOnce(null);
      await expect(service.updateEvent(orgId, 'not-found', { title: 'New' }, actorUserId)).rejects.toThrow(AppError);

      jest.spyOn(trainingEventsRepository, 'findEventById').mockResolvedValueOnce({ id: eventId } as any);
      jest.spyOn(trainingEventsRepository, 'updateEvent').mockResolvedValueOnce({ id: eventId, title: 'Updated' } as any);
      const updated = await service.updateEvent(orgId, eventId, { title: 'Updated' }, actorUserId);
      expect(updated.title).toBe('Updated');

      jest.spyOn(trainingEventsRepository, 'listEvents').mockResolvedValue({ events: [{ id: eventId } as any], total: 1 });
      const list = await service.listEvents(orgId, { page: 1, limit: 10 });
      expect(list.total).toBe(1);

      jest.spyOn(trainingEventsRepository, 'findEventById').mockResolvedValueOnce(null);
      await expect(service.registerEmployee(orgId, 'not-found', employeeId, actorUserId)).rejects.toThrow(AppError);

      jest.spyOn(trainingEventsRepository, 'findEventById').mockResolvedValueOnce({ id: eventId, capacity: 10, enrolledCount: 2 } as any);
      jest.spyOn(trainingEventsRepository, 'findAttendance').mockResolvedValueOnce({ id: 'att-1' } as any);
      await expect(service.registerEmployee(orgId, eventId, employeeId, actorUserId)).rejects.toThrow(AppError);

      jest.spyOn(trainingEventsRepository, 'findEventById').mockResolvedValueOnce(null);
      await expect(service.recordAttendance(orgId, 'not-found', { employeeId, attendedMinutes: 60 } as any, actorUserId)).rejects.toThrow(AppError);

      jest.spyOn(trainingEventsRepository, 'findEventById').mockResolvedValueOnce({ id: eventId } as any);
      jest.spyOn(trainingEventsRepository, 'recordAttendance').mockResolvedValueOnce({ id: 'att-1', attendedMinutes: 60 } as any);
      const att = await service.recordAttendance(orgId, eventId, { employeeId, attendedMinutes: 60 } as any, actorUserId);
      expect(att.id).toBe('att-1');

      jest.spyOn(trainingEventsRepository, 'listEvents').mockResolvedValueOnce({ events: [{ id: eventId } as any], total: 1 });
      const cal = await service.getCalendar(orgId);
      expect(cal).toHaveLength(1);
    });
  });

  // 6. SKILLS INTELLIGENCE SERVICE
  describe('SkillsIntelligenceService', () => {
    const service = new SkillsIntelligenceService();

    it('should evaluate skill gap against benchmarks', async () => {
      jest.spyOn(prisma.employee, 'findUnique').mockResolvedValue({
        id: employeeId,
        organizationId: orgId,
        skills: [{ skillName: 'Kubernetes', skillLevel: 'BEGINNER' }],
      } as any);

      jest.spyOn(skillsIntelligenceRepository, 'saveSkillGapProfile').mockResolvedValue({} as any);

      const result = await service.evaluateSkillGap(
        orgId,
        {
          employeeId,
          benchmarks: [{ skillName: 'Kubernetes', requiredLevel: 'ADVANCED' as any, isCritical: true }],
        },
        actorUserId
      );

      expect(result.overallGapScore).toBeGreaterThan(0);
      expect(result.criticalGapsCount).toBe(1);
    });

    it('should evaluate promotion readiness score', async () => {
      jest.spyOn(prisma.employee, 'findUnique').mockResolvedValue({
        id: employeeId,
        organizationId: orgId,
        joiningDate: new Date('2024-01-01'),
        reviewsReceived: [{ overallRating: 4.5 }],
      } as any);

      jest.spyOn(prisma.courseEnrollment, 'count').mockResolvedValue(5);
      jest.spyOn(prisma.employeeCertification, 'count').mockResolvedValue(2);
      jest.spyOn(skillsIntelligenceRepository, 'findSkillGapProfile').mockResolvedValue({
        overallGapScore: 10,
      } as any);

      const evalResult = await service.evaluatePromotionReadiness(orgId, employeeId);
      expect(evalResult.overallScore).toBeGreaterThanOrEqual(75);
      expect(evalResult.readinessLevel).toBe('READY_NOW');
    });

    it('should get profile, generate recommendations and handle errors', async () => {
      jest.spyOn(skillsIntelligenceRepository, 'findSkillGapProfile').mockResolvedValueOnce(null);
      await expect(service.getSkillGapProfile(orgId, 'not-found')).rejects.toThrow(AppError);

      jest.spyOn(skillsIntelligenceRepository, 'findSkillGapProfile').mockResolvedValueOnce({ overallGapScore: 10 } as any);
      const prof = await service.getSkillGapProfile(orgId, employeeId);
      expect(prof.overallGapScore).toBe(10);

      // Error checks for not found employee
      jest.spyOn(prisma.employee, 'findUnique').mockResolvedValueOnce(null);
      await expect(service.evaluateSkillGap(orgId, { employeeId: 'not-found', benchmarks: [] }, actorUserId)).rejects.toThrow(AppError);

      jest.spyOn(prisma.employee, 'findUnique').mockResolvedValueOnce(null);
      await expect(service.getRecommendations(orgId, 'not-found')).rejects.toThrow(AppError);

      jest.spyOn(prisma.employee, 'findUnique').mockResolvedValueOnce(null);
      await expect(service.evaluatePromotionReadiness(orgId, 'not-found')).rejects.toThrow(AppError);

      // Recommendations generation
      jest.spyOn(prisma.employee, 'findUnique').mockResolvedValueOnce({
        id: employeeId,
        organizationId: orgId,
        designation: { title: 'Senior Backend Engineer' },
        department: { name: 'Core Engineering' },
      } as any);
      jest.spyOn(skillsIntelligenceRepository, 'findSkillGapProfile').mockResolvedValueOnce({
        overallGapScore: 20,
        items: [{ skillName: 'Kubernetes', gapNumeric: 2 }],
      } as any);
      jest.spyOn(prisma.courseEnrollment, 'findMany').mockResolvedValueOnce([]);
      jest.spyOn(prisma.course, 'findMany')
        .mockResolvedValueOnce([{ id: 'c-mand', isMandatory: true } as any])
        .mockResolvedValueOnce([{ id: 'c-pub', title: 'Kubernetes Mastery', level: 'ADVANCED', isMandatory: false, _count: { enrollments: 5 } } as any]);
      jest.spyOn(prisma.learningPath, 'findMany').mockResolvedValueOnce([{ id: 'p-1', title: 'Cloud Architect', targetRole: 'Senior Backend Engineer', level: 'ADVANCED' } as any]);
      jest.spyOn(skillsIntelligenceRepository, 'saveRecommendations').mockResolvedValueOnce([] as any);

      const recs = await service.getRecommendations(orgId, employeeId);
      expect(Array.isArray(recs)).toBe(true);
    });
  });

  // 7. LEADERSHIP DEVELOPMENT SERVICE
  describe('LeadershipDevelopmentService', () => {
    const service = new LeadershipDevelopmentService();

    it('should create program, enroll participant and evaluate readiness', async () => {
      jest.spyOn(leadershipDevelopmentRepository, 'createProgram').mockResolvedValue({
        id: programId,
        title: 'Executive Path',
      } as any);
      jest.spyOn(leadershipDevelopmentRepository, 'findProgramById').mockResolvedValue({ id: programId } as any);
      jest.spyOn(prisma.leadershipProgramParticipant, 'findUnique').mockResolvedValue(null);
      jest.spyOn(leadershipDevelopmentRepository, 'enrollParticipant').mockResolvedValue({ id: 'part-1' } as any);

      const prog = await service.createProgram(
        orgId,
        { title: 'Executive Path', cohortName: '2026-Q1', startDate: '2026-01-01', endDate: '2026-06-01' },
        actorUserId
      );
      expect(prog.id).toBe(programId);

      const part = await service.enrollParticipant(orgId, programId, employeeId, actorUserId);
      expect(part.id).toBe('part-1');

      jest.spyOn(prisma.employee, 'findUnique').mockResolvedValue({
        id: employeeId,
        organizationId: orgId,
        joiningDate: new Date('2022-01-01'),
        leadershipProfile: { flightRisk: 'LOW' },
      } as any);
      jest.spyOn(prisma.leadershipProgramParticipant, 'findFirst').mockResolvedValue({ status: 'GRADUATED' } as any);
      jest.spyOn(leadershipDevelopmentRepository, 'saveLeadershipProfile').mockResolvedValue({} as any);

      const readiness = await service.evaluateReadiness(
        orgId,
        employeeId,
        {
          strategicThinking: 90,
          peopleManagement: 85,
          conflictResolution: 80,
          deliveryExecution: 90,
          executiveCommunication: 85,
        },
        actorUserId
      );

      expect(readiness.readinessScore).toBeGreaterThan(80);
      expect(readiness.readinessLevel).toBe('READY_NOW');
    });

    it('should list programs, get profile, list profiles and handle errors', async () => {
      jest.spyOn(leadershipDevelopmentRepository, 'findPrograms').mockResolvedValue([{ id: programId } as any]);
      const progs = await service.getPrograms(orgId);
      expect(progs).toHaveLength(1);

      jest.spyOn(leadershipDevelopmentRepository, 'findProfileByEmployeeId').mockResolvedValueOnce(null);
      await expect(service.getProfile(orgId, 'not-found')).rejects.toThrow(AppError);

      jest.spyOn(leadershipDevelopmentRepository, 'findProfileByEmployeeId').mockResolvedValueOnce({ employeeId, readinessScore: 85 } as any);
      const prof = await service.getProfile(orgId, employeeId);
      expect(prof.readinessScore).toBe(85);

      jest.spyOn(leadershipDevelopmentRepository, 'listProfiles').mockResolvedValue([{ employeeId } as any]);
      const list = await service.listProfiles(orgId);
      expect(list).toHaveLength(1);

      // Errors
      jest.spyOn(leadershipDevelopmentRepository, 'findProgramById').mockResolvedValueOnce(null);
      await expect(service.enrollParticipant(orgId, 'not-found', employeeId, actorUserId)).rejects.toThrow(AppError);

      jest.spyOn(leadershipDevelopmentRepository, 'findProgramById').mockResolvedValueOnce({ id: programId } as any);
      jest.spyOn(prisma.leadershipProgramParticipant, 'findUnique').mockResolvedValueOnce({ id: 'part-1' } as any);
      await expect(service.enrollParticipant(orgId, programId, employeeId, actorUserId)).rejects.toThrow(AppError);

      jest.spyOn(prisma.employee, 'findUnique').mockResolvedValueOnce(null);
      await expect(service.saveProfile(orgId, { employeeId: 'not-found' } as any, actorUserId)).rejects.toThrow(AppError);

      jest.spyOn(prisma.employee, 'findUnique').mockResolvedValueOnce(null);
      await expect(service.evaluateReadiness(orgId, 'not-found', {} as any, actorUserId)).rejects.toThrow(AppError);

      // Save profile success
      jest.spyOn(prisma.employee, 'findUnique').mockResolvedValueOnce({ id: employeeId, organizationId: orgId } as any);
      jest.spyOn(leadershipDevelopmentRepository, 'saveLeadershipProfile').mockResolvedValueOnce({ id: 'lp-1', employeeId } as any);
      const saved = await service.saveProfile(orgId, { employeeId, flightRisk: 'LOW' } as any, actorUserId);
      expect(saved.id).toBe('lp-1');
    });
  });

  // 8. LEARNING ANALYTICS SERVICE
  describe('LearningAnalyticsService', () => {
    const service = new LearningAnalyticsService();

    it('should compute executive analytics summary', async () => {
      jest.spyOn(prisma.course, 'count').mockResolvedValueOnce(20).mockResolvedValueOnce(18);
      jest.spyOn(prisma.courseEnrollment, 'count').mockResolvedValueOnce(100).mockResolvedValueOnce(85);
      jest.spyOn(prisma.employee, 'count').mockResolvedValue(50);
      jest.spyOn(prisma.employeeCertification, 'count').mockResolvedValueOnce(45).mockResolvedValueOnce(50);
      jest.spyOn(prisma.skillGapProfile, 'count').mockResolvedValue(40);
      jest.spyOn(prisma.leadershipProfile, 'count').mockResolvedValue(10);
      jest.spyOn(prisma.trainingAttendance, 'count').mockResolvedValue(80);
      jest.spyOn(prisma.courseEnrollment, 'findMany').mockResolvedValue([
        {
          status: 'COMPLETED',
          dueDate: null,
          completedAt: new Date(),
          employee: { id: employeeId, departmentId: 'dept-1', user: { firstName: 'Alice', lastName: 'Smith' } },
          course: { id: courseId, title: 'POSH Awareness' },
        },
      ] as any);

      const summary = await service.getSummary(orgId);
      expect(summary.totalCourses).toBe(20);
      expect(summary.totalEnrollments).toBe(100);
      expect(summary.courseCompletionRate).toBe(85);
    });

    it('should generate compliance audit report', async () => {
      jest.spyOn(prisma.courseEnrollment, 'findMany').mockResolvedValue([
        {
          id: 'en-1',
          employeeId,
          courseId,
          status: 'COMPLETED',
          dueDate: new Date('2026-12-31'),
          completedAt: new Date('2026-05-01'),
          employee: { id: employeeId, departmentId: 'dept-1', user: { firstName: 'Alice', lastName: 'Smith' } },
          course: { id: courseId, title: 'POSH Awareness' },
        },
      ] as any);

      const audit = await service.getComplianceAudit(orgId);
      expect(audit.overallComplianceRate).toBe(100);
      expect(audit.auditRiskLevel).toBe('LOW_RISK');
    });

    it('should compute department breakdown correctly', async () => {
      jest.spyOn(prisma.department, 'findMany').mockResolvedValue([
        {
          id: 'dept-1',
          name: 'Core Engineering',
          employees: [
            {
              id: 'emp-1',
              courseEnrollments: [
                { status: 'COMPLETED', course: { isMandatory: true } },
                { status: 'IN_PROGRESS', course: { isMandatory: false } },
              ],
              trainingAttendances: [{ attendedMinutes: 120 }],
            },
          ],
        },
      ] as any);

      const breakdown = await service.getDepartmentBreakdown(orgId);
      expect(breakdown).toHaveLength(1);
      expect(breakdown[0].departmentName).toBe('Core Engineering');
      expect(breakdown[0].enrolledCount).toBe(2);
      expect(breakdown[0].completedCount).toBe(1);
      expect(breakdown[0].completionRate).toBe(50);
      expect(breakdown[0].totalTrainingHours).toBe(2);
    });

    it('should handle getSummary with active gap and leadership profiles', async () => {
      jest.spyOn(prisma.course, 'count').mockResolvedValueOnce(10).mockResolvedValueOnce(8);
      jest.spyOn(prisma.courseEnrollment, 'count').mockResolvedValueOnce(50).mockResolvedValueOnce(40);
      jest.spyOn(prisma.employee, 'count').mockResolvedValue(25);
      jest.spyOn(prisma.employeeCertification, 'count').mockResolvedValueOnce(20).mockResolvedValueOnce(18);
      jest.spyOn(prisma.skillGapProfile, 'count').mockResolvedValue(15);
      jest.spyOn(prisma.leadershipProfile, 'count').mockResolvedValue(5);
      jest.spyOn(prisma.trainingAttendance, 'count').mockResolvedValue(30);

      jest.spyOn(prisma.courseEnrollment, 'groupBy').mockResolvedValue([
        { employeeId: 'emp-1', _count: { employeeId: 2 } },
      ] as any);
      jest.spyOn(prisma.trainingAttendance, 'findMany').mockResolvedValue([
        { attendedMinutes: 3000 },
      ] as any);
      jest.spyOn(prisma.skillGapProfile, 'findMany').mockResolvedValue([
        { overallGapScore: 15 },
        { overallGapScore: 25 },
      ] as any);
      jest.spyOn(prisma.leadershipProfile, 'findMany').mockResolvedValue([
        { readinessScore: 80 },
        { readinessScore: 90 },
      ] as any);
      jest.spyOn(prisma.courseEnrollment, 'findMany').mockResolvedValue([
        {
          id: 'en-1',
          employee: { id: 'emp-1', departmentId: 'dept-1', user: { firstName: 'Alice', lastName: 'Smith' } },
          course: { id: 'c-1', title: 'POSH', complianceType: 'POSH' },
          status: 'COMPLETED',
          dueDate: new Date(),
          completedAt: new Date(),
        },
      ] as any);

      const summary = await service.getSummary(orgId);
      expect(summary.totalCourses).toBe(10);
      expect(summary.skillGrowthIndex).toBe(80);
      expect(summary.leadershipReadinessIndex).toBe(85);
      expect(summary.avgTrainingHoursPerEmployee).toBe(2);
    });
  });
});
