
import React, { useState, useEffect, useMemo } from 'react';
import { 
    Calendar, BarChart3, Users, FileText, Plus, CheckCircle, 
    Clock, AlertCircle, TrendingUp, ChevronLeft, ChevronRight, 
    Edit, Trash2, Menu, LogOut, ArrowLeft, MoreHorizontal,
    FileSpreadsheet, Download, Filter, AlertTriangle, X,
    ArrowUpDown, ArrowUp, ArrowDown
} from 'lucide-react';
import { 
    PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, 
    XAxis, YAxis, Tooltip, Legend, CartesianGrid 
} from 'recharts';

import { Button, Badge, Select, Input, Modal, Card, CardHeader, CardTitle, CardContent } from './components/UIComponents';
import { DB } from './services/db';
import { DateUtils, TimeUtils } from './utils';
import { Employee, LeaveRequest, Team, User } from './types';

// --- FORMS & DIALOGS ---

const LeaveRequestForm = ({ initialData, onClose }: { initialData?: Partial<LeaveRequest>, onClose: () => void }) => {
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [formData, setFormData] = useState({
        employee_id: initialData?.employee_id || '',
        type: initialData?.type || 'annual',
        start_datetime: initialData?.start_datetime || DateUtils.toLocalISOString(new Date()),
        end_datetime: initialData?.end_datetime || DateUtils.toLocalISOString(new Date()),
        reason: initialData?.reason || '',
        status: initialData?.status || 'pending'
    });

    useEffect(() => {
        DB.Employee.list().then(setEmployees);
    }, []);

    const hours = Array.from({ length: 24 }, (_, i) => i.toString().padStart(2, '0'));
    const minutes = Array.from({ length: 60 }, (_, i) => i.toString().padStart(2, '0'));

    const handleDateTimeChange = (field: 'start_datetime' | 'end_datetime', part: 'date' | 'hour' | 'minute', value: string) => {
        if (!value) return;
        const currentIso = formData[field];
        let dateObj = DateUtils.parseISO(currentIso);
        if (isNaN(dateObj.getTime())) dateObj = new Date();

        const validDate = new Date(dateObj);

        if (part === 'date') {
            const [y, m, d] = value.split('-').map(Number);
            if (y && m && d) {
                validDate.setFullYear(y, m - 1, d);
            }
        } else if (part === 'hour') {
            validDate.setHours(parseInt(value, 10));
        } else if (part === 'minute') {
            validDate.setMinutes(parseInt(value, 10));
        }
        setFormData(prev => ({ ...prev, [field]: DateUtils.toLocalISOString(validDate) }));
    };

    const getDateParts = (isoString: string) => {
        const d = DateUtils.parseISO(isoString);
        const valid = !isNaN(d.getTime()) ? d : new Date();
        return {
            date: [
                valid.getFullYear(),
                (valid.getMonth() + 1).toString().padStart(2, '0'),
                valid.getDate().toString().padStart(2, '0')
            ].join('-'),
            hour: valid.getHours().toString().padStart(2, '0'),
            minute: valid.getMinutes().toString().padStart(2, '0')
        };
    };

    const startParts = getDateParts(formData.start_datetime);
    const endParts = getDateParts(formData.end_datetime);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (initialData?.id) {
            await DB.LeaveRequest.update(initialData.id, formData);
        } else {
            await DB.LeaveRequest.create(formData);
        }
        onClose();
    };

    const handleDelete = async () => {
        if (initialData?.id) {
            await DB.LeaveRequest.delete(initialData.id);
            onClose();
        }
    }

    const TimeSelect = ({ value, onChange, options }: { value: string, onChange: (v: string) => void, options: string[] }) => (
        <select value={value} onChange={(e) => onChange(e.target.value)}
            className="h-9 rounded-md border border-slate-200 bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-sky-500"
        >
            {options.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
    );

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">員工</label>
                <select 
                    value={formData.employee_id} 
                    onChange={(e) => setFormData(prev => ({ ...prev, employee_id: e.target.value }))}
                    className="flex h-9 w-full rounded-md border border-slate-200 bg-white px-3 py-1 text-sm shadow-sm transition-colors focus:ring-1 focus:ring-sky-500 focus:outline-none"
                >
                    <option value="">選擇員工...</option>
                    {employees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                </select>
            </div>
            <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">類型</label>
                <select 
                    value={formData.type} 
                    onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value as any }))}
                    className="flex h-9 w-full rounded-md border border-slate-200 bg-white px-3 py-1 text-sm shadow-sm transition-colors focus:ring-1 focus:ring-sky-500 focus:outline-none"
                >
                    <option value="annual">特休</option>
                    <option value="sick">病假</option>
                    <option value="personal">事假</option>
                </select>
            </div>
            <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">開始時間</label>
                <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
                    <div className="flex-1">
                        <Input type="date" value={startParts.date} onChange={(e) => handleDateTimeChange('start_datetime', 'date', e.target.value)} />
                    </div>
                    <div className="flex gap-2 items-center">
                        <TimeSelect value={startParts.hour} onChange={(v) => handleDateTimeChange('start_datetime', 'hour', v)} options={hours} />
                        <span className="text-slate-400">:</span>
                        <TimeSelect value={startParts.minute} onChange={(v) => handleDateTimeChange('start_datetime', 'minute', v)} options={minutes} />
                    </div>
                </div>
            </div>
            <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">結束時間</label>
                <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
                    <div className="flex-1">
                        <Input type="date" value={endParts.date} onChange={(e) => handleDateTimeChange('end_datetime', 'date', e.target.value)} />
                    </div>
                    <div className="flex gap-2 items-center">
                        <TimeSelect value={endParts.hour} onChange={(v) => handleDateTimeChange('end_datetime', 'hour', v)} options={hours} />
                        <span className="text-slate-400">:</span>
                        <TimeSelect value={endParts.minute} onChange={(v) => handleDateTimeChange('end_datetime', 'minute', v)} options={minutes} />
                    </div>
                </div>
            </div>
            {initialData?.id && (
                <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">狀態</label>
                    <select 
                        value={formData.status} 
                        onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value as any }))}
                        className="flex h-9 w-full rounded-md border border-slate-200 bg-white px-3 py-1 text-sm shadow-sm transition-colors focus:ring-1 focus:ring-sky-500 focus:outline-none"
                    >
                        <option value="pending">待審核</option>
                        <option value="approved">已核准</option>
                        <option value="rejected">已拒絕</option>
                    </select>
                </div>
            )}
            
            <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-4 mt-6 border-t border-slate-100">
                {initialData?.id && (
                     <Button type="button" variant="destructive" onClick={handleDelete} className="w-full sm:w-auto h-12 sm:h-9">
                         <Trash2 className="w-4 h-4 mr-2" /> 刪除
                     </Button>
                )}
                <div className="flex flex-col-reverse sm:flex-row gap-3 w-full sm:w-auto">
                     <Button type="button" variant="outline" onClick={onClose} className="w-full sm:w-auto h-12 sm:h-9">取消</Button>
                     <Button type="submit" className="w-full sm:w-auto h-12 sm:h-9">{initialData?.id ? '更新' : '建立'}</Button>
                </div>
            </div>
        </form>
    );
};

