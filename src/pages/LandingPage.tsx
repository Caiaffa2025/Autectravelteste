import { motion } from "motion/react";
import { Link, useNavigate } from "react-router-dom";
import { 
  Plane, 
  Shield, 
  Zap, 
  BarChart3, 
  ArrowRight, 
  CheckCircle2, 
  Globe, 
  Users,
  Star,
  Menu,
  X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";

export default function LandingPage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, login } = useAuth();
  const navigate = useNavigate();

  const handleStart = async () => {
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-background selection:bg-primary/30">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-xl border-b border-border">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-primary-foreground font-bold text-xl shadow-lg shadow-primary/20">
              A
            </div>
            <span className="text-xl font-bold tracking-tight">Autec Travel</span>
          </div>

          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Funcionalidades</a>
            <a href="#solutions" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Soluções</a>
            <a href="#about" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Sobre</a>
            {user ? (
              <Link to="/dashboard">
                <Button variant="ghost" className="text-sm font-medium">Dashboard</Button>
              </Link>
            ) : (
              <Link to="/login">
                <Button variant="ghost" className="text-sm font-medium">Entrar</Button>
              </Link>
            )}
            <Button className="rounded-full px-6" onClick={handleStart}>
              {user ? "Ir para o Dashboard" : "Começar Agora"}
            </Button>
          </div>

          <button className="md:hidden" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X /> : <Menu />}
          </button>
        </div>

        {/* Mobile Menu */}
        <motion.div 
          initial={false}
          animate={isMenuOpen ? "open" : "closed"}
          variants={{
            open: { opacity: 1, height: "auto", display: "block" },
            closed: { opacity: 0, height: 0, transitionEnd: { display: "none" } }
          }}
          className="md:hidden bg-background border-b border-border overflow-hidden"
        >
          <div className="p-6 space-y-4">
            <a href="#features" onClick={() => setIsMenuOpen(false)} className="block text-lg font-medium hover:text-primary transition-colors">Funcionalidades</a>
            <a href="#solutions" onClick={() => setIsMenuOpen(false)} className="block text-lg font-medium hover:text-primary transition-colors">Soluções</a>
            <a href="#about" onClick={() => setIsMenuOpen(false)} className="block text-lg font-medium hover:text-primary transition-colors">Sobre</a>
            <div className="h-px bg-border w-full" />
            <Button className="w-full rounded-full h-12" onClick={handleStart}>
              {user ? "Entrar na Plataforma" : "Começar Agora"}
            </Button>
          </div>
        </motion.div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-16 sm:pt-40 sm:pb-20 px-4 sm:px-6">
        <div className="container mx-auto text-center max-w-5xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Badge variant="secondary" className="mb-6 px-3 py-1 sm:px-4 sm:py-1.5 rounded-full text-[10px] sm:text-xs md:text-sm font-bold bg-primary/10 text-primary border-primary/20 uppercase tracking-widest">
              A nova era da gestão corporativa
            </Badge>
            <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-black tracking-tighter mb-6 leading-[0.95] text-balance">
              Simplifique suas viagens, <span className="text-primary">maximize resultados.</span>
            </h1>
            <p className="text-base sm:text-lg md:text-xl text-muted-foreground mb-8 sm:mb-10 max-w-2xl mx-auto leading-relaxed px-4">
              A plataforma completa para cotação, reserva e gestão de despesas. 
              Tudo o que sua empresa precisa para viajar com inteligência e controle.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 px-4 sm:px-0">
              <Button size="lg" className="w-full sm:w-auto rounded-xl px-8 h-12 sm:h-14 text-base sm:text-lg font-bold group" onClick={handleStart}>
                {user ? "Ir para o Dashboard" : "Explorar Agora"}
                <ArrowRight className="ml-2 w-4 h-4 sm:w-5 sm:h-5 group-hover:translate-x-1 transition-transform" />
              </Button>
              <Button size="lg" variant="outline" className="w-full sm:w-auto rounded-xl px-8 h-12 sm:h-14 text-base sm:text-lg font-bold">
                Agendar Demo
              </Button>
            </div>
          </motion.div>

          {/* Dashboard Preview */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="mt-10 sm:mt-16 md:mt-20 relative px-2 sm:px-0"
          >
            <div className="absolute -inset-2 sm:-inset-6 bg-gradient-to-r from-primary/30 to-primary/5 blur-2xl sm:blur-3xl -z-10 rounded-[2rem] sm:rounded-[3rem] opacity-50" />
            <div className="rounded-xl sm:rounded-2xl border border-border shadow-2xl overflow-hidden bg-card/50 backdrop-blur-sm">
              <img 
                src="https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=2015&auto=format&fit=crop" 
                alt="Dashboard Preview" 
                className="w-full h-auto object-cover aspect-[16/10] sm:aspect-auto"
                referrerPolicy="no-referrer"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 sm:py-20 border-y border-border bg-muted/20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12 text-center">
            {[
              { label: "Empresas", value: "500+" },
              { label: "Viagens", value: "50k+" },
              { label: "Economia", value: "30%" },
              { label: "Satisfação", value: "99%" },
            ].map((stat, i) => (
              <div key={i} className="space-y-1">
                <h3 className="text-3xl sm:text-4xl lg:text-5xl font-black text-primary tracking-tighter">{stat.value}</h3>
                <p className="text-[10px] sm:text-xs text-muted-foreground font-black uppercase tracking-widest">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 sm:py-32 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12 sm:mb-20">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black mb-4 sm:mb-6 tracking-tighter">Um ecossistema completo</h2>
            <p className="text-sm sm:text-base md:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed px-4">
              Desenvolvemos ferramentas poderosas para cada etapa da jornada do viajante corporativo, garantindo eficiência e controle total.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {[
              {
                icon: <Plane className="w-6 h-6 sm:w-8 h-8" />,
                title: "Cotação Inteligente",
                desc: "Algoritmos que buscam as melhores tarifas em tempo real, respeitando sua política de viagens."
              },
              {
                icon: <CheckCircle2 className="w-6 h-6 sm:w-8 h-8" />,
                title: "Aprovação Ágil",
                desc: "Fluxos de aprovação customizáveis que garantem compliance sem travar o processo."
              },
              {
                icon: <BarChart3 className="w-8 h-8" />,
                title: "Gestão de Custos",
                desc: "Relatórios detalhados e integração direta com seu ERP para controle total de orçamentos."
              }
            ].map((feature, i) => (
              <Card key={i} className="border-none shadow-sm hover:shadow-xl transition-all duration-500 bg-card group overflow-hidden">
                <CardContent className="p-8 sm:p-10 relative">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 sm:group-hover:scale-150 transition-transform duration-700" />
                  <div className="w-12 h-12 sm:w-16 h-16 rounded-xl sm:rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-6 sm:mb-8 transition-colors group-hover:bg-primary group-hover:text-white">
                    {feature.icon}
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4 tracking-tight">{feature.title}</h3>
                  <p className="text-xs sm:text-sm md:text-base text-muted-foreground leading-relaxed sm:opacity-80 group-hover:opacity-100 transition-opacity">
                    {feature.desc}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 sm:py-32 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-primary rounded-2xl sm:rounded-[3rem] p-8 sm:p-16 md:p-24 text-center text-primary-foreground relative overflow-hidden shadow-2xl shadow-primary/20">
            <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none">
              <div className="absolute top-0 left-0 w-48 h-48 sm:w-64 h-64 bg-white rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
              <div className="absolute bottom-0 right-0 w-72 h-72 sm:w-96 h-96 bg-white rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />
            </div>
            
            <h2 className="text-3xl sm:text-5xl md:text-6xl font-black mb-6 sm:mb-8 relative z-10 leading-[0.9] tracking-tighter">
              Pronto para elevar sua gestão?
            </h2>
            <p className="text-base sm:text-xl opacity-90 mb-8 sm:mb-12 max-w-2xl mx-auto relative z-10 font-medium">
              Junte-se a centenas de empresas que já transformaram suas viagens corporativas com a Autec Travel.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 relative z-10">
              <Link to="/dashboard" className="w-full sm:w-auto">
                <Button size="lg" variant="secondary" className="w-full sm:w-auto rounded-xl px-10 h-12 sm:h-14 text-base sm:text-lg font-bold">
                  Teste Grátis
                </Button>
              </Link>
              <Button size="lg" variant="outline" className="w-full sm:w-auto rounded-xl px-10 h-12 sm:h-14 text-base sm:text-lg font-bold bg-transparent border-white/50 text-white hover:bg-white hover:text-primary transition-all">
                Falar com Especialista
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-20 border-t border-border bg-muted/30">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold">
                  A
                </div>
                <span className="text-lg font-bold">Autec Travel</span>
              </div>
              <p className="text-muted-foreground max-w-sm leading-relaxed">
                Líder em soluções de tecnologia para viagens corporativas. 
                Inovando a forma como empresas se conectam com o mundo.
              </p>
            </div>
            <div>
              <h4 className="font-bold mb-6">Plataforma</h4>
              <ul className="space-y-4 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-primary transition-colors">Funcionalidades</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Segurança</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Integrações</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Preços</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-6">Suporte</h4>
              <ul className="space-y-4 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-primary transition-colors">Central de Ajuda</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Documentação</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Contato</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Status</a></li>
              </ul>
            </div>
          </div>
          <div className="flex flex-col md:flex-row items-center justify-between pt-8 border-t border-border gap-4">
            <p className="text-sm text-muted-foreground">
              © 2024 Autec Travel. Todos os direitos reservados.
            </p>
            <div className="flex items-center gap-6 text-sm text-muted-foreground">
              <a href="#" className="hover:text-primary">Privacidade</a>
              <a href="#" className="hover:text-primary">Termos</a>
              <a href="#" className="hover:text-primary">Cookies</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function Separator() {
  return <div className="h-px bg-border w-full" />;
}
