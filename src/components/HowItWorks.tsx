import { Search, CalendarCheck, Car } from "lucide-react";
import { useInView } from "react-intersection-observer";
import { useTranslation } from "react-i18next";

const HowItWorks = () => {
  const { t } = useTranslation();
  const { ref, inView } = useInView({
    threshold: 0.2,
    triggerOnce: true,
  });

  const steps = [
    {
      icon: Search,
      number: "1",
      titleKey: "howItWorks.step1Title",
      descKey: "howItWorks.step1Desc",
    },
    {
      icon: CalendarCheck,
      number: "2",
      titleKey: "howItWorks.step2Title",
      descKey: "howItWorks.step2Desc",
    },
    {
      icon: Car,
      number: "3",
      titleKey: "howItWorks.step3Title",
      descKey: "howItWorks.step3Desc",
    },
  ];

  return (
    <section ref={ref} className="py-10 md:py-28 bg-gradient-to-b from-muted/30 to-background relative overflow-hidden">
      <div className="container relative">
        <div className={`text-center mb-16 ${inView ? "animate-slide-up" : "opacity-0"}`}>
          <h2 className="text-2xl md:text-4xl lg:text-5xl font-black tracking-tight mb-4">
            {t("howItWorks.title")}
          </h2>
          <p className="text-base md:text-xl text-muted-foreground max-w-xl mx-auto px-4">
            {t("howItWorks.subtitle")}
          </p>
        </div>

        <div className="max-w-5xl mx-auto px-2">
          <div className="grid md:grid-cols-3 gap-6 md:gap-8">
            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <div
                  key={index}
                  className={`relative group ${inView ? "animate-slide-up" : "opacity-0"}`}
                  style={{ animationDelay: `${index * 0.15}s` }}
                >
                  {/* Card */}
                  <div className="relative h-full p-6 sm:p-8 rounded-3xl bg-card border border-border/50 hover:border-primary/30 transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
                    {/* Step number */}
                    <div className="absolute -top-4 left-6 sm:left-8 w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-bold shadow-lg">
                      {step.number}
                    </div>

                    {/* Icon */}
                    <div className="w-14 h-14 sm:w-16 sm:h-16 mb-4 sm:mb-6 rounded-2xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors duration-300">
                      <Icon className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                    </div>

                    {/* Content */}
                    <h3 className="text-lg sm:text-xl font-bold mb-3">{t(step.titleKey)}</h3>
                    <p className="text-muted-foreground leading-relaxed text-[13px] sm:text-sm">
                      {t(step.descKey)}
                    </p>
                  </div>

                  {/* Connector line - desktop only */}
                  {index < steps.length - 1 && (
                    <div className="hidden md:block absolute top-1/2 -right-4 w-8 h-px bg-border" />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
