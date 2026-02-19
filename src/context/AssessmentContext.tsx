import React, { createContext, useContext, useState, useCallback, ReactNode, useEffect } from "react";
import { AssessmentSection, TraitCategory, AssessmentResult, CareerSuggestion } from "@/types/assessment";
import {
  assessmentSections,
  calculateCareerMatches,
  getTopTraits,
  getTotalCareerCount,
  careerCategories
} from "@/data/assessmentData";

type AssessmentContextType = {
  currentSectionIndex: number;
  currentQuestionIndex: number;
  answers: Record<string, number>;
  setAnswers: (answers: Record<string, number>) => void;
  nextQuestion: () => void;
  prevQuestion: () => void;
  goToNextSection: () => void;
  goToResults: () => void;
  goToStart: () => void;
  calculateResults: () => AssessmentResult;
  getCareerMatches: () => CareerSuggestion[];
  getTopTraits: () => TraitCategory[];
  getTotalCareerCount: () => number;
  getCurrentQuestion: () => { question: string; id: string } | null;
  getCurrentSection: () => AssessmentSection | null;
  getSectionProgress: () => number;
  getTotalProgress: () => number;
  isFirstQuestion: () => boolean;
  isLastQuestion: () => boolean;
  isLastSection: () => boolean;
  isAssessmentComplete: () => boolean;
  currentView: "welcome" | "assessment" | "results" | "library";
  setCurrentView: (view: "welcome" | "assessment" | "results" | "library") => void;
  getCareerCategories: () => typeof careerCategories;
  studentName: string;
  setStudentName: (name: string) => void;
};

const AssessmentContext = createContext<AssessmentContextType | undefined>(undefined);

export const useAssessment = () => {
  const context = useContext(AssessmentContext);
  if (!context) {
    throw new Error("useAssessment must be used within an AssessmentProvider");
  }
  return context;
};

