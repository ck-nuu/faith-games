import { useState, useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, RotateCcw, Sparkles } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { AgeGroup, SelectLiturgicalObject } from "@shared/schema";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { trackEvent } from "@/lib/analytics";

interface GameCard {
  id: string;
  type: "name" | "image";
  objectId: number;
  content: string;
  isFlipped: boolean;
  isMatched: boolean;
}

export default function NameThatObject() {
  const [, params] = useRoute("/games/:ageGroup/name-that-object");
  const [, setLocation] = useLocation();
  const ageGroup = params?.ageGroup as AgeGroup;

  const [cards, setCards] = useState<GameCard[]>([]);
  const [flippedCards, setFlippedCards] = useState<string[]>([]);
  const [matchedPairs, setMatchedPairs] = useState<number[]>([]);
  const [showMatchDialog, setShowMatchDialog] = useState(false);
  const [currentMatch, setCurrentMatch] = useState<SelectLiturgicalObject | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [imagesPreloaded, setImagesPreloaded] = useState(false);

  useEffect(() => {
    if (!ageGroup || !["children", "teens", "young-adults"].includes(ageGroup)) {
      setLocation("/");
    }
  }, [ageGroup, setLocation]);

  const { data: objectsData, isLoading } = useQuery<SelectLiturgicalObject[]>({
    queryKey: ["/api/objects", ageGroup],
  });

  useEffect(() => {
    if (objectsData && objectsData.length > 0) {
      preloadImages();
    }
  }, [objectsData]);

  const preloadImages = async () => {
    if (!objectsData) return;
    
    setImagesPreloaded(false);
    const imagePromises = objectsData.map((obj) => {
      return new Promise((resolve) => {
        const img = new Image();
        img.onload = resolve;
        img.onerror = resolve;
        img.src = obj.imageUrl;
      });
    });

    await Promise.all(imagePromises);
    setImagesPreloaded(true);
    initializeGame();
  };

  const initializeGame = () => {
    if (!objectsData) return;

    const gameCards: GameCard[] = [];
    objectsData.forEach((obj) => {
      gameCards.push({
        id: `name-${obj.id}`,
        type: "name",
        objectId: obj.id,
        content: obj.name,
        isFlipped: false,
        isMatched: false,
      });
      gameCards.push({
        id: `image-${obj.id}`,
        type: "image",
        objectId: obj.id,
        content: obj.imageUrl,
        isFlipped: false,
        isMatched: false,
      });
    });

    const shuffled = gameCards.sort(() => Math.random() - 0.5);
    setCards(shuffled);
    setFlippedCards([]);
    setMatchedPairs([]);
  };

  const handleCardClick = (cardId: string) => {
    if (isChecking) return;
    
    const card = cards.find((c) => c.id === cardId);
    if (!card || card.isMatched || flippedCards.includes(cardId)) return;
    if (flippedCards.length >= 2) return;

    trackEvent('flip_card', 'game_interaction', `${ageGroup}_name_that_object`);

    const newFlippedCards = [...flippedCards, cardId];
    setFlippedCards(newFlippedCards);

    setCards((prevCards) =>
      prevCards.map((c) =>
        c.id === cardId ? { ...c, isFlipped: true } : c
      )
    );

    if (newFlippedCards.length === 2) {
      checkMatch(newFlippedCards);
    }
  };

  const checkMatch = (flipped: string[]) => {
    setIsChecking(true);
    const [first, second] = flipped;
    const firstCard = cards.find((c) => c.id === first);
    const secondCard = cards.find((c) => c.id === second);

    if (!firstCard || !secondCard) {
      setIsChecking(false);
      return;
    }

    setTimeout(() => {
      if (firstCard.objectId === secondCard.objectId) {
        trackEvent('match_found', 'game_interaction', `${ageGroup}_name_that_object`);
        
        setMatchedPairs((prev) => {
          const newMatched = [...prev, firstCard.objectId];
          if (newMatched.length === objectsData?.length) {
            trackEvent('game_complete', 'game_achievement', `${ageGroup}_name_that_object`, objectsData?.length);
          }
          return newMatched;
        });
        
        setCards((prevCards) =>
          prevCards.map((c) =>
            c.objectId === firstCard.objectId
              ? { ...c, isMatched: true, isFlipped: true }
              : c
          )
        );

        const matchedObject = objectsData?.find((obj) => obj.id === firstCard.objectId);
        if (matchedObject) {
          setCurrentMatch(matchedObject);
          setShowMatchDialog(true);
        }
      } else {
        setCards((prevCards) =>
          prevCards.map((c) =>
            flipped.includes(c.id) ? { ...c, isFlipped: false } : c
          )
        );
      }
      setFlippedCards([]);
      setIsChecking(false);
    }, 600);
  };

  const resetGame = () => {
    trackEvent('reset_game', 'game_interaction', `${ageGroup}_name_that_object`);
    initializeGame();
    setShowMatchDialog(false);
    setCurrentMatch(null);
  };

  const isGameComplete = matchedPairs.length === (objectsData?.length || 0);

  if (!ageGroup || !["children", "teens", "young-adults"].includes(ageGroup)) {
    return null;
  }

  if (isLoading || !imagesPreloaded) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground">
            {isLoading ? "Loading game..." : "Preparing images..."}
          </p>
        </div>
      </div>
    );
  }

  const gridCols = cards.length <= 8 ? "grid-cols-2 md:grid-cols-4" : "grid-cols-2 md:grid-cols-4 lg:grid-cols-6";

  return (
    <div className="min-h-screen bg-background pb-12">
      <div className="border-b bg-card sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-3 sm:px-4 py-3 sm:py-4">
          <div className="flex items-center justify-between flex-wrap gap-2 sm:gap-4">
            <div className="flex items-center gap-2 sm:gap-4 min-w-0 flex-1">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setLocation(`/games/${ageGroup}`)}
                data-testid="button-back-games"
                className="touch-manipulation flex-shrink-0"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div className="min-w-0">
                <h1 className="font-heading text-base sm:text-xl md:text-2xl font-bold text-foreground">
                  Name That Object
                </h1>
                <p className="text-xs sm:text-sm text-muted-foreground hidden sm:block">
                  Match names with images
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
              <Badge variant="secondary" className="text-xs sm:text-sm px-2 sm:px-3 py-1 whitespace-nowrap">
                {matchedPairs.length}/{objectsData?.length || 0}
              </Badge>
              <Button
                variant="outline"
                size="icon"
                onClick={resetGame}
                data-testid="button-reset-game"
                className="touch-manipulation"
              >
                <RotateCcw className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-3 sm:px-4 py-6 sm:py-8">
        <Card className="mb-6 sm:mb-8 bg-accent/30 border-accent">
          <CardContent className="pt-4 sm:pt-6 px-4 pb-4">
            <p className="text-center text-sm sm:text-base text-accent-foreground leading-relaxed">
              Tap cards to flip them and find matching pairs of liturgical objects and their names.
            </p>
          </CardContent>
        </Card>

        <div className={`grid ${gridCols} gap-3 sm:gap-4`}>
          {cards.map((card) => (
            <Card
              key={card.id}
              onClick={() => handleCardClick(card.id)}
              className={`
                aspect-square cursor-pointer transition-all duration-500 hover-elevate active-elevate-2 touch-manipulation
                ${card.isMatched ? "opacity-50 cursor-default" : ""}
                ${!card.isFlipped && !card.isMatched ? "bg-gradient-to-br from-primary/10 to-accent/20" : ""}
              `}
              data-testid={`card-${card.id}`}
              style={{
                transform: card.isFlipped || card.isMatched ? "rotateY(180deg)" : "rotateY(0deg)",
                transformStyle: "preserve-3d",
                perspective: "1000px"
              }}
            >
              <CardContent className="h-full p-4 flex items-center justify-center">
                {!card.isFlipped && !card.isMatched ? (
                  <div className="text-center" style={{ transform: "rotateY(0deg)" }}>
                    <Sparkles className="w-8 h-8 text-primary mx-auto mb-2" />
                    <p className="text-xs text-muted-foreground font-medium">Tap to flip</p>
                  </div>
                ) : (
                  <div className="w-full h-full flex items-center justify-center" style={{ transform: "rotateY(180deg)" }}>
                    {card.type === "name" ? (
                      <h3 className="font-friendly font-semibold text-center text-sm md:text-base px-2">
                        {card.content}
                      </h3>
                    ) : (
                      <div className="w-full h-full rounded-md overflow-hidden flex items-center justify-center">
                        <img 
                          src={card.content} 
                          alt="Liturgical object" 
                          className="w-full h-full object-cover"
                          loading="eager"
                        />
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {isGameComplete && (
          <Card className="mt-8 bg-gradient-to-br from-success/10 to-primary/5 border-success">
            <CardContent className="py-8">
              <div className="text-center space-y-4">
                <h2 className="font-heading text-2xl font-bold text-foreground">
                  Congratulations! 🎉
                </h2>
                <p className="text-muted-foreground">
                  You've matched all the liturgical objects! You're learning the sacred items used in Catholic worship.
                </p>
                <Button onClick={resetGame} size="lg" data-testid="button-play-again-complete">
                  Play Again
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <Dialog open={showMatchDialog} onOpenChange={setShowMatchDialog}>
        <DialogContent className="max-w-md" data-testid="dialog-match-info">
          <DialogHeader>
            <DialogTitle className="font-heading text-2xl text-center text-success">
              Perfect Match! ✓
            </DialogTitle>
            {currentMatch && (
              <>
                <DialogDescription className="text-center text-lg font-semibold text-foreground pt-2">
                  {currentMatch.name}
                </DialogDescription>
              </>
            )}
          </DialogHeader>
          {currentMatch && (
            <div className="space-y-4 pt-4">
              <Card className="bg-accent/20 border-accent/50">
                <CardContent className="pt-6 space-y-4">
                  <div>
                    <h4 className="font-semibold text-sm text-foreground mb-2">Description:</h4>
                    <p className="text-sm text-muted-foreground">{currentMatch.description}</p>
                  </div>
                  {currentMatch.funFact && (
                    <div>
                      <h4 className="font-semibold text-sm text-foreground mb-2">Did you know?</h4>
                      <p className="text-sm text-muted-foreground italic">{currentMatch.funFact}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
              <Button
                className="w-full"
                onClick={() => setShowMatchDialog(false)}
                data-testid="button-continue-game"
              >
                Continue
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
