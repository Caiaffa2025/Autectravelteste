import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area
} from "recharts";
import { 
  Plane, 
  CreditCard, 
  Clock, 
  CheckCircle2, 
  TrendingUp, 
  ArrowUpRight, 
  ArrowDownRight,
  Users,
  FileText,
  Calendar,
  Wallet
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { db } from "@/lib/firebase";
import { 
  collection, 
  onSnapshot,
  query,
  orderBy,
  doc,
  getDocFromServer
} from "firebase/firestore";
import { useAuth } from "@/contexts/AuthContext";
import { handleFirestoreError, OperationType } from "@/lib/firestore-utils";

// Remove local handleFirestoreError and OperationType

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(" ");
}

const chartData = [
  { name: "Jan", value: 4000 },
  { name: "Fev", value: 3000 },
  { name: "Mar", value: 2000 },
  { name: "Abr", value: 2780 },
  { name: "Mai", value: 1890 },
  { name: "Jun", value: 2390 },
];

export default function Dashboard() {
  const { user } = useAuth();
  const isAdmin = user?.email === "scaiaffa2014@gmail.com";

  const [stats, setStats] = useState({
    employees: 0,
    activeQuotations: 0,
    monthlyExpenses: 0,
    flightCount: 0,
    hotelCount: 0,
    carCount: 0
  });
  const [loading, setLoading] = useState(true);
  const [recentTrips, setRecentTrips] = useState<any[]>([]);

  useEffect(() => {
    // Fetch Employees Count
    const unsubEmployees = onSnapshot(collection(db, "employees"), (snapshot) => {
      setStats(prev => ({ ...prev, employees: snapshot.size }));
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, "employees");
    });

    // Fetch Quotations
    const qQuotations = query(collection(db, "quotations"), orderBy("createdAt", "desc"));
    const unsubQuotations = onSnapshot(qQuotations, (snapshot) => {
      const quos = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setRecentTrips(quos.slice(0, 5));
      
      let flights = 0;
      let hotels = 0;
      let cars = 0;
      
      quos.forEach((q: any) => {
        if (q.services?.flight) flights++;
        if (q.services?.hotel) hotels++;
        if (q.services?.car) cars++;
      });

      setStats(prev => ({ 
        ...prev, 
        activeQuotations: snapshot.docs.filter(d => d.data().status === "Aguardando Aprovação").length,
        flightCount: flights,
        hotelCount: hotels,
        carCount: cars
      }));
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, "quotations");
      setLoading(false);
    });

    // Fetch Expenses for total
    const unsubExpenses = onSnapshot(collection(db, "expenses"), (snapshot) => {
      const total = snapshot.docs.reduce((acc, doc) => acc + parseFloat(doc.data().amount || 0), 0);
      setStats(prev => ({ ...prev, monthlyExpenses: total }));
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, "expenses");
    });

    return () => {
      unsubEmployees();
      unsubQuotations();
      unsubExpenses();
    };
  }, []);

  return (
    <div className="p-3 sm:p-4 lg:p-6 space-y-4 sm:space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-0.5">
          <Badge variant="outline" className="text-[9px] uppercase tracking-widest font-bold border-primary/20 bg-primary/5 text-primary mb-1">Visão Geral</Badge>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">Dashboard</h1>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-md">Gerencie viagens, reembolsos e equipe em um só lugar.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" className="px-2 py-1 text-[10px] font-medium border-none bg-muted/50 hidden lg:flex items-center gap-1.5">
            <Clock className="w-3 h-3 opacity-60" />
            <span>Sincronizado: <span className="font-mono">14:02</span></span>
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
        {[
          { title: "Funcionários", value: stats.employees.toString(), icon: <Users className="w-4 h-4" />, trend: "Equipe Ativa", trendType: "neutral", color: "bg-blue-500/10 text-blue-500", border: "hover:ring-blue-500/20" },
          { title: "Cotações Pendentes", value: stats.activeQuotations.toString(), icon: <FileText className="w-4 h-4" />, trend: "Em Análise", trendType: "neutral", color: "bg-amber-500/10 text-amber-500", border: "hover:ring-amber-500/20" },
          { title: "Gasto Mensal", value: `R$ ${stats.monthlyExpenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, icon: <Wallet className="w-4 h-4" />, trend: "Reembolsos", trendType: "neutral", color: "bg-rose-500/10 text-rose-500", border: "hover:ring-rose-500/20" },
        ].map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <Card className={cn(
              "overflow-hidden border-none shadow-sm bg-white dark:bg-card/50 backdrop-blur-sm h-full group transition-all duration-300 hover:shadow-lg hover:ring-1", 
              stat.border
            )}>
              <CardContent className="p-4 sm:p-5">
                <div className="flex items-center justify-between mb-4">
                  <div className={cn("p-2 rounded-xl group-hover:scale-110 transition-transform duration-500", stat.color)}>
                    {stat.icon}
                  </div>
                  <Badge variant="outline" className="text-[9px] uppercase font-bold tracking-tighter opacity-50">{stat.trend}</Badge>
                </div>
                <div>
                  <p className="text-[10px] sm:text-xs font-bold text-muted-foreground mb-1 uppercase tracking-wider opacity-60">{stat.title}</p>
                  <h3 className="text-xl sm:text-2xl lg:text-3xl font-black tracking-tight font-mono text-slate-800 dark:text-slate-100">{stat.value}</h3>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
        <Card className="lg:col-span-8 border-none shadow-sm bg-white dark:bg-card/50 overflow-hidden min-h-[350px]">
          <CardHeader className="p-4 pb-0">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <CardTitle className="text-lg font-bold">Fluxo de Demandas</CardTitle>
                <CardDescription className="text-xs">Volume de processos processados mensalmente.</CardDescription>
              </div>
              <Select defaultValue="6months">
                <SelectTrigger className="w-full sm:w-[130px] h-8 bg-muted/30 border-none rounded-lg text-xs font-semibold">
                  <SelectValue placeholder="Período" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="quarter">Último Trimestre</SelectItem>
                  <SelectItem value="6months">Últimos 6 Meses</SelectItem>
                  <SelectItem value="year">Ano de 2026</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent className="h-[200px] sm:h-[280px] p-2 sm:p-4 sm:pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--muted))" opacity={0.4} />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11, fontWeight: 500 }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11, fontWeight: 500 }}
                  tickFormatter={(val) => `R$ ${val/1000}k`}
                />
                <Tooltip 
                  cursor={{ stroke: 'hsl(var(--primary))', strokeWidth: 1, strokeDasharray: '4 4' }}
                  contentStyle={{ 
                    backgroundColor: 'rgba(255, 255, 255, 0.9)', 
                    backdropFilter: 'blur(8px)',
                    borderColor: 'hsl(var(--border))',
                    borderRadius: '16px',
                    boxShadow: '0 10px 25px -5px rgb(0 0 0 / 0.1)',
                    border: 'none',
                    padding: '12px'
                  }} 
                  itemStyle={{ fontSize: '12px', fontWeight: 'bold' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="value" 
                  stroke="hsl(var(--primary))" 
                  fillOpacity={1} 
                  fill="url(#colorValue)" 
                  strokeWidth={4}
                  animationDuration={1500}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <div className="lg:col-span-4 space-y-4 lg:space-y-6">
          <Card className="border-none shadow-sm bg-white dark:bg-card/50">
            <CardHeader className="p-4 pb-2">
              <CardTitle className="text-base font-bold">Resumo de Serviços</CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0 space-y-2">
              {[
                { label: "Voos Emitidos", value: stats.flightCount, color: "bg-blue-500", icon: <Plane className="w-3 h-3" /> },
                { label: "Estadias Ativas", value: stats.hotelCount, color: "bg-purple-500", icon: <Calendar className="w-3 h-3" /> },
                { label: "Carros Reservados", value: stats.carCount, color: "bg-emerald-500", icon: <CardDescription className="p-0"><CreditCard className="w-3 h-3 text-inherit" /></CardDescription> },
              ].map((item, i) => (
                <div key={i} className="group relative overflow-hidden flex items-center justify-between p-2.5 rounded-lg bg-muted/10 hover:bg-muted/30 transition-all border border-transparent hover:border-muted/50 cursor-pointer">
                  <div className="flex items-center gap-3">
                    <div className={cn("w-7 h-7 rounded-lg flex items-center justify-center text-white shadow-lg shadow-black/5", item.color)}>
                      {typeof item.icon === 'string' ? item.icon : item.icon}
                    </div>
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{item.label}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-base font-black font-mono">{item.value}</span>
                    <ArrowUpRight className="w-3 h-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </div>
              ))}
              <Button variant="outline" className="w-full mt-2 h-9 rounded-lg border-dashed hover:border-primary hover:text-primary transition-colors text-[10px] font-bold uppercase tracking-wider">
                Relatório Full
              </Button>
            </CardContent>
          </Card>

          <Card className="border-none shadow-md bg-slate-900 dark:bg-slate-800 text-white overflow-hidden relative group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-primary/20 blur-3xl rounded-full -mr-12 -mt-12 group-hover:scale-150 transition-transform duration-1000" />
            <CardContent className="p-5 sm:p-6 relative z-10">
              <div className="flex flex-col gap-4">
                <div className="p-2 bg-white/10 w-fit rounded-lg backdrop-blur-md">
                  <TrendingUp className="w-5 h-5 text-primary" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-lg font-bold tracking-tight">Potencial de Economia</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Reservas antecipadas geram redução média de <span className="text-primary font-bold">22%</span>.
                  </p>
                </div>
                <Button variant="secondary" className="w-full sm:w-fit h-9 px-6 rounded-lg font-bold bg-white text-slate-900 hover:bg-slate-100 text-xs text-center flex items-center justify-center">Alertas</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 lg:gap-6">
        <Card className="xl:col-span-8 border-none shadow-sm bg-white dark:bg-card/50">
          <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-muted/30 p-4">
            <div className="space-y-0.5">
              <CardTitle className="text-lg font-bold">Viagens Monitoradas</CardTitle>
              <CardDescription className="text-xs">Fluxo em tempo real.</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" className="text-[10px] font-bold h-8 rounded-lg hover:bg-primary/5 hover:text-primary px-3">Download PDF</Button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="text-center py-16 text-muted-foreground font-medium flex flex-col items-center gap-3">
                <div className="w-6 h-6 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
                Sincronizando...
              </div>
            ) : recentTrips.length === 0 ? (
              <div className="text-center py-16 text-muted-foreground flex flex-col items-center gap-3">
                <Plane className="w-8 h-8 opacity-10" />
                <p className="text-xs">Nenhum registro.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table className="min-w-full">
                  <TableHeader>
                    <TableRow className="bg-muted/5 border-none">
                      <TableHead className="pl-4 h-9 text-[9px] uppercase font-black tracking-widest text-muted-foreground">Destino</TableHead>
                      <TableHead className="h-9 text-[9px] uppercase font-black tracking-widest text-muted-foreground hidden sm:table-cell">Partida</TableHead>
                      <TableHead className="h-9 text-[9px] uppercase font-black tracking-widest text-muted-foreground">Estado</TableHead>
                      <TableHead className="text-right h-9 text-[9px] uppercase font-black tracking-widest text-muted-foreground">Estimativa</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentTrips.map((trip) => (
                      <TableRow key={trip.id} className="group hover:bg-muted/10 transition-colors border-muted/10">
                        <TableCell className="pl-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-muted/20 flex items-center justify-center shrink-0 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                              <Plane className="w-3.5 h-3.5" />
                            </div>
                            <div className="flex flex-col">
                              <span className="font-bold text-slate-800 dark:text-slate-100 text-[11px] sm:text-xs">{trip.destination}</span>
                              <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-tighter opacity-70">BR-{trip.id.slice(-4)}</span>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="font-mono text-[10px] font-bold text-slate-600 dark:text-slate-400 hidden sm:table-cell">
                          {new Date(trip.date).toLocaleDateString('pt-BR')}
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant="secondary"
                            className={cn(
                              "text-[8px] uppercase font-black tracking-wider px-2 py-0 border-none whitespace-nowrap",
                              trip.status === 'Aprovada' ? 'bg-emerald-500/10 text-emerald-600' : 
                              trip.status === 'Aguardando Aprovação' ? 'bg-amber-500/10 text-amber-600' : 'bg-slate-50 text-slate-500'
                            )}
                          >
                            <span className="hidden sm:inline">{trip.status}</span>
                            <span className="sm:hidden">{trip.status.split(' ')[0]}</span>
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-mono font-black text-slate-900 dark:text-slate-100 text-xs sm:text-sm pr-4">
                          <span className="text-[10px] font-normal mr-1">R$</span>
                          {parseFloat(trip.estimatedValue || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="xl:col-span-4 border-none shadow-sm bg-white dark:bg-card/50">
          <CardHeader className="p-4 pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-bold">Atividades</CardTitle>
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            </div>
            <CardDescription className="text-[10px]">Monitoramento real.</CardDescription>
          </CardHeader>
          <CardContent className="p-4 pt-2">
            <div className="relative space-y-2 before:absolute before:left-[15px] before:top-3 before:bottom-0 before:w-px before:bg-muted/40">
              {[
                { type: "employee", title: "Integração HR", desc: "Carlos Silva ativado", time: "2h", icon: <Users className="w-3 h-3" />, color: "bg-blue-500" },
                { type: "quotation", title: "Aprovação", desc: "Viagem Curitiba liberada", time: "5h", icon: <CheckCircle2 className="w-3 h-3" />, color: "bg-emerald-500" },
                { type: "expense", title: "Saldo", desc: "Reserva R$ 150,00", time: "1d", icon: <Wallet className="w-3 h-3" />, color: "bg-rose-500" },
              ].map((activity, i) => (
                <div key={i} className="flex gap-4 relative group cursor-default">
                  <div className={cn(
                    "w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0 relative z-10", 
                    activity.color
                  )}>
                    {activity.icon}
                  </div>
                  <div className="flex-1 min-w-0 pb-3 border-b border-muted/20 group-last:border-none">
                    <div className="flex items-center justify-between gap-1 mb-0.5">
                      <p className="text-[10px] font-black uppercase tracking-wider">{activity.title}</p>
                      <span className="text-[9px] font-mono font-bold text-muted-foreground/50">{activity.time}</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground leading-tight truncate">
                      {activity.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <Button variant="ghost" className="w-full mt-2 h-8 rounded-lg text-primary font-bold text-[10px] uppercase tracking-widest hover:bg-primary/5">
              Tudo
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
