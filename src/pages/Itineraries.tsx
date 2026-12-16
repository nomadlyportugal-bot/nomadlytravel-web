import { useRef } from "react";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import { Sparkles, ArrowRight, Download, BookOpen, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import ItinerarySection from "@/components/ItinerarySection";
import AdventureConfigurator from "@/components/AdventureConfigurator";
import { TextReveal } from "@/components/animations/TextReveal";
import { CustomCursor } from "@/components/animations/CustomCursor";
import { campervanBase64 } from "@/assets/campervanBase64";

const Itineraries = () => {
  const navigate = useNavigate();
  const targetRef = useRef<HTMLDivElement>(null);
  
  // Scrollytelling physics (always mounted and clean)
  const { scrollYProgress } = useScroll({ 
    target: targetRef,
    offset: ["start start", "end end"]
  });

  // Scrollytelling physics - adding Spring for "liquid" feel
  const xRaw = useTransform(scrollYProgress, [0, 1], ["0%", "-80%"]);
  const x = useSpring(xRaw, { stiffness: 50, damping: 20, restDelta: 0.001 });
  
  // PARALLAX LAYERS (Moving left to create depth)
  const farMountainsX = useTransform(scrollYProgress, [0, 1], ["0vw", "-15vw"]);
  const nearHillsX = useTransform(scrollYProgress, [0, 1], ["0vw", "-45vw"]);
  const treesX = useTransform(scrollYProgress, [0, 1], ["0vw", "-80vw"]);
  const roadX = useTransform(scrollYProgress, [0, 1], ["0vw", "-120vw"]);
  
  // SUSPENSION PHYSICS (Organic bounce)
  const bouncePoints = Array.from({length: 61}, (_, i) => Math.sin(i * 0.8) * 3 - (i % 10 === 0 ? 5 : 0));
  const bounceProgress = Array.from({length: 61}, (_, i) => i / 60);
  
  const campervanYRaw = useTransform(scrollYProgress, bounceProgress, bouncePoints);
  const campervanY = useSpring(campervanYRaw, { stiffness: 400, damping: 30 });
  
  const rotatePoints = Array.from({length: 61}, (_, i) => Math.cos(i * 0.8) * 0.4);
  const campervanRotateRaw = useTransform(scrollYProgress, bounceProgress, rotatePoints);
  const campervanRotate = useSpring(campervanRotateRaw, { stiffness: 300, damping: 30 });
 
  // Dynamic shadow that reacts to the bounce
  const shadowScaleRaw = useTransform(campervanYRaw, [-10, 5], [0.85, 1.05]);
  const shadowOpacityRaw = useTransform(campervanYRaw, [-10, 5], [0.15, 0.4]);
  const shadowScale = useSpring(shadowScaleRaw, { stiffness: 200, damping: 20 });
  const shadowOpacity = useSpring(shadowOpacityRaw, { stiffness: 200, damping: 20 });
 
  const handleAISubmit = () => {
    navigate(`/itineraries/create`);
  };

  return (
    <div className="bg-[#fafafa] md:bg-sky-50 text-slate-900 relative">
      <SEOHead 
        title="Itinéraires & Road-Trips | Nomadly"
        description="Créez votre road-trip sur mesure avec notre IA ou explorez nos circuits thématiques."
      />
      
      <CustomCursor />
      <Navbar />

      {/* 📱 MOBILE VERTICAL VIEW (block md:hidden) - Pure CSS, no JS lag or hydration errors */}
      <main className="block md:hidden w-full pt-[calc(5.5rem+env(safe-area-inset-top,0px))] pb-16 px-4 space-y-16 relative z-20 bg-[#fafafa]">
        {/* HERO */}
        <section className="text-center space-y-6 pt-4">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 text-emerald-700 text-[10px] font-black uppercase tracking-[0.2em] mx-auto animate-pulse">
              <Sparkles className="w-3 h-3 text-emerald-600" />
              <span>Noma IA 2.1 est disponible</span>
          </div>
          
          <h1 className="text-3xl font-black tracking-tight leading-[1.1] text-slate-950 px-2 uppercase">
              L'IA QUI SCULPTE VOS VOYAGES.
          </h1>
          
          <p className="text-base text-slate-600 font-medium max-w-sm mx-auto px-2">
              Décrivez vos envies les plus folles, notre IA s'occupe de créer l'itinéraire parfait en quelques secondes.
          </p>

          <div className="pt-4">
              <Button 
                onClick={handleAISubmit}
                className="w-full max-w-xs h-16 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-base font-black shadow-xl shadow-emerald-600/20"
              >
                GÉNÉRER MON VOYAGE
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
          </div>
        </section>

        {/* CONFIGURATOR */}
        <section className="bg-white rounded-[2rem] p-4 border border-slate-100 shadow-xl shadow-slate-200/40">
          <AdventureConfigurator />
        </section>

        {/* GUIDE */}
        <section className="bg-white rounded-[2rem] p-6 border border-slate-100 shadow-xl shadow-slate-200/40 space-y-6">
          <div className="inline-flex items-center gap-2 text-emerald-600 font-black tracking-widest uppercase text-[10px]">
             <BookOpen className="w-3.5 h-3.5" />
             Ressource Gratuite
          </div>
          <h2 className="text-2xl font-black text-slate-950 leading-tight">
             GUIDE DE PRÉPARATION AU VOYAGE.
          </h2>
          <p className="text-sm text-slate-600 font-medium leading-relaxed">
             Tout ce que vous devez savoir avant de prendre la route : bivouacs secrets, check-lists essentielles et astuces d'experts.
          </p>
          <div className="grid grid-cols-2 gap-3">
             <Button className="h-12 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/10">
                TÉLÉCHARGER
             </Button>
             <Button variant="outline" className="h-12 rounded-xl border-slate-200 text-xs font-bold bg-slate-50">
                APERÇU
             </Button>
          </div>
          <div className="rounded-2xl overflow-hidden h-48 relative border border-slate-100">
             <img 
               src="https://images.unsplash.com/photo-1533587851505-d119e13fa0d7?q=80&w=1000&auto=format&fit=crop" 
               className="w-full h-full object-cover"
               alt="Guide preparation"
             />
             <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
             <div className="absolute bottom-4 left-4">
                <div className="text-white text-lg font-black">ÉDITION 2026</div>
             </div>
          </div>
        </section>

        {/* INSPIRATION */}
        <section className="space-y-6">
          <div className="text-center px-4">
            <h2 className="text-2xl font-black text-slate-950">Inspirations de la communauté</h2>
            <p className="text-xs text-slate-500 font-medium mt-1">Découvrez les itinéraires partagés par d'autres voyageurs.</p>
          </div>
          <ItinerarySection />
        </section>

        {/* FINAL CTA */}
        <section className="text-center bg-gradient-to-br from-[#0f172a] to-slate-950 p-8 rounded-[2rem] border border-white/5 shadow-2xl space-y-6 text-white mx-2">
           <Globe className="w-12 h-12 text-emerald-400 mx-auto" />
           <h3 className="text-3xl font-black tracking-tight leading-tight">ALORS,<br/>ON PART QUAND ?</h3>
           <p className="text-sm text-slate-400 font-medium max-w-xs mx-auto">
              Rejoignez des milliers de nomades qui ont déjà franchi le pas.
           </p>
           <Button onClick={() => navigate("/itineraries/create")} className="w-full h-14 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-base shadow-lg shadow-emerald-500/20">
              GÉNÉRER MON ITINÉRAIRE
           </Button>
        </section>
      </main>

      {/* 💻 DESKTOP HORIZONTAL SCROLL CONTAINER (hidden md:block) - TargetRef is ALWAYS attached to prevent runtime failures */}
      <main ref={targetRef} className="hidden md:block relative h-[500vh]">
        <div className="sticky top-0 h-screen w-full overflow-hidden bg-[#fafafa]">
          
          {/* SPEED PARTICLES */}
          <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
            {[...Array(20)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute bg-slate-300 h-[1px] rounded-full"
                style={{
                  width: Math.random() * 100 + 50,
                  top: `${Math.random() * 100}%`,
                  left: `${Math.random() * 100}%`,
                  opacity: Math.random() * 0.3,
                }}
                animate={{
                  x: ["0vw", "-150vw"],
                }}
                transition={{
                  duration: Math.random() * 0.5 + 0.5,
                  repeat: Infinity,
                  ease: "linear",
                  delay: Math.random() * 2,
                }}
              />
            ))}
          </div>

          <motion.div style={{ x }} className="flex h-[82vh] w-[500vw] relative z-20">
             
             {/* PANEL 1: Hero */}
             <section className="w-screen h-full flex flex-col justify-center py-20 relative shrink-0">
                <div className="container mx-auto px-6 relative z-10 flex flex-col justify-center h-full max-h-[800px] scale-95 md:scale-90 origin-center">
                  <div className="max-w-4xl mx-auto text-center space-y-8 md:space-y-12">
                    <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-slate-900/5 text-slate-900 text-[10px] font-black uppercase tracking-[0.2em] animate-fade-in backdrop-blur-md">
                        <Sparkles className="w-3 h-3 text-emerald-500" />
                        <span>Noma IA 2.1 est disponible</span>
                    </div>
                    
                    <TextReveal className="text-4xl md:text-6xl lg:text-7xl font-black tracking-tight leading-[1.1] text-slate-950 px-4 w-full">
                        L'IA QUI SCULPTE VOS VOYAGES.
                    </TextReveal>
                    
                    <p className="text-lg md:text-xl text-slate-600 font-medium max-w-2xl mx-auto animate-fade-in stagger-1 px-4">
                        Décrivez vos envies les plus folles, notre IA s'occupe de créer l'itinéraire parfait en quelques secondes.
                    </p>

                    <div className="mt-8 md:mt-12 animate-fade-in stagger-2 flex justify-center">
                        <Button 
                          onClick={handleAISubmit}
                          className="h-16 md:h-20 px-8 md:px-14 rounded-[2rem] bg-emerald-600 hover:bg-emerald-500 text-white text-lg font-black transition-all hover:scale-[1.02] active:scale-95 shadow-2xl shadow-emerald-600/30 group"
                        >
                          GÉNÉRER MON VOYAGE
                          <ArrowRight className="ml-3 w-5 h-5 group-hover:translate-x-2 transition-transform" />
                        </Button>
                    </div>
                  </div>
                </div>
             </section>

             {/* PANEL 2: Configurator */}
             <section className="w-screen h-full flex flex-col justify-center py-20 shrink-0 overflow-y-auto no-scrollbar relative">
                <div className="w-full max-w-6xl mx-auto px-4 scale-[0.85] origin-center">
                  <AdventureConfigurator />
                </div>
             </section>

             {/* PANEL 3: Guide */}
             <section className="w-screen h-full flex flex-col justify-center py-20 shrink-0 relative overflow-hidden">
                <div className="container mx-auto px-6 relative z-10 scale-[0.85] origin-center">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center bg-white/60 backdrop-blur-3xl p-12 rounded-[3rem] border border-white/40 shadow-2xl shadow-sky-900/5">
                     <div className="space-y-8">
                        <div className="inline-flex items-center gap-3 text-emerald-600 font-black tracking-widest uppercase text-xs">
                           <BookOpen className="w-4 h-4" />
                           Ressource Gratuite
                        </div>
                        <h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-slate-950 leading-[0.95] tracking-tighter">
                           GUIDE DE <br /> PRÉPARATION <br /> AU VOYAGE.
                        </h2>
                        <p className="text-lg text-slate-600 font-medium leading-relaxed max-w-lg">
                           Tout ce que vous devez savoir avant de prendre la route : bivouacs secrets, check-lists essentielles et astuces d'experts.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 pt-4">
                           <Button className="h-16 px-8 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black shadow-xl shadow-emerald-600/20 group">
                              TÉLÉCHARGER
                              <Download className="ml-3 w-5 h-5 group-hover:translate-y-1 transition-transform" />
                           </Button>
                           <Button variant="outline" className="h-16 px-8 rounded-2xl border-slate-300 bg-white/50 font-black text-slate-900 hover:bg-white">
                              APERÇU
                           </Button>
                        </div>
                     </div>

                     <div className="relative group perspective-1000">
                        <div className="absolute -inset-4 bg-emerald-500/10 rounded-[3rem] blur-2xl group-hover:bg-emerald-500/20 transition-all duration-1000" />
                        <motion.div 
                          whileHover={{ rotateY: -10, rotateX: 5, scale: 1.02 }}
                          className="relative h-[400px] lg:h-[500px] bg-white rounded-[2rem] shadow-3xl overflow-hidden border border-white/60"
                        >
                           <img 
                             src="https://images.unsplash.com/photo-1533587851505-d119e13fa0d7?q=80&w=1000&auto=format&fit=crop" 
                             className="w-full h-full object-cover grayscale-[0.1] group-hover:grayscale-0 transition-all duration-700"
                             alt="Guide preparation"
                           />
                           <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                           <div className="absolute bottom-10 left-10 right-10">
                              <div className="text-white text-3xl font-black tracking-tighter mb-2">ÉDITION 2026</div>
                              <div className="h-1 w-16 bg-emerald-500" />
                           </div>
                        </motion.div>
                     </div>
                  </div>
                </div>
             </section>

             {/* PANEL 4: Community Inspiration */}
             <section className="w-screen h-full flex flex-col justify-center py-10 shrink-0 overflow-y-auto no-scrollbar relative">
                <div className="w-full scale-[0.8] origin-center">
                  <ItinerarySection />
                </div>
             </section>

             {/* PANEL 5: Final CTA */}
             <section className="w-screen h-full flex flex-col justify-center py-20 shrink-0 relative">
                <div className="container mx-auto px-6 text-center relative z-10 h-full flex flex-col justify-center max-h-[800px] scale-[0.85] origin-center">
                  <div className="max-w-3xl mx-auto space-y-10 bg-white/50 backdrop-blur-2xl p-16 rounded-[3rem] border border-white shadow-2xl shadow-sky-900/10">
                     <Globe className="w-20 h-20 text-emerald-500 mx-auto" />
                     <h3 className="text-5xl md:text-7xl font-black tracking-tighter leading-[0.9] text-slate-950">ALORS,<br/>ON PART QUAND ?</h3>
                     <p className="text-xl md:text-2xl text-slate-600 font-medium">
                        Rejoignez des milliers de nomades qui ont déjà franchi le pas.
                     </p>
                     <Button onClick={() => navigate("/itineraries/create")} className="h-20 px-12 md:px-16 rounded-[2.5rem] bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xl shadow-2xl shadow-emerald-600/30 hover:scale-105 transition-all">
                        GÉNÉRER MON ITINÉRAIRE
                     </Button>
                  </div>
                </div>
             </section>
          </motion.div>

          {/* PARALLAX DECOR LAYERS (Behind content) */}
          <div className="absolute bottom-[15vh] left-0 w-full h-[50vh] pointer-events-none z-10 overflow-hidden">
            
             {/* Layer 1: Far Mountains */}
            <motion.div 
              className="absolute bottom-10 w-[200vw] h-48 opacity-20 blur-[2px]"
              style={{ 
                x: farMountainsX,
                backgroundImage: "url('data:image/svg+xml,%3Csvg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 1440 320\"%3E%3Cpath fill=\"%2394A3B8\" fill-opacity=\"1\" d=\"M0,256L48,229.3C96,203,192,149,288,154.7C384,160,480,224,576,218.7C672,213,768,139,864,128C960,117,1056,171,1152,197.3C1248,224,1344,224,1392,224L1440,224L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z\"%3E%3C/path%3E%3C/svg%3E')",
                backgroundRepeat: "repeat-x",
                backgroundSize: "800px 100%",
                backgroundPosition: "bottom"
              }}
            />

            {/* Layer 2: Near Hills */}
            <motion.div 
              className="absolute bottom-2 w-[200vw] h-32 opacity-30 blur-[1px]"
              style={{ 
                x: nearHillsX,
                backgroundImage: "url('data:image/svg+xml,%3Csvg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 1440 320\"%3E%3Cpath fill=\"%2364748B\" fill-opacity=\"1\" d=\"M0,192L60,176C120,160,240,128,360,128C480,128,600,160,720,192C840,224,960,256,1080,250.7C1200,245,1320,203,1380,181.3L1440,160L1440,320L1380,320C1320,320,1200,320,1080,320C960,320,840,320,720,320C600,320,480,320,360,320C240,320,120,320,60,320L0,320Z\"%3E%3C/path%3E%3C/svg%3E')",
                backgroundRepeat: "repeat-x",
                backgroundSize: "600px 100%",
                backgroundPosition: "bottom"
              }}
            />
            
            {/* Layer 3: Trees/Bushes (Foreground) */}
            <motion.div 
              className="absolute bottom-0 w-[300vw] h-20 opacity-40"
              style={{ 
                x: treesX,
                backgroundImage: "url('data:image/svg+xml,%3Csvg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 1440 320\"%3E%3Cpath fill=\"%23334155\" fill-opacity=\"1\" d=\"M0,288L48,272C96,256,192,224,288,229.3C384,235,480,277,576,282.7C672,288,768,256,864,240C960,224,1056,224,1152,240C1248,256,1344,288,1392,304L1440,320L1440,320L1392,304C1344,288,1248,256,1152,256C1056,256,960,288,864,288C768,288,672,256,576,256C480,256,384,288,288,288C192,288,96,256,48,272L0,288Z\"%3E%3C/path%3E%3C/svg%3E')",
                backgroundRepeat: "repeat-x",
                backgroundSize: "400px 100%",
                backgroundPosition: "bottom"
              }}
            />
          </div>

          {/* PARALLAX ROAD (In front of decor, behind campervan) */}
          <motion.div 
            className="absolute bottom-0 w-[400vw] h-[15vh] bg-slate-300 flex items-center border-t border-slate-400 z-10 shadow-[0_-10px_40px_rgba(0,0,0,0.1)]"
            style={{ x: roadX }}
          >
             <div className="w-full h-1 border-t-[4px] border-dashed border-white/60" style={{ backgroundSize: '80px 100%' }} />
          </motion.div>

          {/* CAMPERVAN (Infinite Passerella - z-[40] for guaranteed visibility) */}
          <div className="absolute bottom-0 left-0 w-full h-[30vh] pointer-events-none z-[40] overflow-visible">
            <motion.div 
              style={{ 
                y: campervanY,
                rotate: campervanRotate
              }}
              className="absolute bottom-[4vh] md:bottom-[6vh] right-[15vw] md:right-[25vw] drop-shadow-2xl"
            >
               <div className="relative group w-64 md:w-[26rem]">
                 <img 
                   src={campervanBase64} 
                   onError={(e) => {
                     e.currentTarget.onerror = null;
                     e.currentTarget.style.display = 'none';
                   }}
                   alt="Nomadly Campervan"
                   className="w-full h-auto object-contain drop-shadow-xl"
                 />
                 {/* Headlights */}
                 <div className="absolute top-[50%] -left-12 w-48 h-20 bg-gradient-to-l from-amber-100/70 to-transparent blur-2xl rounded-full -translate-x-full" />
               </div>
            </motion.div>
            
            {/* Dynamic Shadow */}
            <motion.div 
              style={{ 
                scaleX: shadowScale,
                opacity: shadowOpacity
              }}
              className="absolute bottom-[2vh] md:bottom-[5vh] right-[10vw] md:right-[20vw]"
            >
               <div className="w-64 md:w-[26rem] h-6 bg-slate-800/80 blur-[12px] rounded-[100%]" />
            </motion.div>
          </div>

          {/* PROGRESS BAR */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-4 z-50">
            {[...Array(5)].map((_, i) => {
              const isActive = useTransform(
                scrollYProgress,
                [i * 0.2, (i + 1) * 0.2],
                [1, 0.4]
              );
              return (
                <motion.div
                  key={i}
                  style={{ opacity: isActive }}
                  className="w-12 h-1 bg-slate-900 rounded-full"
                />
              );
            })}
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Itineraries;