export const AssessmentProvider = ({ children }: { children: ReactNode }) => {
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [currentView, setCurrentViewState] = useState<"welcome" | "assessment" | "results" | "library">("welcome");
  const [studentName, setStudentNameState] = useState<string>("");

  useEffect(() => {
    // Load student name from localStorage
    const savedName = localStorage.getItem("studentName");
    if (savedName) {
      setStudentNameState(savedName);
    }
    // Clear any existing answers and state for new users
    const isNewUser = localStorage.getItem("isNewUser");
    const savedView = localStorage.getItem("currentView");

    if (isNewUser === null) {
      // This is a new user, clear any existing answers
      localStorage.removeItem("assessmentAnswers");
      localStorage.removeItem("isReturningUser");
      setAnswers({});
      localStorage.setItem("isNewUser", "false");

      // Set default view to welcome for new users
      setCurrentViewState("welcome");
      localStorage.setItem("currentView", "welcome");
    } else {
      // For returning users, only load answers if explicitly saved
      const savedAnswers = localStorage.getItem("assessmentAnswers");
      if (savedAnswers) {
        try {
          setAnswers(JSON.parse(savedAnswers));
          localStorage.setItem("isReturningUser", "true");
        } catch (e) {
          console.error("Error parsing saved answers:", e);
          setAnswers({});
        }
      }

      // Set the view from saved state if valid
      if (savedView && ["welcome", "assessment", "results", "library"].includes(savedView)) {
        setCurrentViewState(savedView as any);
      }
    }
  }, []);

  useEffect(() => {
    if (Object.keys(answers).length > 0) {
      localStorage.setItem("assessmentAnswers", JSON.stringify(answers));
      localStorage.setItem("isReturningUser", "true");
    }
  }, [answers]);

  const setCurrentView = (view: "welcome" | "assessment" | "results" | "library") => {
    setCurrentViewState(view);
    localStorage.setItem("currentView", view);
  };

  const setStudentName = (name: string) => {
    setStudentNameState(name);
    localStorage.setItem("studentName", name);
  };

  const calculateResults = useCallback((): AssessmentResult => {
    const results = {} as AssessmentResult;

    // Initialize all categories with a default value (e.g., 3) to ensure a complete result object
    const traitCategories: TraitCategory[] = [
      "MindStyles", "WorkHabits", "TeamSpirit", "StressManagement", "ExpressionStyle",
      "HandsOn", "Analytical", "Creative", "Helpful", "Leadership",
      "Organized", "TechAptitude", "Adaptability", "Innovation", "Resilience"
    ];

    traitCategories.forEach(category => {
      results[category] = 3;
    });

    const allQuestions = Object.values(assessmentSections).flatMap(section => section.questions);

    traitCategories.forEach(category => {
      const questionsInCategory = allQuestions.filter(q => q.category === category);
      const answeredQuestions = questionsInCategory.filter(q => answers[q.id] !== undefined);
      const answeredCount = answeredQuestions.length;

      if (answeredCount > 0) {
        if (category === "StressManagement") {
          const invertedScore = answeredQuestions.reduce((sum, q) => {
            return sum + (6 - (answers[q.id] || 3));
          }, 0);
          results[category] = +(invertedScore / answeredCount).toFixed(2);
        } else {
          const totalScore = answeredQuestions.reduce((sum, q) => {
            return sum + (answers[q.id] || 3);
          }, 0);
          results[category] = +(totalScore / answeredCount).toFixed(2);
        }
      }
    });

    return results;
  }, [answers]);

  const getCurrentSection = () => {
    return assessmentSections[currentSectionIndex] || null;
  };

  const getCurrentQuestion = () => {
    const section = getCurrentSection();
    if (!section) return null;

    const question = section.questions[currentQuestionIndex];
    if (!question) return null;

    return {
      question: question.text,
      id: question.id,
      questionHindi: question.questionHindi,
      questionBengali: question.questionBengali || "",
    };
  };

  const nextQuestion = () => {
    const section = getCurrentSection();
    if (!section) return;

    if (currentQuestionIndex < section.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else if (!isLastSection()) {
      goToNextSection();
    }
  };

  const prevQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    } else if (currentSectionIndex > 0) {
      setCurrentSectionIndex(prev => prev - 1);
      setCurrentQuestionIndex(assessmentSections[currentSectionIndex - 1].questions.length - 1);
    }
  };

  const goToNextSection = () => {
    if (currentSectionIndex < assessmentSections.length - 1) {
      setCurrentSectionIndex(prev => prev + 1);
      setCurrentQuestionIndex(0);
    }
  };

  const goToResults = useCallback(() => {
    console.log("Navigating to results...");
    setCurrentView("results");
  }, [setCurrentView]);

  const goToStart = () => {
    setCurrentSectionIndex(0);
    setCurrentQuestionIndex(0);
    setAnswers({});
    setStudentNameState("");
    setCurrentView("welcome");
    localStorage.removeItem("assessmentAnswers");
    localStorage.removeItem("currentView");
    localStorage.removeItem("isReturningUser");
    localStorage.removeItem("language"); // Clear saved language on restart
    localStorage.removeItem("studentName");
  };

  const getSectionProgress = () => {
    const section = getCurrentSection();
    if (!section) return 0;

    return (currentQuestionIndex + 1) / section.questions.length;
  };

  const getTotalProgress = () => {
    const totalQuestions = assessmentSections.reduce(
      (total, section) => total + section.questions.length,
      0
    );

    const currentTotalIndex = assessmentSections
      .slice(0, currentSectionIndex)
      .reduce((total, section) => total + section.questions.length, 0) + currentQuestionIndex + 1;

    return currentTotalIndex / totalQuestions;
  };

  const isFirstQuestion = () => {
    return currentSectionIndex === 0 && currentQuestionIndex === 0;
  };

  const isLastQuestion = () => {
    const section = getCurrentSection();
    if (!section) return false;

    return currentQuestionIndex === section.questions.length - 1;
  };

  const isLastSection = () => {
    return currentSectionIndex === assessmentSections.length - 1;
  };

  const isAssessmentComplete = () => {
    return isLastSection() && isLastQuestion();
  };

  const getCareerMatches = useCallback(() => {
    const results = calculateResults();
    return calculateCareerMatches(results);
  }, [calculateResults]);

  const getTopTraitsImpl = useCallback(() => {
    const results = calculateResults();
    return getTopTraits(results, 3);
  }, [calculateResults]);

  const getTotalCareerCountImpl = useCallback(() => {
    return getTotalCareerCount();
  }, []);

  const getCareerCategories = () => {
    return careerCategories;
  };

  const contextValue: AssessmentContextType = React.useMemo(() => ({
    currentSectionIndex,
    currentQuestionIndex,
    answers,
    setAnswers,
    nextQuestion,
    prevQuestion,
    goToNextSection,
    goToResults,
    goToStart,
    calculateResults,
    getCareerMatches,
    getTopTraits: getTopTraitsImpl,
    getTotalCareerCount: getTotalCareerCountImpl,
    getCurrentQuestion,
    getCurrentSection,
    getSectionProgress,
    getTotalProgress,
    isFirstQuestion,
    isLastQuestion,
    isLastSection,
    isAssessmentComplete,
    currentView,
    setCurrentView,
    getCareerCategories,
    studentName,
    setStudentName,
  }), [
    currentSectionIndex,
    currentQuestionIndex,
    answers,
    nextQuestion,
    prevQuestion,
    goToNextSection,
    goToResults,
    goToStart,
    calculateResults,
    getCareerMatches,
    getTopTraitsImpl,
    getTotalCareerCountImpl,
    getCurrentQuestion,
    getCurrentSection,
    getSectionProgress,
    getTotalProgress,
    isFirstQuestion,
    isLastQuestion,
    isLastSection,
    isAssessmentComplete,
    currentView,
    setCurrentView,
    getCareerCategories,
    studentName,
    setStudentName,
  ]);

  return (
    <AssessmentContext.Provider value={contextValue}>
      {children}
    </AssessmentContext.Provider>
  );
};
