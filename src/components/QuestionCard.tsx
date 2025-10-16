import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface Question {
  question: string;
  correct_answer: string;
  allAnswers: string[];
}

interface QuestionCardProps {
  question: Question;
  selectedAnswer: string | null;
  answered: boolean;
  onAnswer: (answer: string) => void;
}

const QuestionCard = ({
  question,
  selectedAnswer,
  answered,
  onAnswer,
}: QuestionCardProps) => {
  const decodeHtml = (html: string) => {
    const txt = document.createElement("textarea");
    txt.innerHTML = html;
    return txt.value;
  };

  const getButtonVariant = (answer: string) => {
    if (!answered) return "outline";
    
    if (answer === question.correct_answer) {
      return "default";
    }
    
    if (answer === selectedAnswer && answer !== question.correct_answer) {
      return "destructive";
    }
    
    return "outline";
  };

  const getButtonClasses = (answer: string) => {
    if (!answered) {
      return "hover:shadow-soft transition-smooth";
    }
    
    if (answer === question.correct_answer) {
      return "bg-success hover:bg-success";
    }
    
    if (answer === selectedAnswer && answer !== question.correct_answer) {
      return "bg-destructive hover:bg-destructive";
    }
    
    return "opacity-50";
  };

  return (
    <Card className="p-6 md:p-8 shadow-hover animate-scale-in">
      <h2 className="text-xl md:text-2xl font-bold mb-8 text-foreground">
        {decodeHtml(question.question)}
      </h2>

      <div className="space-y-3">
        {question.allAnswers.map((answer, index) => (
          <Button
            key={index}
            onClick={() => onAnswer(answer)}
            variant={getButtonVariant(answer)}
            disabled={answered}
            className={cn(
              "w-full h-auto min-h-[3rem] text-left justify-start px-6 py-4 text-base",
              getButtonClasses(answer)
            )}
          >
            <span className="flex items-center gap-3 w-full">
              <span className="font-semibold text-muted-foreground min-w-[1.5rem]">
                {String.fromCharCode(65 + index)}.
              </span>
              <span className="flex-1">{decodeHtml(answer)}</span>
              {answered && answer === question.correct_answer && (
                <Check className="w-5 h-5 ml-auto" />
              )}
              {answered &&
                answer === selectedAnswer &&
                answer !== question.correct_answer && (
                  <X className="w-5 h-5 ml-auto" />
                )}
            </span>
          </Button>
        ))}
      </div>
    </Card>
  );
};

export default QuestionCard;
