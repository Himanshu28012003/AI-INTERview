import { useState, useEffect, useRef } from 'react';

export const useVoiceAssistant = () => {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState(null);
  
  const recognitionRef = useRef(null);
  const synthesisRef = useRef(null);

  useEffect(() => {
    // SPEECH RECOGNITION COMMENTED OUT - USING TEXT INPUT ONLY
    // if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
    //   const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    //   recognitionRef.current = new SpeechRecognition();
    //   recognitionRef.current.continuous = true;
    //   recognitionRef.current.interimResults = true;
    //   recognitionRef.current.lang = 'en-US';

    //   recognitionRef.current.onresult = (event) => {
    //     let interimTranscript = '';
    //     let finalTranscript = '';

    //     for (let i = event.resultIndex; i < event.results.length; i++) {
    //       const transcript = event.results[i][0].transcript;
    //       if (event.results[i].isFinal) {
    //         finalTranscript += transcript + ' ';
    //       } else {
    //         interimTranscript += transcript;
    //       }
    //     }

    //     setTranscript(finalTranscript + interimTranscript);
    //   };

    //   recognitionRef.current.onerror = (event) => {
    //     console.error('Speech recognition error:', event.error);
    //     setError(event.error);
    //     setIsListening(false);
    //   };

    //   recognitionRef.current.onend = () => {
    //     setIsListening(false);
    //   };
    // } else {
    //   setError('Speech recognition not supported in this browser');
    // }

    // SPEECH SYNTHESIS COMMENTED OUT - USING TEXT INPUT ONLY
    // if ('speechSynthesis' in window) {
    //   synthesisRef.current = window.speechSynthesis;
    // } else {
    //   setError('Speech synthesis not supported in this browser');
    // }

    return () => {
      // if (recognitionRef.current) {
      //   recognitionRef.current.stop();
      // }
      // if (synthesisRef.current) {
      //   synthesisRef.current.cancel();
      // }
    };
  }, []);

  const startListening = () => {
    // COMMENTED OUT - TEXT INPUT ONLY
    // if (recognitionRef.current && !isListening) {
    //   setTranscript('');
    //   setError(null);
    //   try {
    //     recognitionRef.current.start();
    //     setIsListening(true);
    //   } catch (err) {
    //     console.error('Error starting recognition:', err);
    //     setError('Failed to start voice recognition');
    //   }
    // }
  };

  const stopListening = () => {
    // COMMENTED OUT - TEXT INPUT ONLY
    // if (recognitionRef.current && isListening) {
    //   recognitionRef.current.stop();
    //   setIsListening(false);
    // }
  };

  const speak = (text, onEnd) => {
    // COMMENTED OUT - TEXT INPUT ONLY
    // if (synthesisRef.current) {
    //   synthesisRef.current.cancel();
      
    //   const utterance = new SpeechSynthesisUtterance(text);
    //   utterance.lang = 'en-US';
    //   utterance.rate = 0.9;
    //   utterance.pitch = 1;
    //   utterance.volume = 1;

    //   utterance.onstart = () => {
    //     setIsSpeaking(true);
    //   };

    //   utterance.onend = () => {
    //     setIsSpeaking(false);
    //     if (onEnd) onEnd();
    //   };

    //   utterance.onerror = (event) => {
    //     console.error('Speech synthesis error:', event);
    //     setIsSpeaking(false);
    //     setError('Failed to speak text');
    //   };

    //   synthesisRef.current.speak(utterance);
    // }
  };

  const stopSpeaking = () => {
    // COMMENTED OUT - TEXT INPUT ONLY
    // if (synthesisRef.current) {
    //   synthesisRef.current.cancel();
    //   setIsSpeaking(false);
    // }
  };

  const clearTranscript = () => {
    setTranscript('');
  };

  return {
    isListening,
    isSpeaking,
    transcript,
    error,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
    clearTranscript,
    isSupported: true, // TEXT INPUT ALWAYS SUPPORTED
  };
};

