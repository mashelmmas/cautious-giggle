import { useState, useEffect, ReactNode, FormEvent } from 'react';
import { User, UserRole, UserStatus, Request, RequestStatus, AuditLog, SystemSettings } from './types';
import { storageService } from './services/storageService';
import { ROLE_LABELS, USER_STATUS_LABELS, STATUS_LABELS, REQUEST_TYPES } from './constants';
import { Button } from './components/ui/button';
import { Input } from './components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './components/ui/card';
import { Toaster, toast } from 'sonner';
import { LogOut, User as UserIcon, Settings, ClipboardList, Users, ShieldAlert, BarChart3, Lock, Unlock, Search, Plus, Trash2, UserPlus, UserMinus, History, Hand, RefreshCw, Key, Pencil, MessageCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './components/ui/table';
import { Badge } from './components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from './components/ui/dialog';
import { Label } from './components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './components/ui/select';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { ScrollArea } from './components/ui/scroll-area';

function Logo({ className = "", showText = true }: { className?: string, showText?: boolean }) {
  return (
    <div className={`flex items-center gap-4 ${className}`}>
      <div className="relative group">
        <div className="absolute -inset-1 bg-gradient-to-r from-indigo-600 to-indigo-400 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
        <div className="relative w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-lg transform transition-all duration-300 group-hover:rotate-[10deg]">
          <div className="w-8 h-8 bg-indigo-600 rounded-xl flex items-center justify-center overflow-hidden">
            <MessageCircle className="w-5 h-5 text-white fill-white/20" />
          </div>
        </div>
      </div>
      {showText && (
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5">
            <span className="text-2xl font-black text-slate-900 tracking-tighter leading-none">تراسل</span>
            <div className="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-pulse mt-1"></div>
          </div>
          <span className="text-[9px] font-black text-slate-400 tracking-[0.3em] leading-none mt-1.5 uppercase opacity-80">Connected System</span>
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [requests, setRequests] = useState<Request[]>([]);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [settings, setSettings] = useState<SystemSettings>({ isLocked: false });
  const [view, setView] = useState<'auth' | 'app'>('auth');
  const [emailInput, setEmailInput] = useState('');

  useEffect(() => {
    setUsers(storageService.getUsers());
    setRequests(storageService.getRequests());
    setLogs(storageService.getLogs());
    setSettings(storageService.getSettings());
  }, []);

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    const user = users.find(u => u.email === emailInput);
    if (!user) {
      toast.error('المستخدم غير موجود');
      return;
    }
    if (user.status === UserStatus.SUSPENDED) {
      toast.error('الحساب موقوف حالياً');
      return;
    }
    if (settings.isLocked && user.role !== UserRole.ADMIN) {
      toast.error('النظام مغلق حالياً للصيانة');
      return;
    }
    setCurrentUser(user);
    setView('app');
    storageService.addLog('تسجيل دخول', `دخل المستخدم ${user.name} للنظام`, user.name);
    setLogs(storageService.getLogs());
    toast.success(`مرحباً بك، ${user.name}`);
  };

  const handleLogout = () => {
    if (currentUser) {
      storageService.addLog('تسجيل خروج', `خرج المستخدم ${currentUser.name} من النظام`, currentUser.name);
    }
    setCurrentUser(null);
    setView('auth');
    setEmailInput('');
  };

  const refreshData = () => {
    setRequests(storageService.getRequests());
    setUsers(storageService.getUsers());
    setLogs(storageService.getLogs());
    setSettings(storageService.getSettings());
  };

  const [activeTab, setActiveTab] = useState('dashboard');

  if (view === 'auth') {
    return (
      <div className="min-h-screen bg-[#FDFEFE] flex items-center justify-center p-4 font-sans relative overflow-hidden" dir="rtl">
        <Toaster position="top-center" dir="rtl" />
        
        {/* Decorative Background Elements */}
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-50 rounded-full blur-3xl opacity-50 animate-pulse" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-50 rounded-full blur-3xl opacity-50 animate-pulse" style={{ animationDelay: '1s' }} />
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="w-full max-w-md relative z-10"
        >
          <Card className="border shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] overflow-hidden rounded-[2rem] bg-white/70 backdrop-blur-2xl">
            <CardHeader className="text-center pb-8 pt-12">
              <div className="flex justify-center mb-10">
                <Logo />
              </div>
              <CardTitle className="text-3xl font-black tracking-tight text-slate-900">تسجيل الدخول</CardTitle>
              <CardDescription className="text-slate-500 mt-2 font-bold px-4">مرحباً بك في نظام تراسل لإدارة الطلبات</CardDescription>
            </CardHeader>
            <CardContent className="px-10 pb-12">
              <form onSubmit={handleLogin} className="space-y-6">
                <div className="space-y-3">
                  <Label htmlFor="email" className="text-slate-900 font-bold mr-1 block">البريد الإلكتروني للعمل</Label>
                  <Input
                    id="email"
                    placeholder="example@system.com"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    className="text-right h-14 rounded-2xl bg-white border-slate-200 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-600 transition-all font-medium"
                    required
                  />
                </div>
                <Button type="submit" className="w-full h-14 text-lg font-black shadow-indigo-200 shadow-xl bg-indigo-600 hover:bg-indigo-700 hover:shadow-indigo-300 transition-all active:scale-95 rounded-2xl">
                  دخول للنظام
                </Button>
                <div className="text-[11px] text-center text-slate-400 mt-10 pt-8 border-t border-slate-100 flex flex-col gap-2 font-bold">
                  <p>الاصدار تجريبي</p>
                  <p className="text-indigo-600/60 uppercase tracking-widest">برمجة مشعل الدهمشي</p>
                </div>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-[#F9FAFB] text-slate-800 font-sans overflow-hidden" dir="rtl">
      <Toaster position="top-right" dir="rtl" expand={true} richColors />
      
      {/* Sidebar */}
      <aside className="w-72 bg-white/80 backdrop-blur-xl border-l border-slate-200 flex flex-col hidden md:flex shadow-2xl z-20">
        <div className="h-24 flex items-center px-8 border-b border-slate-100/50">
          <Logo />
        </div>
        
        <nav className="flex-1 p-4 flex flex-col gap-1.5 overflow-y-auto">
          <SidebarItem 
            active={activeTab === 'dashboard'} 
            onClick={() => setActiveTab('dashboard')} 
            icon={<BarChart3 className="w-4 h-4" />} 
            label="الرئيسية" 
          />
          
          {(currentUser?.role === UserRole.EMPLOYEE || currentUser?.role === UserRole.ADMIN) && (
            <SidebarItem 
              active={activeTab === 'my-requests'} 
              onClick={() => setActiveTab('my-requests')} 
              icon={<ClipboardList className="w-4 h-4" />} 
              label="طلباتي" 
            />
          )}
          
          {(currentUser?.role === UserRole.MANAGER || currentUser?.role === UserRole.ADMIN) && (
            <SidebarItem 
              active={activeTab === 'manage-requests'} 
              onClick={() => setActiveTab('manage-requests')} 
              icon={<ShieldAlert className="w-4 h-4" />} 
              label="إدارة الطلبات" 
            />
          )}

          {currentUser?.role === UserRole.ADMIN && (
            <>
              <div className="h-px bg-slate-100 my-2 mx-2"></div>
              <SidebarItem 
                active={activeTab === 'employees'} 
                onClick={() => setActiveTab('employees')} 
                icon={<Users className="w-4 h-4" />} 
                label="الموظفون" 
              />
              <SidebarItem 
                active={activeTab === 'audit'} 
                onClick={() => setActiveTab('audit')} 
                icon={<History className="w-4 h-4" />} 
                label="السجل" 
              />
              <SidebarItem 
                active={activeTab === 'config'} 
                onClick={() => setActiveTab('config')} 
                icon={<Settings className="w-4 h-4" />} 
                label="الإعدادات" 
              />
            </>
          )}
        </nav>

        <div className="p-4 border-t border-slate-100">
          <div className="flex items-center gap-3 px-3 py-3 bg-slate-50 rounded-xl mb-4">
            <div className="w-8 h-8 bg-white border border-slate-200 rounded-full flex items-center justify-center text-slate-600 font-bold text-xs shrink-0">
              {currentUser?.name.charAt(0)}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-bold truncate leading-tight">{currentUser?.name}</span>
              <span className="text-[10px] text-slate-500 font-medium">{ROLE_LABELS[currentUser?.role || UserRole.EMPLOYEE]}</span>
            </div>
          </div>
          <Button 
            variant="ghost" 
            className="w-full justify-start gap-3 text-red-500 hover:text-red-600 hover:bg-red-50 rounded-lg h-10" 
            onClick={handleLogout}
          >
            <LogOut className="w-4 h-4" />
            <span className="text-sm font-medium">تسجيل الخروج</span>
          </Button>
        </div>
      </aside>

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="h-auto bg-white/50 backdrop-blur-md border-b border-slate-200/50 flex flex-col flex-shrink-0 z-10 shrink-0">
          <div className="h-20 px-4 sm:px-8 flex items-center justify-between w-full">
            <div className="flex items-center gap-4">
              <Logo className="md:hidden" />
              
              <div className="hidden sm:flex items-center gap-2 px-4 py-2 bg-white/80 border border-slate-100 rounded-full shadow-sm">
                <span className={`w-2.5 h-2.5 rounded-full ${settings.isLocked ? 'bg-red-500 animate-pulse' : 'bg-emerald-500'}`}></span>
                <span className="text-xs font-black text-slate-700">
                  {settings.isLocked ? 'النظام مغلق للصيانة' : 'النظام نشط وجاهز'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="md:hidden flex items-center gap-3">
                <div className="flex flex-col items-end">
                  <span className="text-xs font-bold leading-tight">{currentUser?.name}</span>
                  <span className="text-[10px] text-slate-400 leading-tight">{ROLE_LABELS[currentUser?.role || UserRole.EMPLOYEE]}</span>
                </div>
                <div className="w-9 h-9 bg-slate-100 rounded-xl flex items-center justify-center text-slate-600 font-bold text-sm shadow-inner">
                  {currentUser?.name.charAt(0)}
                </div>
                <Button variant="ghost" size="icon" onClick={handleLogout} className="text-red-400">
                   <LogOut className="w-5 h-5" />
                </Button>
              </div>
            </div>
          </div>

          {/* Mobile Tabs */}
          <div className="md:hidden border-t border-slate-50 overflow-x-auto">
            <div className="flex items-center p-2 gap-1 min-w-max">
              <MobileTab active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} label="رئيسية" icon={<BarChart3 className="w-3.5 h-3.5" />} />
              {(currentUser?.role === UserRole.EMPLOYEE || currentUser?.role === UserRole.ADMIN) && (
                <MobileTab active={activeTab === 'my-requests'} onClick={() => setActiveTab('my-requests')} label="طلباتي" icon={<ClipboardList className="w-3.5 h-3.5" />} />
              )}
              {(currentUser?.role === UserRole.MANAGER || currentUser?.role === UserRole.ADMIN) && (
                <MobileTab active={activeTab === 'manage-requests'} onClick={() => setActiveTab('manage-requests')} label="إدارة" icon={<ShieldAlert className="w-3.5 h-3.5" />} />
              )}
              {currentUser?.role === UserRole.ADMIN && (
                <>
                  <MobileTab active={activeTab === 'employees'} onClick={() => setActiveTab('employees')} label="موظفون" icon={<Users className="w-3.5 h-3.5" />} />
                  <MobileTab active={activeTab === 'audit'} onClick={() => setActiveTab('audit')} label="سجل" icon={<History className="w-3.5 h-3.5" />} />
                  <MobileTab active={activeTab === 'config'} onClick={() => setActiveTab('config')} label="إعدادات" icon={<Settings className="w-3.5 h-3.5" />} />
                </>
              )}
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="max-w-7xl mx-auto"
          >
            {activeTab === 'dashboard' && <DashboardView currentUser={currentUser!} requests={requests} users={users} settings={settings} />}
            {activeTab === 'my-requests' && <MyRequestsView currentUser={currentUser!} requests={requests} onUpdate={refreshData} />}
            {activeTab === 'manage-requests' && <ManageRequestsView currentUser={currentUser!} requests={requests} users={users} onUpdate={refreshData} />}
            {activeTab === 'employees' && <EmployeesView currentUser={currentUser!} users={users} onUpdate={refreshData} />}
            {activeTab === 'audit' && <AuditView logs={logs} />}
            {activeTab === 'config' && <SystemConfigView settings={settings} setSettings={setSettings} currentUser={currentUser!} onUpdate={refreshData} />}
          </motion.div>
        </main>
      </div>

      {/* Mobile nav indicator/tabs could be added if needed, but for now sidebar/header covers it */}
    </div>
  );
}

function MobileTab({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-[11px] font-black transition-all ${
        active 
          ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' 
          : 'text-slate-500 hover:bg-slate-50'
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function SidebarItem({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={`flex items-center gap-3 px-5 py-3.5 rounded-2xl text-sm font-black transition-all duration-300 group ${
        active 
          ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-200/50' 
          : 'text-slate-500 hover:bg-indigo-50/50 hover:text-indigo-600'
      }`}
    >
      <div className={`transition-transform duration-300 ${active ? 'scale-110' : 'group-hover:translate-x-[-2px]'}`}>
        {icon}
      </div>
      {label}
    </button>
  );
}

// Updated components for better styling

function DashboardView({ currentUser, requests, users, settings }: { currentUser: User, requests: Request[], users: User[], settings: SystemSettings }) {
  const userRequests = currentUser.role === UserRole.ADMIN ? requests : requests.filter(r => r.employeeId === currentUser.id || r.managerId === currentUser.id);
  const myOwnRequests = requests.filter(r => r.employeeId === currentUser.id);

  const stats = [
    { label: 'إجمالي الطلبات', value: userRequests.length.toLocaleString(), icon: <ClipboardList className="w-5 h-5" />, color: 'text-indigo-600', bg: 'bg-indigo-50/50 border-indigo-100/50' },
    { label: 'قيد المراجعة', value: userRequests.filter(r => r.status === RequestStatus.PENDING || r.status === RequestStatus.CLAIMED).length.toLocaleString(), icon: <ShieldAlert className="w-5 h-5" />, color: 'text-orange-600', bg: 'bg-orange-50/50 border-orange-100/50' },
    { label: 'الموظفون النشطون', value: users.filter(u => u.status === UserStatus.ACTIVE).length.toLocaleString(), icon: <Users className="w-5 h-5" />, color: 'text-slate-700', bg: 'bg-slate-50/50 border-slate-200/50' },
    { label: 'سرعة الاستجابة', value: '١.٥ ساعة', icon: <BarChart3 className="w-5 h-5" />, color: 'text-emerald-600', bg: 'bg-emerald-50/50 border-emerald-100/50' },
  ];

  const chartData = [
    { name: 'قيد الانتظار', count: userRequests.filter(r => r.status === RequestStatus.PENDING).length },
    { name: 'محجوز', count: userRequests.filter(r => r.status === RequestStatus.CLAIMED).length },
    { name: 'مقبول', count: userRequests.filter(r => r.status === RequestStatus.APPROVED).length },
    { name: 'مرفوض', count: userRequests.filter(r => r.status === RequestStatus.REJECTED).length },
  ];

  const COLORS = ['#fb923c', '#f59e0b', '#10b981', '#ef4444'];

  return (
    <div className="space-y-8 pb-10">
      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="border border-slate-200 shadow-sm overflow-hidden group hover:shadow-md transition-all duration-300 rounded-2xl">
              <CardContent className="p-6 flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">{stat.label}</p>
                  <p className="text-3xl font-extrabold text-slate-900">{stat.value}</p>
                </div>
                <div className={`p-4 rounded-xl ${stat.bg} ${stat.color} group-hover:scale-110 transition-transform duration-300`}>
                  {stat.icon}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Chart */}
        <Card className="lg:col-span-3 border border-slate-200 shadow-sm rounded-2xl overflow-hidden">
          <CardHeader className="bg-slate-50/50 border-b border-slate-100">
            <CardTitle className="text-lg font-bold">إحصائيات الحالات</CardTitle>
          </CardHeader>
          <CardContent className="h-80 pt-6">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip 
                  cursor={{ fill: 'transparent' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} barSize={40}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Recent Activity Mini-list */}
        <Card className="lg:col-span-2 border border-slate-200 shadow-sm rounded-2xl overflow-hidden">
          <CardHeader className="bg-slate-50/50 border-b border-slate-100 flex flex-row items-center justify-between">
            <CardTitle className="text-lg font-bold">آخر طلباتي</CardTitle>
            <Badge variant="secondary" className="bg-slate-200 hover:bg-slate-300 transition-colors">أحدث 5</Badge>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-slate-100">
              {myOwnRequests.slice(0, 5).map((req) => (
                <div key={req.id} className="flex items-center justify-between p-4 hover:bg-slate-50 transition-colors">
                  <div className="flex flex-col gap-1 min-w-0">
                    <span className="font-bold text-sm text-slate-900 truncate">{req.title}</span>
                    <span className="text-[10px] text-slate-400 font-medium">{format(req.createdAt, 'PP p', { locale: ar })}</span>
                  </div>
                  <Badge 
                    className={`rounded-full px-3 py-0.5 text-[10px] border-none ${
                      req.status === RequestStatus.PENDING ? 'bg-orange-100 text-orange-700' : 
                      req.status === RequestStatus.APPROVED ? 'bg-emerald-100 text-emerald-700' : 
                      'bg-red-100 text-red-700'
                    }`}
                  >
                    {STATUS_LABELS[req.status]}
                  </Badge>
                </div>
              ))}
              {myOwnRequests.length === 0 && (
                <div className="p-12 text-center">
                  <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <ClipboardList className="w-6 h-6 text-slate-300" />
                  </div>
                  <p className="text-xs text-slate-400 font-medium">لا توجد سجلات بعد</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function MyRequestsView({ currentUser, requests, onUpdate }: { currentUser: User, requests: Request[], onUpdate: () => void }) {
  const [isAdding, setIsAdding] = useState(false);
  const [newRequest, setNewRequest] = useState({ description: '', type: 'software', otherType: '' });
  
  const myRequests = requests.filter(r => r.employeeId === currentUser.id).sort((a, b) => b.createdAt - a.createdAt);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const reqs = storageService.getRequests();
    
    // Use otherType if type is 'other'
    const finalTypeDisplayName = newRequest.type === 'other' ? newRequest.otherType : (REQUEST_TYPES.find(t => t.value === newRequest.type)?.label || newRequest.type);

    const req: Request = {
      id: Math.random().toString(36).substr(2, 9),
      employeeId: currentUser.id,
      employeeName: currentUser.name,
      title: finalTypeDisplayName,
      description: newRequest.description,
      type: finalTypeDisplayName,
      status: RequestStatus.PENDING,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    storageService.saveRequests([req, ...reqs]);
    storageService.addLog('طلب جديد', `أنشأ الموظف ${currentUser.name} طلباً جديداً لـ ${finalTypeDisplayName}`, currentUser.name);
    setIsAdding(false);
    setNewRequest({ description: '', type: 'software', otherType: '' });
    onUpdate();
    toast.success('تم إرسال الطلب بنجاح');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex flex-col">
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">طلباتي الفردية</h2>
          <p className="text-sm text-slate-500 font-medium">قائمة بجميع الطلبات التي قمت بإرسالها ومتابعة حالتها</p>
        </div>
        <Dialog open={isAdding} onOpenChange={setIsAdding}>
          <DialogTrigger
            render={
              <Button className="gap-2 h-11 px-6 shadow-indigo-100 shadow-lg font-bold">
                <Plus className="w-4 h-4" />
                إنشاء طلب جديد
              </Button>
            }
          />
          <DialogContent className="sm:max-w-[500px] rounded-3xl" dir="rtl">
            <DialogHeader>
              <DialogTitle className="text-xl font-extrabold">إرسال طلب جديد للمسؤول</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-6 py-6 font-sans">
              <div className="space-y-2">
                <Label htmlFor="type" className="font-bold mr-1">العمل المطلوب إصلاحه</Label>
                <Select value={newRequest.type} onValueChange={(v) => setNewRequest({...newRequest, type: v})}>
                  <SelectTrigger className="text-right h-12 bg-slate-50 border-none rounded-xl focus:ring-primary">
                    <SelectValue placeholder="اختر نوع العمل" />
                  </SelectTrigger>
                  <SelectContent dir="rtl" className="rounded-xl border-slate-100 shadow-xl">
                    {REQUEST_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {newRequest.type === 'other' && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-2"
                >
                  <Label htmlFor="otherType" className="font-bold mr-1">تحديد العمل الآخر</Label>
                  <Input 
                    id="otherType" 
                    value={newRequest.otherType} 
                    onChange={(e) => setNewRequest({...newRequest, otherType: e.target.value})} 
                    placeholder="يرجى كتابة نوع العمل هنا" 
                    required 
                    className="text-right h-12 bg-slate-50 border-none rounded-xl focus:bg-white transition-colors" 
                  />
                </motion.div>
              )}
              <div className="space-y-2">
                <Label htmlFor="desc" className="font-bold mr-1">الوصف التفصيلي للمشكلة</Label>
                <textarea 
                  id="desc" 
                  placeholder="اشرح طلبك بالتفصيل هنا..."
                  value={newRequest.description} 
                  onChange={(e) => setNewRequest({...newRequest, description: e.target.value})} 
                  required 
                  className="flex min-h-[140px] w-full rounded-xl border-none bg-slate-50 px-4 py-3 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary transition-all text-right"
                />
              </div>
              <DialogFooter>
                <Button type="submit" className="w-full h-12 font-bold text-lg rounded-xl">تأكيد وإرسال الطلب</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border border-slate-200 shadow-sm overflow-hidden rounded-2xl bg-white">
        <ScrollArea className="h-[600px]">
          <Table>
            <TableHeader className="bg-slate-50/80 backdrop-blur-sm sticky top-0 z-10 border-b border-slate-200">
              <TableRow className="hover:bg-transparent">
                <TableHead className="text-right font-bold text-slate-700 py-4">العمل المطلوب إصلاحه</TableHead>
                <TableHead className="text-right font-bold text-slate-700 py-4">تاريخ الإرسال</TableHead>
                <TableHead className="text-right font-bold text-slate-700 py-4">حالة الطلب</TableHead>
                <TableHead className="text-right font-bold text-slate-700 py-4">ملاحظات المدير</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {myRequests.map((req) => (
                <TableRow key={req.id} className="hover:bg-slate-50/50 transition-colors border-b border-slate-100">
                  <TableCell className="font-bold text-slate-900 py-5">
                    <span className="text-sm font-bold px-3 py-1 bg-indigo-50 rounded-full text-indigo-700">
                      {req.type}
                    </span>
                  </TableCell>
                  <TableCell className="text-xs text-slate-500 font-medium">{format(req.createdAt, 'yyyy/MM/dd')}</TableCell>
                  <TableCell>
                    <Badge 
                      className={`shadow-none rounded-full px-4 py-1 text-[11px] font-bold border-none ${
                        req.status === RequestStatus.PENDING ? 'bg-orange-100 text-orange-700' : 
                        req.status === RequestStatus.CLAIMED ? 'bg-amber-100 text-amber-700' :
                        req.status === RequestStatus.APPROVED ? 'bg-emerald-100 text-emerald-700' : 
                        'bg-red-100 text-red-700'
                      }`}
                    >
                      {STATUS_LABELS[req.status]}
                    </Badge>
                  </TableCell>
                  <TableCell className="max-w-[200px] truncate text-xs font-medium text-slate-500 italic">
                    {req.managerNote || 'بانتظار المراجعة...'}
                  </TableCell>
                </TableRow>
              ))}
              {myRequests.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-32">
                    <div className="flex flex-col items-center gap-2 opacity-30">
                      <ClipboardList className="w-12 h-12" />
                      <p className="font-bold text-lg uppercase tracking-widest">السجل فارغ</p>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </ScrollArea>
      </Card>
    </div>
  );
}

function ManageRequestsView({ currentUser, requests, users, onUpdate }: { currentUser: User, requests: Request[], users: User[], onUpdate: () => void }) {
  const [selectedReq, setSelectedReq] = useState<Request | null>(null);
  const [note, setNote] = useState('');
  const [generatedPassword, setGeneratedPassword] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);

  const generatePassword = () => {
    setIsGenerating(true);
    const caps = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const smalls = 'abcdefghijklmnopqrstuvwxyz';
    const numbers = '0123456789';
    const symbols = '@#*&';

    const cap = caps[Math.floor(Math.random() * caps.length)];
    const small = smalls[Math.floor(Math.random() * smalls.length)];
    const symbol = symbols[Math.floor(Math.random() * symbols.length)];
    
    let numStr = '';
    for(let i=0; i<6; i++) {
      numStr += numbers[Math.floor(Math.random() * numbers.length)];
    }

    const option = Math.random() > 0.5 ? 'after-letters' : 'at-end';
    let password = '';
    if (option === 'after-letters') {
      password = cap + small + symbol + numStr;
    } else {
      password = cap + small + numStr + symbol;
    }

    setGeneratedPassword('');
    setTimeout(() => {
      setGeneratedPassword(password);
      setIsGenerating(false);
    }, 400);
  };
  
  const pendingRequests = requests.filter(r => r.status === RequestStatus.PENDING || r.status === RequestStatus.CLAIMED).sort((a, b) => b.createdAt - a.createdAt);
  const processedRequests = requests.filter(r => r.status === RequestStatus.APPROVED || r.status === RequestStatus.REJECTED).sort((a, b) => b.updatedAt - a.updatedAt);

  const handleAction = (status: RequestStatus) => {
    if (!selectedReq) return;
    
    // Check if claimed by someone else
    if (selectedReq.claimedBy && selectedReq.claimedBy !== currentUser.id) {
      toast.error('هذا الطلب محجوز من قبل مسؤول آخر');
      return;
    }

    const reqs = storageService.getRequests();
    const updatedReqs = reqs.map(r => r.id === selectedReq.id ? {
      ...r,
      status,
      managerId: currentUser.id,
      managerNote: note + (generatedPassword ? `\nكلمة المرور المؤقتة: ${generatedPassword}` : ''),
      managerActionDate: Date.now(),
      updatedAt: Date.now()
    } : r);
    storageService.saveRequests(updatedReqs);
    storageService.addLog('قرار مدير', `المسؤول ${currentUser.name} قام بـ ${status === RequestStatus.APPROVED ? 'الموافقة على' : 'رفض'} طلب ${selectedReq.type}`, currentUser.name);
    setSelectedReq(null);
    onUpdate();
    toast.success(status === RequestStatus.APPROVED ? 'تم اعتماد الطلب بنجاح' : 'تم رفض الطلب');
  };

  const handleClaim = () => {
    if (!selectedReq) return;
    const reqs = storageService.getRequests();
    const updatedReqs = reqs.map(r => r.id === selectedReq.id ? {
      ...r,
      status: RequestStatus.CLAIMED,
      claimedBy: currentUser.id,
      claimedByName: currentUser.name,
      updatedAt: Date.now()
    } : r);
    storageService.saveRequests(updatedReqs);
    storageService.addLog('حجز طلب', `المسؤول ${currentUser.name} قام بحجز طلب ${selectedReq.type} الخاص بـ ${selectedReq.employeeName}`, currentUser.name);
    
    // Update local state to show as claimed
    setSelectedReq({ ...selectedReq, status: RequestStatus.CLAIMED, claimedBy: currentUser.id, claimedByName: currentUser.name });
    onUpdate();
    toast.success('تم حجز الطلب بنجاح ولن يتمكن غيرك من معالجته');
  };

  const selectedEmployee = users.find(u => u.id === selectedReq?.employeeId);
  const waMessage = `السلام عليكم ورحمة الله وبركاته\nاما بعد \nتم ارسال كود تحقق للجوال لتحديث كلمة مرور تراسل`;
  const waUrl = selectedEmployee?.phone ? `https://wa.me/${selectedEmployee.phone.replace('+', '')}?text=${encodeURIComponent(waMessage)}` : null;

  useEffect(() => {
    if (!selectedReq) {
      setGeneratedPassword('');
      setNote('');
    }
  }, [selectedReq]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col">
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">طلبات الموظفين القائمة</h2>
          <p className="text-sm text-slate-500 font-medium">مراجعة والبت في طلبات الموظفين المقدمة حديثاً</p>
      </div>
      
      <Tabs defaultValue="pending" className="space-y-6">
        <TabsList className="bg-white border border-slate-200 p-1.5 h-12 rounded-2xl w-fit inline-flex shadow-sm">
          <TabsTrigger value="pending" className="gap-2 px-6 h-9 rounded-xl font-bold data-[state=active]:bg-indigo-600 data-[state=active]:text-white">
            قيد الانتظار ({pendingRequests.length})
          </TabsTrigger>
          <TabsTrigger value="history" className="gap-2 px-6 h-9 rounded-xl font-bold data-[state=active]:bg-indigo-600 data-[state=active]:text-white">
            السجلات المؤرشفة
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="mt-0">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {pendingRequests.map((req) => (
              <motion.div
                key={req.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.2 }}
              >
                <Card className="border border-slate-200 shadow-sm overflow-hidden rounded-2xl bg-white hover:shadow-xl hover:shadow-indigo-50/50 transition-all duration-300 h-full flex flex-col">
                  <CardHeader className="pb-4">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center font-bold text-xs text-slate-600">
                          {req.employeeName.charAt(0)}
                        </div>
                        <span className="text-sm font-bold text-slate-900">{req.employeeName}</span>
                      </div>
                      <span className="text-[10px] font-bold text-slate-400 bg-slate-50 px-2 py-0.5 rounded-full">{format(req.createdAt, 'HH:mm')}</span>
                    </div>
                    <CardTitle className="text-lg font-extrabold text-indigo-700 leading-tight">
                       <Badge className="bg-indigo-50 text-indigo-700 border-none text-sm font-extrabold px-3 py-1 rounded-xl">
                          {req.type}
                       </Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="flex-1 flex flex-col">
                    <p className="text-xs font-medium text-slate-500 line-clamp-4 leading-relaxed bg-slate-50/50 p-3 rounded-xl mb-6 flex-1">
                      {req.description}
                    </p>
                    <Dialog open={selectedReq?.id === req.id} onOpenChange={(open) => !open && setSelectedReq(null)}>
                      <DialogTrigger
                        render={
                          <Button 
                            onClick={() => setSelectedReq(req)} 
                            variant={req.claimedBy ? "outline" : "secondary"}
                            disabled={req.claimedBy && req.claimedBy !== currentUser.id}
                            className={`w-full h-11 rounded-xl font-bold transition-colors border-none ${
                               req.claimedBy && req.claimedBy !== currentUser.id 
                               ? 'opacity-50 cursor-not-allowed bg-slate-100 text-slate-400' 
                               : 'text-indigo-700 bg-indigo-50 hover:bg-indigo-100'
                            }`}
                          >
                            {req.claimedBy && req.claimedBy !== currentUser.id 
                             ? `محجوز بواسطة ${req.claimedByName}` 
                             : 'دراسة الطلب والرد'}
                          </Button>
                        }
                      />
                      {selectedReq && (
                        <DialogContent dir="rtl" className="rounded-3xl border-none shadow-2xl p-8 max-w-lg">
                          <DialogHeader>
                            <div className="flex items-center justify-between">
                               <DialogTitle className="text-2xl font-extrabold tracking-tight">مراجعة القرار</DialogTitle>
                               {selectedReq.status === RequestStatus.PENDING && !selectedReq.claimedBy && (
                                 <Button 
                                   variant="ghost" 
                                   size="sm" 
                                   className="gap-2 text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 font-bold rounded-full"
                                   onClick={handleClaim}
                                 >
                                   <Hand className="w-4 h-4" />
                                   سحب الطلب
                                 </Button>
                               )}
                               {selectedReq.claimedBy && (
                                 <Badge className="bg-amber-100 text-amber-700 border-none gap-1.5 py-1.5 px-3 rounded-full">
                                   <Lock className="w-3 h-3" />
                                   محجوز بواسطة: {selectedReq.claimedBy === currentUser.id ? 'أنت' : selectedReq.claimedByName}
                                 </Badge>
                               )}
                            </div>
                          </DialogHeader>
                          <div className="space-y-6 pt-4 font-sans focus:outline-none">
                            <div className="flex flex-col gap-4">
                              <div className="p-5 bg-white border border-slate-100 rounded-2xl shadow-sm">
                                <div className="flex items-center gap-3 mb-4">
                                  <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-500 font-bold">
                                    {selectedReq.employeeName.charAt(0)}
                                  </div>
                                  <div className="flex flex-col">
                                    <span className="text-sm font-bold text-slate-900">{selectedReq.employeeName}</span>
                                    <span className="text-[10px] font-medium text-slate-400">تاريخ الطلب: {format(selectedReq.createdAt, 'PP p', { locale: ar })}</span>
                                  </div>
                                </div>
                                <div className="p-4 bg-slate-50/50 rounded-xl border border-slate-100">
                                  <div className="flex items-center gap-2 mb-2">
                                    <ClipboardList className="w-3.5 h-3.5 text-indigo-600" />
                                    <span className="text-[10px] font-black text-indigo-600/70 uppercase">تفاصيل العمل المطلوب</span>
                                  </div>
                                  <p className="text-sm text-slate-600 leading-relaxed font-bold">{selectedReq.description}</p>
                                </div>
                              </div>
                            </div>
                            
                            <div className="space-y-4 p-4 bg-indigo-50/30 rounded-2xl border border-indigo-100/50">
                              <div className="flex items-center justify-between">
                                <Label className="text-indigo-900 font-bold flex items-center gap-2">
                                  <Key className="w-4 h-4" />
                                  توليد كلمة مرور مؤقتة
                                </Label>
                                <Button 
                                  variant="ghost" 
                                  size="sm" 
                                  onClick={generatePassword}
                                  disabled={isGenerating}
                                  className="h-8 rounded-lg text-indigo-600 hover:bg-indigo-100 gap-2 font-bold"
                                >
                                  <RefreshCw className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
                                  {generatedPassword ? 'إعادة توليد' : 'توليد'}
                                </Button>
                              </div>

                              <div className="flex flex-row-reverse justify-center gap-1.5 h-12">
                                {generatedPassword ? (
                                  <>
                                    {generatedPassword.split('').map((char, idx) => (
                                      <motion.div
                                        key={`${idx}-${char}`}
                                        initial={{ y: 20, opacity: 0, rotateX: 90 }}
                                        animate={{ y: 0, opacity: 1, rotateX: 0 }}
                                        transition={{ 
                                          type: "spring", 
                                          damping: 12, 
                                          stiffness: 200,
                                          delay: idx * 0.05 
                                        }}
                                        className="w-8 h-10 bg-white border border-indigo-200 rounded-lg flex items-center justify-center font-mono font-bold text-indigo-700 shadow-sm"
                                      >
                                        {char}
                                      </motion.div>
                                    ))}
                                    {waUrl && (
                                      <Button 
                                        variant="ghost" 
                                        size="icon" 
                                        className="h-10 w-10 mr-4 rounded-xl text-emerald-600 hover:bg-emerald-50 shrink-0"
                                        onClick={() => window.open(waUrl, '_blank')}
                                        title="إرسال عبر واتساب"
                                      >
                                        <MessageCircle className="w-5 h-5 fill-emerald-100" />
                                      </Button>
                                    )}
                                  </>
                                ) : (
                                  <div className="w-full flex items-center justify-center text-slate-400 text-xs font-medium italic">
                                    {isGenerating ? 'جارٍ التوليد...' : 'اضغط على زر التوليد لإنشاء كلمة مرور'}
                                  </div>
                                )}
                              </div>
                            </div>
                            
                            <div className="space-y-2">
                              <Label className="font-bold mr-1">ملاحظات اعتماد القرار</Label>
                              <Input 
                                placeholder="اكتب ملاحظاتك للموظف هنا..." 
                                value={note} 
                                onChange={(e) => setNote(e.target.value)} 
                                className="text-right h-12 rounded-xl bg-slate-50 border-none focus:bg-white transition-all shadow-inner" 
                              />
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4 pt-4">
                              <Button 
                                variant="outline" 
                                disabled={selectedReq.claimedBy && selectedReq.claimedBy !== currentUser.id}
                                className="h-12 rounded-xl font-bold text-red-600 border-red-100 hover:bg-red-50 hover:border-red-200 transition-all disabled:opacity-50" 
                                onClick={() => handleAction(RequestStatus.REJECTED)}
                              >
                                رفض الطلب
                              </Button>
                              <Button 
                                disabled={selectedReq.claimedBy && selectedReq.claimedBy !== currentUser.id}
                                className="h-12 rounded-xl font-bold bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-100 transition-all transform active:scale-95 disabled:opacity-50" 
                                onClick={() => handleAction(RequestStatus.APPROVED)}
                              >
                                اعتماد الموافقة
                              </Button>
                            </div>
                          </div>
                        </DialogContent>
                      )}
                    </Dialog>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
            {pendingRequests.length === 0 && (
              <div className="col-span-full py-32 text-center flex flex-col items-center gap-4 border-2 border-dashed border-slate-200 rounded-3xl bg-slate-50/30">
                <div className="w-16 h-16 bg-white rounded-full shadow-sm flex items-center justify-center">
                  <ShieldAlert className="w-8 h-8 text-slate-200" />
                </div>
                <div>
                  <p className="font-bold text-slate-400">جميع الطلبات تمت معالجتها</p>
                  <p className="text-xs text-slate-400 mt-1">لا يوجد أي طلبات بانتظار قرارك حالياً</p>
                </div>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="history" className="mt-0">
          <Card className="border border-slate-200 shadow-sm overflow-hidden rounded-2xl bg-white">
            <ScrollArea className="h-[550px]">
              <Table>
                <TableHeader className="bg-slate-50/80 backdrop-blur-sm sticky top-0 z-10 border-b border-slate-200">
                  <TableRow>
                    <TableHead className="text-right font-bold text-slate-700 py-4">اسم الموظف</TableHead>
                    <TableHead className="text-right font-bold text-slate-700 py-4">الطلب</TableHead>
                    <TableHead className="text-right font-bold text-slate-700 py-4">القرار المتخذ</TableHead>
                    <TableHead className="text-right font-bold text-slate-700 py-4">وقت المعالجة</TableHead>
                    <TableHead className="text-right font-bold text-slate-700 py-4">الملاحظات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {processedRequests.map((req) => (
                    <TableRow key={req.id} className="hover:bg-slate-50/50 transition-colors border-b border-slate-100">
                      <TableCell className="font-bold text-slate-900 py-4">{req.employeeName}</TableCell>
                      <TableCell className="text-sm font-medium text-slate-600">{req.title}</TableCell>
                      <TableCell>
                        <Badge 
                          className={`rounded-full px-4 py-1 text-[11px] font-bold border-none shadow-none ${
                            req.status === RequestStatus.APPROVED ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {STATUS_LABELS[req.status]}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-[10px] font-bold text-slate-400">{format(req.updatedAt, 'yyyy/MM/dd HH:mm')}</TableCell>
                      <TableCell className="text-xs font-medium text-slate-500 italic max-w-[150px] truncate">{req.managerNote || 'دون ملاحظات'}</TableCell>
                    </TableRow>
                  ))}
                  {processedRequests.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-24 italic text-slate-400 font-medium">لا توجد سجلات سابقة</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </ScrollArea>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function EmployeesView({ currentUser, users, onUpdate }: { currentUser: User, users: User[], onUpdate: () => void }) {
  const [isAdding, setIsAdding] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [newData, setNewData] = useState({ name: '', email: '', role: UserRole.EMPLOYEE, phone: '+966' });

  const [searchTerm, setSearchTerm] = useState('');
  
  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (u.phone && u.phone.includes(searchTerm))
  );

  const employeeStats = [
    { label: 'الكل', value: users.length, icon: <Users className="w-4 h-4" />, color: 'text-indigo-600', bg: 'bg-indigo-50' },
    { label: 'نشط', value: users.filter(u => u.status === UserStatus.ACTIVE).length, icon: <UserPlus className="w-4 h-4" />, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'موقوف', value: users.filter(u => u.status === UserStatus.SUSPENDED).length, icon: <UserMinus className="w-4 h-4" />, color: 'text-orange-600', bg: 'bg-orange-50' },
  ];

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    const existing = storageService.getUsers();
    if (existing.find(u => u.email === newData.email)) {
      toast.error('البريد مكرر');
      return;
    }
    const newUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      name: newData.name,
      email: newData.email,
      phone: newData.phone,
      role: newData.role,
      status: UserStatus.ACTIVE,
      createdAt: Date.now(),
    };
    storageService.saveUsers([...existing, newUser]);
    storageService.addLog('إضافة موظف', `أضاف المسؤول ${currentUser.name} موظفاً جديداً: ${newUser.name}`, currentUser.name);
    setIsAdding(false);
    setNewData({ name: '', email: '', role: UserRole.EMPLOYEE, phone: '+966' });
    onUpdate();
    toast.success('تمت إضافة الموظف بنجاح');
  };

  const handleUpdate = (e: FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    const existing = storageService.getUsers();
    if (editingUser.email !== newData.email && existing.find(u => u.email === newData.email)) {
      toast.error('البريد الإلكتروني مكرر لمستخدم آخر');
      return;
    }

    const updated = users.map(u => u.id === editingUser.id ? {
      ...u,
      name: newData.name,
      email: newData.email,
      phone: newData.phone,
      role: newData.role
    } : u);

    storageService.saveUsers(updated);
    storageService.addLog('تعديل موظف', `قام المسؤول ${currentUser.name} بتعديل بيانات الموظف: ${newData.name}`, currentUser.name);
    setEditingUser(null);
    onUpdate();
    toast.success('تم تحديث البيانات بنجاح');
  };

  const startEditing = (user: User) => {
    setEditingUser(user);
    setNewData({ name: user.name, email: user.email, role: user.role, phone: user.phone || '+966' });
  };

  const toggleStatus = (user: User) => {
    if (user.id === currentUser.id) {
      toast.error('لا يمكنك تعديل حالة حسابك');
      return;
    }
    const nextStatus = user.status === UserStatus.ACTIVE ? UserStatus.SUSPENDED : UserStatus.ACTIVE;
    const updated = users.map(u => u.id === user.id ? { ...u, status: nextStatus } : u);
    storageService.saveUsers(updated);
    storageService.addLog('تعديل حالة', `المسؤول ${currentUser.name} قام بـ ${nextStatus === UserStatus.ACTIVE ? 'تفعيل' : 'إيقاف'} حساب ${user.name}`, currentUser.name);
    onUpdate();
    toast.info(`تم ${nextStatus === UserStatus.ACTIVE ? 'تفعيل' : 'إيقاف'} الحساب`);
  };

  const deleteUser = (id: string) => {
    if (id === currentUser.id) {
      toast.error('لا يمكنك حذف حسابك');
      return;
    }
    if (confirm('هل أنت متأكد من حذف هذا المستخدم؟')) {
      const updated = users.filter(u => u.id !== id);
      storageService.saveUsers(updated);
      storageService.addLog('حذف موظف', `قام المسؤول ${currentUser.name} بحذف حساب موظف`, currentUser.name);
      onUpdate();
      toast.success('تم حذف الموظف');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col">
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">إدارة الكادر البشري</h2>
          <p className="text-sm text-slate-500 font-medium">إضافة، تعديل وحذف حسابات الموظفين والمسؤولين</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {employeeStats.map((stat, i) => (
          <div key={i} className={`flex items-center justify-between p-4 rounded-2xl border border-slate-100 bg-white shadow-sm border-b-2`} style={{ borderBottomColor: stat.color === 'text-indigo-600' ? '#6366f1' : stat.color === 'text-emerald-600' ? '#10b981' : '#f97316' }}>
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl ${stat.bg} ${stat.color} flex items-center justify-center`}>
                {stat.icon}
              </div>
              <span className="text-sm font-bold text-slate-600">{stat.label}</span>
            </div>
            <span className="text-2xl font-black text-slate-900">{stat.value}</span>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between flex-wrap gap-4 bg-white p-4 rounded-2xl border border-slate-200">
        <div className="relative flex-1 min-w-[300px]">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input 
            placeholder="البحث بالاسم، البريد أو الهاتف..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pr-10 h-11 bg-slate-50 border-none rounded-xl focus:bg-white transition-all"
          />
        </div>
        <Dialog open={isAdding} onOpenChange={setIsAdding}>
          <DialogTrigger
            render={
              <Button className="gap-2 h-11 px-6 shadow-md shadow-indigo-100 font-bold">
                <UserPlus className="w-4 h-4" />
                إضافة مستخدم جديد
              </Button>
            }
          />
          <DialogContent dir="rtl" className="rounded-3xl p-8 max-w-md">
            <DialogHeader>
              <DialogTitle className="text-xl font-extrabold">بيانات الموظف الجديد</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-6 pt-6 font-sans">
              <div className="space-y-2">
                <Label className="font-bold mr-1">الاسم الكامل</Label>
                <Input value={newData.name} onChange={e => setNewData({...newData, name: e.target.value})} placeholder="الاسم ثلاثي أو رباعي" required className="text-right h-12 rounded-xl bg-slate-50 border-none focus:bg-white transition-all" />
              </div>
              <div className="space-y-2">
                <Label className="font-bold mr-1">البريد الإلكتروني للعمل</Label>
                <Input type="email" placeholder="example@company.com" value={newData.email} onChange={e => setNewData({...newData, email: e.target.value})} required className="text-right h-12 rounded-xl bg-slate-50 border-none focus:bg-white transition-all" />
              </div>
              <div className="space-y-2">
                <Label className="font-bold mr-1">رقم الجوال</Label>
                <div className="relative">
                  <Input 
                    type="tel" 
                    placeholder="5XXXXXXXX" 
                    value={newData.phone.replace('+966', '')} 
                    onChange={e => {
                      const val = e.target.value.replace(/[^0-9]/g, '');
                      setNewData({...newData, phone: '+966' + val});
                    }} 
                    required 
                    className="pr-16 text-right h-12 rounded-xl bg-slate-50 border-none focus:bg-white transition-all" 
                  />
                  <div className="absolute right-0 top-0 h-full flex items-center px-4 font-bold text-slate-400 border-l border-slate-200" dir="ltr">
                    +966
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <Label className="font-bold mr-1">الصلاحية الوظيفية</Label>
                <Select value={newData.role} onValueChange={(v: any) => setNewData({...newData, role: v})}>
                  <SelectTrigger className="text-right h-12 rounded-xl bg-slate-50 border-none focus:bg-white transition-all">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent dir="rtl" className="rounded-xl border-slate-100 shadow-xl">
                    <SelectItem value={UserRole.EMPLOYEE}>موظف عادي</SelectItem>
                    <SelectItem value={UserRole.MANAGER}>مدير قطاع</SelectItem>
                    <SelectItem value={UserRole.ADMIN}>مسؤول نظام</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" className="w-full h-12 rounded-xl font-bold text-lg shadow-lg shadow-indigo-100">تفعيل الحساب الآن</Button>
            </form>
          </DialogContent>
        </Dialog>

        {/* Edit Dialog */}
        <Dialog open={!!editingUser} onOpenChange={(open) => !open && setEditingUser(null)}>
          <DialogContent dir="rtl" className="rounded-3xl p-8 max-w-md">
            <DialogHeader>
              <DialogTitle className="text-xl font-extrabold">تعديل بيانات الموظف</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleUpdate} className="space-y-6 pt-6 font-sans">
              <div className="space-y-2">
                <Label className="font-bold mr-1">الاسم الكامل</Label>
                <Input value={newData.name} onChange={e => setNewData({...newData, name: e.target.value})} placeholder="الاسم ثلاثي أو رباعي" required className="text-right h-12 rounded-xl bg-slate-50 border-none focus:bg-white transition-all" />
              </div>
              <div className="space-y-2">
                <Label className="font-bold mr-1">البريد الإلكتروني للعمل</Label>
                <Input type="email" placeholder="example@company.com" value={newData.email} onChange={e => setNewData({...newData, email: e.target.value})} required className="text-right h-12 rounded-xl bg-slate-50 border-none focus:bg-white transition-all" />
              </div>
              <div className="space-y-2">
                <Label className="font-bold mr-1">رقم الجوال</Label>
                <div className="relative">
                  <Input 
                    type="tel" 
                    placeholder="5XXXXXXXX" 
                    value={newData.phone.replace('+966', '')} 
                    onChange={e => {
                      const val = e.target.value.replace(/[^0-9]/g, '');
                      setNewData({...newData, phone: '+966' + val});
                    }} 
                    required 
                    className="pr-16 text-right h-12 rounded-xl bg-slate-50 border-none focus:bg-white transition-all" 
                  />
                  <div className="absolute right-0 top-0 h-full flex items-center px-4 font-bold text-slate-400 border-l border-slate-200" dir="ltr">
                    +966
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <Label className="font-bold mr-1">الصلاحية الوظيفية</Label>
                <Select value={newData.role} onValueChange={(v: any) => setNewData({...newData, role: v})}>
                  <SelectTrigger className="text-right h-12 rounded-xl bg-slate-50 border-none focus:bg-white transition-all">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent dir="rtl" className="rounded-xl border-slate-100 shadow-xl">
                    <SelectItem value={UserRole.EMPLOYEE}>موظف عادي</SelectItem>
                    <SelectItem value={UserRole.MANAGER}>مدير قطاع</SelectItem>
                    <SelectItem value={UserRole.ADMIN}>مسؤول نظام</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" className="w-full h-12 rounded-xl font-bold text-lg shadow-lg shadow-indigo-100 bg-indigo-600 hover:bg-indigo-700">حفظ التغييرات</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border border-slate-200 shadow-sm overflow-hidden rounded-2xl bg-white">
        <ScrollArea className="h-[600px]">
          <Table>
            <TableHeader className="bg-slate-50/80 backdrop-blur-sm sticky top-0 z-10 border-b border-slate-200">
              <TableRow className="hover:bg-transparent">
                <TableHead className="text-right font-bold text-slate-700 py-4">اسم الموظف</TableHead>
                <TableHead className="text-right font-bold text-slate-700 py-4">المستوى الصلاحي</TableHead>
                <TableHead className="text-right font-bold text-slate-700 py-4">الحالة الحالية</TableHead>
                <TableHead className="text-right font-bold text-slate-700 py-4">تاريخ الانضمام</TableHead>
                <TableHead className="text-right font-bold text-slate-700 py-4">الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.map((u) => (
                <TableRow key={u.id} className={`hover:bg-slate-50/50 transition-colors border-b border-slate-100 ${u.status === UserStatus.SUSPENDED ? 'opacity-60 bg-slate-50/80' : ''}`}>
                  <TableCell className="py-5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-500 shadow-inner">
                        {u.name.charAt(0)}
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="font-bold text-slate-900 truncate">{u.name}</span>
                        <div className="flex flex-col gap-0.5">
                          <span className="text-[10px] font-bold text-slate-400">{u.email}</span>
                          {u.phone && <span className="text-[10px] font-bold text-indigo-400" dir="ltr">{u.phone}</span>}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="rounded-full px-3 py-0.5 border-slate-200 text-slate-600 font-bold text-[10px]">
                      {ROLE_LABELS[u.role]}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge 
                      className={`shadow-none rounded-full px-4 py-1 text-[10px] font-bold border-none ${
                        u.status === UserStatus.ACTIVE ? 'bg-emerald-100 text-emerald-700' : 'bg-orange-100 text-orange-700'
                      }`}
                    >
                      {USER_STATUS_LABELS[u.status]}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-[10px] font-bold text-slate-400 whitespace-nowrap">{format(u.createdAt, 'yyyy/MM/dd')}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      {u.phone && (
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => {
                            const waUrlUser = `https://wa.me/${u.phone?.replace('+', '')}?text=${encodeURIComponent(`السلام عليكم ورحمة الله وبركاته\nاما بعد \nتم ارسال كود تحقق للجوال لتحديث كلمة مرور تراسل`)}`;
                            window.open(waUrlUser, '_blank');
                          }} 
                          className="h-9 w-9 rounded-xl hover:bg-emerald-50 text-emerald-600 transition-all font-bold" 
                          title="مراسلة واتساب"
                        >
                          <MessageCircle className="w-4 h-4 fill-emerald-50" />
                        </Button>
                      )}
                      <Button variant="ghost" size="icon" onClick={() => startEditing(u)} className="h-9 w-9 rounded-xl hover:bg-slate-100 text-indigo-600 transition-all font-bold" title="تعديل">
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => toggleStatus(u)} className="h-9 w-9 rounded-xl hover:bg-white hover:shadow-sm transition-all" title={u.status === UserStatus.ACTIVE ? 'إيقاف مؤقت' : 'تفعيل'}>
                        {u.status === UserStatus.ACTIVE ? <UserMinus className="w-4 h-4 text-orange-400" /> : <UserPlus className="w-4 h-4 text-emerald-500" />}
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => deleteUser(u.id)} className="h-9 w-9 rounded-xl text-red-400 hover:text-red-600 hover:bg-red-50 transition-all font-bold" title="حذف نهائي">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ScrollArea>
      </Card>
    </div>
  );
}

function AuditView({ logs }: { logs: AuditLog[] }) {
  const [search, setSearch] = useState('');
  const filtered = logs.filter(l => l.action.includes(search) || l.details.includes(search) || l.performedBy.includes(search));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex flex-col">
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">سجل التغييرات الكامل</h2>
          <p className="text-sm text-slate-500 font-medium">مراقبة كافة العمليات والنشاطات التي تتم داخل النظام</p>
        </div>
        <div className="relative w-full sm:w-80">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input 
            placeholder="بحث في تفاصيل الأحداث..." 
            value={search} 
            onChange={(e) => setSearch(e.target.value)} 
            className="pr-10 text-right h-11 border-none bg-white shadow-sm rounded-xl focus:shadow-md transition-shadow" 
          />
        </div>
      </div>
      
      <Card className="border border-slate-200 shadow-sm overflow-hidden rounded-2xl bg-white">
        <ScrollArea className="h-[600px]">
          <Table>
            <TableHeader className="bg-slate-50/80 backdrop-blur-sm sticky top-0 z-10 border-b border-slate-200">
              <TableRow className="hover:bg-transparent">
                <TableHead className="text-right font-bold text-slate-700 py-4">الحدث</TableHead>
                <TableHead className="text-right font-bold text-slate-700 py-4">تفاصيل العملية</TableHead>
                <TableHead className="text-right font-bold text-slate-700 py-4">المنفذ</TableHead>
                <TableHead className="text-right font-bold text-slate-700 py-4">التوقيت الدقيق</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((log) => (
                <TableRow key={log.id} className="hover:bg-blue-50/30 transition-colors border-b border-slate-100 group">
                  <TableCell className="font-extrabold text-sm text-indigo-600 py-5 group-hover:pl-6 transition-all">{log.action}</TableCell>
                  <TableCell className="text-xs font-medium text-slate-600 leading-relaxed max-w-[400px] py-5">{log.details}</TableCell>
                  <TableCell className="py-5">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 bg-slate-100 rounded-lg flex items-center justify-center text-[10px] font-bold text-slate-500">
                        {log.performedBy.charAt(0)}
                      </div>
                      <span className="text-xs font-bold text-slate-700">{log.performedBy}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-[10px] font-bold text-slate-400 whitespace-nowrap py-5">
                    {format(log.timestamp, 'yyyy/MM/dd - HH:mm:ss', { locale: ar })}
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-32 opacity-30 italic font-medium">لم يتم العثور على سجلات تطابق البحث</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </ScrollArea>
      </Card>
    </div>
  );
}

function SystemConfigView({ settings, setSettings, currentUser, onUpdate }: { settings: SystemSettings, setSettings: (s: SystemSettings) => void, currentUser: User, onUpdate: () => void }) {
  const toggleSystemLock = () => {
    const nextLocked = !settings.isLocked;
    const nextSettings = { ...settings, isLocked: nextLocked };
    setSettings(nextSettings);
    storageService.saveSettings(nextSettings);
    storageService.addLog('تغيير إعداد النظام', `قام المسؤول ${currentUser.name} بـ ${nextLocked ? 'قفل' : 'فتح'} النظام للموظفين`, currentUser.name);
    onUpdate();
    toast.info(nextLocked ? 'تم قفل النظام' : 'تم فتح النظام بالكامل');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 pt-6 pb-20">
      <div className="flex flex-col text-center">
        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">إدارة النظام المركزية</h2>
        <p className="text-sm text-slate-500 font-medium">التحكم في وصول المستخدمين وتخصيص تجربة النظام</p>
      </div>
      
      <Card className="border border-slate-200 shadow-xl bg-white overflow-hidden rounded-[2rem]">
        <div className={`h-2.5 ${settings.isLocked ? 'bg-red-500' : 'bg-emerald-500'}`}></div>
        <CardContent className="p-12 flex flex-col items-center gap-8 text-center">
          <div className={`p-8 rounded-3xl ${settings.isLocked ? 'bg-red-50' : 'bg-emerald-50'} transition-colors duration-500`}>
            {settings.isLocked ? <Lock className="w-16 h-16 text-red-500" /> : <Unlock className="w-16 h-16 text-emerald-500" />}
          </div>
          <div className="space-y-3">
            <h3 className="font-extrabold text-3xl tracking-tight text-slate-900">
              النظام {settings.isLocked ? 'مغلق للصيانة' : 'متاح للجميع'}
            </h3>
            <p className="text-sm text-slate-500 font-medium max-w-sm leading-relaxed mx-auto italic">
              عند تفعيل وضع "القفل"، سيتم منع جميع الموظفين والمدراء من الدخول أو إرسال الطلبات. فقط المسؤولين يمكنهم تجاوز هذا القيد.
            </p>
          </div>
          <Button 
            variant={settings.isLocked ? 'default' : 'destructive'} 
            onClick={toggleSystemLock}
            className={`h-14 px-12 font-bold text-lg rounded-2xl transition-all active:scale-95 shadow-lg ${
              settings.isLocked ? 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-100' : 'bg-red-500 hover:bg-red-600 shadow-red-100'
            }`}
          >
            {settings.isLocked ? 'فتح بوابة النظام الآن' : 'إغلاق النظام مؤقتاً'}
          </Button>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border border-slate-200 border-dashed rounded-2xl opacity-60">
          <CardHeader>
            <CardTitle className="text-base font-bold text-slate-700">هوية العلامة التجارية</CardTitle>
            <CardDescription className="font-medium">تخصيص الشعار والألوان (قريباً)</CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center py-6 opacity-30">
            <Settings className="w-12 h-12 text-slate-300" />
          </CardContent>
        </Card>

        <Card className="border border-slate-200 border-dashed rounded-2xl opacity-60">
          <CardHeader>
            <CardTitle className="text-base font-bold text-slate-700">النسخ الاحتياطي</CardTitle>
            <CardDescription className="font-medium">تصدير قاعدة البيانات (قريباً)</CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center py-6 opacity-30">
            <History className="w-12 h-12 text-slate-300" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
