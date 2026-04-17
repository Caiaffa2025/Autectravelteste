import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { motion } from "motion/react";
import { 
  Plus, 
  Send, 
  Clock, 
  CheckCircle, 
  XCircle, 
  FileText, 
  Plane, 
  Hotel, 
  Car,
  MapPin,
  Calendar as CalendarIcon,
  ChevronRight,
  MoreHorizontal,
  Edit2,
  Trash2,
  User
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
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
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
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

export default function Quotations() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const isAdmin = user?.email === "scaiaffa2014@gmail.com";

  const [quotations, setQuotations] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [editingQuotation, setEditingQuotation] = useState<any>(null);
  const [viewingQuotation, setViewingQuotation] = useState<any>(null);
  const [formData, setFormData] = useState({
    title: "",
    employee: "",
    origin: "",
    destination: "",
    date: "",
    priority: "",
    notes: "",
    needsFlight: false,
    flightDepartureDate: "",
    flightReturnDate: "",
    needsHotel: false,
    hotelCheckInDate: "",
    hotelCheckOutDate: "",
    needsCar: false,
    carPickupDate: "",
    carReturnDate: ""
  });

  useEffect(() => {
    const q = query(collection(db, "quotations"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const quos = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setQuotations(quos);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, "quotations");
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const q = query(collection(db, "employees"), orderBy("name"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const emps = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setEmployees(emps);
      
      // Auto-open new request dialog if ?new=true search parameter is present
      if (searchParams.get('new') === 'true') {
        setIsDialogOpen(true);
      }

      // Pre-fill employee if logged in as employee (on every list update if not set)
      if (user?.isEmployee && user.displayName) {
        const userName = user.displayName.toLowerCase();
        const matchingEmp = emps.find((e: any) => e.name && e.name.toLowerCase().includes(userName) || userName.includes(e.name.toLowerCase()));
        if (matchingEmp) {
          setFormData(prev => prev.employee ? prev : { ...prev, employee: matchingEmp.id });
        }
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, "employees");
    });

    return () => unsubscribe();
  }, [searchParams, user]);

  const handleSendRequest = async () => {
    if (!user) {
      toast.error("Você precisa estar logado para enviar uma solicitação.");
      return;
    }

    const selectedEmployee = employees.find(emp => emp.id === formData.employee);

    try {
      const newQuotation = {
        title: formData.title,
        date: formData.date,
        status: "Aguardando Aprovação",
        estimatedValue: "0.00",
        priority: formData.priority === 'high' ? 'Alta' : formData.priority === 'medium' ? 'Média' : 'Baixa',
        origin: formData.origin,
        destination: formData.destination,
        employeeId: formData.employee,
        employeeName: selectedEmployee?.name || "N/A",
        notes: formData.notes,
        services: {
          flight: formData.needsFlight ? { departure: formData.flightDepartureDate, return: formData.flightReturnDate } : null,
          hotel: formData.needsHotel ? { checkIn: formData.hotelCheckInDate, checkOut: formData.hotelCheckOutDate } : null,
          car: formData.needsCar ? { pickup: formData.carPickupDate, return: formData.carReturnDate } : null
        },
        createdAt: serverTimestamp(),
        createdBy: user.uid
      };

      await addDoc(collection(db, "quotations"), newQuotation);
      setIsDialogOpen(false);
      setFormData({ 
        title: "", employee: "", origin: "", destination: "", date: "", priority: "", notes: "",
        needsFlight: false, flightDepartureDate: "", flightReturnDate: "",
        needsHotel: false, hotelCheckInDate: "", hotelCheckOutDate: "",
        needsCar: false, carPickupDate: "", carReturnDate: ""
      });
      toast.success("Solicitação enviada com sucesso!");
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, "quotations");
    }
  };

  const handleEditQuotation = (quo: any) => {
    const canEdit = isAdmin || quo.createdBy === user?.uid;
    if (!canEdit) return;

    setEditingQuotation(quo);
    setFormData({
      title: quo.title,
      employee: quo.employeeId,
      origin: quo.origin,
      destination: quo.destination,
      date: quo.date,
      priority: quo.priority === 'Alta' ? 'high' : quo.priority === 'Média' ? 'medium' : 'low',
      notes: quo.notes || "",
      needsFlight: !!quo.services?.flight,
      flightDepartureDate: quo.services?.flight?.departure || "",
      flightReturnDate: quo.services?.flight?.return || "",
      needsHotel: !!quo.services?.hotel,
      hotelCheckInDate: quo.services?.hotel?.checkIn || "",
      hotelCheckOutDate: quo.services?.hotel?.checkOut || "",
      needsCar: !!quo.services?.car,
      carPickupDate: quo.services?.car?.pickup || "",
      carReturnDate: quo.services?.car?.return || ""
    });
    setIsEditDialogOpen(true);
  };

  const handleViewQuotation = (quo: any) => {
    setViewingQuotation(quo);
    setIsViewDialogOpen(true);
  };

  const handleUpdateQuotation = async () => {
    if (!user) return;

    const selectedEmployee = employees.find(emp => emp.id === formData.employee);

    try {
      const updatedData = { 
        title: formData.title,
        employeeId: formData.employee,
        employeeName: selectedEmployee?.name || "N/A",
        origin: formData.origin,
        destination: formData.destination,
        date: formData.date,
        priority: formData.priority === 'high' ? 'Alta' : formData.priority === 'medium' ? 'Média' : 'Baixa',
        notes: formData.notes,
        services: {
          flight: formData.needsFlight ? { departure: formData.flightDepartureDate, return: formData.flightReturnDate } : null,
          hotel: formData.needsHotel ? { checkIn: formData.hotelCheckInDate, checkOut: formData.hotelCheckOutDate } : null,
          car: formData.needsCar ? { pickup: formData.carPickupDate, return: formData.carReturnDate } : null
        }
      };

      await updateDoc(doc(db, "quotations", editingQuotation.id), updatedData);
      setIsEditDialogOpen(false);
      setEditingQuotation(null);
      setFormData({ 
        title: "", employee: "", origin: "", destination: "", date: "", priority: "", notes: "",
        needsFlight: false, flightDepartureDate: "", flightReturnDate: "",
        needsHotel: false, hotelCheckInDate: "", hotelCheckOutDate: "",
        needsCar: false, carPickupDate: "", carReturnDate: ""
      });
      toast.success("Solicitação atualizada com sucesso!");
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `quotations/${editingQuotation.id}`);
    }
  };

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    if (!isAdmin) return;
    try {
      await updateDoc(doc(db, "quotations", id), { status: newStatus });
      toast.success(`Status alterado para ${newStatus}`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `quotations/${id}`);
    }
  };

  const handleDeleteQuotation = async (id: string, createdBy: string) => {
    const canDelete = isAdmin || createdBy === user?.uid;
    if (!canDelete) return;

    try {
      await deleteDoc(doc(db, "quotations", id));
      toast.success("Solicitação removida com sucesso.");
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `quotations/${id}`);
    }
  };

  return (
    <div className="p-3 sm:p-4 lg:p-6 space-y-4 sm:space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Cotações</h1>
          <p className="text-xs sm:text-sm text-muted-foreground">Solicite novas viagens e acompanhe o status.</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger render={<Button className="rounded-xl gap-2 h-10 w-full sm:w-auto shadow-lg shadow-primary/10" />}>
            <Plus className="w-4 h-4" />
            <span>Nova Solicitação</span>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Nova Solicitação de Viagem</DialogTitle>
              <DialogDescription>
                Preencha os detalhes da sua viagem para que nossa equipe possa realizar a cotação.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-6 py-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="employee">Funcionário / Passageiro</Label>
                  <Select 
                    value={formData.employee}
                    onValueChange={(value) => setFormData({ ...formData, employee: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o passageiro" />
                    </SelectTrigger>
                    <SelectContent>
                      {employees.map(emp => (
                        <SelectItem key={emp.id} value={emp.id}>{emp.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="title">Título da Viagem</Label>
                  <Input 
                    id="title" 
                    placeholder="Ex: Visita ao cliente X" 
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="origin">Origem</Label>
                  <Input 
                    id="origin" 
                    placeholder="Cidade de origem" 
                    value={formData.origin}
                    onChange={(e) => setFormData({ ...formData, origin: e.target.value })}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="destination">Destino</Label>
                  <Input 
                    id="destination" 
                    placeholder="Cidade de destino" 
                    value={formData.destination}
                    onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-4 border-t pt-4">
                <h4 className="font-semibold text-sm">Serviços Necessários</h4>
                
                {/* Voo Section */}
                <div className="space-y-3 p-4 rounded-lg border bg-muted/30">
                  <div className="flex items-center gap-2">
                    <Checkbox 
                      id="needsFlight" 
                      checked={formData.needsFlight}
                      onCheckedChange={(checked) => setFormData({ ...formData, needsFlight: !!checked })}
                    />
                    <Label htmlFor="needsFlight" className="flex items-center gap-2 cursor-pointer">
                      <Plane className="w-4 h-4" /> Voo
                    </Label>
                  </div>
                  {formData.needsFlight && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pl-6">
                      <div className="grid gap-2">
                        <Label htmlFor="flightDepartureDate">Data de Ida</Label>
                        <Input 
                          id="flightDepartureDate" 
                          type="date" 
                          value={formData.flightDepartureDate}
                          onChange={(e) => setFormData({ ...formData, flightDepartureDate: e.target.value })}
                        />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="flightReturnDate">Data de Volta</Label>
                        <Input 
                          id="flightReturnDate" 
                          type="date" 
                          value={formData.flightReturnDate}
                          onChange={(e) => setFormData({ ...formData, flightReturnDate: e.target.value })}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Hotel Section */}
                <div className="space-y-3 p-4 rounded-lg border bg-muted/30">
                  <div className="flex items-center gap-2">
                    <Checkbox 
                      id="needsHotel" 
                      checked={formData.needsHotel}
                      onCheckedChange={(checked) => setFormData({ ...formData, needsHotel: !!checked })}
                    />
                    <Label htmlFor="needsHotel" className="flex items-center gap-2 cursor-pointer">
                      <Hotel className="w-4 h-4" /> Hotel
                    </Label>
                  </div>
                  {formData.needsHotel && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pl-6">
                      <div className="grid gap-2">
                        <Label htmlFor="hotelCheckInDate">Check-in</Label>
                        <Input 
                          id="hotelCheckInDate" 
                          type="date" 
                          value={formData.hotelCheckInDate}
                          onChange={(e) => setFormData({ ...formData, hotelCheckInDate: e.target.value })}
                        />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="hotelCheckOutDate">Check-out</Label>
                        <Input 
                          id="hotelCheckOutDate" 
                          type="date" 
                          value={formData.hotelCheckOutDate}
                          onChange={(e) => setFormData({ ...formData, hotelCheckOutDate: e.target.value })}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Car Section */}
                <div className="space-y-3 p-4 rounded-lg border bg-muted/30">
                  <div className="flex items-center gap-2">
                    <Checkbox 
                      id="needsCar" 
                      checked={formData.needsCar}
                      onCheckedChange={(checked) => setFormData({ ...formData, needsCar: !!checked })}
                    />
                    <Label htmlFor="needsCar" className="flex items-center gap-2 cursor-pointer">
                      <Car className="w-4 h-4" /> Aluguel de Carro
                    </Label>
                  </div>
                  {formData.needsCar && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pl-6">
                      <div className="grid gap-2">
                        <Label htmlFor="carPickupDate">Retirada</Label>
                        <Input 
                          id="carPickupDate" 
                          type="date" 
                          value={formData.carPickupDate}
                          onChange={(e) => setFormData({ ...formData, carPickupDate: e.target.value })}
                        />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="carReturnDate">Entrega</Label>
                        <Input 
                          id="carReturnDate" 
                          type="date" 
                          value={formData.carReturnDate}
                          onChange={(e) => setFormData({ ...formData, carReturnDate: e.target.value })}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="date">Data Prevista Geral</Label>
                  <Input 
                    id="date" 
                    type="date" 
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="priority">Prioridade</Label>
                  <Select 
                    value={formData.priority}
                    onValueChange={(value) => setFormData({ ...formData, priority: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Baixa</SelectItem>
                      <SelectItem value="medium">Média</SelectItem>
                      <SelectItem value="high">Alta</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="notes">Observações Adicionais</Label>
                <Textarea 
                  id="notes" 
                  placeholder="Preferências de horário, hotel, etc." 
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancelar</Button>
              <Button onClick={handleSendRequest} className="gap-2">
                <Send className="w-4 h-4" />
                Enviar Solicitação
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {loading ? (
          <div className="text-center py-12 text-muted-foreground">Carregando cotações...</div>
        ) : quotations.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">Nenhuma cotação encontrada.</div>
        ) : quotations.map((quo, i) => (
          <motion.div
            key={quo.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card 
              className="group hover:border-primary/50 transition-all cursor-pointer shadow-sm hover:shadow-md rounded-2xl overflow-hidden"
              onClick={() => handleViewQuotation(quo)}
            >
              <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3 sm:gap-4">
                  <div className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm",
                    quo.status === 'Aprovada' ? 'bg-emerald-500/10 text-emerald-500' :
                    quo.status === 'Recusada' ? 'bg-rose-500/10 text-rose-500' :
                    'bg-amber-500/10 text-amber-500'
                  )}>
                    {quo.status === 'Aprovada' ? <CheckCircle className="w-5 h-5" /> :
                     quo.status === 'Recusada' ? <XCircle className="w-5 h-5" /> :
                     <Clock className="w-5 h-5" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-0.5">
                      <h3 className="font-bold text-sm sm:text-base truncate tracking-tight">{quo.title}</h3>
                      <Badge variant="outline" className="text-[7px] sm:text-[9px] uppercase font-bold tracking-wider shrink-0 opacity-60">
                        {quo.id.substring(0, 6)}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[10px] sm:text-xs text-muted-foreground font-medium">
                      <span className="flex items-center gap-1">
                        <User className="w-3 h-3 opacity-60" />
                        <span className="truncate max-w-[80px] sm:max-w-none">{quo.employeeName}</span>
                      </span>
                      <span className="flex items-center gap-1">
                        <CalendarIcon className="w-3 h-3 opacity-60" />
                        {new Date(quo.date).toLocaleDateString('pt-BR')}
                      </span>
                      <span className="hidden md:flex items-center gap-1">
                        <FileText className="w-3 h-3 opacity-60" />
                        {quo.priority}
                      </span>
                      {quo.services && (
                        <div className="flex items-center gap-1.5 sm:ml-2 sm:border-l sm:pl-3">
                          {quo.services.flight && <Plane className="w-3 h-3 text-primary/70" />}
                          {quo.services.hotel && <Hotel className="w-3 h-3 text-primary/70" />}
                          {quo.services.car && <Car className="w-3 h-3 text-primary/70" />}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-6 border-t sm:border-t-0 pt-3 sm:pt-0">
                  <div className="text-left sm:text-right">
                    <p className="text-[8px] sm:text-[10px] text-muted-foreground uppercase font-bold tracking-wider mb-0.5 opacity-60">Estimativa</p>
                    <p className="text-sm sm:text-base font-black font-mono tracking-tight">
                      <span className="text-[9px] font-normal mr-1">R$</span>
                      {parseFloat(quo.estimatedValue).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 sm:gap-3">
                    <div onClick={(e) => e.stopPropagation()}>
                      {isAdmin ? (
                        <Select 
                          value={quo.status} 
                          onValueChange={(value) => handleUpdateStatus(quo.id, value)}
                        >
                          <SelectTrigger className={cn(
                            "h-7 sm:h-8 text-[9px] sm:text-xs min-w-[120px] sm:min-w-[140px] border-none font-bold rounded-lg",
                            quo.status === 'Aprovada' ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/10' :
                            quo.status === 'Recusada' ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/10' :
                            'bg-amber-500 text-white shadow-lg shadow-amber-500/10'
                          )}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="rounded-xl border-none shadow-xl">
                            <SelectItem value="Aguardando Aprovação">Pendente</SelectItem>
                            <SelectItem value="Aprovada">Aprovar</SelectItem>
                            <SelectItem value="Recusada">Recusar</SelectItem>
                          </SelectContent>
                        </Select>
                      ) : (
                        <Badge className={cn(
                          "text-[9px] sm:text-xs rounded-lg h-7 sm:h-8 px-3 font-bold flex items-center shadow-sm",
                          quo.status === 'Aprovada' ? 'bg-emerald-500/10 text-emerald-600 border-none' :
                          quo.status === 'Recusada' ? 'bg-rose-500/10 text-rose-600 border-none' :
                          'bg-amber-500/10 text-amber-600 border-none'
                        )}>
                          <span className="sm:hidden">{quo.status.split(' ')[0]}</span>
                          <span className="hidden sm:inline">{quo.status}</span>
                        </Badge>
                      )}
                    </div>
                    {(isAdmin || quo.createdBy === user?.uid) && (
                      <DropdownMenu>
                        <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="rounded-lg h-7 w-7 sm:h-8 sm:w-8 group-hover:bg-muted/50" onClick={(e) => e.stopPropagation()} />}>
                          <MoreHorizontal className="w-4 h-4" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="rounded-xl border-none shadow-xl p-1">
                          <DropdownMenuItem className="gap-2 rounded-lg py-1.5 font-bold text-[10px]" onClick={(e) => { e.stopPropagation(); handleEditQuotation(quo); }}>
                            <Edit2 className="w-3.5 h-3.5" /> Editar
                          </DropdownMenuItem>
                          <DropdownMenuItem className="gap-2 rounded-lg py-1.5 font-bold text-[10px] text-rose-500 focus:bg-rose-50 focus:text-rose-600" onClick={(e) => { e.stopPropagation(); handleDeleteQuotation(quo.id, quo.createdBy); }}>
                            <Trash2 className="w-3.5 h-3.5" /> Remover
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                    <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:translate-x-1 transition-transform sm:block hidden" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <Card className="bg-primary/5 border-primary/10">
        <CardContent className="p-8 flex flex-col md:flex-row items-center gap-8">
          <div className="p-4 bg-primary/10 rounded-2xl text-primary">
            <Plane className="w-10 h-10" />
          </div>
          <div className="flex-1 text-center md:text-left">
            <h3 className="text-xl font-bold mb-2">Dica de Compliance</h3>
            <p className="text-muted-foreground">
              Solicitações feitas com mais de 15 dias de antecedência têm 85% mais chance de aprovação imediata e garantem tarifas até 40% menores.
            </p>
          </div>
          <Button variant="outline" className="rounded-full">Ver Política de Viagens</Button>
        </CardContent>
      </Card>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Editar Solicitação de Viagem</DialogTitle>
            <DialogDescription>
              Atualize os detalhes da sua solicitação de cotação.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-6 py-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="edit-employee">Funcionário / Passageiro</Label>
                <Select 
                  value={formData.employee}
                  onValueChange={(value) => setFormData({ ...formData, employee: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o passageiro" />
                  </SelectTrigger>
                  <SelectContent>
                    {employees.map(emp => (
                      <SelectItem key={emp.id} value={emp.id}>{emp.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-title">Título da Viagem</Label>
                <Input 
                  id="edit-title" 
                  placeholder="Ex: Visita ao cliente X" 
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="edit-origin">Origem</Label>
                <Input 
                  id="edit-origin" 
                  placeholder="Cidade de origem" 
                  value={formData.origin}
                  onChange={(e) => setFormData({ ...formData, origin: e.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-destination">Destino</Label>
                <Input 
                  id="edit-destination" 
                  placeholder="Cidade de destino" 
                  value={formData.destination}
                  onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-4 border-t pt-4">
              <h4 className="font-semibold text-sm">Serviços Necessários</h4>
              
              {/* Voo Section */}
              <div className="space-y-3 p-4 rounded-lg border bg-muted/30">
                <div className="flex items-center gap-2">
                  <Checkbox 
                    id="edit-needsFlight" 
                    checked={formData.needsFlight}
                    onCheckedChange={(checked) => setFormData({ ...formData, needsFlight: !!checked })}
                  />
                  <Label htmlFor="edit-needsFlight" className="flex items-center gap-2 cursor-pointer">
                    <Plane className="w-4 h-4" /> Voo
                  </Label>
                </div>
                {formData.needsFlight && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pl-6">
                    <div className="grid gap-2">
                      <Label htmlFor="edit-flightDepartureDate">Data de Ida</Label>
                      <Input 
                        id="edit-flightDepartureDate" 
                        type="date" 
                        value={formData.flightDepartureDate}
                        onChange={(e) => setFormData({ ...formData, flightDepartureDate: e.target.value })}
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="edit-flightReturnDate">Data de Volta</Label>
                      <Input 
                        id="edit-flightReturnDate" 
                        type="date" 
                        value={formData.flightReturnDate}
                        onChange={(e) => setFormData({ ...formData, flightReturnDate: e.target.value })}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Hotel Section */}
              <div className="space-y-3 p-4 rounded-lg border bg-muted/30">
                <div className="flex items-center gap-2">
                  <Checkbox 
                    id="edit-needsHotel" 
                    checked={formData.needsHotel}
                    onCheckedChange={(checked) => setFormData({ ...formData, needsHotel: !!checked })}
                  />
                  <Label htmlFor="edit-needsHotel" className="flex items-center gap-2 cursor-pointer">
                    <Hotel className="w-4 h-4" /> Hotel
                  </Label>
                </div>
                {formData.needsHotel && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pl-6">
                    <div className="grid gap-2">
                      <Label htmlFor="edit-hotelCheckInDate">Check-in</Label>
                      <Input 
                        id="edit-hotelCheckInDate" 
                        type="date" 
                        value={formData.hotelCheckInDate}
                        onChange={(e) => setFormData({ ...formData, hotelCheckInDate: e.target.value })}
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="edit-hotelCheckOutDate">Check-out</Label>
                      <Input 
                        id="edit-hotelCheckOutDate" 
                        type="date" 
                        value={formData.hotelCheckOutDate}
                        onChange={(e) => setFormData({ ...formData, hotelCheckOutDate: e.target.value })}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Car Section */}
              <div className="space-y-3 p-4 rounded-lg border bg-muted/30">
                <div className="flex items-center gap-2">
                  <Checkbox 
                    id="edit-needsCar" 
                    checked={formData.needsCar}
                    onCheckedChange={(checked) => setFormData({ ...formData, needsCar: !!checked })}
                  />
                  <Label htmlFor="edit-needsCar" className="flex items-center gap-2 cursor-pointer">
                    <Car className="w-4 h-4" /> Aluguel de Carro
                  </Label>
                </div>
                {formData.needsCar && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pl-6">
                    <div className="grid gap-2">
                      <Label htmlFor="edit-carPickupDate">Retirada</Label>
                      <Input 
                        id="edit-carPickupDate" 
                        type="date" 
                        value={formData.carPickupDate}
                        onChange={(e) => setFormData({ ...formData, carPickupDate: e.target.value })}
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="edit-carReturnDate">Entrega</Label>
                      <Input 
                        id="edit-carReturnDate" 
                        type="date" 
                        value={formData.carReturnDate}
                        onChange={(e) => setFormData({ ...formData, carReturnDate: e.target.value })}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="edit-date">Data Prevista Geral</Label>
                <Input 
                  id="edit-date" 
                  type="date" 
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-priority">Prioridade</Label>
                <Select 
                  value={formData.priority}
                  onValueChange={(value) => setFormData({ ...formData, priority: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Baixa</SelectItem>
                    <SelectItem value="medium">Média</SelectItem>
                    <SelectItem value="high">Alta</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-notes">Observações Adicionais</Label>
              <Textarea 
                id="edit-notes" 
                placeholder="Preferências de horário, hotel, etc." 
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>Cancelar</Button>
            <Button onClick={handleUpdateQuotation} className="gap-2">
              <Send className="w-4 h-4" />
              Salvar Alterações
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
          {viewingQuotation && (
            <>
              <DialogHeader>
                <div className="flex items-center justify-between pr-8">
                  <div className="space-y-1">
                    <DialogTitle className="text-2xl">{viewingQuotation.title}</DialogTitle>
                    <DialogDescription className="flex items-center gap-2">
                      <Badge variant="outline" className="text-[10px] uppercase font-bold tracking-wider">
                        ID: {viewingQuotation.id.substring(0, 8)}
                      </Badge>
                      <span>•</span>
                      <span>Solicitado em {viewingQuotation.createdAt?.toDate ? viewingQuotation.createdAt.toDate().toLocaleDateString('pt-BR') : new Date(viewingQuotation.date).toLocaleDateString('pt-BR')}</span>
                    </DialogDescription>
                  </div>
                  <Badge className={cn(
                    "text-xs px-3 py-1",
                    viewingQuotation.status === 'Aprovada' ? 'bg-emerald-500' :
                    viewingQuotation.status === 'Recusada' ? 'bg-rose-500' :
                    'bg-amber-500'
                  )}>
                    {viewingQuotation.status}
                  </Badge>
                </div>
              </DialogHeader>

              <div className="grid gap-6 py-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <Label className="text-muted-foreground text-xs uppercase font-bold tracking-wider">Passageiro</Label>
                      <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 border">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                          <User className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-bold">{viewingQuotation.employeeName}</p>
                          <p className="text-xs text-muted-foreground">Funcionário</p>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <Label className="text-muted-foreground text-xs uppercase font-bold tracking-wider">Origem</Label>
                        <div className="flex items-center gap-2 text-sm font-medium">
                          <MapPin className="w-4 h-4 text-primary" />
                          {viewingQuotation.origin}
                        </div>
                      </div>
                      <div className="space-y-1">
                        <Label className="text-muted-foreground text-xs uppercase font-bold tracking-wider">Destino</Label>
                        <div className="flex items-center gap-2 text-sm font-medium">
                          <MapPin className="w-4 h-4 text-primary" />
                          {viewingQuotation.destination}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <Label className="text-muted-foreground text-xs uppercase font-bold tracking-wider">Data Prevista</Label>
                        <div className="flex items-center gap-2 text-sm font-medium">
                          <CalendarIcon className="w-4 h-4 text-primary" />
                          {new Date(viewingQuotation.date).toLocaleDateString('pt-BR')}
                        </div>
                      </div>
                      <div className="space-y-1">
                        <Label className="text-muted-foreground text-xs uppercase font-bold tracking-wider">Prioridade</Label>
                        <div className="flex items-center gap-2">
                          <Badge variant={viewingQuotation.priority === 'Alta' ? 'destructive' : 'secondary'} className="text-[10px]">
                            {viewingQuotation.priority}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <Label className="text-muted-foreground text-xs uppercase font-bold tracking-wider">Serviços Solicitados</Label>
                    <div className="space-y-3">
                      {viewingQuotation.services?.flight ? (
                        <div className="p-3 rounded-lg border bg-blue-500/5 flex items-start gap-3">
                          <Plane className="w-5 h-5 text-blue-500 mt-0.5" />
                          <div className="space-y-1">
                            <p className="text-sm font-bold">Passagem Aérea</p>
                            <div className="text-xs text-muted-foreground flex flex-col gap-1">
                              <span>Ida: {new Date(viewingQuotation.services.flight.departure).toLocaleDateString('pt-BR')}</span>
                              <span>Volta: {new Date(viewingQuotation.services.flight.return).toLocaleDateString('pt-BR')}</span>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="p-3 rounded-lg border border-dashed text-muted-foreground text-xs flex items-center gap-2">
                          <Plane className="w-4 h-4 opacity-50" /> Voo não solicitado
                        </div>
                      )}

                      {viewingQuotation.services?.hotel ? (
                        <div className="p-3 rounded-lg border bg-emerald-500/5 flex items-start gap-3">
                          <Hotel className="w-5 h-5 text-emerald-500 mt-0.5" />
                          <div className="space-y-1">
                            <p className="text-sm font-bold">Hospedagem</p>
                            <div className="text-xs text-muted-foreground flex flex-col gap-1">
                              <span>Check-in: {new Date(viewingQuotation.services.hotel.checkIn).toLocaleDateString('pt-BR')}</span>
                              <span>Check-out: {new Date(viewingQuotation.services.hotel.checkOut).toLocaleDateString('pt-BR')}</span>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="p-3 rounded-lg border border-dashed text-muted-foreground text-xs flex items-center gap-2">
                          <Hotel className="w-4 h-4 opacity-50" /> Hotel não solicitado
                        </div>
                      )}

                      {viewingQuotation.services?.car ? (
                        <div className="p-3 rounded-lg border bg-purple-500/5 flex items-start gap-3">
                          <Car className="w-5 h-5 text-purple-500 mt-0.5" />
                          <div className="space-y-1">
                            <p className="text-sm font-bold">Aluguel de Carro</p>
                            <div className="text-xs text-muted-foreground flex flex-col gap-1">
                              <span>Retirada: {new Date(viewingQuotation.services.car.pickup).toLocaleDateString('pt-BR')}</span>
                              <span>Entrega: {new Date(viewingQuotation.services.car.return).toLocaleDateString('pt-BR')}</span>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="p-3 rounded-lg border border-dashed text-muted-foreground text-xs flex items-center gap-2">
                          <Car className="w-4 h-4 opacity-50" /> Carro não solicitado
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {viewingQuotation.notes && (
                  <div className="space-y-2">
                    <Label className="text-muted-foreground text-xs uppercase font-bold tracking-wider">Observações</Label>
                    <div className="p-4 rounded-lg bg-muted/30 border text-sm leading-relaxed italic">
                      "{viewingQuotation.notes}"
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between p-4 rounded-xl bg-primary/5 border border-primary/10">
                  <div>
                    <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Valor Estimado</p>
                    <p className="text-2xl font-bold text-primary">R$ {parseFloat(viewingQuotation.estimatedValue).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                  </div>
                  <Button className="gap-2" onClick={() => { setIsViewDialogOpen(false); handleEditQuotation(viewingQuotation); }}>
                    <Edit2 className="w-4 h-4" />
                    Editar Solicitação
                  </Button>
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setIsViewDialogOpen(false)} className="w-full sm:w-auto">Fechar</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
