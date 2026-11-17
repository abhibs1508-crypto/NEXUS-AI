import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import {
  ALL_PERMISSIONS,
  DEFAULT_ROLE_TEMPLATES,
  SystemRole,
} from '../src/core/rbac/rbac.constants';
import { DEFAULT_FEATURE_FLAGS } from '../src/modules/features/features.constants';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  console.log('Seeding NEXUS AI system permissions, roles, features, settings, and default organization...');

  for (const perm of ALL_PERMISSIONS) {
    await prisma.permission.upsert({
      where: { name: perm.name },
      update: {
        module: perm.module,
        action: perm.action,
        description: perm.description,
      },
      create: {
        name: perm.name,
        module: perm.module,
        action: perm.action,
        description: perm.description,
      },
    });
  }

  const allPermissions = await prisma.permission.findMany();
  const permissionMap = new Map<string, string>(
    allPermissions.map((p) => [p.name, p.id])
  );

  const defaultOrg = await prisma.organization.upsert({
    where: { slug: 'nexus-hq' },
    update: {},
    create: {
      name: 'NEXUS AI Headquarters',
      slug: 'nexus-hq',
      domain: 'nexus-ai.io',
      industry: 'Artificial Intelligence',
      size: '51-200',
      isActive: true,
      settings: {
        timezone: 'UTC',
        locale: 'en-US',
        mfaRequired: false,
        sessionTimeoutMinutes: 60,
        allowUserInvites: true,
        branding: {
          primaryColor: '#4F46E5',
        },
      },
    },
  });

  // Seed Organization Settings (organization_settings table)
  await prisma.organizationSetting.upsert({
    where: { organizationId: defaultOrg.id },
    update: {},
    create: {
      organizationId: defaultOrg.id,
      timezone: 'UTC',
      dateFormat: 'YYYY-MM-DD',
      currency: 'USD',
      language: 'en',
      theme: 'light',
    },
  });

  // Seed Feature Flags (organization_features table)
  for (const featureDef of DEFAULT_FEATURE_FLAGS) {
    await prisma.organizationFeature.upsert({
      where: {
        organizationId_featureKey: {
          organizationId: defaultOrg.id,
          featureKey: featureDef.featureKey,
        },
      },
      update: {},
      create: {
        organizationId: defaultOrg.id,
        featureKey: featureDef.featureKey,
        isEnabled: featureDef.defaultEnabled,
      },
    });
  }

  let superAdminRoleId = '';
  let ownerRoleId = '';

  for (const template of DEFAULT_ROLE_TEMPLATES) {
    const role = await prisma.role.upsert({
      where: {
        organizationId_name: {
          organizationId: defaultOrg.id,
          name: template.name,
        },
      },
      update: {
        description: template.description,
        isSystem: template.isSystem,
      },
      create: {
        organizationId: defaultOrg.id,
        name: template.name,
        description: template.description,
        isSystem: template.isSystem,
      },
    });

    if (template.name === SystemRole.SUPER_ADMIN) {
      superAdminRoleId = role.id;
    }
    if (template.name === SystemRole.ORGANIZATION_OWNER) {
      ownerRoleId = role.id;
    }

    const rolePermRecords: { roleId: string; permissionId: string }[] = [];
    for (const permName of template.permissions) {
      const permId = permissionMap.get(permName);
      if (permId) {
        rolePermRecords.push({
          roleId: role.id,
          permissionId: permId,
        });
      }
    }

    if (rolePermRecords.length > 0) {
      await prisma.rolePermission.createMany({
        data: rolePermRecords,
        skipDuplicates: true,
      });
    }
  }

  const adminPasswordHash = await bcrypt.hash('NexusAdmin@2026!', 12);

  const adminUser = await prisma.user.upsert({
    where: { email: 'owner@nexus-ai.io' },
    update: {},
    create: {
      organizationId: defaultOrg.id,
      email: 'owner@nexus-ai.io',
      passwordHash: adminPasswordHash,
      firstName: 'System',
      lastName: 'Owner',
      status: 'ACTIVE',
    },
  });

  if (superAdminRoleId) {
    await prisma.userRole.upsert({
      where: {
        userId_roleId: {
          userId: adminUser.id,
          roleId: superAdminRoleId,
        },
      },
      update: {},
      create: {
        userId: adminUser.id,
        roleId: superAdminRoleId,
        assignedBy: adminUser.id,
      },
    });
  }

  if (ownerRoleId) {
    await prisma.userRole.upsert({
      where: {
        userId_roleId: {
          userId: adminUser.id,
          roleId: ownerRoleId,
        },
      },
      update: {},
      create: {
        userId: adminUser.id,
        roleId: ownerRoleId,
        assignedBy: adminUser.id,
      },
    });
  }

  // ============================================================================
  // Sprint 2: HRMS Core Foundation Demo Seed
  // ============================================================================
  console.log('Seeding Sprint 2 HRMS Core Foundation data (Departments, Teams, Designations, Employees)...');

  const engDepartment = await prisma.department.upsert({
    where: {
      organizationId_name: {
        organizationId: defaultOrg.id,
        name: 'Engineering',
      },
    },
    update: {
      description: 'Core Platform, Cloud Infrastructure & Applied AI Engineering',
      status: 'ACTIVE',
    },
    create: {
      organizationId: defaultOrg.id,
      name: 'Engineering',
      description: 'Core Platform, Cloud Infrastructure & Applied AI Engineering',
      status: 'ACTIVE',
    },
  });

  await prisma.department.upsert({
    where: {
      organizationId_name: {
        organizationId: defaultOrg.id,
        name: 'AI Research & Platform',
      },
    },
    update: {
      parentDepartmentId: engDepartment.id,
      description: 'Sub-department focused on LLM Orchestration & Agentic Workflows',
      status: 'ACTIVE',
    },
    create: {
      organizationId: defaultOrg.id,
      parentDepartmentId: engDepartment.id,
      name: 'AI Research & Platform',
      description: 'Sub-department focused on LLM Orchestration & Agentic Workflows',
      status: 'ACTIVE',
    },
  });

  const hrDepartment = await prisma.department.upsert({
    where: {
      organizationId_name: {
        organizationId: defaultOrg.id,
        name: 'People & Culture',
      },
    },
    update: {
      description: 'Human Resources, Talent Acquisition & People Operations',
      status: 'ACTIVE',
    },
    create: {
      organizationId: defaultOrg.id,
      name: 'People & Culture',
      description: 'Human Resources, Talent Acquisition & People Operations',
      status: 'ACTIVE',
    },
  });

  // Teams
  const backendTeam = await prisma.team.upsert({
    where: {
      organizationId_departmentId_name: {
        organizationId: defaultOrg.id,
        departmentId: engDepartment.id,
        name: 'Core Platform Team',
      },
    },
    update: {
      description: 'Multi-tenant SaaS Architecture & Core APIs',
      status: 'ACTIVE',
    },
    create: {
      organizationId: defaultOrg.id,
      departmentId: engDepartment.id,
      name: 'Core Platform Team',
      description: 'Multi-tenant SaaS Architecture & Core APIs',
      status: 'ACTIVE',
    },
  });

  await prisma.team.upsert({
    where: {
      organizationId_departmentId_name: {
        organizationId: defaultOrg.id,
        departmentId: hrDepartment.id,
        name: 'People Operations',
      },
    },
    update: {
      description: 'Employee Lifecycle, Onboarding & Compliance',
      status: 'ACTIVE',
    },
    create: {
      organizationId: defaultOrg.id,
      departmentId: hrDepartment.id,
      name: 'People Operations',
      description: 'Employee Lifecycle, Onboarding & Compliance',
      status: 'ACTIVE',
    },
  });

  // Designations
  const vpDesignation = await prisma.designation.upsert({
    where: {
      organizationId_title: {
        organizationId: defaultOrg.id,
        title: 'VP of Engineering',
      },
    },
    update: {
      level: 9,
      description: 'Executive Engineering Leadership',
    },
    create: {
      organizationId: defaultOrg.id,
      title: 'VP of Engineering',
      level: 9,
      description: 'Executive Engineering Leadership',
    },
  });

  const principalDesignation = await prisma.designation.upsert({
    where: {
      organizationId_title: {
        organizationId: defaultOrg.id,
        title: 'Principal Software Architect',
      },
    },
    update: {
      level: 8,
      description: 'Staff+ Technical Leadership & System Architecture',
    },
    create: {
      organizationId: defaultOrg.id,
      title: 'Principal Software Architect',
      level: 8,
      description: 'Staff+ Technical Leadership & System Architecture',
    },
  });

  const seniorEngDesignation = await prisma.designation.upsert({
    where: {
      organizationId_title: {
        organizationId: defaultOrg.id,
        title: 'Senior Backend Engineer',
      },
    },
    update: {
      level: 6,
      description: 'Senior Backend & Distributed Systems Engineer',
    },
    create: {
      organizationId: defaultOrg.id,
      title: 'Senior Backend Engineer',
      level: 6,
      description: 'Senior Backend & Distributed Systems Engineer',
    },
  });

  // Demo Users for Employees
  const adaUser = await prisma.user.upsert({
    where: { email: 'ada.lovelace@nexus-ai.io' },
    update: {},
    create: {
      organizationId: defaultOrg.id,
      email: 'ada.lovelace@nexus-ai.io',
      passwordHash: adminPasswordHash,
      firstName: 'Ada',
      lastName: 'Lovelace',
      status: 'ACTIVE',
    },
  });

  const graceUser = await prisma.user.upsert({
    where: { email: 'grace.hopper@nexus-ai.io' },
    update: {},
    create: {
      organizationId: defaultOrg.id,
      email: 'grace.hopper@nexus-ai.io',
      passwordHash: adminPasswordHash,
      firstName: 'Grace',
      lastName: 'Hopper',
      status: 'ACTIVE',
    },
  });

  // Employees & Manager Hierarchy: EMP-000001 (Owner) -> EMP-000002 (Ada) -> EMP-000003 (Grace)
  const ownerEmployee = await prisma.employee.upsert({
    where: {
      organizationId_employeeCode: {
        organizationId: defaultOrg.id,
        employeeCode: 'EMP-000001',
      },
    },
    update: {
      departmentId: engDepartment.id,
      teamId: backendTeam.id,
      designationId: vpDesignation.id,
      status: 'ACTIVE',
    },
    create: {
      organizationId: defaultOrg.id,
      userId: adminUser.id,
      employeeCode: 'EMP-000001',
      departmentId: engDepartment.id,
      teamId: backendTeam.id,
      designationId: vpDesignation.id,
      managerId: null,
      joiningDate: new Date('2025-01-01T00:00:00.000Z'),
      employmentType: 'FULL_TIME',
      status: 'ACTIVE',
    },
  });

  const adaEmployee = await prisma.employee.upsert({
    where: {
      organizationId_employeeCode: {
        organizationId: defaultOrg.id,
        employeeCode: 'EMP-000002',
      },
    },
    update: {
      departmentId: engDepartment.id,
      teamId: backendTeam.id,
      designationId: principalDesignation.id,
      managerId: ownerEmployee.id,
      status: 'ACTIVE',
    },
    create: {
      organizationId: defaultOrg.id,
      userId: adaUser.id,
      employeeCode: 'EMP-000002',
      departmentId: engDepartment.id,
      teamId: backendTeam.id,
      designationId: principalDesignation.id,
      managerId: ownerEmployee.id,
      joiningDate: new Date('2025-02-15T00:00:00.000Z'),
      employmentType: 'FULL_TIME',
      status: 'ACTIVE',
    },
  });

  const graceEmployee = await prisma.employee.upsert({
    where: {
      organizationId_employeeCode: {
        organizationId: defaultOrg.id,
        employeeCode: 'EMP-000003',
      },
    },
    update: {
      departmentId: engDepartment.id,
      teamId: backendTeam.id,
      designationId: seniorEngDesignation.id,
      managerId: adaEmployee.id,
      status: 'ACTIVE',
    },
    create: {
      organizationId: defaultOrg.id,
      userId: graceUser.id,
      employeeCode: 'EMP-000003',
      departmentId: engDepartment.id,
      teamId: backendTeam.id,
      designationId: seniorEngDesignation.id,
      managerId: adaEmployee.id,
      joiningDate: new Date('2025-03-10T00:00:00.000Z'),
      employmentType: 'FULL_TIME',
      status: 'ACTIVE',
    },
  });

  // Update Core Platform Team lead to Ada Lovelace
  await prisma.team.update({
    where: { id: backendTeam.id },
    data: { teamLeadId: adaEmployee.id },
  });

  // Seed Employee Skills for Ada
  await prisma.employeeSkill.upsert({
    where: {
      employeeId_skillName: {
        employeeId: adaEmployee.id,
        skillName: 'TypeScript & Distributed Systems',
      },
    },
    update: { skillLevel: 'EXPERT' },
    create: {
      employeeId: adaEmployee.id,
      skillName: 'TypeScript & Distributed Systems',
      skillLevel: 'EXPERT',
    },
  });

  // Seed Employee Document & Asset for Ada (idempotent check)
  const existingDocs = await prisma.employeeDocument.count({
    where: { employeeId: adaEmployee.id },
  });
  if (existingDocs === 0) {
    await prisma.employeeDocument.create({
      data: {
        employeeId: adaEmployee.id,
        documentType: 'OFFER_LETTER',
        fileUrl:
          'https://res.cloudinary.com/nexus-ai-cloud/raw/upload/v1/nexus-ai/hrms/EMP-000002-offer-letter.pdf',
      },
    });
  }

  const existingAssets = await prisma.employeeAsset.count({
    where: { employeeId: adaEmployee.id },
  });
  if (existingAssets === 0) {
    await prisma.employeeAsset.create({
      data: {
        employeeId: adaEmployee.id,
        assetName: 'MacBook Pro 16-inch (M3 Max, 64GB RAM)',
        assetSerial: 'NX-MBP-2026-0002',
        assignedDate: new Date('2025-02-15T00:00:00.000Z'),
      },
    });
  }

  // ============================================================================
  // Sprint 3: HRMS Time, Attendance, Leave, Shift & Holiday Seed
  // ============================================================================
  console.log('Seeding Sprint 3 HRMS data (Shifts, Holidays, Leave Types, Leave Balances)...');

  const generalShift = await prisma.shift.upsert({
    where: {
      organizationId_name: {
        organizationId: defaultOrg.id,
        name: 'General Shift (9 AM - 6 PM)',
      },
    },
    update: {
      isDefault: true,
      isActive: true,
    },
    create: {
      organizationId: defaultOrg.id,
      name: 'General Shift (9 AM - 6 PM)',
      description: 'Standard weekday daytime shift',
      startTime: '09:00',
      endTime: '18:00',
      graceMinutes: 15,
      workingDays: ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'],
      isDefault: true,
      isActive: true,
    },
  });

  // Assign default shift to demo employees
  await prisma.employee.updateMany({
    where: { organizationId: defaultOrg.id, shiftId: null },
    data: { shiftId: generalShift.id },
  });

  // Seed default leave types
  const leaveTypeSeeds = [
    {
      name: 'Annual Privilege Leave',
      code: 'ANNUAL',
      description: 'Paid annual privilege leave',
      annualQuota: 18,
      isPaid: true,
      carryForwardAllowed: true,
    },
    {
      name: 'Sick / Medical Leave',
      code: 'SICK',
      description: 'Paid medical leave',
      annualQuota: 12,
      isPaid: true,
      carryForwardAllowed: false,
    },
    {
      name: 'Casual Leave',
      code: 'CASUAL',
      description: 'Short-notice personal leave',
      annualQuota: 6,
      isPaid: true,
      carryForwardAllowed: false,
    },
  ];

  const currentYear = new Date().getUTCFullYear();
  for (const ltSeed of leaveTypeSeeds) {
    const lt = await prisma.leaveType.upsert({
      where: {
        organizationId_code: {
          organizationId: defaultOrg.id,
          code: ltSeed.code,
        },
      },
      update: {
        name: ltSeed.name,
        annualQuota: ltSeed.annualQuota,
      },
      create: {
        organizationId: defaultOrg.id,
        name: ltSeed.name,
        code: ltSeed.code,
        description: ltSeed.description,
        annualQuota: ltSeed.annualQuota,
        isPaid: ltSeed.isPaid,
        carryForwardAllowed: ltSeed.carryForwardAllowed,
        isActive: true,
      },
    });

    for (const emp of [ownerEmployee, adaEmployee, graceEmployee]) {
      await prisma.leaveBalance.upsert({
        where: {
          employeeId_leaveTypeId_year: {
            employeeId: emp.id,
            leaveTypeId: lt.id,
            year: currentYear,
          },
        },
        update: {},
        create: {
          organizationId: defaultOrg.id,
          employeeId: emp.id,
          leaveTypeId: lt.id,
          year: currentYear,
          allocatedDays: lt.annualQuota,
          usedDays: 0,
          pendingDays: 0,
          availableDays: lt.annualQuota,
        },
      });
    }
  }

  // Seed Sprint 4 Salary Components
  const basicComp = await prisma.salaryComponent.upsert({
    where: {
      organizationId_code: {
        organizationId: defaultOrg.id,
        code: 'BASIC',
      },
    },
    update: {},
    create: {
      organizationId: defaultOrg.id,
      name: 'Basic Salary',
      code: 'BASIC',
      componentType: 'EARNING',
      calculationType: 'PERCENTAGE',
      isTaxable: true,
      description: 'Base salary element (50% of CTC)',
    },
  });

  const hraComp = await prisma.salaryComponent.upsert({
    where: {
      organizationId_code: {
        organizationId: defaultOrg.id,
        code: 'HRA',
      },
    },
    update: {},
    create: {
      organizationId: defaultOrg.id,
      name: 'House Rent Allowance',
      code: 'HRA',
      componentType: 'EARNING',
      calculationType: 'PERCENTAGE',
      isTaxable: true,
      description: 'House rent allowance (20% of CTC)',
    },
  });

  const pfComp = await prisma.salaryComponent.upsert({
    where: {
      organizationId_code: {
        organizationId: defaultOrg.id,
        code: 'PF',
      },
    },
    update: {},
    create: {
      organizationId: defaultOrg.id,
      name: 'Provident Fund',
      code: 'PF',
      componentType: 'DEDUCTION',
      calculationType: 'PERCENTAGE',
      isTaxable: false,
      description: 'Statutory Provident Fund (12%)',
    },
  });

  // Seed Sprint 4 Salary Structure
  const engStructure = await prisma.salaryStructure.upsert({
    where: {
      organizationId_name: {
        organizationId: defaultOrg.id,
        name: 'Standard Engineering Structure',
      },
    },
    update: {},
    create: {
      organizationId: defaultOrg.id,
      name: 'Standard Engineering Structure',
      description: 'Default executive & engineering compensation structure',
      isActive: true,
      items: {
        create: [
          { salaryComponentId: basicComp.id, value: 50, valueType: 'PERCENTAGE', displayOrder: 1 },
          { salaryComponentId: hraComp.id, value: 20, valueType: 'PERCENTAGE', displayOrder: 2 },
          { salaryComponentId: pfComp.id, value: 12, valueType: 'PERCENTAGE', displayOrder: 3 },
        ],
      },
    },
  });

  // Assign Employee Salaries
  const empSalaries = [
    { emp: ownerEmployee, ctc: 180000 },
    { emp: adaEmployee, ctc: 140000 },
    { emp: graceEmployee, ctc: 120000 },
  ];

  for (const s of empSalaries) {
    const monthlyGross = Math.round((s.ctc / 12) * 100) / 100;
    const monthlyNet = Math.round(monthlyGross * 0.88 * 100) / 100;

    const existingSalary = await prisma.employeeSalary.findFirst({
      where: { employeeId: s.emp.id, organizationId: defaultOrg.id },
    });

    if (!existingSalary) {
      await prisma.employeeSalary.create({
        data: {
          organizationId: defaultOrg.id,
          employeeId: s.emp.id,
          salaryStructureId: engStructure.id,
          annualCTC: s.ctc,
          monthlyGross,
          monthlyNetExpected: monthlyNet,
          effectiveFrom: new Date(Date.UTC(currentYear, 0, 1)),
          isActive: true,
        },
      });
    }
  }

  // Seed sample Payroll Cycle
  const currentMonth = new Date().getUTCMonth() + 1;
  await prisma.payrollCycle.upsert({
    where: {
      organizationId_month_year: {
        organizationId: defaultOrg.id,
        month: currentMonth,
        year: currentYear,
      },
    },
    update: {},
    create: {
      organizationId: defaultOrg.id,
      name: `Payroll Cycle ${currentMonth}/${currentYear}`,
      month: currentMonth,
      year: currentYear,
      startDate: new Date(Date.UTC(currentYear, currentMonth - 1, 1)),
      endDate: new Date(Date.UTC(currentYear, currentMonth, 0)),
      status: 'DRAFT',
    },
  });

  // Seed Sprint 5 KPI Templates
  const kpiTemplates = [
    { name: 'Code Quality & Delivery', description: 'Percentage of code delivered with zero critical bugs and passing lint/tests', unit: '%', weight: 2.0 },
    { name: 'Sprint Velocity & On-Time Tasks', description: 'Timely completion of committed sprint backlog tasks', unit: '%', weight: 1.5 },
    { name: 'System Availability & Reliability', description: 'Infrastructure and service reliability adherence', unit: '%', weight: 1.5 },
    { name: 'Mentorship & Knowledge Sharing', description: 'Conducting technical reviews, workshops, and coaching team members', unit: 'hours', weight: 1.0 },
  ];

  for (const t of kpiTemplates) {
    await prisma.kpiTemplate.upsert({
      where: {
        organizationId_name: {
          organizationId: defaultOrg.id,
          name: t.name,
        },
      },
      update: {},
      create: {
        organizationId: defaultOrg.id,
        name: t.name,
        description: t.description,
        unit: t.unit,
        weight: t.weight,
        isActive: true,
      },
    });
  }

  // Seed Sprint 5 Review Cycle
  await prisma.reviewCycle.upsert({
    where: {
      organizationId_name: {
        organizationId: defaultOrg.id,
        name: `Annual Performance Review ${currentYear}`,
      },
    },
    update: {},
    create: {
      organizationId: defaultOrg.id,
      name: `Annual Performance Review ${currentYear}`,
      reviewType: 'ANNUAL',
      startDate: new Date(Date.UTC(currentYear, 0, 1)),
      endDate: new Date(Date.UTC(currentYear, 11, 31)),
      status: 'ACTIVE',
    },
  });

  // Seed sample Goal for Ada
  if (adaEmployee) {
    const existingGoal = await prisma.goal.findFirst({
      where: {
        organizationId: defaultOrg.id,
        employeeId: adaEmployee.id,
        title: 'Architect & Ship Nexus AI v5.0 Performance Module',
      },
    });

    if (!existingGoal) {
      await prisma.goal.create({
        data: {
          organizationId: defaultOrg.id,
          employeeId: adaEmployee.id,
          departmentId: engDepartment.id,
          title: 'Architect & Ship Nexus AI v5.0 Performance Module',
          description: 'Deliver enterprise-grade PMS, OKRs, KPIs, 360 feedback, and talent intelligence',
          goalType: 'INDIVIDUAL',
          targetValue: 100,
          currentValue: 85,
          progressPercentage: 85,
          status: 'ON_TRACK',
          startDate: new Date(Date.UTC(currentYear, 0, 1)),
          dueDate: new Date(Date.UTC(currentYear, 5, 30)),
        },
      });
    }
  }

  // ============================================================================
  // Sprint 6: Project & Workforce Management Platform Seed
  // ============================================================================
  console.log('Seeding Sprint 6 Project & Workforce Management Platform data...');

  // 1. Clients & Contacts
  const acmeClient = await prisma.client.upsert({
    where: { id: 'client-acme-technologies-uuid' },
    update: {},
    create: {
      id: 'client-acme-technologies-uuid',
      organizationId: defaultOrg.id,
      name: 'Acme Global Technologies',
      industry: 'Enterprise Software & Cloud',
      website: 'https://acme-global.example.com',
      contractValue: 450000,
      accountManagerId: adaEmployee.id,
      status: 'ACTIVE',
    },
  });

  await prisma.clientContact.upsert({
    where: { id: 'contact-acme-primary-uuid' },
    update: {},
    create: {
      id: 'contact-acme-primary-uuid',
      clientId: acmeClient.id,
      name: 'John Doe',
      email: 'john.doe@acme-global.example.com',
      phone: '+1-555-0199',
      designation: 'VP of Technology',
      isPrimary: true,
    },
  });

  const globexClient = await prisma.client.upsert({
    where: { id: 'client-globex-corp-uuid' },
    update: {},
    create: {
      id: 'client-globex-corp-uuid',
      organizationId: defaultOrg.id,
      name: 'Globex Financial Corporation',
      industry: 'Fintech & Digital Banking',
      website: 'https://globex-corp.example.com',
      contractValue: 280000,
      accountManagerId: adaEmployee.id,
      status: 'ACTIVE',
    },
  });

  // 2. Projects
  const aiProject = await prisma.project.upsert({
    where: {
      organizationId_code: {
        organizationId: defaultOrg.id,
        code: 'PRJ-NEXUS-AI-01',
      },
    },
    update: {},
    create: {
      id: 'project-nexus-ai-01-uuid',
      organizationId: defaultOrg.id,
      clientId: acmeClient.id,
      name: 'Enterprise AI Agent Platform',
      code: 'PRJ-NEXUS-AI-01',
      description: 'Production deployment of multi-agent LLM systems with autonomous reasoning',
      budget: 150000,
      startDate: new Date(Date.UTC(currentYear, 0, 15)),
      endDate: new Date(Date.UTC(currentYear, 8, 30)),
      projectManagerId: adaEmployee.id,
      status: 'ACTIVE',
      health: 'GREEN',
      completionPercentage: 45,
    },
  });

  await prisma.project.upsert({
    where: {
      organizationId_code: {
        organizationId: defaultOrg.id,
        code: 'PRJ-CLOUD-MIG-02',
      },
    },
    update: {},
    create: {
      id: 'project-cloud-mig-02-uuid',
      organizationId: defaultOrg.id,
      clientId: globexClient.id,
      name: 'Core Cloud Infrastructure Migration',
      code: 'PRJ-CLOUD-MIG-02',
      description: 'Zero-downtime distributed DB and microservices cloud orchestration',
      budget: 95000,
      startDate: new Date(Date.UTC(currentYear, 1, 1)),
      endDate: new Date(Date.UTC(currentYear, 10, 15)),
      projectManagerId: ownerEmployee.id,
      status: 'PLANNED',
      health: 'GREEN',
      completionPercentage: 10,
    },
  });

  // 3. Project Members
  await prisma.projectMember.upsert({
    where: {
      projectId_employeeId: {
        projectId: aiProject.id,
        employeeId: adaEmployee.id,
      },
    },
    update: {},
    create: {
      projectId: aiProject.id,
      employeeId: adaEmployee.id,
      role: 'Lead Architect',
      allocationPercentage: 60,
      startDate: new Date(Date.UTC(currentYear, 0, 15)),
    },
  });

  await prisma.projectMember.upsert({
    where: {
      projectId_employeeId: {
        projectId: aiProject.id,
        employeeId: ownerEmployee.id,
      },
    },
    update: {},
    create: {
      projectId: aiProject.id,
      employeeId: ownerEmployee.id,
      role: 'Executive Sponsor & Reviewer',
      allocationPercentage: 20,
      startDate: new Date(Date.UTC(currentYear, 0, 15)),
    },
  });

  // 4. Milestones
  const milestone1 = await prisma.projectMilestone.upsert({
    where: { id: 'milestone-nexus-arch-uuid' },
    update: {},
    create: {
      id: 'milestone-nexus-arch-uuid',
      projectId: aiProject.id,
      title: 'Milestone 1: Core Architecture & Knowledge Graph',
      description: 'Complete high-performance semantic search and knowledge graph indexing',
      targetDate: new Date(Date.UTC(currentYear, 2, 31)),
      completionDate: new Date(Date.UTC(currentYear, 2, 28)),
      status: 'COMPLETED',
      weight: 1.0,
    },
  });

  await prisma.projectMilestone.upsert({
    where: { id: 'milestone-nexus-agents-uuid' },
    update: {},
    create: {
      id: 'milestone-nexus-agents-uuid',
      projectId: aiProject.id,
      title: 'Milestone 2: Multi-Agent Orchestrator',
      description: 'Deliver asynchronous streaming execution graph with subagent delegation',
      targetDate: new Date(Date.UTC(currentYear, 5, 30)),
      status: 'IN_PROGRESS',
      weight: 2.0,
    },
  });

  // 5. Tasks
  const task1 = await prisma.task.upsert({
    where: { id: 'task-nexus-01-uuid' },
    update: {},
    create: {
      id: 'task-nexus-01-uuid',
      projectId: aiProject.id,
      assignedTo: adaEmployee.id,
      reporterId: ownerEmployee.id,
      title: 'Implement Vector Embeddings Indexer',
      description: 'High-speed chunking and cosine similarity index with caching layer',
      priority: 'HIGH',
      status: 'COMPLETED',
      storyPoints: 5,
      estimatedHours: 40,
      actualHours: 38,
      startDate: new Date(Date.UTC(currentYear, 1, 1)),
      dueDate: new Date(Date.UTC(currentYear, 1, 28)),
      completedAt: new Date(Date.UTC(currentYear, 1, 26)),
    },
  });

  await prisma.task.upsert({
    where: { id: 'task-nexus-02-uuid' },
    update: {},
    create: {
      id: 'task-nexus-02-uuid',
      projectId: aiProject.id,
      assignedTo: adaEmployee.id,
      reporterId: ownerEmployee.id,
      title: 'Develop Real-time Agentic Stream Bridge',
      description: 'SSE and WebSocket communication protocol for proactive agent status and results',
      priority: 'CRITICAL',
      status: 'IN_PROGRESS',
      storyPoints: 8,
      estimatedHours: 60,
      actualHours: 24,
      startDate: new Date(Date.UTC(currentYear, 2, 1)),
      dueDate: new Date(Date.UTC(currentYear, 3, 15)),
    },
  });

  // 6. Task Comment
  const existingTaskComment = await prisma.taskComment.findFirst({
    where: { taskId: task1.id, employeeId: ownerEmployee.id },
  });
  if (!existingTaskComment) {
    await prisma.taskComment.create({
      data: {
        taskId: task1.id,
        employeeId: ownerEmployee.id,
        comment: 'Excellent throughput performance achieved in benchmark suite (sub-10ms response).',
      },
    });
  }

  // 7. Timesheets & Entries
  const weekStart = new Date(Date.UTC(currentYear, 2, 2));
  const weekEnd = new Date(Date.UTC(currentYear, 2, 8));

  const timesheetAda = await prisma.timesheet.upsert({
    where: {
      organizationId_employeeId_weekStartDate: {
        organizationId: defaultOrg.id,
        employeeId: adaEmployee.id,
        weekStartDate: weekStart,
      },
    },
    update: {},
    create: {
      id: 'timesheet-ada-w1-uuid',
      organizationId: defaultOrg.id,
      employeeId: adaEmployee.id,
      weekStartDate: weekStart,
      weekEndDate: weekEnd,
      status: 'APPROVED',
      submittedAt: new Date(Date.UTC(currentYear, 2, 8, 18, 0, 0)),
      approvedAt: new Date(Date.UTC(currentYear, 2, 9, 10, 0, 0)),
      approvedBy: ownerEmployee.id,
    },
  });

  const existingEntries = await prisma.timesheetEntry.count({
    where: { timesheetId: timesheetAda.id },
  });
  if (existingEntries === 0) {
    await prisma.timesheetEntry.createMany({
      data: [
        {
          timesheetId: timesheetAda.id,
          projectId: aiProject.id,
          taskId: task1.id,
          workDate: new Date(Date.UTC(currentYear, 2, 2)),
          hoursWorked: 8,
          billableHours: 8,
          description: 'Vector pipeline indexing optimization',
        },
        {
          timesheetId: timesheetAda.id,
          projectId: aiProject.id,
          taskId: task1.id,
          workDate: new Date(Date.UTC(currentYear, 2, 3)),
          hoursWorked: 8,
          billableHours: 8,
          description: 'Cache layer testing and integration',
        },
        {
          timesheetId: timesheetAda.id,
          projectId: aiProject.id,
          taskId: task1.id,
          workDate: new Date(Date.UTC(currentYear, 2, 4)),
          hoursWorked: 8,
          billableHours: 8,
          description: 'Distributed query routing benchmarks',
        },
        {
          timesheetId: timesheetAda.id,
          projectId: aiProject.id,
          taskId: task1.id,
          workDate: new Date(Date.UTC(currentYear, 2, 5)),
          hoursWorked: 8,
          billableHours: 8,
          description: 'Cluster load testing',
        },
        {
          timesheetId: timesheetAda.id,
          projectId: aiProject.id,
          taskId: task1.id,
          workDate: new Date(Date.UTC(currentYear, 2, 6)),
          hoursWorked: 8,
          billableHours: 8,
          description: 'Documentation and release packaging',
        },
      ],
    });
  }

  // 8. Resource Allocations
  await prisma.resourceAllocation.upsert({
    where: { id: 'alloc-ada-ai-proj-uuid' },
    update: {},
    create: {
      id: 'alloc-ada-ai-proj-uuid',
      employeeId: adaEmployee.id,
      projectId: aiProject.id,
      allocationPercentage: 60,
      allocationType: 'BILLABLE',
      startDate: new Date(Date.UTC(currentYear, 0, 15)),
      endDate: new Date(Date.UTC(currentYear, 8, 30)),
    },
  });

  // 9. Project Budget, Expenses, Revenues
  await prisma.projectBudget.upsert({
    where: { projectId: aiProject.id },
    update: {},
    create: {
      projectId: aiProject.id,
      plannedBudget: 150000,
      actualCost: 32000,
      forecastCost: 142000,
      remainingBudget: 118000,
      burnRate: 8000,
    },
  });

  const existingExpenses = await prisma.projectExpense.count({
    where: { projectId: aiProject.id },
  });
  if (existingExpenses === 0) {
    await prisma.projectExpense.createMany({
      data: [
        {
          projectId: aiProject.id,
          category: 'INFRASTRUCTURE',
          amount: 4500,
          description: 'Cloud GPU clusters for embeddings testing',
          expenseDate: new Date(Date.UTC(currentYear, 1, 10)),
        },
        {
          projectId: aiProject.id,
          category: 'SOFTWARE_LICENSES',
          amount: 2500,
          description: 'Enterprise API tokens and monitoring licenses',
          expenseDate: new Date(Date.UTC(currentYear, 2, 5)),
        },
      ],
    });
  }

  const existingRevenues = await prisma.projectRevenue.count({
    where: { projectId: aiProject.id },
  });
  if (existingRevenues === 0) {
    await prisma.projectRevenue.create({
      data: {
        projectId: aiProject.id,
        milestoneId: milestone1.id,
        invoiceAmount: 50000,
        receivedAmount: 50000,
        pendingAmount: 0,
        invoiceDate: new Date(Date.UTC(currentYear, 2, 30)),
      },
    });
  }

  // 10. Workforce Forecasts
  const existingForecast = await prisma.workforceForecast.findFirst({
    where: {
      organizationId: defaultOrg.id,
      forecastType: 'ENTERPRISE_GROWTH',
    },
  });
  if (!existingForecast) {
    await prisma.workforceForecast.createMany({
      data: [
        {
          organizationId: defaultOrg.id,
          forecastDate: new Date(Date.UTC(currentYear, 3, 1)),
          resourceDemand: 15,
          resourceCapacity: 10,
          hiringGap: 5,
          forecastType: 'ENTERPRISE_GROWTH',
        },
        {
          organizationId: defaultOrg.id,
          forecastDate: new Date(Date.UTC(currentYear, 6, 1)),
          resourceDemand: 22,
          resourceCapacity: 12,
          hiringGap: 10,
          forecastType: 'ENTERPRISE_GROWTH',
        },
      ],
    });
  }

  // 11. Sprint 7: Recruitment & Talent Acquisition Suite Seed Data
  console.log('Seeding Sprint 7 Recruitment & Talent Acquisition Suite data...');
  const anyEmployee = await prisma.employee.findFirst({
    where: { organizationId: defaultOrg.id },
  });

  if (anyEmployee) {
    // 11a. Job Requisition
    const seedRequisition = await prisma.jobRequisition.upsert({
      where: {
        organizationId_requisitionNumber: {
          organizationId: defaultOrg.id,
          requisitionNumber: 'REQ-2026-0001',
        },
      },
      update: {},
      create: {
        organizationId: defaultOrg.id,
        requisitionNumber: 'REQ-2026-0001',
        title: 'Staff AI Research Engineer',
        departmentId: engDepartment.id,
        hiringManagerId: anyEmployee.id,
        headcount: 2,
        employmentType: 'FULL_TIME',
        workplaceType: 'HYBRID',
        minSalary: 140000,
        maxSalary: 180000,
        currency: 'USD',
        status: 'OPEN',
        targetStartDate: new Date(Date.UTC(currentYear, 11, 1)),
        jobDescription: 'Architect and train production-grade autonomous agentic systems and multi-modal models.',
        skillsRequired: ['TypeScript', 'Python', 'PyTorch', 'Distributed Systems', 'LLM Fine-tuning'],
      },
    });

    // 11b. Job Posting
    const seedPosting = await prisma.jobPosting.upsert({
      where: {
        organizationId_postingCode: {
          organizationId: defaultOrg.id,
          postingCode: 'JOB-2026-0001',
        },
      },
      update: {},
      create: {
        organizationId: defaultOrg.id,
        requisitionId: seedRequisition.id,
        postingCode: 'JOB-2026-0001',
        title: 'Staff AI Research Engineer',
        slug: 'staff-ai-research-engineer-job-2026-0001',
        description: 'Join NEXUS AI to lead our autonomous enterprise agent intelligence systems.',
        requirements: '8+ years of production engineering experience with distributed systems and deep learning.',
        benefits: 'Comprehensive health, equity, 401k match, remote flexibility, and learning stipend.',
        location: 'San Francisco, CA / Remote',
        workplaceType: 'HYBRID',
        employmentType: 'FULL_TIME',
        isPublished: true,
        status: 'PUBLISHED',
        publishedAt: new Date(),
      },
    });

    // 11c. Candidate
    const seedCandidate = await prisma.candidate.upsert({
      where: {
        organizationId_email: {
          organizationId: defaultOrg.id,
          email: 'aris.thorne@ai-nexus.dev',
        },
      },
      update: {},
      create: {
        organizationId: defaultOrg.id,
        firstName: 'Dr. Aris',
        lastName: 'Thorne',
        email: 'aris.thorne@ai-nexus.dev',
        phone: '+1-555-0199',
        headline: 'Staff ML Engineer & Distributed Systems Architect',
        summary: 'Ex-DeepMind researcher with 9 years of experience designing LLM inference systems.',
        skills: ['TypeScript', 'Python', 'PyTorch', 'Distributed Systems', 'Kubernetes'],
        source: 'CAREER_PORTAL',
        status: 'INTERVIEWING',
        matchScore: 92.5,
      },
    });

    // 11d. Application
    const existingApp = await prisma.application.findFirst({
      where: {
        organizationId: defaultOrg.id,
        candidateId: seedCandidate.id,
        requisitionId: seedRequisition.id,
      },
    });

    if (!existingApp) {
      await prisma.application.create({
        data: {
          organizationId: defaultOrg.id,
          candidateId: seedCandidate.id,
          requisitionId: seedRequisition.id,
          jobPostingId: seedPosting.id,
          applicationNumber: 'APP-2026-00001',
          currentStage: 'INTERVIEW',
          stageIndex: 4,
          matchScore: 92.5,
          rating: 4.8,
          status: 'ACTIVE',
          stages: {
            create: [
              {
                stageType: 'APPLIED',
                stageName: 'Application Received',
                stageIndex: 1,
                status: 'COMPLETED',
              },
              {
                stageType: 'SCREENING',
                stageName: 'Recruiter Phone Screen Passed',
                stageIndex: 2,
                status: 'COMPLETED',
              },
              {
                stageType: 'ASSESSMENT',
                stageName: 'Coding Assessment Passed',
                stageIndex: 3,
                status: 'COMPLETED',
              },
              {
                stageType: 'INTERVIEW',
                stageName: 'System Architecture Deep Dive',
                stageIndex: 4,
                status: 'IN_PROGRESS',
              },
            ],
          },
        },
      });
    }

    // 11e. Assessment Template
    const seedAssessmentTemplate = await prisma.assessmentTemplate.findFirst({
      where: { organizationId: defaultOrg.id, title: 'AI Architecture & Distributed Systems Assessment' },
    });
    if (!seedAssessmentTemplate) {
      await prisma.assessmentTemplate.create({
        data: {
          organizationId: defaultOrg.id,
          title: 'AI Architecture & Distributed Systems Assessment',
          type: 'CODING',
          durationMinutes: 75,
          passingScore: 75.0,
          description: 'Technical evaluation of low-latency model inference, caching, and concurrent workers.',
          questions: {
            create: [
              {
                questionType: 'CODING_CHALLENGE',
                questionText: 'Design a high-throughput priority task queue with distributed idempotency.',
                points: 50.0,
                difficulty: 'HARD',
                orderIndex: 1,
              },
              {
                questionType: 'MULTIPLE_CHOICE',
                questionText: 'Which consistency model provides linearizability with lowest read latency?',
                options: [
                  { id: 'opt_1', text: 'Raft consensus with leader leases' },
                  { id: 'opt_2', text: 'Eventual consistency' },
                  { id: 'opt_3', text: 'Causal consistency with vector clocks' },
                ],
                correctAnswer: 'opt_1',
                points: 25.0,
                difficulty: 'MEDIUM',
                orderIndex: 2,
              },
            ],
          },
        },
      });
    }

    // 11f. Talent Pool
    await prisma.talentPool.upsert({
      where: {
        organizationId_name: {
          organizationId: defaultOrg.id,
          name: 'AI & Distributed Systems Pioneers',
        },
      },
      update: {},
      create: {
        organizationId: defaultOrg.id,
        name: 'AI & Distributed Systems Pioneers',
        description: 'Elite technical talent identified through referrals and direct sourcing.',
        tags: ['AI', 'Distributed Systems', 'PyTorch', 'Rust'],
      },
    });

    // 11g. Recruiter Profile
    const existingRecruiter = await prisma.recruiter.findUnique({
      where: { employeeId: anyEmployee.id },
    });
    if (!existingRecruiter) {
      await prisma.recruiter.create({
        data: {
          organizationId: defaultOrg.id,
          employeeId: anyEmployee.id,
          title: 'Senior Technical Talent Partner',
          assignedRequisitions: 3,
          activeCandidates: 14,
          metrics: {
            create: {
              period: '2026-Q1',
              positionsManaged: 4,
              candidatesReviewed: 85,
              interviewsScheduled: 24,
              offersReleased: 6,
              hiresCompleted: 5,
              timeToHireDays: 24.5,
              offerAcceptanceRate: 83.3,
            },
          },
        },
      });
    }

    // =========================================================================
    // 12. SPRINT 8: LMS, SKILLS INTELLIGENCE, CERTIFICATIONS & LEADERSHIP SEED
    // =========================================================================

    // 12a. Course Categories
    const complianceCategory = await prisma.courseCategory.upsert({
      where: {
        organizationId_slug: {
          organizationId: defaultOrg.id,
          slug: 'compliance-governance',
        },
      },
      update: {},
      create: {
        organizationId: defaultOrg.id,
        name: 'Compliance, Governance & Security',
        slug: 'compliance-governance',
        description: 'Mandatory organizational policies, privacy, POSH, and information security.',
        icon: 'shield-check',
        displayOrder: 1,
      },
    });

    const engineeringCategory = await prisma.courseCategory.upsert({
      where: {
        organizationId_slug: {
          organizationId: defaultOrg.id,
          slug: 'engineering-technology',
        },
      },
      update: {},
      create: {
        organizationId: defaultOrg.id,
        name: 'Engineering & Technology',
        slug: 'engineering-technology',
        description: 'Full-stack software engineering, architecture, cloud infrastructure, and AI systems.',
        icon: 'code',
        displayOrder: 2,
      },
    });

    const leadershipCategory = await prisma.courseCategory.upsert({
      where: {
        organizationId_slug: {
          organizationId: defaultOrg.id,
          slug: 'leadership-management',
        },
      },
      update: {},
      create: {
        organizationId: defaultOrg.id,
        name: 'Leadership & Executive Management',
        slug: 'leadership-management',
        description: 'High-performance team management, strategic execution, and executive presence.',
        icon: 'award',
        displayOrder: 3,
      },
    });

    // 12b. Courses
    const securityCourse = await prisma.course.upsert({
      where: {
        organizationId_code: {
          organizationId: defaultOrg.id,
          code: 'CRS-SEC-001',
        },
      },
      update: {},
      create: {
        organizationId: defaultOrg.id,
        categoryId: complianceCategory.id,
        title: 'Information Security & Global Data Privacy (GDPR/SOC2)',
        code: 'CRS-SEC-001',
        description: 'Enterprise security awareness, phishing mitigation, data handling, and regulatory compliance.',
        level: 'BEGINNER',
        format: 'SELF_PACED',
        status: 'PUBLISHED',
        durationMinutes: 90,
        passingScore: 80.0,
        isMandatory: true,
        complianceType: 'SECURITY_AWARENESS',
        validityDays: 365,
        createdByEmployeeId: anyEmployee.id,
      },
    });

    const poshCourse = await prisma.course.upsert({
      where: {
        organizationId_code: {
          organizationId: defaultOrg.id,
          code: 'CRS-POSH-001',
        },
      },
      update: {},
      create: {
        organizationId: defaultOrg.id,
        categoryId: complianceCategory.id,
        title: 'Prevention of Sexual Harassment (POSH) & Inclusive Workplace',
        code: 'CRS-POSH-001',
        description: 'Creating respectful, safe, and harassment-free enterprise work environments.',
        level: 'BEGINNER',
        format: 'SELF_PACED',
        status: 'PUBLISHED',
        durationMinutes: 60,
        passingScore: 85.0,
        isMandatory: true,
        complianceType: 'POSH',
        validityDays: 365,
        createdByEmployeeId: anyEmployee.id,
      },
    });

    const cloudArchCourse = await prisma.course.upsert({
      where: {
        organizationId_code: {
          organizationId: defaultOrg.id,
          code: 'CRS-ARCH-001',
        },
      },
      update: {},
      create: {
        organizationId: defaultOrg.id,
        categoryId: engineeringCategory.id,
        title: 'Advanced Cloud Architecture & Resilient Distributed Systems',
        code: 'CRS-ARCH-001',
        description: 'Microservices patterns, event-driven architecture, Kubernetes orchestration, and high availability.',
        level: 'ADVANCED',
        format: 'HYBRID',
        status: 'PUBLISHED',
        durationMinutes: 240,
        passingScore: 75.0,
        isMandatory: false,
        complianceType: 'NONE',
        createdByEmployeeId: anyEmployee.id,
      },
    });

    const leadershipCourse = await prisma.course.upsert({
      where: {
        organizationId_code: {
          organizationId: defaultOrg.id,
          code: 'CRS-LEAD-001',
        },
      },
      update: {},
      create: {
        organizationId: defaultOrg.id,
        categoryId: leadershipCategory.id,
        title: 'High-Impact Engineering Management & Coaching',
        code: 'CRS-LEAD-001',
        description: 'Developing high performing engineering squads, 1-on-1 coaching, and conflict resolution.',
        level: 'INTERMEDIATE',
        format: 'INSTRUCTOR_LED',
        status: 'PUBLISHED',
        durationMinutes: 180,
        passingScore: 80.0,
        isMandatory: false,
        complianceType: 'NONE',
        createdByEmployeeId: anyEmployee.id,
      },
    });

    // 12c. Course Modules & Content for Security Course
    const existingModules = await prisma.courseModule.findMany({
      where: { courseId: securityCourse.id },
    });
    if (existingModules.length === 0) {
      const module1 = await prisma.courseModule.create({
        data: {
          courseId: securityCourse.id,
          title: 'Module 1: Threat Landscape & Social Engineering',
          description: 'Understanding phishing, spear-phishing, credential theft, and incident response.',
          orderIndex: 1,
          durationMinutes: 45,
        },
      });

      await prisma.courseContent.create({
        data: {
          moduleId: module1.id,
          title: 'Enterprise Threat Landscape Overview',
          contentType: 'VIDEO',
          contentUrl: 'https://cdn.nexus-ai.io/courses/sec/lesson-1.mp4',
          durationMinutes: 20,
          orderIndex: 1,
          isMandatory: true,
        },
      });

      await prisma.courseContent.create({
        data: {
          moduleId: module1.id,
          title: 'Phishing Defense Best Practice Manual',
          contentType: 'DOCUMENT',
          textBody: 'Always verify sender domains, never input credentials on untrusted prompts, report suspicious emails immediately.',
          durationMinutes: 25,
          orderIndex: 2,
          isMandatory: true,
        },
      });

      // Assessment
      const secAssessment = await prisma.courseAssessment.create({
        data: {
          courseId: securityCourse.id,
          title: 'Annual Security Competency Assessment',
          description: 'Mandatory verification exam evaluating threat recognition and incident reporting.',
          passingScore: 80.0,
          durationMinutes: 30,
          maxAttempts: 3,
          isRequired: true,
        },
      });

      await prisma.courseAssessmentQuestion.create({
        data: {
          assessmentId: secAssessment.id,
          questionText: 'What is the primary action to take when receiving an unexpected email requesting urgent credential validation?',
          questionType: 'MULTIPLE_CHOICE',
          points: 10.0,
          options: [
            'Click the link and verify credentials',
            'Forward the email to all teammates',
            'Report the message to Infosec immediately and do not click links',
            'Reply asking the sender for confirmation',
          ],
          correctAnswer: 'Report the message to Infosec immediately and do not click links',
          orderIndex: 1,
        },
      });
    }

    // 12d. Learning Paths
    const backendPath = await prisma.learningPath.upsert({
      where: {
        organizationId_code: {
          organizationId: defaultOrg.id,
          code: 'LP-BE-001',
        },
      },
      update: {},
      create: {
        organizationId: defaultOrg.id,
        title: 'Backend Engineering Master Path',
        slug: 'backend-engineering-master-path',
        code: 'LP-BE-001',
        description: 'Comprehensive curriculum for backend engineers mastering Node.js, distributed databases, cloud orchestration, and security.',
        targetRole: 'Senior Backend Engineer',
        level: 'ADVANCED',
        status: 'PUBLISHED',
        estimatedHours: 40,
        steps: {
          create: [
            {
              courseId: securityCourse.id,
              stepOrder: 1,
              isMandatory: true,
            },
            {
              courseId: cloudArchCourse.id,
              stepOrder: 2,
              isMandatory: true,
            },
          ],
        },
      },
    });

    await prisma.learningPath.upsert({
      where: {
        organizationId_code: {
          organizationId: defaultOrg.id,
          code: 'LP-EM-001',
        },
      },
      update: {},
      create: {
        organizationId: defaultOrg.id,
        title: 'Engineering Management & Leadership Path',
        slug: 'engineering-management-leadership-path',
        code: 'LP-EM-001',
        description: 'Executive development program preparing staff engineers and tech leads for managerial succession.',
        targetRole: 'Engineering Manager',
        level: 'ADVANCED',
        status: 'PUBLISHED',
        estimatedHours: 50,
        steps: {
          create: [
            {
              courseId: poshCourse.id,
              stepOrder: 1,
              isMandatory: true,
            },
            {
              courseId: leadershipCourse.id,
              stepOrder: 2,
              isMandatory: true,
            },
          ],
        },
      },
    });

    // 12e. Certifications Catalog
    const cloudCert = await prisma.certification.upsert({
      where: {
        organizationId_code: {
          organizationId: defaultOrg.id,
          code: 'CERT-ARCH-001',
        },
      },
      update: {},
      create: {
        organizationId: defaultOrg.id,
        courseId: cloudArchCourse.id,
        name: 'NEXUS Certified Cloud Solutions Architect',
        code: 'CERT-ARCH-001',
        description: 'Validated expertise in architecting resilient, secure multi-tenant microservices on Kubernetes.',
        issuer: 'INTERNAL',
        type: 'INTERNAL',
        validityMonths: 24,
        passingScore: 80.0,
        badgeUrl: 'https://cdn.nexus-ai.io/badges/certified-architect.png',
      },
    });

    await prisma.certification.upsert({
      where: {
        organizationId_code: {
          organizationId: defaultOrg.id,
          code: 'CERT-SEC-001',
        },
      },
      update: {},
      create: {
        organizationId: defaultOrg.id,
        courseId: securityCourse.id,
        name: 'Enterprise Information Security & Privacy Credential',
        code: 'CERT-SEC-001',
        description: 'Mandatory annual enterprise certification verifying SOC2, GDPR, and threat defense compliance.',
        issuer: 'INTERNAL',
        type: 'COMPLIANCE',
        validityMonths: 12,
        passingScore: 80.0,
        badgeUrl: 'https://cdn.nexus-ai.io/badges/infosec-certified.png',
      },
    });

    // 12f. Training Event
    const existingEvents = await prisma.trainingEvent.findMany({
      where: { organizationId: defaultOrg.id },
    });
    if (existingEvents.length === 0) {
      await prisma.trainingEvent.create({
        data: {
          organizationId: defaultOrg.id,
          courseId: securityCourse.id,
          title: 'Q1 All-Hands Security Awareness & Phishing Simulation Workshop',
          description: 'Live interactive training session covering zero-trust security and latest threat vectors.',
          eventType: 'VIRTUAL',
          instructorId: anyEmployee.id,
          instructorName: `${anyEmployee.user.firstName} ${anyEmployee.user.lastName}`,
          location: 'Virtual Zoom Hall A',
          meetingUrl: 'https://meet.nexus-ai.io/sec-awareness-q1',
          startTime: new Date(Date.now() + 7 * 86400000),
          endTime: new Date(Date.now() + 7 * 86400000 + 7200000),
          capacity: 100,
          enrolledCount: 42,
          status: 'SCHEDULED',
          isCompliance: true,
        },
      });
    }

    // 12g. Enrollments & Employee Certification for anyEmployee
    await prisma.courseEnrollment.upsert({
      where: {
        courseId_employeeId: {
          courseId: securityCourse.id,
          employeeId: anyEmployee.id,
        },
      },
      update: {},
      create: {
        organizationId: defaultOrg.id,
        courseId: securityCourse.id,
        employeeId: anyEmployee.id,
        enrollmentType: 'MANDATORY_COMPLIANCE',
        status: 'COMPLETED',
        progressPercentage: 100.0,
        score: 92.5,
        certificateIssued: true,
        completedAt: new Date(),
      },
    });

    const certNumber = `CERT-NEXUS-${anyEmployee.employeeCode}-001`;
    await prisma.employeeCertification.upsert({
      where: { certificateNumber: certNumber },
      update: {},
      create: {
        organizationId: defaultOrg.id,
        employeeId: anyEmployee.id,
        certificationId: cloudCert.id,
        certificateNumber: certNumber,
        issueDate: new Date(),
        expiryDate: new Date(Date.now() + 730 * 86400000),
        status: 'ACTIVE',
        verificationStatus: 'VERIFIED',
        verifiedById: anyEmployee.id,
        verifiedAt: new Date(),
        credentialUrl: `https://verify.nexus-ai.io/credentials/${certNumber}`,
      },
    });

    // 12h. Skill Gap Profile
    const existingSkillGap = await prisma.skillGapProfile.findFirst({
      where: { employeeId: anyEmployee.id },
    });
    if (!existingSkillGap) {
      await prisma.skillGapProfile.create({
        data: {
          organizationId: defaultOrg.id,
          employeeId: anyEmployee.id,
          designationId: anyEmployee.designationId,
          overallGapScore: 18.5,
          criticalGapsCount: 1,
          readinessLevel: 'READY_IN_1_YEAR',
          items: {
            create: [
              {
                skillName: 'System Architecture',
                currentLevel: 'INTERMEDIATE',
                targetLevel: 'EXPERT',
                gapNumeric: 2.0,
                priority: 'HIGH',
                recommendedCourseId: cloudArchCourse.id,
              },
              {
                skillName: 'Team Mentorship & Coaching',
                currentLevel: 'BEGINNER',
                targetLevel: 'ADVANCED',
                gapNumeric: 2.0,
                priority: 'MEDIUM',
                recommendedCourseId: leadershipCourse.id,
              },
            ],
          },
        },
      });
    }

    // 12i. Leadership Development Program & Profile
    const leadershipProgram = await prisma.leadershipDevelopmentProgram.create({
      data: {
        organizationId: defaultOrg.id,
        title: 'NEXUS Executive Leadership Accelerator 2026',
        description: 'Elite 6-month cohort for high-potential senior leaders and future executives.',
        cohortName: 'Cohort-2026-Alpha',
        startDate: new Date(),
        endDate: new Date(Date.now() + 180 * 86400000),
        status: 'ACTIVE',
      },
    });

    await prisma.leadershipProfile.upsert({
      where: { employeeId: anyEmployee.id },
      update: {},
      create: {
        organizationId: defaultOrg.id,
        employeeId: anyEmployee.id,
        targetRole: 'Director of Engineering',
        readinessScore: 78.5,
        readinessLevel: 'READY_IN_1_YEAR',
        currentProgramId: leadershipProgram.id,
        flightRisk: 'LOW',
        strengths: ['Distributed Systems', 'Technical Execution', 'Cross-Functional Delivery'],
        developmentAreas: ['Executive Communication', 'Strategic P&L Budgeting'],
      },
    });

    await prisma.leadershipProgramParticipant.create({
      data: {
        programId: leadershipProgram.id,
        employeeId: anyEmployee.id,
        status: 'ACTIVE',
        capstoneProjectScore: 88.0,
        mentorFeedback: 'Demonstrates exceptional architectural clarity; focusing on organizational scaling.',
      },
    });

    // ==========================================
    // 13. Sprint 9: Enterprise Document Management System (DMS)
    // ==========================================
    console.log('Seeding Sprint 9: Enterprise Document Management System (DMS)...');

    const catPolicies = await prisma.documentCategory.upsert({
      where: {
        organizationId_code: {
          organizationId: defaultOrg.id,
          code: 'CAT-POL',
        },
      },
      update: {},
      create: {
        organizationId: defaultOrg.id,
        name: 'Corporate Policies & Governance',
        code: 'CAT-POL',
        description: 'Organization-wide employee handbooks, security standards, and compliance policies',
        icon: 'shield-check',
      },
    });

    const catContracts = await prisma.documentCategory.upsert({
      where: {
        organizationId_code: {
          organizationId: defaultOrg.id,
          code: 'CAT-LEG',
        },
      },
      update: {},
      create: {
        organizationId: defaultOrg.id,
        name: 'Contracts & Legal Agreements',
        code: 'CAT-LEG',
        description: 'Customer Master Services Agreements, vendor NDAs, and contractor scopes',
        icon: 'briefcase',
      },
    });

    const rootFolder = await prisma.documentFolder.upsert({
      where: {
        organizationId_path: {
          organizationId: defaultOrg.id,
          path: '/policies',
        },
      },
      update: {},
      create: {
        organizationId: defaultOrg.id,
        name: 'Policies & Standards',
        path: '/policies',
        createdById: adminUser.id,
        color: '#4F46E5',
      },
    });

    // Retention Policies
    await prisma.documentRetentionPolicy.upsert({
      where: {
        organizationId_documentType: {
          organizationId: defaultOrg.id,
          documentType: 'POLICY',
        },
      },
      update: {},
      create: {
        organizationId: defaultOrg.id,
        name: 'Corporate Policy Retention Standard',
        documentType: 'POLICY',
        retentionYears: 10,
        actionOnExpiry: 'AUTO_ARCHIVE',
      },
    });

    await prisma.documentRetentionPolicy.upsert({
      where: {
        organizationId_documentType: {
          organizationId: defaultOrg.id,
          documentType: 'CONTRACT',
        },
      },
      update: {},
      create: {
        organizationId: defaultOrg.id,
        name: 'Commercial Contract Legal Retention',
        documentType: 'CONTRACT',
        retentionYears: 7,
        actionOnExpiry: 'AUTO_ARCHIVE',
        legalHoldNotice: 'Statutory audit limitation period applies.',
      },
    });

    // Expiry Rules
    await prisma.documentExpiryRule.upsert({
      where: {
        organizationId_documentType: {
          organizationId: defaultOrg.id,
          documentType: 'EMPLOYEE_DOCUMENT',
        },
      },
      update: {},
      create: {
        organizationId: defaultOrg.id,
        documentType: 'EMPLOYEE_DOCUMENT',
        ruleName: 'Expatriate Visa & Passport Expiry Escalation',
        alertDays: [90, 60, 30, 7],
        escalationEmail: 'immigration-compliance@nexus-ai.io',
      },
    });

    // Seed Sample Governed Document
    const sampleDoc = await prisma.document.upsert({
      where: { documentNumber: 'DOC-2026-POL-001' },
      update: {},
      create: {
        organizationId: defaultOrg.id,
        documentNumber: 'DOC-2026-POL-001',
        title: 'Global Information Security & Acceptable Use Policy 2026',
        documentType: 'POLICY',
        classification: 'INTERNAL',
        status: 'APPROVED',
        currentVersionNumber: '1.0',
        fileType: 'PDF',
        fileUrl: 'https://cdn.nexus-ai.io/documents/infosec-policy-2026.pdf',
        fileSize: 2048576,
        checksumSha256: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
        mimeType: 'application/pdf',
        ownerId: adminUser.id,
        categoryId: catPolicies.id,
        folderId: rootFolder.id,
        retentionUntil: new Date(Date.now() + 10 * 365 * 86400000),
        description: 'Mandatory information security standard applicable across all NEXUS AI subsidiaries and workforce members.',
      },
    });

    await prisma.documentVersion.create({
      data: {
        documentId: sampleDoc.id,
        versionNumber: '1.0',
        createdById: adminUser.id,
        isMajor: false,
        fileUrl: 'https://cdn.nexus-ai.io/documents/infosec-policy-2026.pdf',
        fileSize: 2048576,
        checksumSha256: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
        changeSummary: 'Initial published policy ratified by CISO and Risk Committee.',
      },
    });

    await prisma.documentSearchIndex.upsert({
      where: { documentId: sampleDoc.id },
      update: {},
      create: {
        documentId: sampleDoc.id,
        organizationId: defaultOrg.id,
        searchVector: 'global information security acceptable use policy 2026 infosec ciso iso27001 compliance internal',
        keywords: ['infosec', 'policy', 'security', 'ciso', 'iso27001', 'compliance'],
      },
    });
  }

  console.log('Seed completed successfully.');
}

main()
  .catch((error: unknown) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

