import React, { useEffect, useRef, useState } from "react";
import { getText } from "./i18n";
import { fetchProductsFromAudio } from "./services/service";

const greetings = {
  fr: (name) => `Bonjour ${name}, je suis là pour vous aider. Comment puis-je vous aider aujourd'hui ?`,
  en: (name) => `Hello ${name}, I'm here to help you. How can I assist you today?`,
  ar: (name) => `مرحباً ${name}، أنا هنا لمساعدتك. كيف يمكنني مساعدتك اليوم؟`,
};

export default function VoiceScreen({ lang, user, onBack }) {
  const [listening, setListening] = useState(false);
  const [volume, setVolume] = useState(0.2);
  const [error, setError] = useState(null);
  const [transcript, setTranscript] = useState("");
  const [products, setProducts] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const dataArrayRef = useRef(null);
  const sourceRef = useRef(null);
  const rafRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const recognitionRef = useRef(null);
  const audioChunksRef = useRef([]);

  // Initialiser la reconnaissance vocale
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.lang = lang === 'fr' ? 'fr-FR' : lang === 'ar' ? 'ar-SA' : 'en-US';
      
      recognitionRef.current.onresult = (event) => {
        const transcript = Array.from(event.results)
          .map(result => result[0].transcript)
          .join('');
        setTranscript(transcript);
        console.log('Transcription :', transcript);
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Erreur de reconnaissance vocale:', event.error);
      };
    }
  }, [lang]);

  // Gérer l'enregistrement audio et la reconnaissance vocale
  useEffect(() => {
    if (!listening) return;
    
    let mounted = true;
    
    async function initializeRecording() {
      try {
        console.log("Initialisation de l'enregistrement...");
        
        // Initialiser l'audio context pour la visualisation
        audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        
        // Configuration pour la visualisation
        sourceRef.current = audioContextRef.current.createMediaStreamSource(stream);
        analyserRef.current = audioContextRef.current.createAnalyser();
        analyserRef.current.fftSize = 256;
        sourceRef.current.connect(analyserRef.current);
        dataArrayRef.current = new Uint8Array(analyserRef.current.frequencyBinCount);
        
        // Configuration pour l'enregistrement
        mediaRecorderRef.current = new MediaRecorder(stream, {
          mimeType: 'audio/webm;codecs=opus'
        });
        audioChunksRef.current = [];
        
        mediaRecorderRef.current.ondataavailable = (event) => {
          console.log("Chunk audio reçu:", event.data.size, "bytes");
          if (event.data.size > 0) {
            audioChunksRef.current.push(event.data);
          }
        };
        
        mediaRecorderRef.current.onstop = () => {
          console.log("Enregistrement arrêté, chunks collectés:", audioChunksRef.current.length);
          const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          console.log("Blob audio créé:", audioBlob.size, "bytes");
          setAudioBlob(audioBlob);
          handleAudioProcessing(audioBlob);
        };
        
        // Démarrer l'enregistrement avec des chunks toutes les 1 seconde
        mediaRecorderRef.current.start(1000);
        if (recognitionRef.current) {
          recognitionRef.current.start();
        }
        
        setError(null);
        console.log("Enregistrement démarré avec succès");
        
        // Fonction de visualisation
        function tick() {
          if (!mounted) return;
          analyserRef.current.getByteTimeDomainData(dataArrayRef.current);
          let sum = 0;
          for (let i = 0; i < dataArrayRef.current.length; i++) {
            let v = (dataArrayRef.current[i] - 128) / 128;
            sum += v * v;
          }
          const newVolume = Math.min(1, Math.sqrt(sum / dataArrayRef.current.length) * 3);
          setVolume(newVolume);
          rafRef.current = requestAnimationFrame(tick);
        }
        tick();
        
      } catch (err) {
        console.error("Microphone error:", err);
        setError(err.name === "NotAllowedError" ? "micPermissionError" : "micNotSupported");
        setListening(false);
      }
    }
    
    initializeRecording();
    
    return () => {
      mounted = false;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (audioContextRef.current) audioContextRef.current.close();
    };
  }, [listening]);

  // Fonction pour traiter l'audio enregistré
  const handleAudioProcessing = async (audioBlob) => {
    setIsProcessing(true);
    
    try {
      // Créer un nom de fichier unique
      const timestamp = Date.now();
      const audioFileName = `recording_${timestamp}.wav`;
      const audioPath = `/audio/${audioFileName}`;
      
      // Créer un lien de téléchargement pour sauvegarder le fichier
      const audioUrl = URL.createObjectURL(audioBlob);
      const link = document.createElement('a');
      link.href = audioUrl;
      link.download = audioFileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Afficher les informations de l'audio dans la console
      console.log("Audio enregistré:", {
        size: audioBlob.size,
        type: audioBlob.type,
        fileName: audioFileName,
        path: audioPath,
        url: audioUrl
      });
      
      // Simuler la sauvegarde sur le serveur
      console.log("Fichier audio sauvegardé:", audioPath);
      
      // Appeler le service
      const products = await fetchProductsFromAudio(audioPath);
      setProducts(products);
      
    } catch (error) {
      console.error("Erreur lors du traitement audio:", error);
      setError("processingError");
    } finally {
      setIsProcessing(false);
    }
  };

  // Fonction pour démarrer l'enregistrement
  const startRecording = () => {
    console.log("=== DÉMARRAGE DE L'ENREGISTREMENT ===");
    console.log("État listening avant:", listening);
    
    // Réinitialiser les états
    setTranscript("");
    setProducts([]);
    setAudioBlob(null);
    setError(null);
    
    // Mettre à jour l'état listening
    setListening(true);
    
    console.log("État listening après mise à jour:", true);
  };

  // Fonction pour arrêter l'enregistrement
  const stopRecording = () => {
    console.log("=== ARRÊT DE L'ENREGISTREMENT ===");
    console.log("État listening avant:", listening);
    
    // Arrêter l'enregistrement audio
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      console.log("Arrêt du MediaRecorder...");
      mediaRecorderRef.current.stop();
    }
    
    // Arrêter la reconnaissance vocale
    if (recognitionRef.current) {
      console.log("Arrêt de la reconnaissance vocale...");
      recognitionRef.current.stop();
    }
    
    // Mettre à jour l'état listening
    setListening(false);
    
    console.log("État listening après mise à jour:", false);
  };

  const greeting = greetings[lang] ? greetings[lang](user.name) : greetings.en(user.name);
  const circleSize = 260 + volume * 80;
  const pulseSize = listening ? circleSize + 20 : circleSize;

  return (
    <div style={{ 
      minHeight: "100vh", 
      display: "flex", 
      flexDirection: "column", 
      alignItems: "center", 
      justifyContent: "center", 
      background: "#fff",
      position: "relative"
    }}>
      <button 
        onClick={onBack} 
        style={{ 
          position: "absolute", 
          left: 16, 
          top: 16, 
          background: "none", 
          border: "none", 
          fontSize: 24, 
          cursor: "pointer",
          color: "#666",
          transition: "color 0.2s"
        }}
        onMouseEnter={(e) => e.target.style.color = "#e74c3c"}
        onMouseLeave={(e) => e.target.style.color = "#666"}
      >
        &larr;
      </button>

      <div style={{ 
        flex: 1, 
        display: "flex", 
        alignItems: "center", 
        justifyContent: "center", 
        width: "100%",
        position: "relative"
      }}>
        {/* Pulse effect when listening */}
        {listening && (
          <div
            style={{
              position: "absolute",
              width: pulseSize,
              height: pulseSize,
              borderRadius: "50%",
              background: "rgba(231, 76, 60, 0.1)",
              animation: "pulse 1.5s ease-in-out infinite alternate",
            }}
          />
        )}
        
        {/* Main circle */}
        <div
          style={{
            width: circleSize,
            height: circleSize,
            borderRadius: "50%",
            background: listening 
              ? `radial-gradient(circle at 30% 30%, #fff 0%, #e74c3c ${50 + volume * 30}%, #c0392b 100%)`
              : "radial-gradient(circle at 30% 30%, #fff 0%, #e74c3c 100%)",
            boxShadow: listening 
              ? `0 8px 32px rgba(231, 76, 60, ${0.3 + volume * 0.4})`
              : "0 4px 32px #e74c3c33",
            transition: "width 0.1s, height 0.1s, box-shadow 0.1s",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
            zIndex: 1
          }}
        />
      </div>

      {/* Error message */}
      {error && (
        <div style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          background: "#fff",
          padding: "16px 24px",
          borderRadius: 8,
          border: "1px solid #e74c3c",
          color: "#e74c3c",
          fontSize: 14,
          textAlign: "center",
          zIndex: 10
        }}>
          {getText(lang, error)}
        </div>
      )}

      {/* Greeting message */}
      <div style={{ 
        width: "100%", 
        textAlign: lang === "ar" ? "right" : "center", 
        direction: lang === "ar" ? "rtl" : "ltr", 
        padding: "24px", 
        fontSize: 18, 
        fontWeight: 400,
        maxWidth: "600px"
      }}>
        {greeting}
      </div>

      {/* Microphone button */}
      <button
        onClick={() => {
          console.log("=== BOUTON CLIQUÉ ===");
          console.log("État actuel listening:", listening);
          console.log("État actuel isProcessing:", isProcessing);
          
          if (isProcessing) {
            console.log("Traitement en cours, bouton désactivé");
            return;
          }
          
          try {
            if (listening) {
              console.log("Arrêt de l'enregistrement...");
              stopRecording();
            } else {
              console.log("Démarrage de l'enregistrement...");
              startRecording();
            }
          } catch (error) {
            console.error("Erreur lors du clic sur le bouton:", error);
            setError("buttonError");
          }
        }}
        style={{
          background: listening ? "#e74c3c" : "#fff",
          border: "4px solid #e74c3c",
          color: listening ? "#fff" : "#e74c3c",
          borderRadius: "50%",
          width: 64,
          height: 64,
          fontSize: 28,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          margin: "0 auto 32px auto",
          boxShadow: listening 
            ? "0 4px 16px rgba(231, 76, 60, 0.4)"
            : "0 2px 8px rgba(231, 76, 60, 0.2)",
          cursor: isProcessing ? "not-allowed" : "pointer",
          transition: "all 0.2s",
          position: "relative",
          opacity: isProcessing ? 0.6 : 1
        }}
        onMouseEnter={(e) => {
          if (!listening && !isProcessing) {
            e.target.style.transform = "scale(1.1)";
            e.target.style.boxShadow = "0 4px 16px rgba(231, 76, 60, 0.3)";
          }
        }}
        onMouseLeave={(e) => {
          if (!listening && !isProcessing) {
            e.target.style.transform = "scale(1)";
            e.target.style.boxShadow = "0 2px 8px rgba(231, 76, 60, 0.2)";
          }
        }}
        aria-label={listening ? getText(lang, "stopListening") : getText(lang, "microphone")}
        disabled={isProcessing}
      >
        <span role="img" aria-label={listening ? "stop" : "microphone"}>
          {listening ? "⏹️" : "🎤"}
        </span>
      </button>

      {/* Debug info */}
      <div style={{
        textAlign: "center",
        fontSize: 10,
        color: "#999",
        marginBottom: "8px"
      }}>
        Debug: listening={listening.toString()}, processing={isProcessing.toString()}
      </div>

      {/* Status text */}
      <div style={{
        textAlign: "center",
        fontSize: 14,
        color: "#666",
        marginBottom: "16px"
      }}>
        {isProcessing ? getText(lang, "processing") : 
         listening ? getText(lang, "listening") : getText(lang, "notListening")}
      </div>

      {/* Transcription */}
      {transcript && (
        <div style={{
          width: "100%",
          maxWidth: "600px",
          margin: "16px auto",
          padding: "16px",
          background: "#f8f9fa",
          borderRadius: 8,
          border: "1px solid #e9ecef"
        }}>
          <h3 style={{ margin: "0 0 8px 0", fontSize: 16, color: "#495057" }}>
            {getText(lang, "transcription")}:
          </h3>
          <p style={{ margin: 0, fontSize: 14, color: "#6c757d" }}>
            {transcript}
          </p>
        </div>
      )}

      {/* Audio recording info */}
      {audioBlob && (
        <div style={{
          width: "100%",
          maxWidth: "600px",
          margin: "16px auto",
          padding: "16px",
          background: "#e8f5e8",
          borderRadius: 8,
          border: "1px solid #28a745"
        }}>
          <h3 style={{ margin: "0 0 8px 0", fontSize: 16, color: "#155724" }}>
            ✅ Audio enregistré avec succès
          </h3>
          <div style={{ fontSize: 12, color: "#155724" }}>
            <p style={{ margin: "4px 0" }}>
              <strong>Taille:</strong> {(audioBlob.size / 1024).toFixed(2)} KB
            </p>
            <p style={{ margin: "4px 0" }}>
              <strong>Type:</strong> {audioBlob.type}
            </p>
            <p style={{ margin: "4px 0" }}>
              <strong>Fichier téléchargé:</strong> recording_{Date.now()}.webm
            </p>
          </div>
        </div>
      )}

      {/* Products display */}
      {products.length > 0 && (
        <div style={{
          width: "100%",
          maxWidth: "800px",
          margin: "16px auto",
          padding: "16px"
        }}>
          <h3 style={{ 
            textAlign: "center", 
            margin: "0 0 16px 0", 
            fontSize: 18, 
            color: "#495057" 
          }}>
            {getText(lang, "productsFound")}:
          </h3>
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
            gap: "16px"
          }}>
            {products.map((product, index) => (
              <div key={index} style={{
                background: "#fff",
                borderRadius: 8,
                padding: "16px",
                border: "1px solid #e9ecef",
                boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
              }}>
                <div style={{
                  width: "100%",
                  height: "150px",
                  background: "#f8f9fa",
                  borderRadius: 4,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: "12px",
                  color: "#6c757d"
                }}>
                  📷 {product.name}
                </div>
                <h4 style={{ margin: "0 0 8px 0", fontSize: 16, color: "#495057" }}>
                  {product.name}
                </h4>
                <p style={{ margin: 0, fontSize: 18, fontWeight: "bold", color: "#e74c3c" }}>
                  {product.price.toFixed(2)} €
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes pulse {
          0% {
            transform: scale(1);
            opacity: 0.8;
          }
          100% {
            transform: scale(1.1);
            opacity: 0.2;
          }
        }
      `}</style>
    </div>
  );
} 