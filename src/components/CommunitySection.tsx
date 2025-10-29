import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Users, MessageCircle, Heart, Share2 } from "lucide-react";
import communityImage from "@/assets/community.jpg";

const CommunitySection = () => {
  const stats = [
    { icon: Users, value: "10,000+", label: "Membres actifs" },
    { icon: MessageCircle, value: "50,000+", label: "Échanges partagés" },
    { icon: Heart, value: "95%", label: "Satisfaction" },
    { icon: Share2, value: "2,500+", label: "Itinéraires partagés" },
  ];

  return (
    <section id="community" className="py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12 animate-fade-in">
          <h2 className="mb-4 text-balance">La Tribu Nomadly</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto text-balance">
            Rejoignez une communauté de passionnés qui partagent conseils, expériences et aventures écoresponsables.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-center mb-16">
          <div className="animate-slide-up">
            <img
              src={communityImage}
              alt="Communauté de voyageurs partageant un moment convivial autour d'un feu de camp"
              className="rounded-2xl shadow-2xl w-full h-auto"
              loading="lazy"
            />
          </div>

          <div className="space-y-6 animate-slide-up" style={{ animationDelay: "0.2s" }}>
            <h3 className="text-3xl font-bold">Partagez votre passion du voyage</h3>
            <p className="text-lg text-muted-foreground">
              La Tribu est bien plus qu'un réseau social. C'est une famille de nomades modernes qui s'entraident, 
              partagent leurs meilleurs spots et construisent ensemble un écotourisme responsable.
            </p>

            <ul className="space-y-4">
              <li className="flex items-start">
                <div className="bg-primary/10 p-2 rounded-lg mr-4">
                  <MessageCircle className="text-primary" size={24} />
                </div>
                <div>
                  <h4 className="font-bold mb-1">Forums de discussion</h4>
                  <p className="text-muted-foreground">Posez vos questions et échangez avec des voyageurs expérimentés</p>
                </div>
              </li>
              <li className="flex items-start">
                <div className="bg-primary/10 p-2 rounded-lg mr-4">
                  <Share2 className="text-primary" size={24} />
                </div>
                <div>
                  <h4 className="font-bold mb-1">Partagez vos aventures</h4>
                  <p className="text-muted-foreground">Publiez photos, récits de voyage et itinéraires personnalisés</p>
                </div>
              </li>
              <li className="flex items-start">
                <div className="bg-primary/10 p-2 rounded-lg mr-4">
                  <Users className="text-primary" size={24} />
                </div>
                <div>
                  <h4 className="font-bold mb-1">Rencontres sur la route</h4>
                  <p className="text-muted-foreground">Organisez des meet-ups et voyagez en groupe</p>
                </div>
              </li>
            </ul>

            <Button size="lg" className="mt-6">
              Rejoindre la Tribu
            </Button>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <Card 
                key={index} 
                className="text-center animate-slide-up hover:shadow-lg transition-all"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <CardContent className="p-6">
                  <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Icon className="text-primary" size={32} />
                  </div>
                  <p className="text-3xl font-bold text-primary mb-2">{stat.value}</p>
                  <p className="text-muted-foreground">{stat.label}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default CommunitySection;
