// Real-time synchronization service for Live Competition across tabs & devices
// Uses BroadcastChannel + window storage events for seamless local & cross-tab real-time sync

export interface LivePlayer {
  id: string;
  name: string;
  classroom: string;
  score: number;
  correctAnswers: number;
  currentQuestion: number;
  lastAnsweredQuestionIndex: number;
  isFinished: boolean;
  finishedAt?: number;
}

export interface LiveCompetitionSession {
  pin: string;
  status: "waiting" | "in-progress" | "finished";
  mode: "single" | "multi" | "teams";
  classrooms: string[];
  questionCount: number;
  secondsPerQuestion: number;
  currentQuestionIndex: number;
  allAnswered: boolean;
  startedAt?: number;
  finishedAt?: number;
  players: Record<string, LivePlayer>;
}

const STORAGE_KEY = "alaroos_live_competition_session";
const CHANNEL_NAME = "alaroos_competition_channel";

class CompetitionSyncService {
  private channel: BroadcastChannel | null = null;
  private listeners: ((session: LiveCompetitionSession | null) => void)[] = [];

  constructor() {
    if (typeof window !== "undefined" && "BroadcastChannel" in window) {
      try {
        this.channel = new BroadcastChannel(CHANNEL_NAME);
        this.channel.onmessage = (event) => {
          if (event.data?.type === "SESSION_UPDATE") {
            const session = event.data.session as LiveCompetitionSession | null;
            this.notifyListeners(session);
          }
        };
      } catch {
        // BroadcastChannel might fail in some restricted iframes
      }
    }

    if (typeof window !== "undefined") {
      window.addEventListener("storage", (e) => {
        if (e.key === STORAGE_KEY) {
          try {
            const session = e.newValue ? JSON.parse(e.newValue) : null;
            this.notifyListeners(session);
          } catch {
            // ignore
          }
        }
      });
    }
  }

  public getSession(): LiveCompetitionSession | null {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  }

  public saveSession(session: LiveCompetitionSession | null) {
    try {
      if (session) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // ignore
    }

    if (this.channel) {
      try {
        this.channel.postMessage({ type: "SESSION_UPDATE", session });
      } catch {
        // ignore
      }
    }

    this.notifyListeners(session);
  }

  public subscribe(callback: (session: LiveCompetitionSession | null) => void): () => void {
    this.listeners.push(callback);
    // initial call
    callback(this.getSession());
    return () => {
      this.listeners = this.listeners.filter((cb) => cb !== callback);
    };
  }

  private notifyListeners(session: LiveCompetitionSession | null) {
    this.listeners.forEach((cb) => {
      try {
        cb(session);
      } catch {
        // ignore
      }
    });
  }

  // Create or start a new competition session (Teacher)
  public createSession(config: {
    pin: string;
    mode: "single" | "multi" | "teams";
    classrooms: string[];
    questionCount: number;
    secondsPerQuestion: number;
    initialStudents?: { name: string; classroom: string }[];
  }): LiveCompetitionSession {
    const players: Record<string, LivePlayer> = {};

    // populate initial classmates if single classroom
    if (config.initialStudents) {
      config.initialStudents.forEach((st, idx) => {
        const id = `p_${idx}_${st.name.replace(/\s+/g, "_")}`;
        players[id] = {
          id,
          name: st.name,
          classroom: st.classroom,
          score: 0,
          correctAnswers: 0,
          currentQuestion: 0,
          lastAnsweredQuestionIndex: -1,
          isFinished: false,
        };
      });
    }

    const session: LiveCompetitionSession = {
      pin: config.pin,
      status: "in-progress",
      mode: config.mode,
      classrooms: config.classrooms,
      questionCount: config.questionCount,
      secondsPerQuestion: config.secondsPerQuestion,
      currentQuestionIndex: 0,
      allAnswered: false,
      startedAt: Date.now(),
      players,
    };

    this.saveSession(session);
    return session;
  }

  // Student joins or updates progress
  public updatePlayerProgress(
    pin: string,
    player: {
      name: string;
      classroom: string;
      score: number;
      correctAnswers: number;
      currentQuestion: number;
      lastAnsweredQuestionIndex?: number;
      isFinished: boolean;
    }
  ) {
    const session = this.getSession();
    if (!session || session.pin !== pin) return;

    const playerId = `player_${player.name.replace(/\s+/g, "_")}`;
    const prev = session.players[playerId];

    session.players[playerId] = {
      id: playerId,
      name: player.name,
      classroom: player.classroom,
      score: player.score,
      correctAnswers: player.correctAnswers,
      currentQuestion: player.currentQuestion,
      lastAnsweredQuestionIndex:
        player.lastAnsweredQuestionIndex !== undefined
          ? player.lastAnsweredQuestionIndex
          : prev?.lastAnsweredQuestionIndex ?? -1,
      isFinished: player.isFinished,
      finishedAt: player.isFinished ? Date.now() : undefined,
    };

    // Check if all players answered current question
    const allPlayers = Object.values(session.players);
    const activeQuestionIdx = session.currentQuestionIndex;
    const allAnsweredCurrent =
      allPlayers.length > 0 &&
      allPlayers.every(
        (p) => p.lastAnsweredQuestionIndex >= activeQuestionIdx || p.isFinished
      );

    session.allAnswered = allAnsweredCurrent;

    // Check if all players finished
    const allFinished = allPlayers.length > 0 && allPlayers.every((p) => p.isFinished);
    if (allFinished) {
      session.status = "finished";
      session.finishedAt = Date.now();
    }

    this.saveSession(session);
  }

  // Advance to next question across all connected devices
  public advanceSessionQuestion(pin: string, nextIndex: number) {
    const session = this.getSession();
    if (!session || session.pin !== pin) return;
    session.currentQuestionIndex = nextIndex;
    session.allAnswered = false;
    this.saveSession(session);
  }

  // Teacher ends race
  public finishSession(pin: string) {
    const session = this.getSession();
    if (!session || session.pin !== pin) return;
    session.status = "finished";
    session.finishedAt = Date.now();
    Object.keys(session.players).forEach((k) => {
      session.players[k].isFinished = true;
    });
    this.saveSession(session);
  }
}

export const competitionSync = new CompetitionSyncService();
