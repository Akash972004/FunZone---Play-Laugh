import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Card } from "@/components/ui/card";
import QuestionCard from "@/components/QuestionCard";
import { ArrowLeft, Loader2, Trophy, Calendar } from "lucide-react";
import { toast } from "sonner";
import confetti from "canvas-confetti";

interface Question {
  question: string;
  correct_answer: string;
  incorrect_answers: string[];
  allAnswers: string[];
}

interface DailyQuizData {
  date: string;
  score: number;
  completed: boolean;
  questions: Question[];
  totalQuestions: number;
}

const DailyQuiz = () => {
  const navigate = useNavigate();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [answered, setAnswered] = useState(false);
  const [loading, setLoading] = useState(true);
  const [alreadyCompleted, setAlreadyCompleted] = useState(false);
  const [todayScore, setTodayScore] = useState<number | null>(null);
  const [streak, setStreak] = useState(0);
  const [showResults, setShowResults] = useState(false);

  const getTodayDate = () => {
    const today = new Date();
    return today.toISOString().split("T")[0];
  };

  const getTimeUntilMidnight = () => {
    const now = new Date();
    const midnight = new Date(now);
    midnight.setHours(24, 0, 0, 0);
    const diff = midnight.getTime() - now.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  const [timeUntilNext, setTimeUntilNext] = useState(getTimeUntilMidnight());

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeUntilNext(getTimeUntilMidnight());
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    checkDailyQuiz();
  }, []);

  const calculateStreak = (dailyQuizzes: Record<string, DailyQuizData>) => {
    const dates = Object.keys(dailyQuizzes).sort().reverse();
    let currentStreak = 0;
    const today = getTodayDate();
    
    for (let i = 0; i < dates.length; i++) {
      const expectedDate = new Date();
      expectedDate.setDate(expectedDate.getDate() - i);
      const expectedDateStr = expectedDate.toISOString().split("T")[0];
      
      if (dates[i] === expectedDateStr && dailyQuizzes[dates[i]].completed) {
        currentStreak++;
      } else {
        break;
      }
    }
    
    return currentStreak;
  };

  const checkDailyQuiz = () => {
    const today = getTodayDate();
    const storedData = localStorage.getItem("dailyQuizzes");
    const dailyQuizzes: Record<string, DailyQuizData> = storedData
      ? JSON.parse(storedData)
      : {};

    const todayQuiz = dailyQuizzes[today];

    if (todayQuiz && todayQuiz.completed) {
      setAlreadyCompleted(true);
      setTodayScore(todayQuiz.score);
      setStreak(calculateStreak(dailyQuizzes));
      setLoading(false);
    } else if (todayQuiz && todayQuiz.questions) {
      setQuestions(todayQuiz.questions);
      setStreak(calculateStreak(dailyQuizzes));
      setLoading(false);
    } else {
      fetchDailyQuestions();
    }
  };

  const fetchDailyQuestions = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        "https://opentdb.com/api.php?amount=5&type=multiple"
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
      
      const today = getTodayDate();
      const storedData = localStorage.getItem("dailyQuizzes");
      const dailyQuizzes = storedData ? JSON.parse(storedData) : {};
      
      dailyQuizzes[today] = {
        date: today,
        score: 0,
        completed: false,
        questions: formattedQuestions,
        totalQuestions: 5,
      };
      
      localStorage.setItem("dailyQuizzes", JSON.stringify(dailyQuizzes));
      setStreak(calculateStreak(dailyQuizzes));
      setLoading(false);
    } catch (error) {
      toast.error("Failed to load daily quiz. Please try again.");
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
      completeQuiz();
    }
  };

  const completeQuiz = () => {
    const finalScore = score + (selectedAnswer === questions[currentQuestion].correct_answer ? 1 : 0);
    const today = getTodayDate();
    const storedData = localStorage.getItem("dailyQuizzes");
    const dailyQuizzes = storedData ? JSON.parse(storedData) : {};

    dailyQuizzes[today] = {
      ...dailyQuizzes[today],
      score: finalScore,
      completed: true,
    };

    localStorage.setItem("dailyQuizzes", JSON.stringify(dailyQuizzes));
    setStreak(calculateStreak(dailyQuizzes));
    setShowResults(true);
    
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
    });
    
    toast.success("Daily Quiz Completed! 🎉");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center gradient-hero">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-white mx-auto mb-4" />
          <p className="text-white text-xl font-medium">Loading daily quiz...</p>
        </div>
      </div>
    );
  }

  if (alreadyCompleted) {
    return (
      <div className="min-h-screen p-4 md:p-8 gradient-hero">
        <div className="max-w-2xl mx-auto">
          <Button
            onClick={() => navigate("/")}
            variant="secondary"
            size="sm"
            className="mb-6 shadow-soft"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Home
          </Button>

          <Card className="p-8 md:p-12 text-center shadow-hover animate-scale-in">
            <Calendar className="w-16 h-16 mx-auto mb-4 text-primary" />
            <h1 className="text-3xl md:text-4xl font-bold mb-4 text-foreground">
              Daily Quiz Completed! ✅
            </h1>
            <p className="text-lg text-muted-foreground mb-6">
              You've already completed today's quiz.
            </p>
            
            <div className="bg-primary/10 rounded-lg p-6 mb-6">
              <p className="text-2xl font-bold text-primary mb-2">
                Your Score: {todayScore} / 5
              </p>
              {streak > 0 && (
                <div className="flex items-center justify-center gap-2 text-orange-500 font-semibold">
                  <Trophy className="w-5 h-5" />
                  <span>{streak} Day Streak!</span>
                </div>
              )}
            </div>

            <p className="text-muted-foreground mb-6">
              Come back in <span className="font-bold text-foreground">{timeUntilNext}</span> for tomorrow's challenge!
            </p>

            <Button
              onClick={() => navigate("/")}
              size="lg"
              className="gradient-primary hover:shadow-hover transition-smooth"
            >
              Back to Home
            </Button>
          </Card>
        </div>
      </div>
    );
  }

  if (showResults) {
    return (
      <div className="min-h-screen p-4 md:p-8 gradient-hero">
        <div className="max-w-2xl mx-auto">
          <Card className="p-8 md:p-12 text-center shadow-hover animate-scale-in">
            <Trophy className="w-20 h-20 mx-auto mb-4 text-primary" />
            <h1 className="text-3xl md:text-4xl font-bold mb-4 text-foreground">
              Congratulations! 🎉
            </h1>
            
            <div className="bg-primary/10 rounded-lg p-6 mb-6">
              <p className="text-2xl font-bold text-primary mb-2">
                Your Score: {score} / {questions.length}
              </p>
              {streak > 0 && (
                <div className="flex items-center justify-center gap-2 text-orange-500 font-semibold mt-3">
                  <Trophy className="w-5 h-5" />
                  <span>{streak} Day Streak!</span>
                </div>
              )}
            </div>

            <p className="text-muted-foreground mb-6">
              Come back tomorrow for your next daily challenge!
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                onClick={() => navigate("/")}
                size="lg"
                className="gradient-primary hover:shadow-hover transition-smooth"
              >
                Back to Home
              </Button>
              <Button
                onClick={() => navigate("/quiz")}
                size="lg"
                variant="secondary"
                className="hover:shadow-hover transition-smooth"
              >
                Try Normal Quiz
              </Button>
            </div>
          </Card>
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
          <div className="text-white font-semibold text-center">
            <div className="text-sm opacity-90">🗓️ Daily Quiz Challenge</div>
            <div>Question {currentQuestion + 1} / {questions.length}</div>
          </div>
        </div>

        {streak > 0 && (
          <Card className="p-4 mb-4 bg-orange-500/10 border-orange-500/20">
            <div className="flex items-center justify-center gap-2 text-orange-500 font-semibold">
              <Trophy className="w-5 h-5" />
              <span>{streak} Day Streak!</span>
            </div>
          </Card>
        )}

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
              {currentQuestion < questions.length - 1 ? "Next Question" : "Complete Daily Quiz"}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default DailyQuiz;
