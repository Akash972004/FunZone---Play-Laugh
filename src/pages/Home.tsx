import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Brain, Laugh, Calendar } from "lucide-react";

const Home = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center p-4 gradient-hero">
      <div className="max-w-2xl w-full text-center animate-fade-in">
        <h1 className="text-5xl md:text-7xl font-bold text-white mb-4 animate-scale-in">
          FunZone
        </h1>
        <p className="text-xl md:text-2xl text-white/90 mb-12 font-medium">
          Play & Laugh
        </p>
        
        <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          <Button
            onClick={() => navigate("/daily-quiz")}
            size="lg"
            className="h-32 text-xl font-semibold bg-gradient-to-br from-orange-500 to-red-500 hover:shadow-hover transition-smooth group"
          >
            <div className="flex flex-col items-center gap-3">
              <Calendar className="w-12 h-12 group-hover:scale-110 transition-smooth" />
              <span>Daily Challenge</span>
            </div>
          </Button>
          <Button
            onClick={() => navigate("/quiz")}
            size="lg"
            className="h-32 text-xl font-semibold gradient-primary hover:shadow-hover transition-smooth group"
          >
            <div className="flex flex-col items-center gap-3">
              <Brain className="w-12 h-12 group-hover:scale-110 transition-smooth" />
              <span>Take Quiz</span>
            </div>
          </Button>
          
          <Button
            onClick={() => navigate("/jokes")}
            size="lg"
            className="h-32 text-xl font-semibold gradient-secondary hover:shadow-hover transition-smooth group"
          >
            <div className="flex flex-col items-center gap-3">
              <Laugh className="w-12 h-12 group-hover:scale-110 transition-smooth" />
              <span>Read Jokes</span>
            </div>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Home;
