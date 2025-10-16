import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import QuestionCard from "@/components/QuestionCard";
import { ArrowLeft, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface Question {
  question: string;
  correct_answer: string;
  incorrect_answers: string[];
  allAnswers: string[];
}

const Quiz = () => {
  const navigate = useNavigate();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [answered, setAnswered] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchQuestions();
  }, []);

  const fetchQuestions = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        "https://opentdb.com/api.php?amount=10&type=multiple"
      );
      const data = await response.json();
      
      const formattedQuestions = data.results.map((q: any) => {
        const allAnswers = [...q.incorrect_answers, q.correct_answer].sort(
          () => Math.random() - 0.5
        );
        return {
          ...q,
          allAnswers,
        };
      });
      
      setQuestions(formattedQuestions);
      setLoading(false);
    } catch (error) {
      toast.error("Failed to load questions. Please try again.");
      setLoading(false);
    }
  };

  const handleAnswer = (answer: string) => {
    if (answered) return;
    
    setSelectedAnswer(answer);
    setAnswered(true);
    
    if (answer === questions[currentQuestion].correct_answer) {
      setScore(score + 1);
    }
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setSelectedAnswer(null);
      setAnswered(false);
    } else {
      navigate("/results", { state: { score, total: questions.length } });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center gradient-hero">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-white mx-auto mb-4" />
          <p className="text-white text-xl font-medium">Loading questions...</p>
        </div>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center gradient-hero">
        <div className="text-center">
          <p className="text-white text-xl mb-4">Failed to load questions</p>
          <Button onClick={() => navigate("/")} variant="secondary">
            Back to Home
          </Button>
        </div>
      </div>
    );
  }

  const progress = ((currentQuestion + 1) / questions.length) * 100;

  return (
    <div className="min-h-screen p-4 md:p-8 gradient-hero">
      <div className="max-w-3xl mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <Button
            onClick={() => navigate("/")}
            variant="secondary"
            size="sm"
            className="shadow-soft"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Home
          </Button>
          <div className="text-white font-semibold">
            Question {currentQuestion + 1} / {questions.length}
          </div>
        </div>

        <Progress value={progress} className="mb-8 h-2 bg-white/20" />

        <QuestionCard
          question={questions[currentQuestion]}
          selectedAnswer={selectedAnswer}
          answered={answered}
          onAnswer={handleAnswer}
        />

        {answered && (
          <div className="text-center mt-6 animate-fade-in">
            <Button
              onClick={handleNext}
              size="lg"
              className="gradient-secondary hover:shadow-hover transition-smooth"
            >
              {currentQuestion < questions.length - 1 ? "Next Question" : "See Results"}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Quiz;
