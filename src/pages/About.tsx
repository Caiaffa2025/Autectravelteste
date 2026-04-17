import { motion } from "motion/react";
import { Shield, Globe, Clock, BarChart3, Users, Zap } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function About() {
  const features = [
    {
      icon: <Globe className="w-6 h-6 text-primary" />,
      title: "Alcance Global",
      description: "Conectamos você aos melhores fornecedores de viagens em todo o mundo, garantindo as melhores tarifas e disponibilidade."
    },
    {
      icon: <Shield className="w-6 h-6 text-primary" />,
      title: "Segurança e Compliance",
      description: "Todas as solicitações seguem rigorosamente as políticas de viagens da sua empresa, garantindo conformidade e segurança."
    },
    {
      icon: <Clock className="w-6 h-6 text-primary" />,
      title: "Agilidade no Processo",
      description: "Cotações em tempo real, reduzindo drasticamente o tempo gasto no planejamento de viagens corporativas."
    },
    {
      icon: <BarChart3 className="w-6 h-6 text-primary" />,
      title: "Controle de Despesas",
      description: "Gestão completa de gastos com relatórios detalhados e integração direta com sistemas financeiros."
    },
    {
      icon: <Users className="w-6 h-6 text-primary" />,
      title: "Foco no Funcionário",
      description: "Interface intuitiva desenhada para proporcionar a melhor experiência ao viajante, do planejamento ao retorno."
    },
    {
      icon: <Zap className="w-6 h-6 text-primary" />,
      title: "Inovação Contínua",
      description: "Utilizamos as tecnologias mais recentes para otimizar fluxos de trabalho e trazer insights valiosos para a gestão."
    }
  ];

  return (
    <div className="container mx-auto px-4 py-12 max-w-6xl">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center mb-16"
      >
        <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6 bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
          Sobre o Autec Trip Flow
        </h1>
        <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
          O Autec Trip Flow é a solução definitiva para a gestão de viagens corporativas da Autec. 
          Nossa plataforma integra cotação e controle de despesas em um único ecossistema fluido e inteligente.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-20">
        {features.map((feature, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
          >
            <Card className="h-full border-none shadow-md hover:shadow-xl transition-all duration-300 bg-card/50 backdrop-blur-sm">
              <CardContent className="p-8">
                <div className="mb-4 p-3 rounded-2xl bg-primary/10 w-fit">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <motion.div 
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        className="rounded-3xl bg-primary/5 p-8 md:p-16 border border-primary/10"
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold mb-6">Nossa Missão</h2>
            <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
              Simplificar a complexidade das viagens corporativas, permitindo que os colaboradores da Autec foquem no que realmente importa: seus objetivos de negócio.
            </p>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Acreditamos que a tecnologia deve ser uma ponte para conexões humanas, e não uma barreira burocrática. Por isso, construímos o Trip Flow com foco em usabilidade, transparência e eficiência.
            </p>
          </div>
          <div className="relative">
            <div className="aspect-video rounded-2xl overflow-hidden shadow-2xl">
              <img 
                src="https://images.unsplash.com/photo-1436491865332-7a61a109c0f3?q=80&w=2070&auto=format&fit=crop" 
                alt="Travel" 
                className="object-cover w-full h-full"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="absolute -bottom-6 -left-6 bg-background p-6 rounded-2xl shadow-xl border border-border hidden md:block">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center text-white font-bold text-xl">
                  A
                </div>
                <div>
                  <p className="font-semibold">Autec Travel</p>
                  <p className="text-sm text-muted-foreground">Gestão Inteligente</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="text-center mt-20"
      >
        <h2 className="text-3xl font-bold mb-6">Precisa de Ajuda?</h2>
        <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
          Nossa equipe de suporte está disponível 24/7 para auxiliar em suas viagens e resolver qualquer imprevisto.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <Button size="lg" className="rounded-full px-8">
            Falar com Suporte
          </Button>
          <Button size="lg" variant="outline" className="rounded-full px-8">
            Central de Ajuda
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
