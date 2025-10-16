import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Trophy, Home, RefreshCw } from "lucide-react";
import { useEffect } from "react";

const Results = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { score, total } = location.state || { score: 0, total: 10 };

  useEffect(() => {
    if (!location.state) {
      navigate("/");
    }
  }, [location.state, navigate]);

  const percentage = (score / total) * 100;
  
  const getMessage = () => {
    if (percentage === 100) return "Perfect Score! 🌟";
    if (percentage >= 80) return "Excellent! 🎉";
    if (percentage >= 60) return "Good Job! 👏";
    if (percentage >= 40) return "Not Bad! 👍";
    return "Keep Practicing! 💪";
  };

  return (
    <div className="min-h-screen p-4 md:p-8 gradient-hero flex items-center justify-center">
      <Card className="max-w-2xl w-full p-8 md:p-12 shadow-hover animate-scale-in">
        <div className="text-center space-y-8">
          <Trophy className="w-20 h-20 text-secondary mx-auto animate-fade-in" />
          
          <div>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
              Quiz Complete!
            </h1>
            <p className="text-2xl md:text-3xl font-semibold text-primary mb-2">
              {getMessage()}
            </p>
          </div>

          <div className="bg-muted rounded-2xl p-8">
            <p className="text-muted-foreground mb-2">Your Score</p>
            <p className="text-5xl md:text-6xl font-bold text-primary">
              {score} / {total}
            </p>
            <p className="text-xl text-muted-foreground mt-2">
              {percentage.toFixed(0)}% Correct
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              onClick={() => navigate("/quiz")}
              size="lg"
              className="gradient-primary hover:shadow-hover transition-smooth"
            >
              <RefreshCw className="w-5 h-5 mr-2" />
              Play Again
            </Button>
            <Button
              onClick={() => navigate("/")}
              size="lg"
              variant="secondary"
              className="shadow-soft hover:shadow-hover transition-smooth"
            >
              <Home className="w-5 h-5 mr-2" />
              Back to Home
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default Results;
