import * as React from "react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { User, Lock, ArrowLeft, LogIn, Plane, Chrome, Hotel, Car } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

export default function Login() {
  const { login, loginAsEmployee } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [employeeName, setEmployeeName] = useState("");
  const [password, setPassword] = useState("");

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      await login();
      navigate("/dashboard");
    } catch (error) {
      toast.error("Erro ao entrar com Google");
    } finally {
      setLoading(false);
    }
  };

  const handleEmployeeLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const success = await loginAsEmployee(employeeName, password);
      if (success) {
        toast.success(`Bem-vindo, ${employeeName}!`);
        // Redirect to quotations with auto-open new request flag
        navigate("/cotacoes?new=true");
      } else {
        toast.error("Nome ou senha incorretos");
      }
    } catch (error) {
      toast.error("Erro ao realizar login");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md space-y-6 sm:space-y-8"
      >
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-primary text-primary-foreground shadow-2xl shadow-primary/20 mb-4 sm:mb-6 rotate-3 hover:rotate-0 transition-transform duration-300">
            <Plane className="w-6 h-6 sm:w-8 sm:h-8" />
          </div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tighter text-slate-900 dark:text-white">
            Trip<span className="text-primary italic">Flow</span>
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground font-medium uppercase tracking-widest opacity-70 px-4">
            Gestão inteligente de viagens corporativas
          </p>
        </div>

        <Card className="border-none shadow-2xl shadow-slate-200/50 dark:shadow-none bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl rounded-3xl overflow-hidden">
          <Tabs defaultValue="employee" className="w-full">
            <TabsList className="grid w-full grid-cols-2 h-10 sm:h-12 bg-muted/50 p-1 rounded-none border-b border-muted/20">
              <TabsTrigger value="employee" className="rounded-2xl text-[10px] sm:text-xs font-black uppercase tracking-widest data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-sm">Colaborador</TabsTrigger>
              <TabsTrigger value="google" className="rounded-2xl text-[10px] sm:text-xs font-black uppercase tracking-widest data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-sm">Google</TabsTrigger>
            </TabsList>
            
            <CardContent className="p-6 sm:p-8">
              <TabsContent value="employee" className="space-y-4 sm:space-y-6 mt-0">
                <div className="space-y-1.5 sm:space-y-2">
                  <h2 className="text-lg sm:text-xl font-bold tracking-tight">Portal do Colaborador</h2>
                  <p className="text-xs sm:text-sm text-muted-foreground">Solicite sua viagem de forma rápida e segura.</p>
                </div>
                <form onSubmit={handleEmployeeLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Nome do Funcionário</Label>
                    <div className="relative group">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                      <Input
                        id="name"
                        placeholder="Ex: Sydney Tadeu Caiaffa"
                        className="h-12 sm:h-14 pl-12 bg-muted/30 border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 text-xs sm:text-sm font-medium"
                        value={employeeName}
                        onChange={(e) => setEmployeeName(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="pass" className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Senha de Acesso</Label>
                    <div className="relative group">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                      <Input
                        id="pass"
                        type="password"
                        placeholder="••••"
                        className="h-12 sm:h-14 pl-12 bg-muted/30 border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 text-sm font-mono tracking-widest"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  <Button 
                    type="submit" 
                    className="w-full h-12 sm:h-14 rounded-2xl font-bold text-xs sm:text-sm shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all active:scale-95 gap-2" 
                    disabled={loading}
                  >
                    {loading ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <LogIn className="w-4 h-4" /> Entrar no Sistema
                      </>
                    )}
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="google" className="space-y-4 sm:space-y-6 mt-0">
                <div className="space-y-1.5 sm:space-y-2">
                  <h2 className="text-lg sm:text-xl font-bold tracking-tight">Portal do Gestor</h2>
                  <p className="text-xs sm:text-sm text-muted-foreground">Acesse com sua conta Google corporativa.</p>
                </div>
                <div className="space-y-4">
                  <p className="text-[11px] text-muted-foreground leading-relaxed italic border-l-2 border-primary/20 pl-4 py-1">
                    Método recomendado apenas para administradores e gestores da plataforma.
                  </p>
                  <Button 
                    onClick={handleGoogleLogin} 
                    disabled={loading}
                    variant="outline"
                    className="w-full h-12 sm:h-14 rounded-2xl gap-3 text-xs sm:text-sm font-bold border-muted/50 hover:bg-muted/30 transition-all active:scale-95"
                  >
                    {loading ? (
                      <div className="w-5 h-5 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                    ) : (
                      <>
                        <svg viewBox="0 0 24 24" className="w-4 h-4 sm:w-5 sm:h-5">
                          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
                          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                        </svg>
                        Acessar com Google
                      </>
                    )}
                  </Button>
                </div>
              </TabsContent>
            </CardContent>
          </Tabs>
        </Card>

        <div className="flex flex-col items-center gap-4">
          <Button variant="ghost" className="rounded-full gap-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors" onClick={() => navigate("/")}>
            <ArrowLeft className="w-3.5 h-3.5" /> Voltar ao Início
          </Button>
          <div className="flex items-center gap-6 sm:gap-8 opacity-20 hover:opacity-100 transition-opacity">
            <Plane className="w-5 h-5 sm:w-6 sm:h-6" />
            <div className="w-1 h-1 bg-slate-400 rounded-full" />
            <Hotel className="w-5 h-5 sm:w-6 sm:h-6" />
            <div className="w-1 h-1 bg-slate-400 rounded-full" />
            <Car className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
        </div>
      </motion.div>
    </div>
  );
}
