import { useState, useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, GripVertical, CheckCircle2, XCircle, RotateCcw } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { AgeGroup, SelectMassPart } from "@shared/schema";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface SortableItemProps {
  id: string;
  name: string;
  description: string;
  isCorrect?: boolean;
  isChecked: boolean;
}

function SortableItem({ id, name, description, isCorrect, isChecked }: SortableItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`
        ${isDragging ? "opacity-50" : "opacity-100"}
      `}
    >
      <Card
        className={`
          hover-elevate transition-all duration-200
          ${isChecked && isCorrect === true ? "border-success border-2 bg-success/5" : ""}
          ${isChecked && isCorrect === false ? "border-destructive border-2 bg-destructive/5" : ""}
        `}
        data-testid={`draggable-mass-part-${id}`}
      >
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <button
              {...attributes}
              {...listeners}
              className="cursor-grab active:cursor-grabbing touch-none p-2 hover-elevate rounded"
              data-testid={`drag-handle-${id}`}
            >
              <GripVertical className="w-5 h-5 text-muted-foreground" />
            </button>
            <div className="flex-1 min-w-0">
              <h3 className="font-friendly font-semibold text-base text-foreground mb-1">
                {name}
              </h3>
              <p className="text-sm text-muted-foreground line-clamp-2">
                {description}
              </p>
            </div>
            {isChecked && (
              <div className="flex-shrink-0">
                {isCorrect ? (
                  <CheckCircle2 className="w-6 h-6 text-success" />
                ) : (
                  <XCircle className="w-6 h-6 text-destructive" />
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function OrderOfMass() {
  const [, params] = useRoute("/games/:ageGroup/order-of-mass");
  const [, setLocation] = useLocation();
  const ageGroup = params?.ageGroup as AgeGroup;

  const [items, setItems] = useState<SelectMassPart[]>([]);
  const [isChecked, setIsChecked] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    if (!ageGroup || !["children", "teens", "young-adults"].includes(ageGroup)) {
      setLocation("/");
    }
  }, [ageGroup, setLocation]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const { data: massPartsData, isLoading } = useQuery<SelectMassPart[]>({
    queryKey: ["/api/mass", ageGroup],
  });

  useEffect(() => {
    if (massPartsData) {
      const shuffled = [...massPartsData].sort(() => Math.random() - 0.5);
      setItems(shuffled);
    }
  }, [massPartsData]);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setItems((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
      setIsChecked(false);
    }
  };

  const checkAnswer = () => {
    if (!massPartsData) return;

    const sortedCorrect = [...massPartsData].sort((a, b) => a.order - b.order);
    let correct = 0;
    
    items.forEach((item, index) => {
      if (item.id === sortedCorrect[index].id) {
        correct++;
      }
    });

    setCorrectCount(correct);
    setIsChecked(true);
    setShowResults(true);
  };

  const resetGame = () => {
    if (massPartsData) {
      const shuffled = [...massPartsData].sort(() => Math.random() - 0.5);
      setItems(shuffled);
      setIsChecked(false);
      setShowResults(false);
      setCorrectCount(0);
    }
  };

  const isCorrectPosition = (item: SelectMassPart, index: number): boolean => {
    if (!massPartsData) return false;
    const sortedCorrect = [...massPartsData].sort((a, b) => a.order - b.order);
    return item.id === sortedCorrect[index].id;
  };

  const isPerfect = isChecked && correctCount === items.length;

  if (!ageGroup || !["children", "teens", "young-adults"].includes(ageGroup)) {
    return null;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground">Loading game...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-12">
      <div className="border-b bg-card sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setLocation(`/games/${ageGroup}`)}
                data-testid="button-back-games"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="font-heading text-xl md:text-2xl font-bold text-foreground">
                  Order of the Mass
                </h1>
                <p className="text-sm text-muted-foreground">
                  Drag and drop to arrange in order
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {isChecked && (
                <Badge variant={isPerfect ? "default" : "secondary"} className="text-sm px-3 py-1">
                  {correctCount} / {items.length} correct
                </Badge>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <Card className="mb-8 bg-accent/30 border-accent">
          <CardContent className="pt-6">
            <p className="text-center text-accent-foreground leading-relaxed">
              Arrange the parts of the Mass in their correct liturgical sequence. 
              Use the grip handles to drag each part into the right order.
            </p>
          </CardContent>
        </Card>

        <div className="space-y-3 mb-8">
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={items.map((item) => item.id)}
              strategy={verticalListSortingStrategy}
            >
              {items.map((item, index) => (
                <SortableItem
                  key={item.id}
                  id={item.id}
                  name={item.name}
                  description={item.description}
                  isCorrect={isCorrectPosition(item, index)}
                  isChecked={isChecked}
                />
              ))}
            </SortableContext>
          </DndContext>
        </div>

        <div className="flex gap-4 justify-center">
          <Button
            size="lg"
            onClick={checkAnswer}
            disabled={isChecked}
            data-testid="button-check-answer"
            className="min-w-[160px]"
          >
            {isChecked ? "Checked" : "Check Answer"}
          </Button>
          {isChecked && (
            <Button
              size="lg"
              variant="outline"
              onClick={resetGame}
              data-testid="button-try-again"
              className="min-w-[160px]"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Try Again
            </Button>
          )}
        </div>
      </div>

      <Dialog open={showResults} onOpenChange={setShowResults}>
        <DialogContent className="max-w-md" data-testid="dialog-results">
          <DialogHeader>
            <DialogTitle className="font-heading text-2xl text-center">
              {isPerfect ? "Perfect! 🎉" : "Good Effort!"}
            </DialogTitle>
            <DialogDescription className="text-center text-base pt-2">
              {isPerfect ? (
                <span className="text-success font-medium">
                  You arranged all parts of the Mass correctly!
                </span>
              ) : (
                <span>
                  You got {correctCount} out of {items.length} correct.
                </span>
              )}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <Card className="bg-accent/20 border-accent/50">
              <CardContent className="pt-6">
                <p className="text-sm text-center text-muted-foreground italic">
                  {isPerfect
                    ? "The Mass is the source and summit of our Catholic faith. Keep learning and growing closer to Christ through the liturgy!"
                    : "Keep practicing! Each time you learn more about the beautiful structure of the Mass. Try again to improve your understanding."}
                </p>
              </CardContent>
            </Card>
            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setShowResults(false)}
                data-testid="button-close-results"
              >
                Review
              </Button>
              <Button
                className="flex-1"
                onClick={() => {
                  resetGame();
                  setShowResults(false);
                }}
                data-testid="button-play-again"
              >
                Play Again
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
