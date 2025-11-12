import React, { useState, useEffect } from 'react';
import './index.css'; // Assuming global styles / Tailwind entry point

// Placeholder for Flashcard component, to be created in a separate file
const Flashcard = ({ wordData, isFlipped, onFlip, onSpeak }) => {
  if (!wordData) {
    return <div className="text-center p-4">Loading word...</div>;
  }

  return (
    <div 
      className={`w-full max-w-md mx-auto h-64 sm:h-80 border-2 rounded-lg shadow-lg flex flex-col justify-center items-center p-6 transition-transform duration-700 transform-style-preserve-3d relative`}
    >
      {/* Card Content - Front and Back */}
      <div 
        className={`absolute w-full h-full backface-hidden flex flex-col justify-center items-center cursor-pointer ${isFlipped ? 'opacity-0' : 'opacity-100'}`}
        onClick={onFlip}
      >
        <h3 className="text-2xl sm:text-3xl font-bold text-blue-700">{wordData.word}</h3>
      </div>
      <div 
        className={`absolute w-full h-full backface-hidden rotate-y-180 flex flex-col justify-center items-center text-center p-4 overflow-auto cursor-pointer ${isFlipped ? 'opacity-100' : 'opacity-0'}`}
        onClick={onFlip}
      >
        <p className="text-sm sm:text-base mb-2 text-gray-700">
          <strong>Definition:</strong> {wordData.definition}
        </p>
        <p className="text-sm sm:text-base text-purple-700">
          <strong>Transcription:</strong> {wordData.transcription}
        </p>
      </div>
      
      {/* Speaker Button - Positioned at bottom right */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onSpeak(wordData.word);
        }}
        className="absolute bottom-4 right-4 p-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-full shadow-md transition-colors duration-150 z-20"
        title="Speak the word"
        aria-label="Speak the word"
      >
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
          <path d="M9 4a1 1 0 012 0v5a1 1 0 11-2 0V4zm0 10a1 1 0 011 1v2a1 1 0 11-2 0v-2a1 1 0 011-1zm4-3a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      </button>
    </div>
  );
};

function App() {
  const [vocabulary, setVocabulary] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch('/toeic_vocabulary_data.json') // Assuming the JSON is in the public folder
      .then(response => {
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
      })
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
            // Filter out entries with missing essential data if any slipped through processing
            const validData = data.filter(item => item.word && item.definition && item.transcription);
            if (validData.length === 0) {
                throw new Error("No valid vocabulary data found after filtering.");
            }
            setVocabulary(validData);
        } else {
            throw new Error("Vocabulary data is empty or not in expected format.");
        }
        setIsLoading(false);
      })
      .catch(err => {
        console.error("Failed to load vocabulary data:", err);
        setError(err.message);
        setIsLoading(false);
      });
  }, []);

  const handleNext = () => {
    setIsFlipped(false); // Reset flip state on new card
    setCurrentIndex((prevIndex) => (prevIndex + 1) % vocabulary.length);
  };

  const handlePrevious = () => {
    setIsFlipped(false);
    setCurrentIndex((prevIndex) => (prevIndex - 1 + vocabulary.length) % vocabulary.length);
  };

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };
  
  const handleShuffle = () => {
    if (vocabulary.length > 0) {
        const shuffledVocabulary = [...vocabulary].sort(() => Math.random() - 0.5);
        setVocabulary(shuffledVocabulary);
        setCurrentIndex(0);
        setIsFlipped(false);
        console.log("Vocabulary shuffled.");
    }
  };

  const handleSpeak = (word) => {
    // Check if the browser supports Web Speech API
    const SpeechSynthesisUtterance = window.SpeechSynthesisUtterance || window.webkitSpeechSynthesisUtterance;
    const speechSynthesis = window.speechSynthesis || window.webkitSpeechSynthesis;
    
    if (!SpeechSynthesisUtterance || !speechSynthesis) {
      alert('Text-to-Speech is not supported in your browser.');
      return;
    }

    // Cancel any ongoing speech
    speechSynthesis.cancel();

    // Create a new utterance
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.rate = 0.9; // Slightly slower speech rate for clarity
    utterance.pitch = 1;
    utterance.volume = 1;

    // Speak the word
    speechSynthesis.speak(utterance);
  };

  if (isLoading) {
    return <div className="min-h-screen flex justify-center items-center text-xl">Loading vocabulary...</div>;
  }

  if (error) {
    return <div className="min-h-screen flex flex-col justify-center items-center text-red-500 p-4">
        <h2 className="text-2xl mb-4">Error loading vocabulary data</h2>
        <p>{error}</p>
        <p>Please ensure 'toeic_vocabulary_data.json' is in the 'public' folder of the React app and is correctly formatted.</p>
    </div>;
  }

  if (vocabulary.length === 0) {
    return <div className="min-h-screen flex justify-center items-center text-xl">No vocabulary data available.</div>;
  }

  const currentWordData = vocabulary[currentIndex];

  return (
    <div className="min-h-screen bg-gray-100 text-gray-800 font-sans flex flex-col items-center justify-center p-4">
      <header className="my-6 sm:my-8">
        <h1 className="text-3xl sm:text-4xl font-bold text-center text-blue-600">TOEIC Vocabulary Flashcards</h1>
      </header>
      
      <main className="w-full max-w-xl flex flex-col items-center">
        <div className="mb-6 sm:mb-8 w-full perspective-1000">
          {currentWordData ? (
            <Flashcard 
              wordData={currentWordData} 
              isFlipped={isFlipped} 
              onFlip={handleFlip}
              onSpeak={handleSpeak}
            />
          ) : (
            <div className="text-center p-4">No word to display.</div>
          )}
        </div>

        {/* Apply z-index fix to the button container */}
        <div className="flex justify-around w-full max-w-xs sm:max-w-sm mb-4 relative z-10">
          <button 
            onClick={handlePrevious} 
            disabled={vocabulary.length <= 1}
            className="px-4 py-2 sm:px-6 sm:py-3 bg-blue-500 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-md disabled:opacity-50 transition-colors duration-150"
          >
            Previous
          </button>
          <button 
            onClick={handleNext} 
            disabled={vocabulary.length <= 1}
            className="px-4 py-2 sm:px-6 sm:py-3 bg-blue-500 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-md disabled:opacity-50 transition-colors duration-150"
          >
            Next
          </button>
        </div>
        <button 
            onClick={handleShuffle} 
            disabled={vocabulary.length <= 1}
            className="px-4 py-2 sm:px-6 sm:py-3 bg-green-500 hover:bg-green-700 text-white font-semibold rounded-lg shadow-md disabled:opacity-50 transition-colors duration-150 mb-8 relative z-10"
          >
            Shuffle Deck
        </button>
        
        <p className="text-sm text-gray-600">
          Card {currentIndex + 1} of {vocabulary.length}
        </p>
      </main>

      <footer className="text-center mt-auto py-4">
        <p className="text-xs text-gray-500">&copy; {new Date().getFullYear()} Manus AI Learning Tools</p>
      </footer>
    </div>
  );
}

export default App;
