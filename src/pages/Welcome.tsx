import React from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useAssessment } from "@/context/AssessmentContext";
import { ArrowRight, Sparkles, Map, Compass, Lightbulb, Star, TrendingUp, Rocket, Library } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

const Welcome = () => {
  const { setCurrentView, studentName, setStudentName } = useAssessment();
  const navigate = useNavigate();

  const handleStartAssessment = () => {
    if (studentName.trim()) {
      setCurrentView("assessment");
      navigate("/assessment");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-app-purple/10 via-white to-app-blue/20 py-8">
      <div className="container mx-auto px-4 max-w-6xl">
        <header className="flex justify-between items-center mb-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="flex items-center gap-2"
          >
            <Rocket className="h-8 w-8 text-app-purple" />
            <h1 className="text-2xl font-bold text-gray-800">Future Skills School</h1>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="flex items-center gap-4"
          >
            <Link to="/career-library" className="text-sm text-gray-600 hover:text-app-purple">
              Career Library
            </Link>
            <Link to="/counselor-guide" className="text-sm text-gray-600 hover:text-app-purple">
              Counselor Guide
            </Link>
          </motion.div>
        </header>

        <div className="text-center space-y-6 mt-12">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.8 }}
            className="flex flex-col items-center"
          >
            <div className="relative">
              <div className="bg-gradient-to-br from-app-purple/80 to-app-purple-dark p-6 rounded-full">
                <Compass size={90} className="text-white" />
              </div>
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 1, duration: 0.4 }}
                className="absolute -top-3 -right-3 bg-app-yellow rounded-full p-2"
              >
                <Star size={24} className="text-amber-600" />
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.7 }}
              className="mt-8"
            >
              <h1 className="text-5xl font-bold bg-gradient-to-br from-app-purple-dark via-app-purple to-blue-500 bg-clip-text text-transparent">
                Future Focus
              </h1>
              <p className="text-xl text-gray-600 mt-4 max-w-2xl mx-auto">
                Discover your perfect career path with our AI-powered assessment that matches your unique personality traits to high-income, future-ready careers
              </p>
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.8 }}
            className="grid md:grid-cols-4 gap-6 my-12"
          >
            <motion.div
              whileHover={{ y: -5, boxShadow: "0 10px 25px -5px rgba(155, 135, 245, 0.3)" }}
              transition={{ duration: 0.2 }}
              className="bg-app-purple-light p-6 rounded-2xl shadow-sm"
            >
              <div className="flex justify-center mb-4">
                <Map className="text-app-purple h-10 w-10" />
              </div>
              <h3 className="font-bold text-gray-800 mb-2">Personalized Journey</h3>
              <p className="text-gray-600">
                Questions tailored to your unique personality and work style
              </p>
            </motion.div>

            <motion.div
              whileHover={{ y: -5, boxShadow: "0 10px 25px -5px rgba(146, 210, 138, 0.3)" }}
              transition={{ duration: 0.2 }}
              className="bg-app-green p-6 rounded-2xl shadow-sm"
            >
              <div className="flex justify-center mb-4">
                <TrendingUp className="text-emerald-600 h-10 w-10" />
              </div>
              <h3 className="font-bold text-gray-800 mb-2">Future-Ready Careers</h3>
              <p className="text-gray-600">
                Discover high-income paths aligned with emerging opportunities
              </p>
            </motion.div>

            <motion.div
              whileHover={{ y: -5, boxShadow: "0 10px 25px -5px rgba(125, 166, 220, 0.3)" }}
              transition={{ duration: 0.2 }}
              className="bg-app-blue p-6 rounded-2xl shadow-sm"
            >
              <div className="flex justify-center mb-4">
                <Sparkles className="text-blue-500 h-10 w-10" />
              </div>
              <h3 className="font-bold text-gray-800 mb-2">Discover Talents</h3>
              <p className="text-gray-600">
                Uncover your hidden strengths and natural abilities
              </p>
            </motion.div>

            <motion.div
              whileHover={{ y: -5, boxShadow: "0 10px 25px -5px rgba(250, 204, 135, 0.3)" }}
              transition={{ duration: 0.2 }}
              className="bg-app-yellow p-6 rounded-2xl shadow-sm"
            >
              <div className="flex justify-center mb-4">
                <Lightbulb className="text-amber-500 h-10 w-10" />
              </div>
              <h3 className="font-bold text-gray-800 mb-2">Advanced AI Matching</h3>
              <p className="text-gray-600">
                Sophisticated algorithm that delivers personalized, accurate recommendations
              </p>
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1, duration: 0.6 }}
            className="max-w-2xl mx-auto"
          >
            <div className="bg-white p-8 rounded-2xl shadow-md mb-8 text-left border border-app-purple/20">
              <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                <Sparkles className="text-app-purple h-6 w-6" />
                Let's get started!
              </h2>

              <div className="space-y-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-semibold text-gray-700 mb-2">
                    Enter your full name
                  </label>
                  <input
                    type="text"
                    id="name"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="e.g. John Doe"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-app-purple focus:ring-2 focus:ring-app-purple/20 transition-all outline-none text-lg"
                  />
                </div>

                <div className="space-y-4 pt-4 border-t border-gray-100">
                  <h3 className="font-bold text-gray-800 flex items-center gap-2">
                    <Map className="text-app-purple h-5 w-5" />
                    Assessment Structure
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-app-purple/5 p-4 rounded-xl border border-app-purple/10">
                      <div className="font-bold text-app-purple">Section 1</div>
                      <div className="text-sm font-semibold text-gray-800">Mind Map</div>
                      <div className="text-xs text-gray-500">13 Questions</div>
                    </div>
                    <div className="bg-app-purple/5 p-4 rounded-xl border border-app-purple/10">
                      <div className="font-bold text-app-purple">Section 2</div>
                      <div className="text-sm font-semibold text-gray-800">Interest Finder</div>
                      <div className="text-xs text-gray-500">16 Questions</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-app-yellow/40 to-app-orange/40 p-5 rounded-xl shadow-sm mb-10">
              <p className="text-gray-700">
                <span className="font-bold">Quick Tip:</span> Answer honestly about what you like and how you are, not what you think others want to hear.
              </p>
            </div>

            <Button
              onClick={handleStartAssessment}
              disabled={!studentName.trim()}
              className={`${!studentName.trim() ? 'opacity-50 cursor-not-allowed bg-gray-400' : 'bg-gradient-to-r from-app-purple to-app-purple-dark hover:from-app-purple-dark hover:to-app-purple'} text-white px-8 py-7 text-xl rounded-full shadow-lg hover:shadow-xl transition-all group w-full sm:w-auto`}
            >
              Start Your Assessment
              <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>

            <div className="mt-6 flex justify-center gap-4 items-center">
              <Link to="/career-library" className="text-sm text-app-purple hover:underline flex items-center gap-1">
                <Library className="h-4 w-4" />
                Browse Career Library
              </Link>
              <span className="text-sm text-gray-500">
                Join over 10,000 students who've found their direction
              </span>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Welcome;
