import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, Users, GraduationCap, Sparkles } from "lucide-react";

export default function Home() {
  const [, setLocation] = useLocation();

  const ageGroups = [
    {
      id: "children",
      title: "Children",
      ageRange: "Ages 7-12",
      description: "Basic recognition and sequencing with fun visuals",
      icon: Sparkles,
      color: "from-blue-400 to-purple-500",
      features: ["Bright colors", "Simple concepts", "Short rounds"],
    },
    {
      id: "teens",
      title: "Teens",
      ageRange: "Ages 13-16",
      description: "Deeper understanding of terminology and participation",
      icon: Users,
      color: "from-orange-400 to-red-500",
      features: ["Modern design", "Detailed content", "Catechetical facts"],
    },
    {
      id: "young-adults",
      title: "Young Adults",
      ageRange: "Ages 16-25",
      description: "Comprehensive liturgical and theological knowledge",
      icon: GraduationCap,
      color: "from-green-400 to-teal-500",
      features: ["Theological notes", "Full sequences", "Deep explanations"],
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div 
        className="relative h-[60vh] bg-gradient-to-br from-primary/20 via-accent/30 to-primary/10 flex items-center justify-center overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-background/80" />
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-accent/50 backdrop-blur-sm px-4 py-2 rounded-full mb-6">
            <BookOpen className="w-5 h-5 text-accent-foreground" />
            <span className="text-sm font-medium text-accent-foreground">Interactive Catholic Learning</span>
          </div>
          <h1 className="font-heading text-5xl md:text-7xl font-bold text-foreground mb-6 leading-tight">
            Catholic Faith
            <br />
            <span className="bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
              Interactive Games
            </span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8 font-body">
            Learn about the Mass, Sacraments, and liturgical objects through joyful, interactive experiences designed for Catholic youth.
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-12 md:py-20">
        <div className="text-center mb-12">
          <h2 className="font-heading text-3xl md:text-4xl font-semibold text-foreground mb-4">
            Choose Your Learning Journey
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Select your age group to begin exploring the beauty of Catholic liturgy
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-16">
          {ageGroups.map((group) => {
            const Icon = group.icon;
            return (
              <Card
                key={group.id}
                className="hover-elevate active-elevate-2 transition-all duration-300 cursor-pointer border-2 overflow-hidden"
                onClick={() => setLocation(`/games/${group.id}`)}
                data-testid={`card-age-group-${group.id}`}
              >
                <div className={`h-2 bg-gradient-to-r ${group.color}`} />
                <CardHeader className="space-y-4 pt-8">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary/10 to-accent/20 flex items-center justify-center mx-auto">
                    <Icon className="w-8 h-8 text-primary" />
                  </div>
                  <div className="text-center space-y-2">
                    <CardTitle className="font-heading text-2xl">{group.title}</CardTitle>
                    <CardDescription className="text-base font-medium">
                      {group.ageRange}
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-center text-muted-foreground">
                    {group.description}
                  </p>
                  <div className="space-y-2">
                    {group.features.map((feature, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-sm text-muted-foreground">
                        <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>
                  <Button
                    className="w-full mt-4"
                    size="lg"
                    data-testid={`button-start-${group.id}`}
                  >
                    Start Learning
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Card className="bg-accent/30 border-accent">
          <CardContent className="py-8">
            <div className="max-w-3xl mx-auto text-center">
              <p className="text-lg font-serif italic text-accent-foreground mb-4">
                "Let the children come to me, and do not hinder them, for the kingdom of heaven belongs to such as these."
              </p>
              <p className="text-sm text-muted-foreground">— Matthew 19:14</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
