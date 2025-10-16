import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, RefreshCw, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface Joke {
  setup: string;
  punchline: string;
}

const Jokes = () => {
  const navigate = useNavigate();
  const [joke, setJoke] = useState<Joke | null>(null);
  const [loading, setLoading] = useState(true);
  const [showPunchline, setShowPunchline] = useState(false);

  useEffect(() => {
    fetchJoke();
  }, []);

  const fetchJoke = async () => {
    try {
      setLoading(true);
      setShowPunchline(false);
      const response = await fetch(
        "https://official-joke-api.appspot.com/random_joke"
      );
      const data = await response.json();
      setJoke({ setup: data.setup, punchline: data.punchline });
      setLoading(false);
    } catch (error) {
      toast.error("Failed to load joke. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen p-4 md:p-8 gradient-hero flex items-center justify-center">
      <div className="max-w-2xl w-full">
        <div className="mb-6">
          <Button
            onClick={() => navigate("/")}
            variant="secondary"
            size="sm"
            className="shadow-soft"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Home
          </Button>
        </div>

        <Card className="p-8 md:p-12 shadow-hover animate-scale-in">
          {loading ? (
            <div className="text-center py-12">
              <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
              <p className="text-muted-foreground">Loading joke...</p>
            </div>
          ) : joke ? (
            <div className="text-center space-y-8">
              <div className="space-y-4">
                <h2 className="text-2xl md:text-3xl font-bold text-foreground">
                  {joke.setup}
                </h2>
                
                {showPunchline ? (
                  <p className="text-xl md:text-2xl text-primary font-semibold animate-fade-in">
                    {joke.punchline} 😄
                  </p>
                ) : (
                  <Button
                    onClick={() => setShowPunchline(true)}
                    className="gradient-primary hover:shadow-hover transition-smooth"
                  >
                    Show Punchline
                  </Button>
                )}
              </div>

              {showPunchline && (
                <div className="pt-4 animate-fade-in">
                  <Button
                    onClick={fetchJoke}
                    size="lg"
                    className="gradient-secondary hover:shadow-hover transition-smooth"
                  >
                    <RefreshCw className="w-5 h-5 mr-2" />
                    Next Joke
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-4">Failed to load joke</p>
              <Button onClick={fetchJoke} variant="default">
                Try Again
              </Button>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default Jokes;
