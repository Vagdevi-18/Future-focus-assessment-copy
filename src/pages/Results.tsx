import React, { useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAssessment } from "@/context/AssessmentContext";
import AssessmentLayout from "@/components/AssessmentLayout";
import { traitDescriptions, traitDescriptionsHindi, generalCareerAdvice, hindiTranslations } from "@/data/assessmentData";
import { bengaliTranslations } from "@/data/bengaliTranslations";
import { improvementTips } from "@/data/improvementTips";
import { getTraitCareers } from "@/data/traitCareers";
import {
  BarChart,
  Users,
  Briefcase,
  DownloadCloud,
  RefreshCw,
  LightbulbIcon,
  BookOpen,
  Library,
  AlertCircle
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { PremiumBadge } from "@/components/PremiumBadge";
import { getCareerBadgeType } from "@/utils/careerBadges";

// Translation hook to get the current language
const useTranslation = () => {
  // Get the language directly from localStorage
  const savedLanguage = localStorage.getItem("language");

  // Default to English if no language is saved
  let language = savedLanguage || 'en';

  return {
    language,
  };
};

interface ImprovementTip {
  title: string;
  steps: string[];
}

const LOW_SCORE_THRESHOLD = 3.0;

const Results = () => {
  const {
    calculateResults,
    getTopTraits,
    goToStart,
    setCurrentView,
    studentName
  } = useAssessment();

  const navigate = useNavigate();
  const { language } = useTranslation();

  // Memoize results to prevent unnecessary recalculations with error handling
  const results = React.useMemo(() => {
    try {
      return calculateResults();
    } catch (e) {
      console.error("Error calculating results:", e);
      return {};
    }
  }, [calculateResults]);

  const topTraits = React.useMemo(() => {
    try {
      return getTopTraits();
    } catch (e) {
      console.error("Error getting top traits:", e);
      return [];
    }
  }, [getTopTraits]);

  // Memoize low scoring traits
  const lowScoringTraits = React.useMemo(() =>
    Object.entries(results)
      .filter(([_, score]) => (score as number) < LOW_SCORE_THRESHOLD)
      .map(([trait]) => trait),
    [results]
  );

  // Memoized improvement tips getter
  const getImprovementTips = React.useCallback((trait: string): ImprovementTip => {
    try {
      const lang = language as keyof typeof improvementTips;
      // @ts-ignore - indexing issue with flexible language keys
      const tips = improvementTips[lang]?.[trait] || improvementTips.en[trait];

      if (!tips) {
        console.warn(`No improvement tips found for trait: ${trait} in language: ${language}`);
        return {
          title: language === 'hi'
            ? `${trait} में सुधार करें`
            : language === 'bn'
              ? `${trait} উন্নত করুন`
              : `Improve Your ${trait}`,
          steps: [
            language === 'hi'
              ? 'सुधार के लिए सुझाव उपलब्ध नहीं हैं'
              : language === 'bn'
                ? 'উন্নতির জন্য পরামর্শ পাওয়া যায়নি'
                : 'No improvement suggestions available'
          ]
        };
      }

      return tips;
    } catch (error) {
      console.error('Error getting improvement tips:', error);
      return {
        title: 'Error',
        steps: ['Unable to load improvement tips']
      };
    }
  }, [language]);

  // Memoized function to check if a score is low
  const isLowScore = React.useCallback((score: number) => score < LOW_SCORE_THRESHOLD, []);

  // Persist results in localStorage to handle page refreshes
  useEffect(() => {
    try {
      localStorage.setItem("currentView", "results");
    } catch (error) {
      console.error('Error saving to localStorage:', error);
    }
  }, []);

  // Memoize translated content
  const translatedContent = React.useMemo(() => ({
    resultsTitle: language === 'hi'
      ? `${studentName ? studentName + ', ' : ''}आपके फ्यूचर स्किल्स स्कूल के परिणाम!`
      : language === 'bn'
        ? `${studentName ? studentName + ', ' : ''}আপনার ফিউচার স্কিলস স্কুল ফলাফল!`
        : `${studentName ? studentName + ', ' : ''}Your Future Skills School Results!`,

    resultsDescription: language === 'hi'
      ? 'आपके उत्तरों के आधार पर, हमने आपके शीर्ष लक्षणों और कैरियर मैचों की पहचान की है'
      : language === 'bn'
        ? 'আপনার উত্তরের উপর ভিত্তি করে, আমরা আপনার শীর্ষ বৈশিষ্ট্য এবং কর্মজীবনের মিল চিহ্নিত করেছি'
        : 'Based on your answers, we\'ve identified your top traits and career matches',

    counselorGuide: language === 'hi'
      ? 'कैरियर काउंसलर गाइड'
      : language === 'bn'
        ? 'ক্যারিয়ার কাউন্সেলর গাইড'
        : 'Career Counselor Guide',

    careerLibrary: 'Career Library', // Intentionally kept in English

    areasForImprovement: language === 'hi'
      ? 'सुधार के लिए क्षेत्र'
      : language === 'bn'
        ? 'উন্নতির জন্য ক্ষেত্রসমূহ'
        : 'Areas for Improvement',

    improvementAreasDesc: language === 'hi'
      ? `आपके पास ${lowScoringTraits.length} क्षेत्र हैं जहां स्कोर 3.0 से कम है। इन क्षेत्रों में सुधार पर ध्यान दें:`
      : language === 'bn'
        ? `আপনার ${lowScoringTraits.length} টি ক্ষেত্র রয়েছে যেখানে স্কোর 3.0 এর নিচে। এই ক্ষেত্রগুলিতে উন্নতিতে মনোযোগ দিন:`
        : `You have ${lowScoringTraits.length} areas with scores below 3.0. Focus on improving these areas:`,

    needsImprovement: language === 'hi'
      ? 'सुधार की आवश्यकता'
      : language === 'bn'
        ? 'উন্নতির প্রয়োজন'
        : 'Needs Improvement'
  }), [language, lowScoringTraits.length]);

  if (!results || Object.keys(results).length === 0) {
    return (
      <AssessmentLayout>
        <div className="text-center p-8">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Results Not Found</h2>
          <p className="mb-6">We couldn't find your assessment results. You may have refreshed the page or the assessment was not completed.</p>
          <Button onClick={() => {
            goToStart();
            navigate('/assessment');
          }}>
            Restart Assessment
          </Button>
        </div>
      </AssessmentLayout>
    );
  }

  return (
    <AssessmentLayout>
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            {translatedContent.resultsTitle}
          </h2>
          <p className="text-gray-600 mb-2">
            {translatedContent.resultsDescription}
          </p>
          <div className="flex justify-center gap-4 text-sm">
            <Link to="/counselor-guide" className="inline-flex items-center gap-1 hover:underline text-app-purple">
              <BookOpen className="h-3.5 w-3.5" />
              {translatedContent.counselorGuide}
            </Link>
            <Link to="/career-library" className="inline-flex items-center gap-1 hover:underline text-app-purple">
              <Library className="h-3.5 w-3.5" />
              {translatedContent.careerLibrary}
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-red-50 border border-red-200 rounded-lg p-4 text-left mb-6"
        >
          <div className="flex items-start">
            <div className="flex-shrink-0">
              <AlertCircle className="h-5 w-5 text-red-500 mt-0.5" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">
                {translatedContent.areasForImprovement}
              </h3>
              <div className="mt-2 text-sm text-red-700">
                <p className="mb-2">
                  {translatedContent.improvementAreasDesc}
                </p>
                <ul className="list-disc pl-5 space-y-1">
                  {lowScoringTraits.map((trait) => (
                    <li key={trait}>
                      {language === 'hi'
                        ? hindiTranslations.traitNames[trait as keyof typeof hindiTranslations.traitNames] || trait
                        : language === 'bn'
                          ? bengaliTranslations.traitNames[trait as keyof typeof bengaliTranslations.traitNames] || trait
                          : trait}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </motion.div>

        <Tabs defaultValue="traits">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="traits" className="flex items-center gap-1">
              <Users className="w-4 h-4" />
              <span className="hidden sm:inline">
                {/* Conditionally render tab title based on language */}
                {language === 'hi'
                  ? 'आपकी विशेषताएँ'
                  : language === 'bn'
                    ? bengaliTranslations.results.yourTraits
                    : 'Your Traits'}
              </span>
            </TabsTrigger>
            <TabsTrigger value="advice" className="flex items-center gap-1">
              <LightbulbIcon className="w-4 h-4" />
              <span className="hidden sm:inline">
                Career Advice {/* Always English */}
              </span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="traits" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              {topTraits.map((trait, index) => (
                <motion.div
                  key={trait}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1, duration: 0.5 }}
                  className="bg-gradient-to-br from-app-purple-light to-white p-5 rounded-xl shadow-sm"
                >
                  <h3 className="font-bold text-gray-800 mb-2">
                    {language === 'hi'
                      ? hindiTranslations.traitNames[trait as keyof typeof hindiTranslations.traitNames] || trait
                      : language === 'bn'
                        ? bengaliTranslations.traitNames[trait as keyof typeof bengaliTranslations.traitNames] || trait
                        : trait}
                  </h3>
                  <p className="text-sm text-gray-600">
                    {language === 'hi'
                      ? traitDescriptionsHindi[trait]
                      : language === 'bn'
                        ? bengaliTranslations.traitDescriptions && bengaliTranslations.traitDescriptions[trait as keyof typeof bengaliTranslations.traitDescriptions]
                          ? bengaliTranslations.traitDescriptions[trait as keyof typeof bengaliTranslations.traitDescriptions]
                          : traitDescriptions[trait]
                        : traitDescriptions[trait]}
                  </p>
                </motion.div>
              ))}
            </div>

            <div className="bg-gray-50 p-5 rounded-xl">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <BarChart className="text-app-purple-dark h-5 w-5" />
                {language === 'hi'
                  ? 'आपका लक्षण प्रोफाइल'
                  : language === 'bn'
                    ? bengaliTranslations.results.yourTraitProfile
                    : 'Your Trait Profile'}
              </h3>

              {Object.entries(results).map(([trait, scoreValue], index) => {
                const score = scoreValue as number;
                const lowScore = isLowScore(score);
                const tips = lowScore ? getImprovementTips(trait) : null;

                return (
                  <div
                    key={trait}
                    className={`mb-3 transition-all duration-300 ease-in-out ${lowScore
                      ? 'bg-red-50 p-3 rounded-lg border-l-4 border-red-300 animate-pulse-low'
                      : ''
                      }`}
                  >
                    <div className="flex justify-between items-center text-sm mb-1">
                      <span className={`flex items-center ${lowScore ? 'font-semibold text-red-800' : 'text-gray-700'}`}>
                        {language === 'hi'
                          ? hindiTranslations.traitNames[trait as keyof typeof hindiTranslations.traitNames] || trait
                          : language === 'bn'
                            ? bengaliTranslations.traitNames[trait as keyof typeof bengaliTranslations.traitNames] || trait
                            : trait}
                        {lowScore && (
                          <span className="ml-2 text-red-600 text-xs flex items-center bg-red-100 px-2 py-0.5 rounded-full">
                            <AlertCircle className="inline h-3 w-3 mr-1" />
                            {translatedContent.needsImprovement}
                          </span>
                        )}
                      </span>
                      <span className={`font-medium ${lowScore ? 'text-red-700' : 'text-gray-700'}`}>
                        {score.toFixed(1)}
                      </span>
                    </div>
                    <div className="h-2 bg-gray-200 rounded-full overflow-hidden mb-2">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(score / 5) * 100}%` }}
                        transition={{ delay: 0.3 + index * 0.05, duration: 0.5 }}
                        className={`h-full ${lowScore ? 'bg-red-400' : 'bg-app-purple'}`}
                      />
                    </div>

                    <div className="mt-3 pt-2 border-t border-gray-100 text-xs">
                      {score >= 3 ? (
                        <>
                          <p className="font-medium text-gray-800 mb-2 flex items-center">
                            <Briefcase className="h-3 w-3 mr-1.5 text-app-purple" />
                            {language === 'hi'
                              ? 'संभावित करियर विकल्प'
                              : language === 'bn'
                                ? 'সম্ভাব্য ক্যারিয়ার বিকল্প'
                                : 'Potential Career Options'}
                          </p>
                          <div className="space-y-2">
                            {getTraitCareers(trait as any).map((career, i) => {
                              const badgeType = getCareerBadgeType(career.title, career.aiResistance);

                              return (
                                <div key={i} className="p-3 bg-gray-50 rounded-md border border-gray-100 hover:shadow-sm transition-shadow">
                                  <div className="flex justify-between items-start">
                                    <p className="font-medium text-gray-800">{career.title}</p>
                                    {badgeType && (
                                      <PremiumBadge type={badgeType} />
                                    )}
                                  </div>
                                  <p className="text-gray-600 text-xs mt-1">{career.description}</p>
                                </div>
                              );
                            })}
                          </div>
                        </>
                      ) : tips ? (
                        <>
                          <p className="font-medium text-red-700 mb-1 flex items-center">
                            <LightbulbIcon className="h-3 w-3 mr-1.5" />
                            {tips.title}:
                          </p>
                          <ul className="list-disc pl-5 space-y-1.5 text-gray-700">
                            {tips.steps.map((step, i) => (
                              <li key={i} className="leading-tight flex items-start">
                                <span className="inline-block h-1 w-1 rounded-full bg-red-300 mt-2 mr-2 flex-shrink-0"></span>
                                <span>{step}</span>
                              </li>
                            ))}
                          </ul>
                        </>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="advice" className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="bg-gradient-to-br from-app-purple-light/30 to-white p-6 rounded-xl"
            >
              <h3 className="text-xl font-bold text-gray-800 mb-3">
                Building Your Future-Proof Career {/* Always English */}
              </h3>
              <p className="text-gray-700 mb-6">
                No matter which path you choose, these strategies will help you build a successful, high-income career that remains relevant and in-demand over time. {/* Always English */}
              </p>

              <div className="space-y-6">
                {generalCareerAdvice.map((advice, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 + index * 0.1, duration: 0.5 }}
                    className="bg-white p-4 rounded-lg shadow-sm"
                  >
                    <h4 className="font-semibold text-gray-800 mb-2">{advice.title}</h4>
                    <p className="text-gray-600 text-sm">{advice.description}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </TabsContent>
        </Tabs>

        <div className="flex flex-col md:flex-row gap-3 justify-center mt-8">
          <Button
            onClick={() => {
              goToStart(); // Reset the assessment state
              setCurrentView("assessment"); // Set the view to assessment
              navigate("/assessment"); // Navigate to the assessment page
            }}
            variant="outline"
            className="flex items-center gap-1"
          >
            <RefreshCw className="w-4 h-4" />
            Take Again {/* Always English */}
          </Button>

          <Button
            onClick={() => window.print()}
            className="bg-app-purple hover:bg-app-purple-dark flex items-center gap-1"
          >
            <DownloadCloud className="w-4 h-4" />
            Save Results {/* Always English */}
          </Button>

          <Button
            asChild
            variant="outline"
            className="flex items-center gap-1"
          >
            <Link to="/career-library">
              <Library className="w-4 h-4" />
              Career Library {/* Always English */}
            </Link>
          </Button>
        </div>
      </div>
    </AssessmentLayout>
  );
};

export default Results;