const EmployeeForm = ({ initialData, teams, onClose, onSuccess }: { initialData?: Partial<Employee>, teams: Team[], onClose: () => void, onSuccess: () => void }) => {
    const [formData, setFormData] = useState({
        name: initialData?.name || '',
        team_id: initialData?.team_id || (teams[0]?.id || ''),
        role: initialData?.role || 'employee',
        annual_leave_total: initialData?.annual_leave_total ?? 14,
        sick_leave_total: initialData?.sick_leave_total ?? 30,
        personal_leave_total: initialData?.personal_leave_total ?? 7,
        annual_leave_used: initialData?.annual_leave_used || 0,
        sick_leave_used: initialData?.sick_leave_used || 0,
        personal_leave_used: initialData?.personal_leave_used || 0
    });

    useEffect(() => {
        if (initialData) {
            setFormData({
                name: initialData.name || '',
                team_id: initialData.team_id || (teams[0]?.id || ''),
                role: initialData.role || 'employee',
                annual_leave_total: initialData.annual_leave_total ?? 14,
                sick_leave_total: initialData.sick_leave_total ?? 30,
                personal_leave_total: initialData.personal_leave_total ?? 7,
                annual_leave_used: initialData.annual_leave_used || 0,
                sick_leave_used: initialData.sick_leave_used || 0,
                personal_leave_used: initialData.personal_leave_used || 0
            });
        }
    }, [initialData, teams]);

    const handleChange = (field: string, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const payload = {
            ...formData,
            role: formData.role as 'manager' | 'employee'
        };
        
        if (initialData?.id) {
            await DB.Employee.update(initialData.id, payload);
        } else {
            await DB.Employee.create(payload);
        }
        onSuccess();
    };

    const handleDelete = async () => {
        if (initialData?.id) {
            if (window.confirm(`確定要刪除 ${formData.name} 嗎?`)) {
                await DB.Employee.delete(initialData.id);
                onSuccess();
            }
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
             <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">姓名</label>
                <Input value={formData.name} onChange={e => handleChange('name', e.target.value)} required placeholder="輸入員工姓名" />
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">所屬團隊</label>
                    <select 
                        value={formData.team_id} 
                        onChange={e => handleChange('team_id', e.target.value)}
                        className="flex h-9 w-full rounded-md border border-slate-200 bg-white px-3 py-1 text-sm shadow-sm transition-colors focus:ring-1 focus:ring-sky-500 focus:outline-none"
                    >
                        {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                </div>
                 <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">職位</label>
                    <select 
                        value={formData.role} 
                        onChange={e => handleChange('role', e.target.value)}
                        className="flex h-9 w-full rounded-md border border-slate-200 bg-white px-3 py-1 text-sm shadow-sm transition-colors focus:ring-1 focus:ring-sky-500 focus:outline-none"
                    >
                        <option value="employee">員工</option>
                        <option value="manager">主管</option>
                    </select>
                </div>
            </div>

            <div className="border-t border-slate-100 pt-4 mt-2">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">假別額度 (天/年)</h4>
                <div className="grid grid-cols-3 gap-3">
                     <div className="space-y-2">
                        <label className="text-xs font-medium text-slate-700">特休</label>
                        <Input type="number" value={formData.annual_leave_total} onChange={e => handleChange('annual_leave_total', parseInt(e.target.value) || 0)} />
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-medium text-slate-700">病假</label>
                        <Input type="number" value={formData.sick_leave_total} onChange={e => handleChange('sick_leave_total', parseInt(e.target.value) || 0)} />
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-medium text-slate-700">事假</label>
                        <Input type="number" value={formData.personal_leave_total} onChange={e => handleChange('personal_leave_total', parseInt(e.target.value) || 0)} />
                    </div>
                </div>
            </div>

            <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-4 border-t border-slate-100 mt-2">
                {initialData?.id && (
                    <Button type="button" variant="destructive" onClick={handleDelete} className="w-full sm:w-auto">
                        <Trash2 className="w-4 h-4 mr-2" /> 刪除
                    </Button>
                )}
                <div className="flex gap-3 w-full sm:w-auto justify-end">
                    <Button type="button" variant="outline" onClick={onClose}>取消</Button>
                    <Button type="submit">{initialData?.id ? '儲存變更' : '新增員工'}</Button>
                </div>
            </div>
        </form>
    );
};

// --- PAGES ---

const CalendarPage = () => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [view, setView] = useState<'month' | 'week' | 'list'>('month');
    const [requests, setRequests] = useState<LeaveRequest[]>([]);
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [showForm, setShowForm] = useState(false);
    const [selectedEvent, setSelectedEvent] = useState<Partial<LeaveRequest> | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<LeaveRequest | null>(null);
    const [sortConfig, setSortConfig] = useState<{ key: 'date' | 'status', direction: 'asc' | 'desc' } | null>(null);

    const SLOT_HEIGHT = 60;

    const loadData = async () => {
        const [reqs, emps] = await Promise.all([DB.LeaveRequest.list(), DB.Employee.list()]);
        setRequests(reqs);
        setEmployees(emps);
    };

    useEffect(() => {
        loadData();
    }, [showForm]);

    const handlePrev = () => setCurrentDate(view === 'month' ? new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1) : DateUtils.addDays(currentDate, -7));
    const handleNext = () => setCurrentDate(view === 'month' ? new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1) : DateUtils.addDays(currentDate, 7));
    const handleToday = () => setCurrentDate(new Date());

    const handleDateClick = (date: Date) => {
        const now = new Date();
        const start = new Date(date);
        start.setHours(now.getHours(), 0, 0, 0);
        const end = new Date(start);
        end.setHours(start.getHours() + 1);

        setSelectedEvent({
            start_datetime: DateUtils.toLocalISOString(start),
            end_datetime: DateUtils.toLocalISOString(end),
            type: 'annual',
            status: 'pending'
        });
        setShowForm(true);
    };

    const confirmDelete = async () => {
        if (deleteTarget) {
            await DB.LeaveRequest.delete(deleteTarget.id);
            setDeleteTarget(null);
            loadData();
        }
    };

    const handleSort = (key: 'date' | 'status') => {
        let direction: 'asc' | 'desc' = 'asc';
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const getSortIcon = (key: 'date' | 'status') => {
        if (!sortConfig || sortConfig.key !== key) return <ArrowUpDown className="w-3 h-3 text-slate-300 ml-1" />;
        return sortConfig.direction === 'asc' 
            ? <ArrowUp className="w-3 h-3 text-sky-600 ml-1" /> 
            : <ArrowDown className="w-3 h-3 text-sky-600 ml-1" />;
    };

    const renderYearView = () => {
        const months = [];
        const today = new Date();
        const monthsToRender = 13;

        for (let i = 0; i < monthsToRender; i++) {
            const monthDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + i, 1);
            const year = monthDate.getFullYear();
            const month = monthDate.getMonth();
            const daysInMonth = new Date(year, month + 1, 0).getDate();
            const firstDayOfWeek = new Date(year, month, 1).getDay();
            const adjustedStartingDay = (firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1);
            
            const days = [];
            
            for (let j = 0; j < adjustedStartingDay; j++) {
                days.push(<div key={`empty-${year}-${month}-${j}`} className="bg-slate-50/30 border-b border-r border-slate-100/50"></div>);
            }

            for (let day = 1; day <= daysInMonth; day++) {
                const date = new Date(year, month, day);
                const isToday = DateUtils.isSameDay(date, today);
                const dayRequests = requests.filter(r => {
                    const start = DateUtils.parseISO(r.start_datetime);
                    const end = DateUtils.parseISO(r.end_datetime);
                    return DateUtils.isSameDay(date, start) || (date > start && date < end) || DateUtils.isSameDay(date, end);
                });

                days.push(
                    <div 
                        key={`${year}-${month}-${day}`} 
                        className={`min-h-[100px] border-b border-r border-slate-100 p-1 transition-colors hover:bg-slate-50 relative group ${isToday ? 'bg-sky-50/40' : 'bg-white'}`}
                        onClick={() => handleDateClick(date)}
                    >
                        <div className="flex justify-between items-start">
                            <span className={`text-sm font-bold w-7 h-7 flex items-center justify-center rounded-full transition-all ${isToday ? 'bg-sky-600 text-white shadow-md scale-105' : 'text-slate-700 group-hover:bg-slate-200'}`}>
                                {day}
                            </span>
                        </div>
                        <div className="mt-1 space-y-1">
                            {dayRequests.map((evt, idx) => {
                                const emp = employees.find(e => e.id === evt.employee_id);
                                if (!emp) return null;
                                return (
                                    <div key={idx} onClick={(e) => { e.stopPropagation(); setSelectedEvent(evt); setShowForm(true); }}
                                        className="text-[10px] px-1.5 py-0.5 rounded-sm truncate text-white shadow-sm cursor-pointer hover:opacity-90 font-medium transform transition-transform hover:scale-[1.02]"
                                        style={{ backgroundColor: TimeUtils.colorForEmployee(emp) }}
                                    >
                                        {emp.name}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                );
            }

            months.push(
                <div key={`${year}-${month}`} className="mb-10 last:mb-24">
                    <div className="sticky top-[38px] z-10 bg-[#fdfbf7]/95 backdrop-blur-sm px-1 py-3 mb-2 border-b border-slate-200/60">
                         <h3 className="text-xl font-black text-slate-900 flex items-center gap-2 tracking-tight">
                             {DateUtils.format(monthDate, 'yyyy年 MMMM')}
                         </h3>
                    </div>
                    <div className="grid grid-cols-7 border-t border-l border-slate-200 rounded-xl overflow-hidden shadow-sm bg-white ring-1 ring-slate-100 min-w-[700px]">
                        {days}
                    </div>
                </div>
            );
        }

        const weekHeaders = ['一', '二', '三', '四', '五', '六', '日'];

        return (
            <div className="h-full overflow-y-auto pr-1 scroll-smooth overflow-x-auto">
                <div className="sticky top-0 z-20 grid grid-cols-7 bg-white/95 backdrop-blur border-b border-slate-200 shadow-sm mb-2 rounded-t-lg min-w-[700px]">
                    {weekHeaders.map((d, i) => (
                        <div key={i} className="py-2.5 text-center text-xs font-black text-slate-400 uppercase tracking-widest bg-slate-50/50">
                            {d}
                        </div>
                    ))}
                </div>
                <div className="px-1 min-w-[700px]">
                    {months}
                </div>
            </div>
        );
    };

    const renderWeekGrid = () => {
        const weekStart = DateUtils.startOfWeek(currentDate);
        const weekDays = Array.from({ length: 7 }, (_, i) => DateUtils.addDays(weekStart, i));
        const hours = Array.from({ length: 24 }, (_, i) => i);

        const getDayEvents = (day: Date) => {
            const dayEvents = requests.filter(req => {
                const start = DateUtils.parseISO(req.start_datetime);
                const end = DateUtils.parseISO(req.end_datetime);
                return DateUtils.isWithinInterval(day, { start, end }) || DateUtils.isSameDay(start, day) || DateUtils.isSameDay(end, day);
            }).map(req => {
                const emp = employees.find(e => e.id === req.employee_id);
                if (!emp) return null;
                const start = DateUtils.parseISO(req.start_datetime);
                const end = DateUtils.parseISO(req.end_datetime);
                
                let displayStart = start;
                let displayEnd = end;
                if (!DateUtils.isSameDay(start, day)) {
                    displayStart = new Date(day);
                    displayStart.setHours(0, 0, 0, 0);
                }
                if (!DateUtils.isSameDay(end, day)) {
                    displayEnd = new Date(day);
                    displayEnd.setHours(23, 59, 59, 999);
                }

                const startMins = displayStart.getHours() * 60 + displayStart.getMinutes();
                const endMins = displayEnd.getHours() * 60 + displayEnd.getMinutes();
                const durationMins = Math.max(endMins - startMins, 30);
                
                return { req, emp, startMins, endMins, durationMins };
            }).filter(item => item !== null) as { req: LeaveRequest, emp: Employee, startMins: number, endMins: number, durationMins: number }[];

            dayEvents.sort((a, b) => a.startMins - b.startMins || b.durationMins - a.durationMins);

            const layoutedEvents: { req: LeaveRequest, emp: Employee, style: React.CSSProperties, colCount: number }[] = [];
            let cluster: typeof dayEvents = [];
            let clusterEnd = -1;

            const processCluster = (events: typeof dayEvents) => {
                const columns: typeof dayEvents[] = [];
                events.forEach(ev => {
                    let placed = false;
                    for (const col of columns) {
                        const last = col[col.length - 1];
                        if (last.endMins <= ev.startMins) {
                            col.push(ev);
                            placed = true;
                            break;
                        }
                    }
                    if (!placed) columns.push([ev]);
                });

                const width = 100 / columns.length;
                columns.forEach((col, colIndex) => {
                    col.forEach(ev => {
                        layoutedEvents.push({
                            req: ev.req,
                            emp: ev.emp,
                            colCount: columns.length,
                            style: {
                                position: 'absolute',
                                top: `${(ev.startMins / 60) * SLOT_HEIGHT}px`,
                                height: `${Math.max((ev.durationMins / 60) * SLOT_HEIGHT, 40)}px`,
                                left: `${colIndex * width}%`,
                                width: `${width}%`,
                                backgroundColor: TimeUtils.colorForEmployee(ev.emp),
                                zIndex: 10 + colIndex
                            }
                        });
                    });
                });
            };

            dayEvents.forEach(ev => {
                if (cluster.length === 0) {
                    cluster.push(ev);
                    clusterEnd = ev.endMins;
                } else {
                    if (ev.startMins < clusterEnd) {
                        cluster.push(ev);
                        clusterEnd = Math.max(clusterEnd, ev.endMins);
                    } else {
                        processCluster(cluster);
                        cluster = [ev];
                        clusterEnd = ev.endMins;
                    }
                }
            });
            if (cluster.length > 0) processCluster(cluster);

            return layoutedEvents;
        };

        return (
            <div className="h-[600px] overflow-auto border border-slate-200 rounded-lg bg-white relative">
                <div className="min-w-[700px] h-full flex flex-col">
                    <div className="flex border-b border-slate-200 sticky top-0 bg-white z-20 shadow-sm">
                        <div className="w-16 flex-shrink-0 border-r border-slate-200 bg-slate-50 sticky left-0 z-30"></div>
                        {weekDays.map((day, i) => (
                            <div key={i} className="flex-1 text-center py-2 border-r border-slate-200 last:border-r-0 bg-slate-50 font-medium text-sm">
                                <div className="text-slate-500 uppercase text-[10px] tracking-wider mb-0.5">{DateUtils.format(day, 'EEE')}</div>
                                <div className={`text-base ${DateUtils.isToday(day) ? 'text-sky-600 font-bold' : 'text-slate-900'}`}>{DateUtils.format(day, 'd')}</div>
                            </div>
                        ))}
                    </div>
                    <div className="flex flex-1 relative">
                        <div className="w-16 flex-shrink-0 border-r border-slate-200 bg-slate-50 sticky left-0 z-30">
                            {hours.map(h => (
                                <div key={h} style={{ height: SLOT_HEIGHT }} className="text-[10px] text-slate-400 text-right pr-2 pt-1 border-b border-slate-100 last:border-b-0 box-border bg-slate-50">
                                    {h.toString().padStart(2, '0')}:00
                                </div>
                            ))}
                        </div>
                        <div className="flex-1 relative grid grid-cols-7 divide-x divide-slate-100">
                            {weekDays.map((day, dayIndex) => {
                                const events = getDayEvents(day);
                                return (
                                    <div key={dayIndex} className="relative h-full" onClick={() => handleDateClick(day)}>
                                        {hours.map(h => <div key={h} style={{ height: SLOT_HEIGHT }} className="border-b border-slate-50/50 box-border"></div>)}
                                        
                                        {events.map((evItem) => {
                                            const startTime = DateUtils.format(DateUtils.parseISO(evItem.req.start_datetime), 'HH:mm');
                                            const endTime = DateUtils.format(DateUtils.parseISO(evItem.req.end_datetime), 'HH:mm');
                                            const isNarrow = evItem.colCount > 2;
                                            
                                            return (
                                                <div 
                                                    key={evItem.req.id} 
                                                    onClick={(e) => { e.stopPropagation(); setSelectedEvent(evItem.req); setShowForm(true); }}
                                                    className={`absolute rounded-sm text-white cursor-pointer hover:opacity-95 z-10 overflow-hidden border border-white/20 shadow-sm transition-all flex flex-col justify-center leading-none ${isNarrow ? 'px-1 py-0.5' : 'px-2 py-1'}`}
                                                    style={evItem.style}
                                                >
                                                    <div className={`font-bold truncate ${isNarrow ? 'text-[9px]' : 'text-[11px]'} mb-0.5`} style={{ textShadow: '0 1px 2px rgba(0,0,0,0.2)' }}>
                                                        {evItem.emp.name}
                                                    </div>
                                                    <div className={`opacity-90 font-medium ${isNarrow ? 'text-[8px]' : 'text-[10px]'} tracking-tight`}>
                                                        {startTime}-{endTime}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    const renderListView = () => {
        const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
        const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0, 23, 59, 59);
        
        const monthRequests = requests.filter(r => {
            const start = DateUtils.parseISO(r.start_datetime);
            const end = DateUtils.parseISO(r.end_datetime);
            return start <= endOfMonth && end >= startOfMonth;
        });

        // Sorting Logic
        monthRequests.sort((a, b) => {
            if (sortConfig) {
                let res = 0;
                if (sortConfig.key === 'date') {
                    res = new Date(a.start_datetime).getTime() - new Date(b.start_datetime).getTime();
                } else if (sortConfig.key === 'status') {
                    res = a.status.localeCompare(b.status);
                }
                return sortConfig.direction === 'asc' ? res : -res;
            }
            // Default sort by date asc
            return new Date(a.start_datetime).getTime() - new Date(b.start_datetime).getTime();
        });
    
        const handleExport = () => {
            const headers = ['員工', '假別', '開始時間', '結束時間', '時數', '狀態'];
            const typeMap: Record<string, string> = { annual: '特休', sick: '病假', personal: '事假' };
            const statusMap: Record<string, string> = { approved: '已核准', rejected: '已拒絕', pending: '待審核' };

            const csvContent = [
                headers.join(','),
                ...monthRequests.map(req => {
                    const emp = employees.find(e => e.id === req.employee_id);
                    const start = DateUtils.parseISO(req.start_datetime);
                    const end = DateUtils.parseISO(req.end_datetime);
                    const diffMs = end.getTime() - start.getTime();
                    const diffHours = (diffMs / (1000 * 60 * 60)).toFixed(1);

                    return [
                        emp?.name || 'Unknown',
                        typeMap[req.type] || req.type,
                        DateUtils.format(start, 'yyyy/MM/dd HH:mm'),
                        DateUtils.format(end, 'yyyy/MM/dd HH:mm'),
                        diffHours,
                        statusMap[req.status] || req.status
                    ].join(',');
                })
            ].join('\n');

            const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `Leave_Export_${DateUtils.format(currentDate, 'yyyy_MM')}.csv`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        };

        return (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden h-full flex flex-col">
                <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row justify-between sm:items-center bg-slate-50/50 gap-4">
                     <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                        <h3 className="font-bold text-slate-700">{DateUtils.format(currentDate, 'yyyy年 MMMM')} 請假明細</h3>
                        {sortConfig && (
                            <div className="flex items-center gap-2 text-xs bg-sky-50 text-sky-700 px-3 py-1.5 rounded-full border border-sky-100 animate-in fade-in w-fit">
                                <span>排序: {sortConfig.key === 'date' ? '時間' : '狀態'} ({sortConfig.direction === 'asc' ? '升冪' : '降冪'})</span>
                                <button onClick={() => setSortConfig(null)} className="hover:text-sky-900"><X className="w-3 h-3" /></button>
                            </div>
                        )}
                     </div>
                     <div className="flex items-center gap-2 self-start sm:self-auto">
                         <Button variant="outline" size="sm" onClick={handleExport} className="h-7 text-xs px-2.5">
                            <FileSpreadsheet className="w-3.5 h-3.5 mr-1.5" /> 匯出 Excel
                         </Button>
                         <Badge variant="secondary" className="px-2">共 {monthRequests.length} 筆</Badge>
                     </div>
                </div>
                <div className="overflow-auto flex-1 p-0">
                    <table className="w-full text-sm text-left min-w-[800px]">
                        <thead className="bg-slate-50 border-b border-slate-200 font-medium text-slate-500 sticky top-0 z-10">
                            <tr>
                                <th className="px-4 py-3">員工</th>
                                <th className="px-4 py-3">假別</th>
                                <th 
                                    className="px-4 py-3 cursor-pointer hover:bg-slate-100 transition-colors select-none"
                                    onClick={() => handleSort('date')}
                                >
                                    <div className="flex items-center">時間 {getSortIcon('date')}</div>
                                </th>
                                <th 
                                    className="px-4 py-3 cursor-pointer hover:bg-slate-100 transition-colors select-none"
                                    onClick={() => handleSort('status')}
                                >
                                    <div className="flex items-center">狀態 {getSortIcon('status')}</div>
                                </th>
                                <th className="px-4 py-3 text-right">動作</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {monthRequests.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                                        本月尚無請假紀錄
                                    </td>
                                </tr>
                            ) : (
                                monthRequests.map(req => {
                                    const emp = employees.find(e => e.id === req.employee_id);
                                    const start = DateUtils.parseISO(req.start_datetime);
                                    const end = DateUtils.parseISO(req.end_datetime);
                                    
                                    // Calculate duration in hours
                                    const diffMs = end.getTime() - start.getTime();
                                    const diffHours = diffMs / (1000 * 60 * 60);
                                    const formattedHours = Number(diffHours.toFixed(1));
                                    const isSameDay = DateUtils.isSameDay(start, end);

                                    return (
                                        <tr key={req.id} className="hover:bg-slate-50/50">
                                            <td className="px-4 py-3 font-medium">
                                                <div className="flex items-center gap-2">
                                                     <div className="w-2 h-2 rounded-full" style={{ backgroundColor: emp ? TimeUtils.colorForEmployee(emp) : '#ccc' }}></div>
                                                     {emp?.name || 'Unknown'}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <Badge variant="outline" className="bg-white">
                                                    {req.type === 'annual' ? '特休' : req.type === 'sick' ? '病假' : '事假'}
                                                </Badge>
                                            </td>
                                            <td className="px-4 py-3 text-slate-600">
                                                <div className="flex flex-col">
                                                    {isSameDay ? (
                                                        <>
                                                            <span className="font-medium text-slate-900">{DateUtils.format(start, 'yyyy/MM/dd')}</span>
                                                            <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5">
                                                                <Clock className="w-3 h-3" />
                                                                <span>{DateUtils.format(start, 'HH:mm')} - {DateUtils.format(end, 'HH:mm')}</span>
                                                            </div>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <span className="text-sm">{DateUtils.format(start, 'yyyy/MM/dd HH:mm')}</span>
                                                            <span className="text-xs text-slate-400">至 {DateUtils.format(end, 'yyyy/MM/dd HH:mm')}</span>
                                                        </>
                                                    )}
                                                    <span className="text-xs font-semibold text-slate-500 mt-1.5 bg-slate-100 px-1.5 py-0.5 rounded w-fit">
                                                        {formattedHours} 小時
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                 <Badge variant={req.status === 'approved' ? 'default' : req.status === 'rejected' ? 'destructive' : 'secondary'}>
                                                    {req.status === 'approved' ? '已核准' : req.status === 'rejected' ? '已拒絕' : '待審核'}
                                                 </Badge>
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                 <div className="flex items-center justify-end gap-2">
                                                    <Button 
                                                        variant="outline" 
                                                        size="sm"
                                                        className="h-8 px-2 text-slate-600 border-slate-200 hover:bg-sky-50 hover:text-sky-600 hover:border-sky-200 transition-all" 
                                                        onClick={() => { setSelectedEvent(req); setShowForm(true); }}
                                                        title="編輯"
                                                    >
                                                        <Edit className="w-3.5 h-3.5" />
                                                    </Button>
                                                    <Button 
                                                        variant="outline" 
                                                        size="sm"
                                                        className="h-8 px-2 text-slate-600 border-slate-200 hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-all" 
                                                        onClick={() => setDeleteTarget(req)}
                                                        title="刪除"
                                                    >
                                                        <Trash2 className="w-3.5 h-3.5" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        );
    };

    return (
        <div className="space-y-4 h-full flex flex-col">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center flex-shrink-0 gap-4">
                <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-start">
                    <h1 className="text-2xl font-bold text-slate-900">行事曆</h1>
                    <div className="flex bg-slate-100 rounded-lg p-1 shadow-inner">
                        <button onClick={() => setView('month')} className={`px-3 sm:px-4 py-1 rounded-md text-xs font-semibold transition-all ${view === 'month' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-900'}`}>月曆</button>
                        <button onClick={() => setView('week')} className={`px-3 sm:px-4 py-1 rounded-md text-xs font-semibold transition-all ${view === 'week' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-900'}`}>週曆</button>
                        <button onClick={() => setView('list')} className={`px-3 sm:px-4 py-1 rounded-md text-xs font-semibold transition-all ${view === 'list' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-900'}`}>列表</button>
                    </div>
                </div>
                <div className="flex gap-2 w-full sm:w-auto justify-between sm:justify-end">
                    <Button variant="outline" size="sm" onClick={handleToday} className="h-8">今天</Button>
                    <div className="flex items-center bg-white border border-slate-200 rounded-md shadow-sm h-8 overflow-hidden">
                        <button onClick={handlePrev} className="px-2 hover:bg-slate-50 h-full border-r border-slate-100"><ChevronLeft className="w-4 h-4" /></button>
                        <span className="px-3 text-xs font-bold min-w-[90px] sm:min-w-[110px] text-center inline-block">
                             {view === 'month' ? (window.innerWidth < 640 ? DateUtils.format(currentDate, 'yyyy/MM') : '檢視起始月') : DateUtils.format(currentDate, 'yyyy年 MMMM')}
                        </span>
                        <button onClick={handleNext} className="px-2 hover:bg-slate-50 h-full"><ChevronRight className="w-4 h-4" /></button>
                    </div>
                    <Button size="sm" onClick={() => { setSelectedEvent({}); setShowForm(true); }} className="h-8">
                        <Plus className="w-4 h-4 mr-1.5" /> <span className="inline">新增</span>
                    </Button>
                </div>
            </div>

            <div className="flex-1 overflow-hidden">
                {view === 'month' && <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-3 h-full overflow-hidden">{renderYearView()}</div>}
                {view === 'week' && <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-0 sm:p-3 h-full overflow-hidden">{renderWeekGrid()}</div>}
                {view === 'list' && renderListView()}
            </div>

            <Modal isOpen={showForm} onClose={() => setShowForm(false)} title={selectedEvent?.id ? "編輯請假" : "新增請假"}>
                <LeaveRequestForm initialData={selectedEvent || {}} onClose={() => { setShowForm(false); setSelectedEvent(null); }} />
            </Modal>

             <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="刪除確認">
                <div className="space-y-4">
                     <div className="flex items-start gap-3 p-4 bg-red-50 text-red-900 rounded-lg border border-red-100">
                        <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                        <div className="space-y-1">
                            <p className="font-bold text-sm">此動作無法復原</p>
                            <p className="text-sm opacity-90 leading-relaxed">
                                您確定要刪除這筆請假紀錄嗎？
                            </p>
                        </div>
                    </div>
                    <div className="flex justify-end gap-3 pt-2">
                        <Button variant="outline" onClick={() => setDeleteTarget(null)}>取消</Button>
                        <Button variant="destructive" onClick={confirmDelete}>確認刪除</Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

const EmployeesPage = () => {
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [teams, setTeams] = useState<Team[]>([]);
    const [showForm, setShowForm] = useState(false);
    const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
    const [sortConfig, setSortConfig] = useState<{ key: string, direction: 'asc' | 'desc' } | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<Employee | null>(null);

    const loadData = async () => {
        const [emps, tms] = await Promise.all([DB.Employee.list(), DB.Team.list()]);
        setEmployees(emps);
        setTeams(tms);
    };

    useEffect(() => {
        loadData();
    }, [showForm]);

    const handleEdit = (emp: Employee) => {
        setEditingEmployee(emp);
        setShowForm(true);
    };
    
    const handleDeleteClick = (emp: Employee) => {
        setDeleteTarget(emp);
    };

    const confirmDelete = async () => {
        if (deleteTarget) {
            await DB.Employee.delete(deleteTarget.id);
            setDeleteTarget(null);
            loadData();
        }
    };

    const handleAddNew = () => {
        setEditingEmployee(null);
        setShowForm(true);
    };

    const handleFormSuccess = () => {
        setShowForm(false);
        setEditingEmployee(null);
        loadData();
    };

    const handleSort = (key: string) => {
        let direction: 'asc' | 'desc' = 'asc';
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const sortedEmployees = useMemo(() => {
        if (!sortConfig) return employees;
        return [...employees].sort((a, b) => {
            let aValue: any = a[sortConfig.key as keyof Employee];
            let bValue: any = b[sortConfig.key as keyof Employee];

            // Handle special cases
            if (sortConfig.key === 'team') {
                aValue = teams.find(t => t.id === a.team_id)?.name || '';
                bValue = teams.find(t => t.id === b.team_id)?.name || '';
            }

            if (aValue < bValue) {
                return sortConfig.direction === 'asc' ? -1 : 1;
            }
            if (aValue > bValue) {
                return sortConfig.direction === 'asc' ? 1 : -1;
            }
            return 0;
        });
    }, [employees, sortConfig, teams]);

    const getSortIcon = (key: string) => {
        if (!sortConfig || sortConfig.key !== key) return <ArrowUpDown className="w-3 h-3 text-slate-300 ml-1" />;
        return sortConfig.direction === 'asc' 
            ? <ArrowUp className="w-3 h-3 text-sky-600 ml-1" /> 
            : <ArrowDown className="w-3 h-3 text-sky-600 ml-1" />;
    };

    const getTeamName = (id: string) => teams.find(t => t.id === id)?.name || id;

    return (
        <div className="space-y-4 h-full flex flex-col">
            <div className="flex justify-between items-center flex-shrink-0">
                <div className="flex items-center gap-4">
                    <h1 className="text-2xl font-bold text-slate-900">員工管理</h1>
                    {sortConfig && (
                         <div className="hidden sm:flex items-center gap-2 text-xs bg-sky-50 text-sky-700 px-3 py-1.5 rounded-full border border-sky-100">
                            <span>排序: {sortConfig.key === 'name' ? '姓名' : sortConfig.key === 'team' ? '團隊' : '職位'} ({sortConfig.direction === 'asc' ? 'A-Z' : 'Z-A'})</span>
                            <button onClick={() => setSortConfig(null)} className="hover:text-sky-900"><X className="w-3 h-3" /></button>
                        </div>
                    )}
                </div>
                <Button onClick={handleAddNew}>
                    <Plus className="w-4 h-4 mr-1.5" /> <span className="hidden sm:inline">新增員工</span>
                    <span className="sm:hidden">新增</span>
                </Button>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex-1 flex flex-col">
                 <div className="overflow-auto flex-1">
                    <table className="w-full text-sm text-left min-w-[800px]">
                        <thead className="bg-slate-50 border-b border-slate-200 font-medium text-slate-500 sticky top-0 z-10">
                            <tr>
                                <th 
                                    className="px-4 py-3 cursor-pointer hover:bg-slate-100 transition-colors select-none"
                                    onClick={() => handleSort('name')}
                                >
                                    <div className="flex items-center">姓名 {getSortIcon('name')}</div>
                                </th>
                                <th 
                                    className="px-4 py-3 cursor-pointer hover:bg-slate-100 transition-colors select-none"
                                    onClick={() => handleSort('team')}
                                >
                                    <div className="flex items-center">團隊 {getSortIcon('team')}</div>
                                </th>
                                <th 
                                    className="px-4 py-3 cursor-pointer hover:bg-slate-100 transition-colors select-none"
                                    onClick={() => handleSort('role')}
                                >
                                    <div className="flex items-center">職位 {getSortIcon('role')}</div>
                                </th>
                                <th className="px-4 py-3 text-center">特休 (使用/總計)</th>
                                <th className="px-4 py-3 text-center">病假 (使用/總計)</th>
                                <th className="px-4 py-3 text-right">動作</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {sortedEmployees.map(emp => (
                                <tr key={emp.id} className="hover:bg-slate-50/50 group">
                                    <td className="px-4 py-3 font-medium text-slate-900">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-xs shadow-sm" style={{ backgroundColor: TimeUtils.colorForEmployee(emp) }}>
                                                {emp.name.charAt(0)}
                                            </div>
                                            {emp.name}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">{getTeamName(emp.team_id)}</td>
                                    <td className="px-4 py-3">
                                        <Badge variant={emp.role === 'manager' ? 'default' : 'secondary'}>
                                            {emp.role === 'manager' ? '主管' : '員工'}
                                        </Badge>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex flex-col items-center gap-1">
                                            <span className="text-xs font-medium text-slate-700">{emp.annual_leave_used} / {emp.annual_leave_total}</span>
                                            <div className="w-20 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                                                <div className="bg-sky-500 h-full rounded-full transition-all" style={{ width: `${Math.min((emp.annual_leave_used / emp.annual_leave_total) * 100, 100)}%` }}></div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                         <div className="flex flex-col items-center gap-1">
                                            <span className="text-xs font-medium text-slate-700">{emp.sick_leave_used} / {emp.sick_leave_total}</span>
                                            <div className="w-20 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                                                <div className="bg-rose-400 h-full rounded-full transition-all" style={{ width: `${Math.min((emp.sick_leave_used / emp.sick_leave_total) * 100, 100)}%` }}></div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <Button 
                                                variant="outline" 
                                                size="sm"
                                                className="h-8 px-3 text-slate-600 border-slate-200 hover:bg-sky-50 hover:text-sky-600 hover:border-sky-200 transition-all" 
                                                onClick={() => handleEdit(emp)} 
                                                title="編輯"
                                            >
                                                <Edit className="w-3.5 h-3.5" />
                                            </Button>
                                            <Button 
                                                variant="outline"
                                                size="sm" 
                                                className="h-8 px-3 text-slate-600 border-slate-200 hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-all" 
                                                onClick={() => handleDeleteClick(emp)} 
                                                title="刪除"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <Modal isOpen={showForm} onClose={() => setShowForm(false)} title={editingEmployee ? "編輯員工" : "新增員工"}>
                <EmployeeForm initialData={editingEmployee || {}} teams={teams} onClose={() => setShowForm(false)} onSuccess={handleFormSuccess} />
            </Modal>

            <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="刪除確認">
                <div className="space-y-4">
                     <div className="flex items-start gap-3 p-4 bg-red-50 text-red-900 rounded-lg border border-red-100">
                        <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                        <div className="space-y-1">
                            <p className="font-bold text-sm">此動作無法復原</p>
                            <p className="text-sm opacity-90 leading-relaxed">
                                您確定要刪除 <b>{deleteTarget?.name}</b> 嗎？<br/>
                                刪除後，該員工的所有請假紀錄將會一併移除。
                            </p>
                        </div>
                    </div>
                    <div className="flex justify-end gap-3 pt-2">
                        <Button variant="outline" onClick={() => setDeleteTarget(null)}>取消</Button>
                        <Button variant="destructive" onClick={confirmDelete}>確認刪除</Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

const App = () => {
    const [page, setPage] = useState<'calendar' | 'employees'>('calendar');
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    return (
        <div className="flex h-screen bg-slate-50 text-slate-900 font-sans overflow-hidden">
            {/* Mobile Menu Overlay */}
            {isMobileMenuOpen && (
                <div className="fixed inset-0 bg-black/50 z-40 md:hidden animate-in fade-in" onClick={() => setIsMobileMenuOpen(false)}></div>
            )}

            {/* Sidebar */}
            <aside className={`fixed md:static inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200 transform transition-transform duration-300 ease-in-out flex flex-col ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
                <div className="p-6 flex items-center justify-between flex-shrink-0">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-sky-600 rounded-lg flex items-center justify-center text-white font-black italic shadow-sm">LF</div>
                        <div>
                            <h1 className="text-lg font-black text-slate-900 tracking-tight leading-none">LeaveFlow</h1>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">HR Platform</p>
                        </div>
                    </div>
                    <button onClick={() => setIsMobileMenuOpen(false)} className="md:hidden p-1 text-slate-400 hover:text-slate-600">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <nav className="px-3 space-y-1 mt-2 flex-1 overflow-y-auto">
                    <button 
                        onClick={() => { setPage('calendar'); setIsMobileMenuOpen(false); }}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all group ${page === 'calendar' ? 'bg-sky-50 text-sky-700 shadow-sm ring-1 ring-sky-100' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
                    >
                        <Calendar className={`w-4 h-4 transition-colors ${page === 'calendar' ? 'text-sky-600' : 'text-slate-400 group-hover:text-slate-600'}`} />
                        行事曆
                    </button>
                    <button 
                        onClick={() => { setPage('employees'); setIsMobileMenuOpen(false); }}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all group ${page === 'employees' ? 'bg-sky-50 text-sky-700 shadow-sm ring-1 ring-sky-100' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
                    >
                        <Users className={`w-4 h-4 transition-colors ${page === 'employees' ? 'text-sky-600' : 'text-slate-400 group-hover:text-slate-600'}`} />
                        員工管理
                    </button>
                </nav>

                <div className="p-4 border-t border-slate-100 flex-shrink-0">
                     <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer group">
                        <div className="w-9 h-9 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 font-bold text-xs group-hover:bg-white group-hover:shadow-sm transition-all">
                            AC
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-slate-900 truncate">Alex Chen</p>
                            <p className="text-xs text-slate-500 truncate">Manager</p>
                        </div>
                        <LogOut className="w-4 h-4 text-slate-300 group-hover:text-slate-500 transition-colors" />
                     </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col h-full overflow-hidden w-full">
                <header className="h-14 md:hidden border-b border-slate-200 bg-white flex items-center px-4 justify-between flex-shrink-0 z-10">
                    <div className="flex items-center gap-3">
                        <button onClick={() => setIsMobileMenuOpen(true)} className="p-2 -ml-2 text-slate-600 hover:bg-slate-50 rounded-md">
                            <Menu className="w-5 h-5" />
                        </button>
                        <span className="font-bold text-slate-900">LeaveFlow</span>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-600">AC</div>
                </header>
                <div className="flex-1 overflow-hidden p-4 md:p-6 bg-slate-50/50">
                    <div className="max-w-7xl mx-auto h-full flex flex-col">
                        {page === 'calendar' ? <CalendarPage /> : <EmployeesPage />}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default App;
