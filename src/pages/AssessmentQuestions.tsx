import React from "react";
import { Button } from "@/components/ui/button";
import { useAssessment } from "@/context/AssessmentContext";
import AssessmentLayout from "@/components/AssessmentLayout";
import QuestionCard from "@/components/QuestionCard";
import { ChevronLeft, ChevronRight, Flag, Home } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

const AssessmentQuestions = () => {
  const [language, setLanguage] = React.useState(() => {
    return localStorage.getItem("language") || "en";
  });

  React.useEffect(() => {
    localStorage.setItem("language", language);
  }, [language]);

  const {
    getCurrentQuestion,
    getCurrentSection,
    answers,
    setAnswers,
    nextQuestion,
    prevQuestion,
    isFirstQuestion,
    isLastQuestion,
    isLastSection,
    goToResults,
    getTotalProgress,
    setCurrentView,
    currentSectionIndex,
    currentQuestionIndex,
  } = useAssessment();

  const navigate = useNavigate();


  const currentQuestion = getCurrentQuestion();
  const currentSection = getCurrentSection();

  if (!currentQuestion || !currentSection) {
    return (
      <AssessmentLayout>
        <div className="text-center">
          <p>Loading questions...</p>
        </div>
      </AssessmentLayout>
    );
  }

  const handleAnswer = (value: number) => {
    if (currentQuestion) {
      const newAnswers = { ...answers, [currentQuestion.id]: value };
      setAnswers(newAnswers);
    }
  };

  const isAnswered = currentQuestion && answers[currentQuestion.id] !== undefined;

  const handleNext = () => {
    console.log("handleNext clicked", {
      isAnswered,
      isLastQ: isLastQuestion(),
      isLastS: isLastSection(),
      currentSectionIndex,
      currentQuestionIndex,
      answersCount: Object.keys(answers).length
    });

    if (!isAnswered) {
      console.warn("handleNext blocked: Question not answered");
      return;
    }

    if (isLastQuestion() && isLastSection()) {
      handleFinish();
    } else {
      nextQuestion();
    }
  };

  const handleFinish = () => {
    console.log("handleFinish called. Transitioning to results...");
    try {
      goToResults();
      localStorage.setItem("currentView", "results");

      // Fallback navigation in case Link click doesn't handle it
      setTimeout(() => {
        if (window.location.pathname.includes('/assessment')) {
          console.log("Link transition didn't happen, forcing navigation...");
          navigate('/results');
        }
      }, 300);
    } catch (error) {
      console.error("Error in handleFinish:", error);
      window.location.href = '/results';
    }
  };

  // Safely access questionHindi and questionBengali
  const questionData = currentQuestion as { questionHindi?: string; questionBengali?: string };

  return (
    <AssessmentLayout progress={getTotalProgress()}>
      <div className="flex justify-end p-4">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <label htmlFor="language-select" className="text-sm font-medium leading-none">
              Language:
            </label>
            <select
              id="language-select"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="border border-gray-300 rounded-md px-2 py-1 text-sm"
            >
              <option value="en">English</option>
              <option value="hi">Hindi</option>
              <option value="bn">Bengali</option>
            </select>
          </div>
        </div>
      </div>
      <div className="space-y-6">
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100 mb-6 font-poppins">
          <div className="bg-app-purple text-white px-6 py-4 flex justify-between items-center">
            <div>
              <div className="text-xs uppercase tracking-wider font-bold opacity-80 mb-1">
                {language === "hi" ? "अनुभाग" : language === "bn" ? "বিভাগ" : "Section"} {currentSectionIndex + 1} of 2
              </div>
              <h2 className="text-xl font-bold">
                {language === "hi" ? (currentSectionIndex === 0 ? "माइंड मैप" : "रुचि खोजक") :
                  language === "bn" ? (currentSectionIndex === 0 ? "মাইंड ম্যাপ" : "ইন্টারেস্ট ফাইंडर") :
                    currentSection.title}
              </h2>
            </div>
            <div className="bg-white/20 px-4 py-2 rounded-xl backdrop-blur-sm text-sm font-bold">
              {language === "hi" ? "प्रश्न" : language === "bn" ? "প্রশ্ন" : "Question"} {currentQuestionIndex + 1}/{currentSection.questions.length}
            </div>
          </div>
          <div className="px-6 py-3 bg-app-purple/5 text-xs font-semibold text-app-purple-dark text-center uppercase tracking-widest">
            {currentSectionIndex === 0
              ? (language === "hi" ? "आप कैसे सोचते और काम करते हैं" : language === "bn" ? "আপনি কিভাবে চিন্তা করেন এবং কাজ করেন" : "How you think and work")
              : (language === "hi" ? "आप क्या करना पसंद करते हैं" : language === "bn" ? "আপনি কি করতে পছন্দ করেন" : "What you enjoy doing")}
          </div>
        </div>

        <QuestionCard
          question={{
            question: currentQuestion.question,
            questionHindi: questionData.questionHindi || "",
            questionBengali: questionData.questionBengali || "",
          }}
          onAnswer={handleAnswer}
          selectedValue={answers[currentQuestion.id]}
          language={language}
        />

        <div className="flex justify-between mt-8">
          <div className="flex items-center gap-2">
            <Button
              onClick={prevQuestion}
              variant="outline"
              disabled={isFirstQuestion()}
              className="flex items-center gap-1"
            >
              <ChevronLeft className="h-4 w-4" />
              {language === "hi" ? "पिछला" : language === "bn" ? "পেছনে" : "Back"}
            </Button>

            <Link to="/welcome" onClick={() => setCurrentView("welcome")}>
              <Button
                variant="ghost"
                className="flex items-center gap-1 text-gray-500"
                title="Return to home page"
              >
                <Home className="h-4 w-4" />
                <span className="sr-only md:not-sr-only">{language === "hi" ? "होम" : language === "bn" ? "হোম" : "Home"}</span>
              </Button>
            </Link>
          </div>

          {isLastQuestion() && isLastSection() ? (
            <Link to="/results" onClick={handleFinish} className="no-underline">
              <Button
                disabled={!isAnswered}
                className={`flex items-center gap-1 bg-green-500 hover:bg-green-600 ${!isAnswered ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                {language === "hi" ? "ख़त्म" : language === "bn" ? "শেষ" : "Finish"}
                <Flag className="h-4 w-4" />
              </Button>
            </Link>
          ) : (
            <Button
              onClick={handleNext}
              disabled={!isAnswered}
              className={`flex items-center gap-1 bg-app-purple hover:bg-app-purple-dark ${!isAnswered ? "opacity-50 cursor-not-allowed" : ""}`}
            >
              {language === "hi" ? "अगला" : language === "bn" ? "পরবর্তী" : "Next"}
              <ChevronRight className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </AssessmentLayout>
  );
};

export default AssessmentQuestions;
