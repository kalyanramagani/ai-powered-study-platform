import { useState, useEffect, useRef } from "react";
import "./App.css";

const sentences = [
  "Cloud computing is the delivery of computing resources over the internet.",
  "These resources can include servers, storage, databases, networking, and software.",
  "Instead of purchasing and maintaining physical hardware, users can access resources when they need them.",
  "Cloud computing allows resources to be increased or decreased according to demand.",
  "This makes computing more flexible and scalable."
];

function App() {
  console.log("NEW APP CODE IS RUNNING");

  const [currentSentence, setCurrentSentence] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const audioRef = useRef(null);

  // Stop speech when the page is closed or component is removed
  useEffect(() => {
  return () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
  };
}, []);

  // Read one sentence
 const speakSentence = async (index) => {
  try {
    setIsPlaying(true);

    const response = await fetch(
      "http://127.0.0.1:8000/generate-speech",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          text: sentences[index]
        })
      }
    );

    if (!response.ok) {
      throw new Error("Speech generation failed");
    }

    const audioBlob = await response.blob();
    const audioUrl = URL.createObjectURL(audioBlob);

    const audio = new Audio(audioUrl);

    audio.playbackRate = speed;

    // Store the currently playing audio
    audioRef.current = audio;

    audio.onended = () => {
      URL.revokeObjectURL(audioUrl);

      if (audioRef.current === audio) {
        audioRef.current = null;
      }

      if (index < sentences.length - 1) {
        const nextSentence = index + 1;

        setCurrentSentence(nextSentence);

        speakSentence(nextSentence);
      } else {
        setIsPlaying(false);
        setCurrentSentence(0);
      }
    };

    audio.onerror = () => {
      setIsPlaying(false);
      URL.revokeObjectURL(audioUrl);

      if (audioRef.current === audio) {
        audioRef.current = null;
      }
    };

    await audio.play();

  } catch (error) {
    console.error("Speech generation error:", error);
    setIsPlaying(false);
  }
};

  // Play / Pause
  const togglePlay = () => {
  if (isPlaying) {
    if (audioRef.current) {
      audioRef.current.pause();
    }

    setIsPlaying(false);

  } else {
    if (audioRef.current) {
      audioRef.current.play();
      setIsPlaying(true);
    } else {
      speakSentence(currentSentence);
    }
  }
};


  // Next sentence
  const nextSentence = () => {
  if (audioRef.current) {
    audioRef.current.pause();
    audioRef.current = null;
  }

  if (currentSentence < sentences.length - 1) {
    const next = currentSentence + 1;

    setCurrentSentence(next);

    if (isPlaying) {
      speakSentence(next);
    }
  }
};


  // Previous sentence
  const previousSentence = () => {
  if (audioRef.current) {
    audioRef.current.pause();
    audioRef.current = null;
  }

  if (currentSentence > 0) {
    const previous = currentSentence - 1;

    setCurrentSentence(previous);

    if (isPlaying) {
      speakSentence(previous);
    }
  }
};


  // Change playback speed
  const changeSpeed = (event) => {
  const newSpeed = Number(event.target.value);

  setSpeed(newSpeed);

  if (audioRef.current) {
    audioRef.current.playbackRate = newSpeed;
  }
};


  // Clicking a sentence
  const selectSentence = (index) => {
  if (audioRef.current) {
    audioRef.current.pause();
    audioRef.current = null;
  }

  setCurrentSentence(index);
  setIsPlaying(true);

  speakSentence(index);
};


  return (

    <div className="app">

      <header className="header">

        <h1>StudyFlow</h1>

        <p>
          Learn. Listen. Understand.
        </p>

      </header>


      <main className="container">


        <section className="lesson">

          <div className="lesson-header">

            <span>LESSON</span>

            <h2>
              Introduction to Cloud Computing
            </h2>

          </div>


          <div className="text-area">

            {sentences.map((sentence, index) => (

              <p
                key={index}

                className={
                  index === currentSentence
                    ? "sentence active"
                    : "sentence"
                }

                onClick={() => selectSentence(index)}
              >

                {sentence}

              </p>

            ))}

          </div>


          <div className="progress">

            <div
              className="progress-bar"

              style={{
                width: `${
                  ((currentSentence + 1) /
                    sentences.length) *
                  100
                }%`
              }}
            />

          </div>


          <div className="controls">


            <button
              onClick={previousSentence}
            >
              ⏮
            </button>


            <button
              className="play-button"

              onClick={togglePlay}
            >

              {isPlaying ? "⏸" : "▶"}

            </button>


            <button
              onClick={nextSentence}
            >
              ⏭
            </button>


          </div>


          <div className="speed-control">

            <label>
              Speed
            </label>


            <select
              value={speed}
              onChange={changeSpeed}
            >

              <option value="0.75">
                0.75×
              </option>

              <option value="1">
                1×
              </option>

              <option value="1.25">
                1.25×
              </option>

              <option value="1.5">
                1.5×
              </option>

              <option value="2">
                2×
              </option>

            </select>

          </div>


        </section>


        <aside className="visual-panel">


          <div className="visual-placeholder">

            <div className="visual-icon">
              🧠
            </div>


            <h3>
              Visual Explanation
            </h3>


            <p>
              Diagrams and images related to
              the current concept will appear here.
            </p>

          </div>


        </aside>


      </main>


    </div>

  );
}

export default App;