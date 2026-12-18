export type Role = "STUDENT" | "TEACHER";

export type User = { id: string; name: string; email: string; role: Role };

export type QuizSummary = {
  id: string;
  title: string;
  description: string | null;
  teacher: string;
  questionCount: number;
  attempted: boolean;
};

export type MyQuiz = {
  id: string;
  title: string;
  description: string | null;
  createdAt: string;
  questionCount: number;
  attemptCount: number;
};

export type Question = {
  id: string;
  text: string;
  options: string[];
  correctIndex?: number; // sirf quiz ke teacher ko milta hai
};

export type QuizDetail = {
  id: string;
  title: string;
  description: string | null;
  questions: Question[];
};

export type MyAttempt = {
  id: string;
  score: number;
  total: number;
  createdAt: string;
  quiz: { id: string; title: string };
};

export type ReceivedAttempt = MyAttempt & {
  user: { name: string; email: string };
};
