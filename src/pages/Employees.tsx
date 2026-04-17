import * as React from "react";
import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { 
  Plus, 
  Search, 
  UserPlus, 
  Mail, 
  Building2, 
  Briefcase, 
  MoreHorizontal,
  Trash2,
  Edit2,
  UserCheck,
  ShieldCheck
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
  orderBy
} from "firebase/firestore";
import { useAuth } from "@/contexts/AuthContext";
import { handleFirestoreError, OperationType } from "@/lib/firestore-utils";

// Remove local handleFirestoreError and OperationType

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(" ");
}

export default function Employees() {
  const { user } = useAuth();
  const isAdmin = user?.email === "scaiaffa2014@gmail.com"; // Fallback check matching firestore.rules

  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [editingEmployee, setEditingEmployee] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    dept: "",
    role: "",
    position: ""
  });

  useEffect(() => {
    const q = query(collection(db, "employees"), orderBy("name"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const emps = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setEmployees(emps);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, "employees");
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleAddEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) {
      toast.error("Acesso negado", { description: "Apenas administradores podem cadastrar funcionários." });
      return;
    }
    
    try {
      const newEmployee = {
        name: formData.name,
        email: formData.email,
        dept: formData.dept.charAt(0).toUpperCase() + formData.dept.slice(1),
        position: formData.position,
        status: "Ativo",
        role: formData.role === 'admin' ? 'Admin' : formData.role === 'approver' ? 'Aprovador' : 'Colaborador'
      };

      await addDoc(collection(db, "employees"), newEmployee);
      setIsDialogOpen(false);
      setFormData({ name: "", email: "", dept: "", role: "", position: "" });
      toast.success("Funcionário cadastrado com sucesso!");
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, "employees");
    }
  };

  const handleEditEmployee = (emp: any) => {
    if (!isAdmin) return;
    setEditingEmployee(emp);
    setFormData({
      name: emp.name,
      email: emp.email,
      dept: emp.dept.toLowerCase(),
      role: emp.role.toLowerCase() === 'admin' ? 'admin' : emp.role.toLowerCase() === 'aprovador' ? 'approver' : 'user',
      position: emp.position
    });
    setIsEditDialogOpen(true);
  };

  const handleUpdateEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    try {
      const updatedData = { 
        name: formData.name, 
        email: formData.email, 
        dept: formData.dept.charAt(0).toUpperCase() + formData.dept.slice(1),
        position: formData.position,
        role: formData.role === 'admin' ? 'Admin' : formData.role === 'approver' ? 'Aprovador' : 'Colaborador'
      };

      await updateDoc(doc(db, "employees", editingEmployee.id), updatedData);
      setIsEditDialogOpen(false);
      setEditingEmployee(null);
      setFormData({ name: "", email: "", dept: "", role: "", position: "" });
      toast.success("Funcionário atualizado com sucesso!");
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `employees/${editingEmployee.id}`);
    }
  };

  const handleDeleteEmployee = async (id: string) => {
    if (!isAdmin) return;
    try {
      await deleteDoc(doc(db, "employees", id));
      toast.success("Funcionário removido com sucesso.");
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `employees/${id}`);
    }
  };

  const filteredEmployees = employees.filter(emp => 
    emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.dept.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (emp.position && emp.position.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="p-3 sm:p-4 lg:p-6 space-y-4 sm:space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Funcionários</h1>
          <p className="text-xs sm:text-sm text-muted-foreground">Gerencie os colaboradores da plataforma.</p>
        </div>
        
        {isAdmin && (
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger render={<Button className="rounded-xl gap-2 h-9 px-4 text-xs font-semibold" />}>
              <UserPlus className="w-3.5 h-3.5" />
              <span>Novo Funcionário</span>
            </DialogTrigger>
            <DialogContent className="w-[95vw] max-w-[500px] rounded-2xl p-4 sm:p-6">
              <form onSubmit={handleAddEmployee}>
                <DialogHeader className="pr-6">
                  <DialogTitle className="text-lg font-bold">Cadastrar Colaborador</DialogTitle>
                  <DialogDescription className="text-xs">
                    Adicione um novo funcionário à gestão de viagens.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-3">
                  <div className="grid gap-1.5">
                    <Label htmlFor="name" className="text-xs font-bold uppercase tracking-wider opacity-70">Nome Completo</Label>
                    <Input 
                      id="name" 
                      placeholder="Ex: João Silva" 
                      required 
                      className="h-10 bg-muted/30 border-none rounded-xl text-sm"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>
                  
                  <div className="grid gap-1.5">
                    <Label htmlFor="email" className="text-xs font-bold uppercase tracking-wider opacity-70">E-mail Corporativo</Label>
                    <Input 
                      id="email" 
                      type="email" 
                      placeholder="joao.silva@autec.com" 
                      required 
                      className="h-10 bg-muted/30 border-none rounded-xl text-sm"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="grid gap-1.5">
                      <Label htmlFor="dept" className="text-xs font-bold uppercase tracking-wider opacity-70">Departamento</Label>
                      <Select 
                        required 
                        value={formData.dept}
                        onValueChange={(value) => setFormData({ ...formData, dept: value })}
                      >
                        <SelectTrigger className="h-10 rounded-xl bg-muted/30 border-none text-sm">
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl">
                          <SelectItem value="vendas">Vendas</SelectItem>
                          <SelectItem value="tecnologia">Tecnologia</SelectItem>
                          <SelectItem value="financeiro">Financeiro</SelectItem>
                          <SelectItem value="marketing">Marketing</SelectItem>
                          <SelectItem value="rh">RH</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-1.5">
                      <Label htmlFor="role" className="text-xs font-bold uppercase tracking-wider opacity-70">Perfil de Acesso</Label>
                      <Select 
                        required 
                        value={formData.role}
                        onValueChange={(value) => setFormData({ ...formData, role: value })}
                      >
                        <SelectTrigger className="h-10 rounded-xl bg-muted/30 border-none text-sm">
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl">
                          <SelectItem value="admin">Administrador</SelectItem>
                          <SelectItem value="user">Colaborador</SelectItem>
                          <SelectItem value="approver">Aprovador</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid gap-1.5">
                    <Label htmlFor="pos" className="text-xs font-bold uppercase tracking-wider opacity-70">Cargo / Função</Label>
                    <Input 
                      id="pos" 
                      placeholder="Ex: Analista de Sistemas" 
                      className="h-10 bg-muted/30 border-none rounded-xl text-sm"
                      value={formData.position}
                      onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                    />
                  </div>
                </div>
                <DialogFooter className="flex-col sm:flex-row gap-2 mt-2">
                  <Button type="button" variant="ghost" onClick={() => setIsDialogOpen(false)} className="h-10 rounded-xl text-xs font-bold">Cancelar</Button>
                  <Button type="submit" className="h-10 rounded-xl px-6 text-xs font-bold">Cadastrar</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <Input 
            placeholder="Buscar por nome, e-mail, departamento ou cargo..." 
            className="pl-9 h-9 text-xs rounded-xl bg-white dark:bg-card/50 border-none shadow-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <Card className="border-none shadow-sm overflow-hidden">
        <CardContent className="p-0">
          <Table className="min-w-[600px] md:min-w-full">
            <TableHeader>
              <TableRow className="bg-muted/5 border-none">
                <TableHead className="pl-4 h-9 text-[9px] uppercase font-black tracking-widest text-muted-foreground">Funcionário</TableHead>
                <TableHead className="h-9 text-[9px] uppercase font-black tracking-widest text-muted-foreground">Departamento</TableHead>
                <TableHead className="hidden lg:table-cell h-9 text-[9px] uppercase font-black tracking-widest text-muted-foreground">Cargo</TableHead>
                <TableHead className="hidden sm:table-cell h-9 text-[9px] uppercase font-black tracking-widest text-muted-foreground">Perfil</TableHead>
                <TableHead className="h-9 text-[9px] uppercase font-black tracking-widest text-muted-foreground">Status</TableHead>
                <TableHead className="w-[60px] pr-4"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center text-muted-foreground text-xs font-medium">
                    Carregando funcionários...
                  </TableCell>
                </TableRow>
              ) : filteredEmployees.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center text-muted-foreground text-xs font-medium">
                    Nenhum colaborador encontrado.
                  </TableCell>
                </TableRow>
              ) : (
                filteredEmployees.map((emp) => (
                  <TableRow key={emp.id} className="group hover:bg-muted/10 transition-colors border-muted/10">
                  <TableCell className="pl-4 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold text-[10px]">
                        {emp.name.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase()}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-800 dark:text-slate-100 text-sm">{emp.name}</span>
                        <span className="text-[10px] text-muted-foreground truncate max-w-[120px] sm:max-w-none opacity-70">{emp.email}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="py-2.5">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400">
                      <Building2 className="w-3 h-3 opacity-60" />
                      {emp.dept}
                    </div>
                  </TableCell>
                  <TableCell className="hidden lg:table-cell py-2.5">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400">
                      <Briefcase className="w-3 h-3 opacity-60" />
                      {emp.position}
                    </div>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell py-2.5">
                    <div className="flex items-center gap-1.5 text-xs font-medium">
                      {emp.role === 'Admin' ? (
                        <ShieldCheck className="w-3 h-3 text-primary" />
                      ) : (
                        <UserCheck className="w-3 h-3 text-muted-foreground opacity-60" />
                      )}
                      <span>{emp.role}</span>
                    </div>
                  </TableCell>
                  <TableCell className="py-2.5">
                    <Badge 
                      variant={emp.status === 'Ativo' ? 'default' : 'secondary'}
                      className={cn(
                        "text-[8px] uppercase font-black tracking-wider px-2 py-0 border-none",
                        emp.status === 'Ativo' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-slate-50 text-slate-500'
                      )}
                    >
                      {emp.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="pr-4 py-2.5">
                    {isAdmin && (
                      <DropdownMenu>
                        <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="h-7 w-7 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity" />}>
                          <MoreHorizontal className="w-3.5 h-3.5" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="rounded-lg border-none shadow-xl p-1 gap-0.5 flex flex-col min-w-[140px]">
                          <DropdownMenuItem className="gap-2 rounded-md py-1.5 font-bold text-[10px]" onClick={() => handleEditEmployee(emp)}>
                            <Edit2 className="w-3 h-3" /> Editar
                          </DropdownMenuItem>
                          <DropdownMenuItem className="gap-2 rounded-md py-1.5 font-bold text-[10px]">
                            <Mail className="w-3 h-3" /> Reenviar Convite
                          </DropdownMenuItem>
                          <DropdownMenuItem className="gap-2 rounded-md py-1.5 font-bold text-[10px] text-rose-500 focus:bg-rose-50 focus:text-rose-600" onClick={() => handleDeleteEmployee(emp.id)}>
                            <Trash2 className="w-3 h-3" /> Remover
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </TableCell>
                </TableRow>
              )))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="w-[95vw] max-w-[500px] rounded-2xl p-4 sm:p-6">
          <form onSubmit={handleUpdateEmployee}>
            <DialogHeader className="pr-6">
              <DialogTitle className="text-lg font-bold">Editar Colaborador</DialogTitle>
              <DialogDescription className="text-xs">
                Atualize as informações do funcionário.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-3">
              <div className="grid gap-1.5">
                <Label htmlFor="edit-name" className="text-xs font-bold uppercase tracking-wider opacity-70">Nome Completo</Label>
                <Input 
                  id="edit-name" 
                  placeholder="Ex: João Silva" 
                  required 
                  className="h-10 bg-muted/30 border-none rounded-xl text-sm"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              
              <div className="grid gap-1.5">
                <Label htmlFor="edit-email" className="text-xs font-bold uppercase tracking-wider opacity-70">E-mail Corporativo</Label>
                <Input 
                  id="edit-email" 
                  type="email" 
                  placeholder="joao.silva@autec.com" 
                  required 
                  className="h-10 bg-muted/30 border-none rounded-xl text-sm"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="grid gap-1.5">
                  <Label htmlFor="edit-dept" className="text-xs font-bold uppercase tracking-wider opacity-70">Departamento</Label>
                  <Select 
                    required 
                    value={formData.dept}
                    onValueChange={(value) => setFormData({ ...formData, dept: value })}
                  >
                    <SelectTrigger className="h-10 rounded-xl bg-muted/30 border-none text-sm">
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl">
                      <SelectItem value="vendas">Vendas</SelectItem>
                      <SelectItem value="tecnologia">Tecnologia</SelectItem>
                      <SelectItem value="financeiro">Financeiro</SelectItem>
                      <SelectItem value="marketing">Marketing</SelectItem>
                      <SelectItem value="rh">RH</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="edit-role" className="text-xs font-bold uppercase tracking-wider opacity-70">Perfil de Acesso</Label>
                  <Select 
                    required 
                    value={formData.role}
                    onValueChange={(value) => setFormData({ ...formData, role: value })}
                  >
                    <SelectTrigger className="h-10 rounded-xl bg-muted/30 border-none text-sm">
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl">
                      <SelectItem value="admin">Administrador</SelectItem>
                      <SelectItem value="user">Colaborador</SelectItem>
                      <SelectItem value="approver">Aprovador</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid gap-1.5">
                <Label htmlFor="edit-pos" className="text-xs font-bold uppercase tracking-wider opacity-70">Cargo / Função</Label>
                <Input 
                  id="edit-pos" 
                  placeholder="Ex: Analista de Sistemas" 
                  className="h-10 bg-muted/30 border-none rounded-xl text-sm"
                  value={formData.position}
                  onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                />
              </div>
            </div>
            <DialogFooter className="flex-col sm:flex-row gap-2 mt-2">
              <Button type="button" variant="ghost" onClick={() => setIsEditDialogOpen(false)} className="h-10 rounded-xl text-xs font-bold">Cancelar</Button>
              <Button type="submit" className="h-10 rounded-xl px-6 text-xs font-bold">Salvar</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
