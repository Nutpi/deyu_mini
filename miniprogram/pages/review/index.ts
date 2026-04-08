import { vocabulary } from "../../data/vocabulary";
import { CardState, Grade } from "../../data/types";
import { calculateSM2, isDueForReview } from "../../data/sm2";
import {
  getAllCardStates,
  saveCardState,
  updateSessionStats,
  saveDailyRecord,
  getDailyRecord,
  getTodayStr,
} from "../../utils/db";

Component({
  data: {
    dueWords: [] as { word: typeof vocabulary[0]; state: CardState }[],
    currentIndex: 0,
    loading: true,
    reviewed: 0,
    correct: 0,
    finished: false,
    noDue: false,
    currentWord: null as typeof vocabulary[0] | null,
    accuracy: 0,
  },

  pageLifetimes: {
    show() {
      this.loadDueWords();
    },
  },

  methods: {
    loadDueWords() {
      const states = getAllCardStates();
      const dueStates = states.filter(
        (s) => isDueForReview(s) && s.repetitions > 0
      );

      const wordMap = new Map(vocabulary.map((v) => [v.id, v]));
      const due = dueStates
        .map((state) => {
          const word = wordMap.get(state.wordId);
          return word ? { word, state } : null;
        })
        .filter(Boolean) as { word: typeof vocabulary[0]; state: CardState }[];

      // 随机排序
      due.sort(() => Math.random() - 0.5);

      if (due.length === 0) {
        this.setData({
          loading: false,
          noDue: true,
          finished: false,
          dueWords: [],
          currentWord: null,
        });
        return;
      }

      this.setData({
        loading: false,
        noDue: false,
        finished: false,
        dueWords: due,
        currentIndex: 0,
        reviewed: 0,
        correct: 0,
        currentWord: due[0]?.word || null,
      });
    },

    onGrade(e: any) {
      const grade = e.detail.grade as Grade;
      const { dueWords, currentIndex, reviewed, correct } = this.data;
      const item = dueWords[currentIndex];
      if (!item) return;

      const updated = calculateSM2(item.state, grade);
      saveCardState(updated);

      const today = getTodayStr();
      updateSessionStats(today, grade >= 3);

      const existing = getDailyRecord(today);
      saveDailyRecord({
        date: today,
        newWords: existing?.newWords ?? 0,
        reviewWords: (existing?.reviewWords ?? 0) + 1,
        correctRate: 0,
      });

      const newReviewed = reviewed + 1;
      const newCorrect = correct + (grade >= 3 ? 1 : 0);
      const nextIndex = currentIndex + 1;

      if (nextIndex >= dueWords.length) {
        const accuracy = newReviewed > 0 ? Math.round((newCorrect / newReviewed) * 100) : 0;
        this.setData({
          finished: true,
          reviewed: newReviewed,
          correct: newCorrect,
          accuracy,
        });
      } else {
        this.setData({
          currentIndex: nextIndex,
          reviewed: newReviewed,
          correct: newCorrect,
          currentWord: dueWords[nextIndex]?.word || null,
        });
      }
    },

    retry() {
      this.setData({ loading: true });
      this.loadDueWords();
    },

    goHome() {
      wx.switchTab({ url: "/pages/index/index" });
    },
  },
});
