import { vocabulary } from "../../data/vocabulary";
import { Grade, CEFRLevel } from "../../data/types";
import { calculateSM2 } from "../../data/sm2";
import {
  getAllCardStates,
  saveCardState,
  initCardState,
  updateSessionStats,
  saveDailyRecord,
  getDailyRecord,
  getTodayStr,
} from "../../utils/db";

Component({
  data: {
    selectedLevel: "all",
    unlearnedWords: [] as typeof vocabulary,
    currentIndex: 0,
    sessionCount: 0,
    loading: true,
    finished: false,
    allLearned: false,
    currentWord: null as typeof vocabulary[0] | null,
    maxSession: 10,
  },

  pageLifetimes: {
    show() {
      this.loadWords();
    },
  },

  methods: {
    loadWords() {
      const { selectedLevel } = this.data;
      const states = getAllCardStates();
      const learnedIds = new Set(states.map((s) => s.wordId));

      const pool =
        selectedLevel === "all"
          ? vocabulary
          : vocabulary.filter((v) => v.level === selectedLevel);

      const unlearned = pool.filter((v) => !learnedIds.has(v.id));

      if (unlearned.length === 0) {
        this.setData({
          loading: false,
          allLearned: true,
          finished: false,
          unlearnedWords: [],
          currentIndex: 0,
          sessionCount: 0,
          currentWord: null,
        });
        return;
      }

      const sessionWords = unlearned.slice(0, 10);
      this.setData({
        loading: false,
        allLearned: false,
        finished: false,
        unlearnedWords: sessionWords,
        currentIndex: 0,
        sessionCount: 0,
        currentWord: sessionWords[0] || null,
        maxSession: Math.min(10, sessionWords.length),
      });
    },

    onLevelSelect(e: any) {
      const level = e.detail.level;
      this.setData({ selectedLevel: level, loading: true });
      this.loadWords();
    },

    onGrade(e: any) {
      const grade = e.detail.grade as Grade;
      const { unlearnedWords, currentIndex, sessionCount } = this.data;
      const word = unlearnedWords[currentIndex];
      if (!word) return;

      const state = initCardState(word.id);
      const updated = calculateSM2(state, grade);
      saveCardState(updated);

      const today = getTodayStr();
      updateSessionStats(today, grade >= 3);

      const existing = getDailyRecord(today);
      saveDailyRecord({
        date: today,
        newWords: (existing?.newWords ?? 0) + 1,
        reviewWords: existing?.reviewWords ?? 0,
        correctRate: 0,
      });

      const newCount = sessionCount + 1;
      const nextIndex = currentIndex + 1;

      if (nextIndex >= unlearnedWords.length || newCount >= 10) {
        this.setData({
          finished: true,
          sessionCount: newCount,
        });
      } else {
        this.setData({
          currentIndex: nextIndex,
          sessionCount: newCount,
          currentWord: unlearnedWords[nextIndex],
        });
      }
    },

    continueLearning() {
      this.setData({ loading: true });
      this.loadWords();
    },

    goHome() {
      wx.switchTab({ url: "/pages/index/index" });
    },

    goReview() {
      wx.switchTab({ url: "/pages/review/index" });
    },
  },
});
