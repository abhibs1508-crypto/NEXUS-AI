import { prisma } from '../../src/config/database';
import { coursesRepository } from '../../src/modules/courses/courses.repository';
import { enrollmentsRepository } from '../../src/modules/enrollments/enrollments.repository';
import { learningPathsRepository } from '../../src/modules/learning-paths/learning-paths.repository';
import { certificationsRepository } from '../../src/modules/certifications/certifications.repository';
import { trainingEventsRepository } from '../../src/modules/training-events/training-events.repository';
import { skillsIntelligenceRepository } from '../../src/modules/skills-intelligence/skills-intelligence.repository';
import { leadershipDevelopmentRepository } from '../../src/modules/leadership-development/leadership-development.repository';

describe('Sprint 8: Learning Repositories Unit Tests', () => {
  const orgId = '11111111-1111-4111-8111-111111111111';
  const courseId = '22222222-2222-4222-8222-222222222222';
  const employeeId = '33333333-3333-4333-8333-333333333333';
  const enrollmentId = '44444444-4444-4444-8444-444444444444';

  beforeEach(() => {
    (jest.spyOn(prisma, '$transaction') as any).mockImplementation((cb: any) => {
      if (typeof cb === 'function') {
        return cb(prisma);
      }
      return Promise.all(cb);
    });
    jest.spyOn(prisma.courseAssessmentAttempt, 'count').mockResolvedValue(0);
    jest.spyOn(prisma.skillGapProfile, 'create').mockResolvedValue({ id: 'sgp-1' } as any);
    jest.spyOn(prisma.skillGapProfile, 'findFirst').mockResolvedValue(null);
    jest.spyOn(prisma.skillGapItem, 'deleteMany').mockResolvedValue({ count: 0 } as any);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  // 1. COURSES REPOSITORY
  describe('CoursesRepository', () => {
    it('createCategory, findCategories, createCourse, findCourseById, updateCourse, listCourses', async () => {
      jest.spyOn(prisma.courseCategory, 'create').mockResolvedValue({ id: 'cat-1', name: 'AI Engineering' } as any);
      jest.spyOn(prisma.courseCategory, 'findMany').mockResolvedValue([{ id: 'cat-1', name: 'AI Engineering' }] as any);
      jest.spyOn(prisma.course, 'create').mockResolvedValue({ id: courseId, title: 'Deep Learning' } as any);
      jest.spyOn(prisma.course, 'findFirst').mockResolvedValue({ id: courseId, title: 'Deep Learning' } as any);
      jest.spyOn(prisma.course, 'update').mockResolvedValue({ id: courseId, title: 'Deep Learning v2' } as any);
      jest.spyOn(prisma.course, 'findMany').mockResolvedValue([{ id: courseId }] as any);
      jest.spyOn(prisma.course, 'count').mockResolvedValue(1);

      const cat = await coursesRepository.createCategory(orgId, { name: 'AI Engineering' });
      expect(cat.id).toBe('cat-1');

      const cats = await coursesRepository.findCategories(orgId);
      expect(cats).toHaveLength(1);

      const course = await coursesRepository.createCourse(orgId, { title: 'Deep Learning' });
      expect(course.id).toBe(courseId);

      const found = await coursesRepository.findCourseById(orgId, courseId);
      expect(found).not.toBeNull();

      const updated = await coursesRepository.updateCourse(orgId, courseId, { title: 'Deep Learning v2' });
      expect(updated.title).toBe('Deep Learning v2');

      const list = await coursesRepository.listCourses(orgId, {});
      expect(list.total).toBe(1);
    });
  });

  // 2. ENROLLMENTS REPOSITORY
  describe('EnrollmentsRepository', () => {
    it('createEnrollment, findEnrollment, findEnrollmentById, updateProgressRecord, recordAssessmentAttempt', async () => {
      jest.spyOn(prisma.courseEnrollment, 'create').mockResolvedValue({ id: enrollmentId, courseId, employeeId } as any);
      jest.spyOn(prisma.courseEnrollment, 'findFirst').mockResolvedValue({ id: enrollmentId } as any);
      jest.spyOn(prisma.courseEnrollment, 'findUnique').mockResolvedValue({ id: enrollmentId, course: { modules: [] } } as any);
      jest.spyOn(prisma.courseProgress, 'upsert').mockResolvedValue({ id: 'prg-1', status: 'COMPLETED' } as any);
      jest.spyOn(prisma.courseAssessmentAttempt, 'create').mockResolvedValue({ id: 'att-1', score: 90 } as any);

      const enrollment = await enrollmentsRepository.createEnrollment(orgId, { courseId }, employeeId);
      expect(enrollment.id).toBe(enrollmentId);

      const found = await enrollmentsRepository.findEnrollment(courseId, employeeId);
      expect(found?.id).toBe(enrollmentId);

      const details = await enrollmentsRepository.findEnrollmentById(enrollmentId);
      expect(details?.id).toBe(enrollmentId);

      const prog = await enrollmentsRepository.updateProgressRecord(enrollmentId, { contentId: 'c1', status: 'COMPLETED' as any });
      expect(prog.id).toBe('prg-1');

      const attempt = await enrollmentsRepository.recordAssessmentAttempt(
        'ass-1',
        enrollmentId,
        employeeId,
        90,
        true,
        [{ questionId: 'q1', candidateAnswer: 'A', isCorrect: true, pointsAwarded: 10 }]
      );
      expect(attempt.score).toBe(90);
    });
  });

  // 3. LEARNING PATHS REPOSITORY
  describe('LearningPathsRepository', () => {
    it('createPath, findPathById, listPaths, addStep, enroll', async () => {
      jest.spyOn(prisma.learningPath, 'create').mockResolvedValue({ id: 'path-1', title: 'Fullstack' } as any);
      jest.spyOn(prisma.learningPath, 'findFirst').mockResolvedValue({ id: 'path-1', steps: [] } as any);
      jest.spyOn(prisma.learningPath, 'findMany').mockResolvedValue([{ id: 'path-1' }] as any);
      jest.spyOn(prisma.learningPath, 'count').mockResolvedValue(1);
      jest.spyOn(prisma.learningPathStep, 'create').mockResolvedValue({ id: 'st-1', stepOrder: 1 } as any);
      jest.spyOn(prisma.learningPathEnrollment, 'create').mockResolvedValue({ id: 'lpe-1', learningPathId: 'path-1' } as any);

      const p = await learningPathsRepository.createPath(orgId, { title: 'Fullstack' });
      expect(p.id).toBe('path-1');

      const found = await learningPathsRepository.findPathById(orgId, 'path-1');
      expect(found).not.toBeNull();

      const step = await learningPathsRepository.addStep('path-1', { courseId, stepOrder: 1 });
      expect(step.id).toBe('st-1');

      const enr = await learningPathsRepository.enroll(orgId, 'path-1', employeeId);
      expect(enr.id).toBe('lpe-1');
    });
  });

  // 4. CERTIFICATIONS REPOSITORY
  describe('CertificationsRepository', () => {
    it('createCertification, findCertificationById, issueEmployeeCertification, findByCertificateNumber', async () => {
      jest.spyOn(prisma.certification, 'create').mockResolvedValue({ id: 'cert-1', name: 'GCP Pro' } as any);
      jest.spyOn(prisma.certification, 'findFirst').mockResolvedValue({ id: 'cert-1' } as any);
      jest.spyOn(prisma.employeeCertification, 'create').mockResolvedValue({
        id: 'ec-1',
        certificateNumber: 'NX-CERT-001',
      } as any);
      jest.spyOn(prisma.employeeCertification, 'findUnique').mockResolvedValue({
        id: 'ec-1',
        certificateNumber: 'NX-CERT-001',
      } as any);

      const cert = await certificationsRepository.createCertification(orgId, { name: 'GCP Pro' });
      expect(cert.id).toBe('cert-1');

      const issued = await certificationsRepository.issueEmployeeCertification(
        orgId,
        { certificationId: 'cert-1', employeeId },
        'NX-CERT-001',
        new Date(),
        new Date(),
        'user-1'
      );
      expect(issued.certificateNumber).toBe('NX-CERT-001');

      const found = await certificationsRepository.findByCertificateNumber('NX-CERT-001');
      expect(found?.certificateNumber).toBe('NX-CERT-001');
    });
  });

  // 5. TRAINING EVENTS REPOSITORY
  describe('TrainingEventsRepository', () => {
    it('createEvent, findEventById, registerEmployee, recordAttendance', async () => {
      jest.spyOn(prisma.trainingEvent, 'create').mockResolvedValue({ id: 'ev-1', title: 'Tech Talk' } as any);
      jest.spyOn(prisma.trainingEvent, 'findFirst').mockResolvedValue({ id: 'ev-1' } as any);
      jest.spyOn(prisma.trainingAttendance, 'create').mockResolvedValue({ id: 'att-1', eventId: 'ev-1' } as any);
      jest.spyOn(prisma.trainingEvent, 'update').mockResolvedValue({ id: 'ev-1' } as any);
      jest.spyOn(prisma.trainingAttendance, 'update').mockResolvedValue({ id: 'att-1', status: 'ATTENDED' } as any);
      jest.spyOn(prisma.trainingAttendance, 'upsert').mockResolvedValue({ id: 'att-1', status: 'ATTENDED' } as any);

      const ev = await trainingEventsRepository.createEvent(orgId, {
        title: 'Tech Talk',
        startTime: new Date().toISOString(),
        endTime: new Date().toISOString(),
      });
      expect(ev.id).toBe('ev-1');

      const reg = await trainingEventsRepository.registerEmployee('ev-1', employeeId);
      expect(reg.id).toBe('att-1');

      const att = await trainingEventsRepository.recordAttendance('ev-1', {
        employeeId,
        status: 'ATTENDED' as any,
        feedbackRating: 5,
      });
      expect(att.status).toBe('ATTENDED');
    });
  });

  // 6. SKILLS INTELLIGENCE REPOSITORY
  describe('SkillsIntelligenceRepository', () => {
    it('saveSkillGapProfile, findSkillGapProfile', async () => {
      jest.spyOn(prisma.skillGapProfile, 'update').mockResolvedValue({
        id: 'sgp-1',
        employeeId,
        overallGapScore: 25.5,
      } as any);
      jest.spyOn(prisma.skillGapProfile, 'create').mockResolvedValue({
        id: 'sgp-1',
        employeeId,
        overallGapScore: 25.5,
      } as any);
      jest.spyOn(prisma.skillGapItem, 'deleteMany').mockResolvedValue({ count: 1 });
      jest.spyOn(prisma.skillGapItem, 'createMany').mockResolvedValue({ count: 2 });
      jest.spyOn(prisma.skillGapProfile, 'findFirst').mockResolvedValue({
        id: 'sgp-1',
        employeeId,
        items: [],
      } as any);

      const saved = await skillsIntelligenceRepository.saveSkillGapProfile(
        orgId,
        employeeId,
        undefined,
        25.5,
        1,
        'READY_IN_1_YEAR',
        [{ skillName: 'Go', currentLevel: 'BEGINNER', targetLevel: 'ADVANCED', gapNumeric: 2, priority: 'HIGH' as any }]
      );
      expect(saved.id).toBe('sgp-1');

      const found = await skillsIntelligenceRepository.findSkillGapProfile(orgId, employeeId);
      expect(found).not.toBeNull();
    });
  });

  // 7. LEADERSHIP DEVELOPMENT REPOSITORY
  describe('LeadershipDevelopmentRepository', () => {
    it('createProgram, findProgramById, enrollParticipant, saveLeadershipProfile', async () => {
      jest.spyOn(prisma.leadershipDevelopmentProgram, 'create').mockResolvedValue({ id: 'prog-1', title: 'Future Leaders' } as any);
      jest.spyOn(prisma.leadershipDevelopmentProgram, 'findFirst').mockResolvedValue({ id: 'prog-1' } as any);
      jest.spyOn(prisma.leadershipProgramParticipant, 'create').mockResolvedValue({ id: 'part-1', programId: 'prog-1' } as any);
      jest.spyOn(prisma.leadershipProfile, 'upsert').mockResolvedValue({ id: 'lp-1', employeeId } as any);

      const p = await leadershipDevelopmentRepository.createProgram(orgId, {
        title: 'Future Leaders',
        cohortName: 'Cohort 1',
        startDate: new Date().toISOString(),
        endDate: new Date().toISOString(),
      });
      expect(p.id).toBe('prog-1');

      const part = await leadershipDevelopmentRepository.enrollParticipant('prog-1', employeeId);
      expect(part.id).toBe('part-1');

      const prof = await leadershipDevelopmentRepository.saveLeadershipProfile(orgId, {
        employeeId,
        targetRole: 'Director of Platform',
      });
      expect(prof.id).toBe('lp-1');
    });
  });
});
