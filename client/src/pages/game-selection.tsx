import { useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, ListOrdered, Grid3x3 } from "lucide-react";
import type { AgeGroup } from "@shared/schema";

const AGE_GROUP_LABELS: Record<AgeGroup, string> = {
  children: "Children (7-12)",
  teens: "Teens (13-16)",
  "young-adults": "Young Adults (16-25)",
};

const DIFFICULTY_INFO: Record<AgeGroup, { mass: string; objects: string }> = {
  children: { mass: "4-6 main parts", objects: "4-6 items" },
  teens: { mass: "Full sequence with subparts", objects: "8-10 items" },
  "young-adults": { mass: "Complete with theological notes", objects: "12+ items" },
};

export default function GameSelection() {
  const [, params] = useRoute("/games/:ageGroup");
  const [, setLocation] = useLocation();
  const ageGroup = params?.ageGroup as AgeGroup;

  useEffect(() => {
    if (!ageGroup || !["children", "teens", "young-adults"].includes(ageGroup)) {
      setLocation("/");
    }
  }, [ageGroup, setLocation]);

  if (!ageGroup || !["children", "teens", "young-adults"].includes(ageGroup)) {
    return null;
  }

  const games = [
    {
      id: "order-of-mass",
      title: "Order of the Mass",
      description: "Arrange the parts of the Mass in the correct sequence using drag and drop",
      icon: ListOrdered,
      difficulty: DIFFICULTY_INFO[ageGroup].mass,
      color: "from-blue-500 to-cyan-500",
      path: `/games/${ageGroup}/order-of-mass`,
    },
    {
      id: "name-that-object",
      title: "Name That Object",
      description: "Match liturgical objects with their names and learn their sacred purposes",
      icon: Grid3x3,
      difficulty: DIFFICULTY_INFO[ageGroup].objects,
      color: "from-purple-500 to-pink-500",
      path: `/games/${ageGroup}/name-that-object`,
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-card">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setLocation("/")}
                data-testid="button-back-home"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="font-heading text-2xl md:text-3xl font-bold text-foreground">
                  Choose Your Game
                </h1>
                <p className="text-muted-foreground">
                  {AGE_GROUP_LABELS[ageGroup]}
                </p>
              </div>
            </div>
            <Badge variant="secondary" className="text-sm px-4 py-2">
              {AGE_GROUP_LABELS[ageGroup]}
            </Badge>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-12 md:py-20">
        <div className="grid md:grid-cols-2 gap-8 mb-16">
          {games.map((game) => {
            const Icon = game.icon;
            return (
              <Card
                key={game.id}
                className="hover-elevate active-elevate-2 transition-all duration-300 cursor-pointer overflow-hidden"
                onClick={() => setLocation(game.path)}
                data-testid={`card-game-${game.id}`}
              >
                <div className={`h-2 bg-gradient-to-r ${game.color}`} />
                <CardHeader className="space-y-6 pt-8">
                  <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-primary/10 to-accent/20 flex items-center justify-center mx-auto">
                    <Icon className="w-10 h-10 text-primary" />
                  </div>
                  <div className="text-center space-y-3">
                    <CardTitle className="font-heading text-2xl">{game.title}</CardTitle>
                    <CardDescription className="text-base leading-relaxed">
                      {game.description}
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4 pb-8">
                  <div className="flex items-center justify-center gap-2">
                    <Badge variant="outline" className="font-medium">
                      {game.difficulty}
                    </Badge>
                  </div>
                  <Button
                    className="w-full"
                    size="lg"
                    data-testid={`button-play-${game.id}`}
                  >
                    Play Game
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Card className="bg-gradient-to-br from-accent/20 to-primary/5 border-primary/20">
          <CardContent className="py-8">
            <div className="max-w-2xl mx-auto text-center space-y-4">
              <h3 className="font-heading text-xl font-semibold text-foreground">
                Learning Through Play
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                Each game helps you understand the beauty and meaning of Catholic liturgy.
                Take your time, learn at your own pace, and grow in your faith journey.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
