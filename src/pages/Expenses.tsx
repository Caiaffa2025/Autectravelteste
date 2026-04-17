import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { jsPDF } from "jspdf";
import { 
  Plus, 
  Receipt, 
  Coffee, 
  Car, 
  Hotel, 
  MoreHorizontal, 
  ArrowUpRight, 
  ArrowDownRight,
  Filter,
  Download,
  Camera,
  Clock,
  Edit2,
  Trash2,
  FileText
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { db } from "@/lib/firebase";
import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  onSnapshot,
  query,
  orderBy,
  serverTimestamp
} from "firebase/firestore";
import { useAuth } from "@/contexts/AuthContext";
import { handleFirestoreError, OperationType } from "@/lib/firestore-utils";

// Remove local handleFirestoreError and OperationType

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(" ");
}

export default function Expenses() {
  const { user } = useAuth();
  const isAdmin = user?.email === "scaiaffa2014@gmail.com";

  const [expenses, setExpenses] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<any>(null);
  const [formData, setFormData] = useState({
    description: "",
    category: "",
    amount: "",
    date: "",
    employeeId: "",
    employeeName: ""
  });

  useEffect(() => {
    const q = query(collection(db, "expenses"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const exps = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setExpenses(exps);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, "expenses");
      setLoading(false);
    });

    const unsubEmployees = onSnapshot(collection(db, "employees"), (snapshot) => {
      const emps = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as any[];
      setEmployees(emps);
      
      // Pre-fill employee if logged in as employee
      if (user?.isEmployee && user.displayName) {
        const userName = user.displayName.toLowerCase();
        const matchingEmp = emps.find((e: any) => e.name && (e.name.toLowerCase().includes(userName) || userName.includes(e.name.toLowerCase())));
        if (matchingEmp) {
          setFormData(prev => prev.employeeId ? prev : { 
            ...prev, 
            employeeId: matchingEmp.id, 
            employeeName: matchingEmp.name 
          });
        }
      }
    });

    return () => {
      unsubscribe();
      unsubEmployees();
    };
  }, []);

  const handleSaveExpense = async () => {
    if (!user) return;
    if (!formData.employeeId) {
      toast.error("Selecione um funcionário");
      return;
    }

    try {
      const newExpense = {
        category: formData.category === 'food' ? 'Alimentação' : formData.category === 'transport' ? 'Transporte' : formData.category === 'hotel' ? 'Hospedagem' : 'Outros',
        description: formData.description,
        date: formData.date,
        amount: formData.amount,
        employeeId: formData.employeeId,
        employeeName: formData.employeeName,
        status: "Pendente",
        createdAt: serverTimestamp(),
        createdBy: user.uid
      };

      await addDoc(collection(db, "expenses"), newExpense);
      setIsDialogOpen(false);
      setFormData({ description: "", category: "", amount: "", date: "", employeeId: "", employeeName: "" });
      toast.success("Despesa lançada com sucesso!");
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, "expenses");
    }
  };

  const handleEditExpense = (exp: any) => {
    const canEdit = isAdmin || exp.createdBy === user?.uid;
    if (!canEdit) return;

    setEditingExpense(exp);
    setFormData({
      description: exp.description,
      category: exp.category === 'Alimentação' ? 'food' : exp.category === 'Transporte' ? 'transport' : exp.category === 'Hospedagem' ? 'hotel' : 'other',
      amount: exp.amount,
      date: exp.date,
      employeeId: exp.employeeId || "",
      employeeName: exp.employeeName || ""
    });
    setIsEditDialogOpen(true);
  };

  const handleUpdateExpense = async () => {
    if (!user) return;

    try {
      const updatedData = { 
        description: formData.description,
        category: formData.category === 'food' ? 'Alimentação' : formData.category === 'transport' ? 'Transporte' : formData.category === 'hotel' ? 'Hospedagem' : 'Outros',
        amount: formData.amount,
        date: formData.date,
        employeeId: formData.employeeId,
        employeeName: formData.employeeName
      };

      await updateDoc(doc(db, "expenses", editingExpense.id), updatedData);
      setIsEditDialogOpen(false);
      setEditingExpense(null);
      setFormData({ description: "", category: "", amount: "", date: "", employeeId: "", employeeName: "" });
      toast.success("Despesa atualizada com sucesso!");
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `expenses/${editingExpense.id}`);
    }
  };

  const handleDeleteExpense = async (id: string, createdBy: string) => {
    const canDelete = isAdmin || createdBy === user?.uid;
    if (!canDelete) return;

    try {
      await deleteDoc(doc(db, "expenses", id));
      toast.success("Despesa removida com sucesso.");
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `expenses/${id}`);
    }
  };

  const generateReceipt = (exp: any) => {
    const doc = new jsPDF();
    
    // Configurações de fonte
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.text("Comprovante de Despesa", 105, 25, { align: "center" });
    
    // Linha divisória
    doc.setDrawColor(0, 0, 0);
    doc.setLineWidth(0.5);
    doc.line(20, 30, 190, 30);
    
    // Corpo do documento
    doc.setFont("helvetica", "normal");
    doc.setFontSize(12);
    
    let y = 45;
    const addLine = (label: string, value: string) => {
      doc.setFont("helvetica", "bold");
      doc.text(`${label}:`, 20, y);
      doc.setFont("helvetica", "normal");
      doc.text(value, 60, y);
      y += 10;
    };

    addLine("ID da Despesa", exp.id);
    addLine("Funcionário", exp.employeeName || "Não informado");
    addLine("Data", new Date(exp.date).toLocaleDateString('pt-BR'));
    addLine("Categoria", exp.category);
    addLine("Status", exp.status);
    
    y += 5;
    doc.setFont("helvetica", "bold");
    doc.text("Descrição:", 20, y);
    doc.setFont("helvetica", "normal");
    const splitDesc = doc.splitTextToSize(exp.description || "N/A", 130);
    doc.text(splitDesc, 60, y);
    y += (splitDesc.length * 7) + 5;
    
    // Valor em destaque
    doc.setDrawColor(200, 200, 200);
    doc.setFillColor(245, 245, 245);
    doc.rect(20, y, 170, 20, "F");
    
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text(`VALOR TOTAL: R$ ${parseFloat(exp.amount || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 105, y + 13, { align: "center" });
    
    // Rodapé
    doc.setFont("helvetica", "italic");
    doc.setFontSize(8);
    doc.text(`Documento gerado digitalmente em: ${new Date().toLocaleString('pt-BR')}`, 20, 280);
    doc.text("Autec Trip Flow - Sistema de Gestão de Viagens Corporativas", 105, 285, { align: "center" });
    
    doc.save(`comprovante_${exp.id}.pdf`);
    toast.success("Comprovante gerado com sucesso!");
  };

  const totalReimbursed = expenses
    .filter(e => e.status === 'Aprovado')
    .reduce((acc, curr) => acc + parseFloat(curr.amount || 0), 0);

  const totalPending = expenses
    .filter(e => e.status === 'Pendente' || e.status === 'Em Revisão')
    .reduce((acc, curr) => acc + parseFloat(curr.amount || 0), 0);

  const categoryTotals = expenses.reduce((acc: any, curr: any) => {
    acc[curr.category] = (acc[curr.category] || 0) + parseFloat(curr.amount || 0);
    return acc;
  }, {});

  const totalAmount = Object.values(categoryTotals).reduce((acc: number, curr: any) => acc + curr, 0) as number;

  return (
    <div className="p-3 sm:p-4 lg:p-6 space-y-4 sm:space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-0.5">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Despesas</h1>
          <p className="text-xs sm:text-sm text-muted-foreground">Gerencie seus reembolsos e acompanhe o status.</p>
        </div>
        
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="rounded-xl h-9 gap-2 hidden lg:flex">
            <Download className="w-3.5 h-3.5" />
            <span className="text-xs font-bold uppercase tracking-wider">Exportar</span>
          </Button>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger render={<Button size="sm" className="rounded-xl h-9 gap-2 w-full sm:w-auto shadow-lg shadow-primary/10" />}>
              <Plus className="w-3.5 h-3.5" />
              <span className="text-xs font-bold uppercase tracking-wider">Lançar Despesa</span>
            </DialogTrigger>
            <DialogContent className="w-[95vw] max-w-[550px] p-4 sm:p-6 overflow-y-auto max-h-[90vh] rounded-2xl">
              <DialogHeader className="pr-8">
                <DialogTitle className="text-xl sm:text-2xl font-bold">Lançar Nova Despesa</DialogTitle>
                <DialogDescription>
                  Anexe o comprovante e preencha os dados para solicitação de reembolso.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 sm:gap-6 py-4 sm:py-6">
                <div className="flex flex-col items-center justify-center border-2 border-dashed border-border rounded-xl p-4 sm:p-8 bg-muted/30 hover:bg-muted/50 transition-colors cursor-pointer group min-h-[120px]">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-2 sm:mb-3 group-hover:scale-110 transition-transform">
                    <Camera className="w-5 h-5 sm:w-6 sm:h-6" />
                  </div>
                  <p className="text-xs sm:text-sm font-medium">Clique para escanear recibo</p>
                  <p className="text-[10px] sm:text-xs text-muted-foreground mt-1 text-center">ou arraste o arquivo aqui</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                  <div className="grid gap-2">
                    <Label htmlFor="employee" className="text-xs sm:text-sm font-bold uppercase tracking-wider opacity-70">Funcionário</Label>
                    <Select 
                      value={formData.employeeId}
                      onValueChange={(value) => {
                        const emp = employees.find(e => e.id === value);
                        setFormData({ ...formData, employeeId: value, employeeName: emp?.name || "" });
                      }}
                    >
                      <SelectTrigger className="h-10 sm:h-12 bg-muted/30 border-none rounded-xl">
                        <SelectValue placeholder="Selecione o funcionário" />
                      </SelectTrigger>
                      <SelectContent>
                        {employees.map((emp) => (
                          <SelectItem key={emp.id} value={emp.id}>{emp.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="category" className="text-xs sm:text-sm font-bold uppercase tracking-wider opacity-70">Categoria</Label>
                    <Select 
                      value={formData.category}
                      onValueChange={(value) => setFormData({ ...formData, category: value })}
                    >
                      <SelectTrigger className="h-10 sm:h-12 bg-muted/30 border-none rounded-xl">
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="food">Alimentação</SelectItem>
                        <SelectItem value="transport">Transporte</SelectItem>
                        <SelectItem value="hotel">Hospedagem</SelectItem>
                        <SelectItem value="other">Outros</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="desc" className="text-xs sm:text-sm font-bold uppercase tracking-wider opacity-70">Descrição da Despesa</Label>
                  <Input 
                    id="desc" 
                    placeholder="Ex: Almoço com cliente em SP" 
                    className="h-10 sm:h-12 bg-muted/30 border-none rounded-xl"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                  <div className="grid gap-2">
                    <Label htmlFor="date" className="text-xs sm:text-sm font-bold uppercase tracking-wider opacity-70">Data do Gasto</Label>
                    <Input 
                      id="date" 
                      type="date" 
                      className="h-10 sm:h-12 bg-muted/30 border-none rounded-xl"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="amount" className="text-xs sm:text-sm font-bold uppercase tracking-wider opacity-70">Valor Total</Label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-mono text-xs sm:text-sm">R$</span>
                      <Input 
                        id="amount" 
                        placeholder="0,00" 
                        className="h-10 sm:h-12 pl-10 bg-muted/30 border-none rounded-xl font-mono text-base sm:text-lg"
                        value={formData.amount}
                        onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                      />
                    </div>
                  </div>
                </div>
              </div>
              <DialogFooter className="flex-col sm:flex-row gap-2 mt-4">
                <Button variant="ghost" onClick={() => setIsDialogOpen(false)} className="w-full sm:w-auto h-12 rounded-xl">Cancelar</Button>
                <Button onClick={handleSaveExpense} className="w-full sm:w-auto h-12 rounded-xl font-bold px-8 shadow-lg shadow-primary/20 transition-all active:scale-95">Salvar Despesa</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
          <Card className="border-none shadow-md bg-white dark:bg-card/50 backdrop-blur-sm group hover:ring-1 hover:ring-emerald-500/30 transition-all duration-300">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-2 bg-emerald-500/10 rounded-xl text-emerald-500 group-hover:scale-110 transition-transform">
                  <ArrowDownRight className="w-5 h-5" />
                </div>
                <Badge variant="outline" className="text-[10px] text-emerald-500 border-emerald-500/20 bg-emerald-500/5 uppercase font-bold tracking-wider">Pago</Badge>
              </div>
              <p className="text-xs sm:text-sm font-medium text-muted-foreground mb-1 tracking-tight uppercase opacity-70">Total Reembolsado</p>
              <h3 className="text-xl sm:text-3xl font-bold font-mono tracking-tight whitespace-nowrap">R$ {totalReimbursed.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</h3>
            </CardContent>
          </Card>
          <Card className="border-none shadow-md bg-white dark:bg-card/50 backdrop-blur-sm group hover:ring-1 hover:ring-amber-500/30 transition-all duration-300">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-2 bg-amber-500/10 rounded-xl text-amber-500 group-hover:scale-110 transition-transform">
                  <Clock className="w-5 h-5" />
                </div>
                <Badge variant="outline" className="text-[10px] text-amber-500 border-amber-500/20 bg-amber-500/5 uppercase font-bold tracking-wider">Processando</Badge>
              </div>
              <p className="text-xs sm:text-sm font-medium text-muted-foreground mb-1 tracking-tight uppercase opacity-70">Aguardando Pagamento</p>
              <h3 className="text-xl sm:text-3xl font-bold font-mono tracking-tight whitespace-nowrap">R$ {totalPending.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</h3>
            </CardContent>
          </Card>
        </div>

        <Card className="border-none shadow-md bg-white dark:bg-card/50 backdrop-blur-sm">
          <CardHeader className="p-4 sm:p-6 pb-2">
            <CardTitle className="text-sm font-bold uppercase tracking-wider opacity-70">Distribuição por Categoria</CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 pt-0 space-y-4">
            {Object.entries(categoryTotals).length === 0 ? (
              <p className="text-xs text-muted-foreground py-4 text-center italic">Aguardando lançamentos...</p>
            ) : (
              Object.entries(categoryTotals).map(([cat, val]: any) => (
                <div key={cat} className="space-y-1.5">
                  <div className="flex justify-between text-[11px] font-bold">
                    <span>{cat}</span>
                    <span className="font-mono">R$ {val.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${(val / totalAmount) * 100}%` }}
                      className={cn(
                        "h-full rounded-full transition-all",
                        cat === 'Alimentação' ? 'bg-orange-500' :
                        cat === 'Transporte' ? 'bg-blue-500' :
                        cat === 'Hospedagem' ? 'bg-purple-500' : 'bg-slate-500'
                      )}
                    />
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="border-none shadow-md">
        <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 sm:p-6 pb-2">
          <div className="space-y-0.5">
            <CardTitle className="text-lg sm:text-xl font-bold">Histórico</CardTitle>
            <CardDescription className="text-[10px] sm:text-xs">Lista detalhada de reembolsos.</CardDescription>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Button variant="outline" size="sm" className="flex-1 sm:flex-none h-8 gap-2 rounded-lg lg:hidden px-3">
              <Download className="w-3.5 h-3.5" />
              <span className="text-[10px] font-bold uppercase tracking-wider">Exportar</span>
            </Button>
            <Button variant="ghost" size="icon" className="rounded-lg h-8 w-8 shrink-0 bg-muted/30">
              <Filter className="w-3.5 h-3.5" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-muted-foreground animate-pulse">
              <div className="w-12 h-12 rounded-full border-4 border-primary/20 border-t-primary animate-spin mb-4" />
              <p className="font-medium">Carregando despesas...</p>
            </div>
          ) : expenses.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center px-4">
              <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
                <Receipt className="w-8 h-8 text-muted-foreground/50" />
              </div>
              <h3 className="text-lg font-bold">Nenhuma despesa lançada</h3>
              <p className="text-sm text-muted-foreground max-w-[250px] mt-1">
                Comece lançando uma nova despesa para rastrear seus reembolsos.
              </p>
              <Button 
                variant="outline" 
                size="sm" 
                className="mt-6 rounded-full"
                onClick={() => setIsDialogOpen(true)}
              >
                Lançar primeira despesa
              </Button>
            </div>
          ) : (
            <Table className="min-w-full">
              <TableHeader>
                <TableRow className="bg-muted/5 border-none">
                  <TableHead className="pl-4 h-9 text-[9px] uppercase font-black tracking-widest text-muted-foreground">Funcionário</TableHead>
                  <TableHead className="hidden sm:table-cell h-9 text-[9px] uppercase font-black tracking-widest text-muted-foreground text-center">Data</TableHead>
                  <TableHead className="hidden md:table-cell h-9 text-[9px] uppercase font-black tracking-widest text-muted-foreground">Categoria</TableHead>
                  <TableHead className="h-9 text-[9px] uppercase font-black tracking-widest text-muted-foreground">Status</TableHead>
                  <TableHead className="text-right h-9 text-[9px] uppercase font-black tracking-widest text-muted-foreground">Valor</TableHead>
                  <TableHead className="w-[50px] pr-4"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {expenses.map((exp) => (
                  <TableRow key={exp.id} className="group hover:bg-muted/10 transition-colors border-muted/10">
                    <TableCell className="pl-4 py-3">
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-800 dark:text-slate-100 text-[11px] sm:text-xs">{exp.employeeName || "N/A"}</span>
                        <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-tighter opacity-70">
                          {exp.category} <span className="sm:hidden">• {new Date(exp.date).toLocaleDateString('pt-BR')}</span>
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell py-3 text-center">
                      <span className="font-mono text-[10px] font-bold text-slate-600 dark:text-slate-400">
                        {new Date(exp.date).toLocaleDateString('pt-BR')}
                      </span>
                    </TableCell>
                    <TableCell className="hidden md:table-cell py-3">
                      <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-600 dark:text-slate-400">
                        {exp.category === 'Alimentação' && <Coffee className="w-3 h-3 text-orange-500" />}
                        {exp.category === 'Transporte' && <Car className="w-3 h-3 text-blue-500" />}
                        {exp.category === 'Hospedagem' && <Hotel className="w-3 h-3 text-purple-500" />}
                        {exp.category === 'Outros' && <Receipt className="w-3 h-3 text-gray-500" />}
                        {exp.category}
                      </div>
                    </TableCell>
                    <TableCell className="py-3">
                      <Badge 
                        variant="secondary"
                        className={cn(
                          "text-[8px] uppercase font-black tracking-wider px-2 py-0 border-none whitespace-nowrap",
                          exp.status === 'Aprovado' ? 'bg-emerald-500/10 text-emerald-600' : 
                          exp.status === 'Pendente' ? 'bg-amber-500/10 text-amber-600' : 
                          exp.status === 'Em Revisão' ? 'bg-blue-500/10 text-blue-600' : 'bg-slate-50 text-slate-500'
                        )}
                      >
                        <span className="hidden sm:inline">{exp.status}</span>
                        <span className="sm:hidden">{exp.status.split(' ')[0]}</span>
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right py-3 pr-4 sm:pr-0">
                      <div className="flex flex-col items-end">
                        <span className="font-mono font-black text-slate-900 dark:text-slate-100 text-xs sm:text-sm">
                          <span className="text-[9px] font-normal mr-1">R$</span>
                          {parseFloat(exp.amount || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="pr-4 py-3">
                      {(isAdmin || exp.createdBy === user?.uid) && (
                        <DropdownMenu>
                          <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="h-7 w-7 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity" />}>
                            <MoreHorizontal className="w-3.5 h-3.5" />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="rounded-lg border-none shadow-xl p-1 gap-0.5 flex flex-col min-w-[140px]">
                            {exp.status === 'Aprovado' && (
                              <DropdownMenuItem className="gap-2 rounded-md py-1.5 font-bold text-[10px] text-emerald-600" onClick={() => generateReceipt(exp)}>
                                <FileText className="w-3 h-3" /> Recibo
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem className="gap-2 rounded-md py-1.5 font-bold text-[10px]" onClick={() => handleEditExpense(exp)}>
                              <Edit2 className="w-3 h-3" /> Editar
                            </DropdownMenuItem>
                            <DropdownMenuItem className="gap-2 rounded-md py-1.5 font-bold text-[10px] text-rose-500 focus:bg-rose-50 focus:text-rose-600" onClick={() => handleDeleteExpense(exp.id, exp.createdBy)}>
                              <Trash2 className="w-3 h-3" /> Remover
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="w-[95vw] max-w-[550px] p-4 sm:p-6 overflow-y-auto max-h-[90vh] rounded-2xl">
          <DialogHeader className="pr-8">
            <DialogTitle className="text-xl sm:text-2xl font-bold">Editar Despesa</DialogTitle>
            <DialogDescription>
              Atualize as informações da sua solicitação de reembolso.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 sm:gap-6 py-4 sm:py-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
              <div className="grid gap-2">
                <Label htmlFor="edit-employee" className="text-xs sm:text-sm font-bold uppercase tracking-wider opacity-70">Funcionário</Label>
                <Select 
                  value={formData.employeeId}
                  onValueChange={(value) => {
                    const emp = employees.find(e => e.id === value);
                    setFormData({ ...formData, employeeId: value, employeeName: emp?.name || "" });
                  }}
                >
                  <SelectTrigger className="h-10 sm:h-12 bg-muted/30 border-none rounded-xl">
                    <SelectValue placeholder="Selecione o funcionário" />
                  </SelectTrigger>
                  <SelectContent>
                    {employees.map((emp) => (
                      <SelectItem key={emp.id} value={emp.id}>{emp.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="edit-category" className="text-xs sm:text-sm font-bold uppercase tracking-wider opacity-70">Categoria</Label>
                <Select 
                  value={formData.category}
                  onValueChange={(value) => setFormData({ ...formData, category: value })}
                >
                  <SelectTrigger className="h-10 sm:h-12 bg-muted/30 border-none rounded-xl">
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="food">Alimentação</SelectItem>
                    <SelectItem value="transport">Transporte</SelectItem>
                    <SelectItem value="hotel">Hospedagem</SelectItem>
                    <SelectItem value="other">Outros</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="edit-desc" className="text-xs sm:text-sm font-bold uppercase tracking-wider opacity-70">Descrição da Despesa</Label>
              <Input 
                id="edit-desc" 
                placeholder="Ex: Almoço com cliente" 
                className="h-10 sm:h-12 bg-muted/30 border-none rounded-xl"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
              <div className="grid gap-2">
                <Label htmlFor="edit-date" className="text-xs sm:text-sm font-bold uppercase tracking-wider opacity-70">Data do Gasto</Label>
                <Input 
                  id="edit-date" 
                  type="date" 
                  className="h-10 sm:h-12 bg-muted/30 border-none rounded-xl"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-amount" className="text-xs sm:text-sm font-bold uppercase tracking-wider opacity-70">Valor Total</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-mono text-xs sm:text-sm">R$</span>
                  <Input 
                    id="edit-amount" 
                    placeholder="0,00" 
                    className="h-10 sm:h-12 pl-10 bg-muted/30 border-none rounded-xl font-mono text-base sm:text-lg"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  />
                </div>
              </div>
            </div>
          </div>
          <DialogFooter className="flex-col sm:flex-row gap-2 mt-4">
            <Button variant="ghost" onClick={() => setIsEditDialogOpen(false)} className="w-full sm:w-auto h-12 rounded-xl">Cancelar</Button>
            <Button onClick={handleUpdateExpense} className="w-full sm:w-auto h-12 rounded-xl font-bold px-8 shadow-lg shadow-primary/20 transition-all active:scale-95">Salvar Alterações</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
