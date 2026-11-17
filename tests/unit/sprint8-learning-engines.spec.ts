import {
  skillGapEngine,
  learningRecommendationEngine,
  certificationEngine,
  promotionReadinessEngine,
  leadershipReadinessEngine,
  trainingComplianceEngine,
} from '../../src/modules/learning-engines';

describe('Sprint 8: Learning & Workforce Development Business Engines', () => {
  // =========================================================================
  // 1. SKILL GAP ENGINE
  // =========================================================================
  describe('SkillGapEngine', () => {
    it('should compute exact gap score and priority for mixed skill levels', () => {
      const employeeSkills = [
        { skillName: 'TypeScript', currentLevel: 'INTERMEDIATE' as const },
        { skillName: 'Kubernetes', currentLevel: 'BEGINNER' as const },
      ];

      const benchmarks = [
        { skillName: 'TypeScript', requiredLevel: 'ADVANCED' as const, isCritical: false }, // gap: 1 (medium)
        { skillName: 'Kubernetes', requiredLevel: 'ADVANCED' as const, isCritical: true }, // gap: 2 (critical/high)
        { skillName: 'System Architecture', requiredLevel: 'EXPERT' as const, isCritical: true }, // missing = beginner (1), req: 4, gap: 3 (critical)
      ];

      const result = skillGapEngine.evaluateGap(employeeSkills, benchmarks);

      expect(result.totalSkillsEvaluated).toBe(3);
      expect(result.criticalGapsCount).toBe(2);
      expect(result.overallGapScore).toBeGreaterThan(60);
      expect(result.proficiencyScore).toBeLessThan(40);
      expect(result.readinessLevel).toBe('NOT_READY');

      const k8sItem = result.items.find((i) => i.skillName === 'Kubernetes')!;
      expect(k8sItem.gapNumeric).toBe(2);
      expect(k8sItem.priority).toBe('CRITICAL');
    });

    it('should classify READY_NOW when all benchmark requirements are fulfilled', () => {
      const employeeSkills = [
        { skillName: 'Node.js', currentLevel: 'EXPERT' as const },
        { skillName: 'PostgreSQL', currentLevel: 'ADVANCED' as const },
      ];

      const benchmarks = [
        { skillName: 'Node.js', requiredLevel: 'ADVANCED' as const, isCritical: true },
        { skillName: 'PostgreSQL', requiredLevel: 'INTERMEDIATE' as const, isCritical: false },
      ];

      const result = skillGapEngine.evaluateGap(employeeSkills, benchmarks);

      expect(result.overallGapScore).toBe(0);
      expect(result.proficiencyScore).toBe(100);
      expect(result.criticalGapsCount).toBe(0);
      expect(result.readinessLevel).toBe('READY_NOW');
    });

    it('should return empty result safely when no benchmarks provided', () => {
      const result = skillGapEngine.evaluateGap([], []);
      expect(result.overallGapScore).toBe(0);
      expect(result.readinessLevel).toBe('READY_NOW');
      expect(result.items.length).toBe(0);
    });
  });

  // =========================================================================
  // 2. LEARNING RECOMMENDATION ENGINE
  // =========================================================================
  describe('LearningRecommendationEngine', () => {
    it('should place mandatory compliance training at top priority', () => {
      const courses = [
        {
          id: 'course-arch',
          title: 'Advanced Cloud Architecture',
          level: 'ADVANCED',
          isMandatory: false,
          complianceType: 'NONE',
          skillsTaught: ['System Architecture'],
        },
        {
          id: 'course-sec',
          title: 'Information Security & Data Privacy',
          level: 'BEGINNER',
          isMandatory: true,
          complianceType: 'SECURITY_AWARENESS',
        },
      ];

      const recommendations = learningRecommendationEngine.generateRecommendations(
        {
          employeeId: 'emp-1',
          activeSkillGaps: ['System Architecture'],
          completedCourseIds: [],
          mandatoryDueCourseIds: ['course-sec'],
        },
        courses
      );

      expect(recommendations.length).toBe(2);
      expect(recommendations[0].courseId).toBe('course-sec');
      expect(recommendations[0].reason).toBe('COMPLIANCE');
      expect(recommendations[0].priority).toBe('HIGH');
      expect(recommendations[0].score).toBe(0.98);

      expect(recommendations[1].courseId).toBe('course-arch');
      expect(recommendations[1].reason).toBe('SKILL_GAP');
    });

    it('should exclude already completed courses and recommend target role paths', () => {
      const courses = [
        {
          id: 'course-done',
          title: 'Basic JavaScript',
          level: 'BEGINNER',
          isMandatory: false,
          complianceType: 'NONE',
        },
      ];

      const paths = [
        {
          id: 'path-em',
          title: 'Engineering Manager Path',
          targetRole: 'Engineering Manager',
          level: 'ADVANCED',
        },
      ];

      const recommendations = learningRecommendationEngine.generateRecommendations(
        {
          employeeId: 'emp-1',
          targetRole: 'Engineering Manager',
          activeSkillGaps: [],
          completedCourseIds: ['course-done'],
          mandatoryDueCourseIds: [],
        },
        courses,
        paths
      );

      expect(recommendations.find((r) => r.courseId === 'course-done')).toBeUndefined();
      const pathRec = recommendations.find((r) => r.learningPathId === 'path-em');
      expect(pathRec).toBeDefined();
      expect(pathRec?.reason).toBe('CAREER_PATH');
    });
  });

  // =========================================================================
  // 3. CERTIFICATION ENGINE
  // =========================================================================
  describe('CertificationEngine', () => {
    it('should issue certificate when score meets or exceeds passing score', () => {
      const result = certificationEngine.issueCertificate(
        {
          examScore: 88.5,
          passingScore: 80.0,
          validityMonths: 24,
        },
        'EMP-001'
      );

      expect(result.passed).toBe(true);
      expect(result.score).toBe(88.5);
      expect(result.certificateNumber).toMatch(/^CERT-EMP-001-/);
      expect(result.status).toBe('ACTIVE');
      expect(result.verificationToken).toBeDefined();
      expect(result.expiryDate.getTime()).toBeGreaterThan(result.issueDate.getTime());
    });

    it('should correctly flag failing score', () => {
      const result = certificationEngine.issueCertificate(
        {
          examScore: 65.0,
          passingScore: 75.0,
          validityMonths: 12,
        },
        'EMP-002'
      );

      expect(result.passed).toBe(false);
    });

    it('should calculate expiry and renewal status accurately', () => {
      const now = new Date();

      // Expired: 10 days ago
      const pastDate = new Date(now.getTime() - 10 * 86400000);
      const expiredCheck = certificationEngine.checkExpiry(pastDate, now);
      expect(expiredCheck.status).toBe('EXPIRED');
      expect(expiredCheck.isExpired).toBe(true);
      expect(expiredCheck.isEligibleForRenewal).toBe(true);

      // Expiring soon: in 15 days
      const soonDate = new Date(now.getTime() + 15 * 86400000);
      const soonCheck = certificationEngine.checkExpiry(soonDate, now);
      expect(soonCheck.status).toBe('EXPIRING_SOON');
      expect(soonCheck.isExpired).toBe(false);
      expect(soonCheck.isEligibleForRenewal).toBe(true);

      // Active: in 180 days
      const futureDate = new Date(now.getTime() + 180 * 86400000);
      const activeCheck = certificationEngine.checkExpiry(futureDate, now);
      expect(activeCheck.status).toBe('ACTIVE');
      expect(activeCheck.isEligibleForRenewal).toBe(false);
    });

    it('should verify cryptographic signature token', () => {
      const issueDate = new Date('2026-01-01T00:00:00.000Z');
      const cert = certificationEngine.issueCertificate(
        {
          examScore: 95.0,
          passingScore: 80.0,
          validityMonths: 12,
          issueDate,
        },
        'EMP-999'
      );

      const isValid = certificationEngine.verifyCertificate(
        cert.certificateNumber,
        'EMP-999',
        issueDate,
        cert.verificationToken
      );

      expect(isValid).toBe(true);

      const isInvalid = certificationEngine.verifyCertificate(
        cert.certificateNumber,
        'EMP-TAMPERED',
        issueDate,
        cert.verificationToken
      );

      expect(isInvalid).toBe(false);
    });
  });

  // =========================================================================
  // 4. PROMOTION READINESS ENGINE
  // =========================================================================
  describe('PromotionReadinessEngine', () => {
    it('should qualify high achievers for immediate promotion (READY_NOW)', () => {
      const result = promotionReadinessEngine.evaluateReadiness({
        coursesCompletedCount: 5,
        coursesRequiredCount: 5, // 100% * 25 = 25
        certificationsActiveCount: 2,
        certificationsRequiredCount: 2, // 100% * 25 = 25
        overallSkillGapScore: 10, // 90% * 30 = 27
        averagePerformanceRating: 4.8, // ((4.8 - 1) / 4) * 100 = 95% * 20 = 19
        tenureMonths: 18,
      });

      expect(result.overallScore).toBeGreaterThanOrEqual(85);
      expect(result.readinessLevel).toBe('READY_NOW');
      expect(result.isEligibleForPromotion).toBe(true);
      expect(result.recommendationSummary).toContain('Exceptional readiness');
    });

    it('should recommend targeted development when gaps exist (DEVELOPING)', () => {
      const result = promotionReadinessEngine.evaluateReadiness({
        coursesCompletedCount: 3,
        coursesRequiredCount: 4,
        certificationsActiveCount: 1,
        certificationsRequiredCount: 2,
        overallSkillGapScore: 30,
        averagePerformanceRating: 3.5,
        tenureMonths: 10,
      });

      expect(result.overallScore).toBeGreaterThanOrEqual(50);
      expect(result.overallScore).toBeLessThan(70);
      expect(result.isEligibleForPromotion).toBe(false);
      expect(result.readinessLevel).toBe('DEVELOPING');
    });
  });

  // =========================================================================
  // 5. LEADERSHIP READINESS ENGINE
  // =========================================================================
  describe('LeadershipReadinessEngine', () => {
    it('should calculate leadership readiness and extract strengths & growth areas', () => {
      const result = leadershipReadinessEngine.evaluateLeadership({
        competencies: {
          strategicThinking: 85,
          peopleManagement: 90,
          conflictResolution: 80,
          deliveryExecution: 92,
          executiveCommunication: 65,
        },
        programCompleted: true,
        capstoneProjectScore: 88,
        mentorFeedbackRating: 4.5,
        tenureYears: 3.5,
        flightRisk: 'LOW',
      });

      expect(result.readinessScore).toBeGreaterThanOrEqual(80);
      expect(result.readinessLevel).toBe('READY_NOW');
      expect(result.strengths).toContain('People Management & Coaching');
      expect(result.strengths).toContain('Delivery Execution');
      expect(result.developmentAreas).toContain('Executive Communication');
    });

    it('should downgrade retention confidence when flight risk is HIGH', () => {
      const result = leadershipReadinessEngine.evaluateLeadership({
        competencies: {
          strategicThinking: 70,
          peopleManagement: 70,
          conflictResolution: 70,
          deliveryExecution: 70,
          executiveCommunication: 70,
        },
        programCompleted: false,
        tenureYears: 1.0,
        flightRisk: 'HIGH',
      });

      expect(result.retentionConfidenceScore).toBe(30.0);
      expect(result.readinessLevel).not.toBe('READY_NOW');
    });
  });

  // =========================================================================
  // 6. TRAINING COMPLIANCE ENGINE
  // =========================================================================
  describe('TrainingComplianceEngine', () => {
    it('should detect overdue employees and calculate overall audit risk level', () => {
      const now = new Date('2026-10-23T12:00:00.000Z');
      const records = [
        {
          employeeId: 'emp-1',
          employeeName: 'Alice Developer',
          departmentId: 'dept-eng',
          courseId: 'crs-sec',
          courseTitle: 'Security Awareness 2026',
          complianceType: 'SECURITY_AWARENESS',
          status: 'COMPLETED' as const,
        },
        {
          employeeId: 'emp-2',
          employeeName: 'Bob Engineer',
          departmentId: 'dept-eng',
          courseId: 'crs-posh',
          courseTitle: 'POSH Compliance',
          complianceType: 'POSH',
          status: 'ENROLLED' as const,
          dueDate: new Date('2026-10-15T00:00:00.000Z'), // overdue by 8 days
        },
        {
          employeeId: 'emp-3',
          employeeName: 'Charlie Sales',
          departmentId: 'dept-sales',
          courseId: 'crs-sec',
          courseTitle: 'Security Awareness 2026',
          complianceType: 'SECURITY_AWARENESS',
          status: 'ENROLLED' as const,
          dueDate: new Date('2026-10-30T00:00:00.000Z'), // expiring soon (within 14 days)
        },
      ];

      const report = trainingComplianceEngine.auditCompliance(records, now);

      expect(report.totalMandatoryAssigned).toBe(3);
      expect(report.totalCompleted).toBe(1);
      expect(report.totalOverdue).toBe(1);
      expect(report.totalExpiringSoon).toBe(1);
      expect(report.overallComplianceRate).toBe(33.3);
      expect(report.auditRiskLevel).toBe('CRITICAL_AUDIT_RISK');

      expect(report.overdueEmployees.length).toBe(1);
      expect(report.overdueEmployees[0].employeeName).toBe('Bob Engineer');
      expect(report.overdueEmployees[0].daysOverdue).toBe(9); // ceil difference
    });

    it('should return 100% compliance and LOW_RISK for empty dataset', () => {
      const report = trainingComplianceEngine.auditCompliance([]);
      expect(report.overallComplianceRate).toBe(100.0);
      expect(report.auditRiskLevel).toBe('LOW_RISK');
      expect(report.overdueEmployees.length).toBe(0);
    });
  });
});
