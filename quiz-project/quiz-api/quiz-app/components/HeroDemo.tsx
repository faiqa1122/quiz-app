"use client";

import { useState } from "react";
import Icon from "./ui/Icon";

type Q = { q: string; options: string[]; answer: number };

const QUESTIONS: Q[] = [
  {
    q: "HTML ka full form kya hai?",
    options: ["HyperText Markup Language", "High Text Machine Language", "Hyper Tool Multi Language", "Home Text Markup Language"],
    answer: 0,
  },
  {
    q: "Kaun sa data structure LIFO (last in, first out) hai?",
    options: ["Queue", "Stack", "Array", "Tree"],
    answer: 1,
  },
  {
    q: "2 + 2 * 3 ka jawab kya hai?",
    options: ["12", "10", "8", "6"],
    answer: 2,
  },
];

/** Landing page ka live demo: visitor khud ek chhota quiz try karta hai */
export default function HeroDemo() {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const q = QUESTIONS[index];

  function pick(i: number) {
    if (picked !== null) return;
    setPicked(i);
    if (i === q.answer) setScore((s) => s + 1);
  }

  function next() {
    if (index + 1 === QUESTIONS.length) {
      setFinished(true);
    } else {
      setIndex((n) => n + 1);
      setPicked(null);
    }
  }

  function restart() {
    setIndex(0);
    setPicked(null);
    setScore(0);
    setFinished(false);
  }

  return (
    <div className="card anim-float relative p-5 sm:p-6" style={{ ["--r" as string]: "1.5deg" }}>
      <div className="mb-4 flex items-center justify-between">
        <span className="chip bg-lemon-soft">
          <Icon name="sparkle" className="h-3.5 w-3.5" /> Khud try karein
        </span>
        <span className="text-sm font-bold text-muted">
          {finished ? "Khatam" : `${index + 1} / ${QUESTIONS.length}`}
        </span>
      </div>

      {finished ? (
        <div className="anim-pop py-6 text-center">
          <p className="font-display text-5xl font-extrabold">
            {score} / {QUESTIONS.length}
          </p>
          <p className="mt-2 font-semibold text-muted">
            {score === QUESTIONS.length ? "Poore number! Zabardast." : "Achhi koshish! Dobara try karein."}
          </p>
          <button onClick={restart} className="btn btn-lemon mt-5">
            Dobara khelein
          </button>
        </div>
      ) : (
        <div key={index} className="anim-pop">
          <h3 className="font-display text-xl font-extrabold leading-snug">{q.q}</h3>
          <div className="mt-4 flex flex-col gap-3">
            {q.options.map((o, i) => {
              const isAnswer = picked !== null && i === q.answer;
              const isWrong = picked === i && i !== q.answer;
              return (
                <button
                  key={o}
                  onClick={() => pick(i)}
                  aria-pressed={picked === i}
                  className={`key ${isWrong ? "anim-shake" : ""}`}
                  style={
                    isAnswer
                      ? { background: "var(--mint)", color: "#1b1446", transform: "translate(4px,4px)", boxShadow: "none" }
                      : isWrong
                        ? { background: "var(--bubblegum)", color: "#1b1446" }
                        : undefined
                  }
                >
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border-2 border-edge bg-surface text-sm font-extrabold text-ink">
                    {"ABCD"[i]}
                  </span>
                  <span className="flex-1">{o}</span>
                  {isAnswer && <Icon name="check" />}
                  {isWrong && <Icon name="x" />}
                </button>
              );
            })}
          </div>
          <div className="mt-4 flex justify-end">
            <button onClick={next} disabled={picked === null} className="btn btn-grape btn-sm">
              {index + 1 === QUESTIONS.length ? "Result dekhein" : "Agla sawal"}
              <Icon name="arrowRight" className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
