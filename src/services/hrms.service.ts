import { apiClient } from '../api/client';
import { ApiSuccessResponse } from '../api/types';
import {
  Employee,
  Department,
  Team,
  Designation,
  PaginatedResponse,
  ListEmployeesParams,
  CreateEmployeeInput,
  CreateDepartmentInput,
  CreateTeamInput,
  CreateDesignationInput,
  OrganizationStructureNode,
} from '../types/hrms.types';

export class HrmsService {
  // ==========================================
  // EMPLOYEES API
  // ==========================================

  async listEmployees(params?: ListEmployeesParams): Promise<PaginatedResponse<Employee>> {
    const res = await apiClient.get<unknown, ApiSuccessResponse<PaginatedResponse<Employee>>>(
      '/employees',
      { params }
    );
    return res.data || { items: [], pagination: { page: 1, limit: 10, total: 0, totalPages: 0 } };
  }

  async getEmployeeById(id: string): Promise<Employee> {
    const res = await apiClient.get<unknown, ApiSuccessResponse<Employee>>(`/employees/${id}`);
    return res.data;
  }

  async createEmployee(data: CreateEmployeeInput): Promise<Employee> {
    const res = await apiClient.post<unknown, ApiSuccessResponse<Employee>>('/employees', data);
    return res.data;
  }

  async updateEmployee(id: string, data: Partial<CreateEmployeeInput>): Promise<Employee> {
    const res = await apiClient.patch<unknown, ApiSuccessResponse<Employee>>(`/employees/${id}`, data);
    return res.data;
  }

  async deleteEmployee(id: string): Promise<void> {
    await apiClient.delete(`/employees/${id}`);
  }

  async getReportingTree(id: string): Promise<any> {
    const res = await apiClient.get<unknown, ApiSuccessResponse<any>>(`/employees/${id}/reporting-tree`);
    return res.data;
  }

  // ==========================================
  // DEPARTMENTS API
  // ==========================================

  async listDepartments(params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    parentDepartmentId?: string;
  }): Promise<PaginatedResponse<Department>> {
    const res = await apiClient.get<unknown, ApiSuccessResponse<PaginatedResponse<Department>>>(
      '/departments',
      { params }
    );
    return res.data || { items: [], pagination: { page: 1, limit: 10, total: 0, totalPages: 0 } };
  }

  async getDepartmentById(id: string): Promise<Department> {
    const res = await apiClient.get<unknown, ApiSuccessResponse<Department>>(`/departments/${id}`);
    return res.data;
  }

  async createDepartment(data: CreateDepartmentInput): Promise<Department> {
    const res = await apiClient.post<unknown, ApiSuccessResponse<Department>>('/departments', data);
    return res.data;
  }

  async updateDepartment(id: string, data: Partial<CreateDepartmentInput>): Promise<Department> {
    const res = await apiClient.patch<unknown, ApiSuccessResponse<Department>>(`/departments/${id}`, data);
    return res.data;
  }

  async deleteDepartment(id: string): Promise<void> {
    await apiClient.delete(`/departments/${id}`);
  }

  // ==========================================
  // TEAMS API
  // ==========================================

  async listTeams(params?: {
    page?: number;
    limit?: number;
    search?: string;
    departmentId?: string;
    status?: string;
  }): Promise<PaginatedResponse<Team>> {
    const res = await apiClient.get<unknown, ApiSuccessResponse<PaginatedResponse<Team>>>(
      '/teams',
      { params }
    );
    return res.data || { items: [], pagination: { page: 1, limit: 10, total: 0, totalPages: 0 } };
  }

  async getTeamById(id: string): Promise<Team> {
    const res = await apiClient.get<unknown, ApiSuccessResponse<Team>>(`/teams/${id}`);
    return res.data;
  }

  async createTeam(data: CreateTeamInput): Promise<Team> {
    const res = await apiClient.post<unknown, ApiSuccessResponse<Team>>('/teams', data);
    return res.data;
  }

  async updateTeam(id: string, data: Partial<CreateTeamInput>): Promise<Team> {
    const res = await apiClient.patch<unknown, ApiSuccessResponse<Team>>(`/teams/${id}`, data);
    return res.data;
  }

  async deleteTeam(id: string): Promise<void> {
    await apiClient.delete(`/teams/${id}`);
  }

  // ==========================================
  // DESIGNATIONS API
  // ==========================================

  async listDesignations(params?: {
    page?: number;
    limit?: number;
    search?: string;
    level?: number;
  }): Promise<PaginatedResponse<Designation>> {
    const res = await apiClient.get<unknown, ApiSuccessResponse<PaginatedResponse<Designation>>>(
      '/designations',
      { params }
    );
    return res.data || { items: [], pagination: { page: 1, limit: 10, total: 0, totalPages: 0 } };
  }

  async getDesignationById(id: string): Promise<Designation> {
    const res = await apiClient.get<unknown, ApiSuccessResponse<Designation>>(`/designations/${id}`);
    return res.data;
  }

  async createDesignation(data: CreateDesignationInput): Promise<Designation> {
    const res = await apiClient.post<unknown, ApiSuccessResponse<Designation>>('/designations', data);
    return res.data;
  }

  async updateDesignation(id: string, data: Partial<CreateDesignationInput>): Promise<Designation> {
    const res = await apiClient.patch<unknown, ApiSuccessResponse<Designation>>(`/designations/${id}`, data);
    return res.data;
  }

  async deleteDesignation(id: string): Promise<void> {
    await apiClient.delete(`/designations/${id}`);
  }

  // ==========================================
  // ORGANIZATIONS & STRUCTURE API
  // ==========================================

  async getOrganizationStructure(): Promise<OrganizationStructureNode[]> {
    try {
      const [deptRes, teamRes] = await Promise.all([
        this.listDepartments({ limit: 100 }),
        this.listTeams({ limit: 200 }),
      ]);

      const departments = deptRes.items || [];
      const teams = teamRes.items || [];

      // Map into hierarchy nodes
      return departments.map((dept) => {
        const deptTeams = teams.filter((t) => t.departmentId === dept.id);
        return {
          id: dept.id,
          name: dept.name,
          type: 'department',
          headcount: dept.counts?.employees || 0,
          children: deptTeams.map((t) => ({
            id: t.id,
            name: t.name,
            type: 'team',
            headcount: t.counts?.employees || 0,
            leadName: t.teamLead ? `${t.teamLead.firstName} ${t.teamLead.lastName}` : undefined,
          })),
        };
      });
    } catch {
      return [];
    }
  }
}

export const hrmsService = new HrmsService();
