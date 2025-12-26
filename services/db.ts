import { Employee, Team, LeaveRequest } from '../types';
import { DateUtils, Storage } from '../utils';

const initialEmployees: Employee[] = [
    { id: 'emp1', name: 'Alex Chen', team_id: 'team1', role: 'manager', annual_leave_total: 20, annual_leave_used: 5, sick_leave_total: 30, sick_leave_used: 1, personal_leave_total: 7, personal_leave_used: 0, color_hue: 210 },
    { id: 'emp2', name: 'Sarah Lin', team_id: 'team1', role: 'employee', annual_leave_total: 14, annual_leave_used: 10, sick_leave_total: 30, sick_leave_used: 0, personal_leave_total: 7, personal_leave_used: 1, color_hue: 340 },
    { id: 'emp3', name: 'John Wu', team_id: 'team2', role: 'manager', annual_leave_total: 20, annual_leave_used: 2, sick_leave_total: 30, sick_leave_used: 2, personal_leave_total: 7, personal_leave_used: 0, color_hue: 150 },
    { id: 'emp4', name: 'Emily Chang', team_id: 'team2', role: 'employee', annual_leave_total: 14, annual_leave_used: 0, sick_leave_total: 30, sick_leave_used: 0, personal_leave_total: 7, personal_leave_used: 0, color_hue: 30 },
    { id: 'emp5', name: 'Jimmy Liu', team_id: 'team1', role: 'employee', annual_leave_total: 14, annual_leave_used: 1, sick_leave_total: 30, sick_leave_used: 0, personal_leave_total: 7, personal_leave_used: 0, color_hue: 270 },
];

const initialTeams: Team[] = [
    { id: 'team1', name: 'PT', manager_id: 'emp1', description: 'Physical Therapy' },
    { id: 'team2', name: 'OT', manager_id: 'emp3', description: 'Occupational Therapy' },
    { id: 'team3', name: 'ST', manager_id: '', description: 'Speech Therapy' },
];

const initialRequests: LeaveRequest[] = [
    { id: 'req1', employee_id: 'emp2', type: 'annual', status: 'approved', start_datetime: DateUtils.toLocalISOString(new Date(Date.now() - 86400000 * 2)), end_datetime: DateUtils.toLocalISOString(new Date(Date.now() + 86400000)), duration_minutes: 1440, created_date: DateUtils.toLocalISOString(new Date()) },
    { id: 'req2', employee_id: 'emp4', type: 'sick', status: 'pending', start_datetime: DateUtils.toLocalISOString(new Date(Date.now() + 86400000 * 5)), end_datetime: DateUtils.toLocalISOString(new Date(Date.now() + 86400000 * 6)), duration_minutes: 480, created_date: DateUtils.toLocalISOString(new Date()) },
    { id: 'req3', employee_id: 'emp5', type: 'annual', status: 'approved', start_datetime: DateUtils.toLocalISOString(new Date(Date.now())), end_datetime: DateUtils.toLocalISOString(new Date(Date.now() + 86400000)), duration_minutes: 480, created_date: DateUtils.toLocalISOString(new Date()) }
];

let employees = Storage.get<Employee[]>('lf_employees_v2', initialEmployees);
let teams = Storage.get<Team[]>('lf_teams_v2', initialTeams);
let requests = Storage.get<LeaveRequest[]>('lf_requests_v2', initialRequests);

export const DB = {
    Employee: {
        list: async (): Promise<Employee[]> => [...employees],
        create: async (data: Omit<Employee, 'id' | 'color_hue'>): Promise<Employee> => {
            const newEmp: Employee = { 
                ...data, 
                id: `emp${Date.now()}`, 
                color_hue: Math.floor(Math.random() * 360) 
            };
            employees.push(newEmp);
            Storage.set('lf_employees_v2', employees);
            return newEmp;
        },
        update: async (id: string, data: Partial<Employee>): Promise<void> => {
            const idx = employees.findIndex(e => e.id === id);
            if (idx > -1) {
                employees[idx] = { ...employees[idx], ...data };
                Storage.set('lf_employees_v2', employees);
            }
        },
        delete: async (id: string): Promise<void> => {
            employees = employees.filter(e => e.id !== id);
            Storage.set('lf_employees_v2', employees);
            requests = requests.filter(r => r.employee_id !== id);
            Storage.set('lf_requests_v2', requests);
        }
    },
    Team: {
        list: async (): Promise<Team[]> => [...teams],
        create: async (data: Omit<Team, 'id'>): Promise<Team> => {
            const newTeam = { ...data, id: `team${Date.now()}` };
            teams.push(newTeam);
            Storage.set('lf_teams_v2', teams);
            return newTeam;
        },
        update: async (id: string, data: Partial<Team>): Promise<void> => {
            const idx = teams.findIndex(t => t.id === id);
            if (idx > -1) {
                teams[idx] = { ...teams[idx], ...data };
                Storage.set('lf_teams_v2', teams);
            }
        }
    },
    LeaveRequest: {
        list: async (): Promise<LeaveRequest[]> => [...requests],
        create: async (data: Omit<LeaveRequest, 'id' | 'created_date' | 'duration_minutes'>): Promise<LeaveRequest> => {
            const newReq: LeaveRequest = { 
                ...data, 
                id: `req${Date.now()}`, 
                created_date: DateUtils.toLocalISOString(new Date()),
                duration_minutes: 0 // Calculate if needed
            };
            requests.push(newReq);
            Storage.set('lf_requests_v2', requests);
            return newReq;
        },
        update: async (id: string, data: Partial<LeaveRequest>): Promise<void> => {
            const idx = requests.findIndex(r => r.id === id);
            if (idx > -1) {
                requests[idx] = { ...requests[idx], ...data };
                Storage.set('lf_requests_v2', requests);
            }
        },
        delete: async (id: string): Promise<void> => {
            requests = requests.filter(r => r.id !== id);
            Storage.set('lf_requests_v2', requests);
        }
    }
};