import { dashboardService } from '../../src/services/dashboard.service';

describe('Sprint 4: Executive Dashboard & Workforce Intelligence', () => {
  it('should fetch aggregated dashboard metrics with all required sections', async () => {
    const data = await dashboardService.getDashboardData('30d');

    // 1. Workforce Health Metrics (KPI Cards)
    expect(data.healthMetrics).toBeDefined();
    expect(data.healthMetrics.totalEmployees.value).toBeGreaterThan(0);
    expect(data.healthMetrics.activeEmployees.value).toBeGreaterThan(0);
    expect(data.healthMetrics.openPositions.value).toBeGreaterThan(0);
    expect(data.healthMetrics.attendanceRate.value).toBeGreaterThan(0);
    expect(data.healthMetrics.learningCompletion.value).toBeGreaterThan(0);
    expect(data.healthMetrics.retentionRate.value).toBeGreaterThan(0);

    // 2. Organization Health Score
    expect(data.orgHealth).toBeDefined();
    expect(data.orgHealth.score).toBeGreaterThanOrEqual(0);
    expect(data.orgHealth.score).toBeLessThanOrEqual(100);
    expect(['Excellent', 'Good', 'Watch', 'Critical']).toContain(data.orgHealth.classification);
    expect(data.orgHealth.indicators.length).toBeGreaterThan(0);

    // 3. Attendance Overview
    expect(data.attendance).toBeDefined();
    expect(data.attendance.presentToday).toBeGreaterThan(0);
    expect(data.attendance.departmentComparison.length).toBeGreaterThan(0);

    // 4. Recruitment Overview
    expect(data.recruitment).toBeDefined();
    expect(data.recruitment.openRequisitions).toBeGreaterThan(0);
    expect(data.recruitment.pipelineStages.length).toBe(4);

    // 5. Learning Overview
    expect(data.learning).toBeDefined();
    expect(data.learning.completionRate).toBeGreaterThan(0);
    expect(data.learning.topPrograms.length).toBeGreaterThan(0);

    // 6. Employee Experience
    expect(data.employeeExperience).toBeDefined();
    expect(data.employeeExperience.engagementScore).toBeGreaterThan(0);
    expect(data.employeeExperience.sentimentBreakdown).toBeDefined();

    // 7. Workflow Center
    expect(data.workflowCenter).toBeDefined();
    expect(data.workflowCenter.pendingApprovals.length).toBeGreaterThan(0);

    // 8. AI Workforce Insights
    expect(data.aiInsights).toBeDefined();
    expect(data.aiInsights.length).toBeGreaterThanOrEqual(4);
    const flightRiskInsight = data.aiInsights.find((i) => i.type === 'attrition');
    expect(flightRiskInsight).toBeDefined();
    expect(flightRiskInsight?.title).toContain('Flight Risk');

    // 9. Recent Activities
    expect(data.recentActivities).toBeDefined();
    expect(data.recentActivities.length).toBeGreaterThanOrEqual(5);
  });

  it('should generate intelligent answers from Executive Copilot', async () => {
    const riskAnswer = await dashboardService.askExecutiveCopilot('Show workforce risks');
    expect(riskAnswer).toContain('Executive Copilot Analysis');
    expect(riskAnswer).toContain('Retention risk');

    const promoAnswer = await dashboardService.askExecutiveCopilot('Identify promotion candidates');
    expect(promoAnswer).toContain('Executive Copilot Analysis');
    expect(promoAnswer).toContain('promotion');

    const hiringAnswer = await dashboardService.askExecutiveCopilot('Summarize hiring pipeline');
    expect(hiringAnswer).toContain('Executive Copilot Analysis');
    expect(hiringAnswer).toContain('recruitment');
  });
});
