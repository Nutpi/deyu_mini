import { vocabulary } from "../../data/vocabulary";
import { CEFRLevel, WordType, CardState } from "../../data/types";
import { isDueForReview } from "../../data/sm2";
import { getAllCardStates, getStreak } from "../../utils/db";

type WordStatus = "learned" | "review" | "new";

const wordTypeLabels: Record<string, string> = {
  noun: "名词",
  verb: "动词",
  adjective: "形容词",
  adverb: "副词",
  preposition: "介词",
  conjunction: "连词",
  particle: "小品词",
  phrase: "短语",
  number: "数字",
};

function getWordStatus(
  wordId: string,
  cardStatesMap: Record<string, CardState>
): WordStatus {
  const state = cardStatesMap[wordId];
  if (!state) return "new";
  if (state.repetitions > 0 && !isDueForReview(state)) return "learned";
  return "review";
}

Component({
  data: {
    levelFilter: "all",
    typeFilter: "all",
    searchText: "",
    expandedId: "",
    filteredWords: [] as typeof vocabulary,
    cardStatesMap: {} as Record<string, CardState>,
    counts: { learned: 0, review: 0, new: 0 },
    streak: 0,
    totalLearned: 0,
    totalWords: vocabulary.length,
    levels: ["all", "A1", "A2", "B1", "B2", "C1", "C2"],
    wordTypes: ["all", "noun", "verb", "adjective", "adverb"],
    wordTypeLabels,
  },

  pageLifetimes: {
    show() {
      this.loadStates();
    },
  },

  methods: {
    loadStates() {
      const states = getAllCardStates();
      const streak = getStreak();
      const map: Record<string, CardState> = {};
      states.forEach((s) => {
        map[s.wordId] = s;
      });
      this.setData({ cardStatesMap: map, streak, totalLearned: states.length });
      this.filterWords();
    },

    filterWords() {
      const { levelFilter, typeFilter, searchText, cardStatesMap } = this.data;

      const filtered = vocabulary.filter((v) => {
        if (levelFilter !== "all" && v.level !== levelFilter) return false;
        if (typeFilter !== "all" && v.wordType !== typeFilter) return false;
        if (searchText) {
          const q = searchText.toLowerCase();
          return (
            v.german.toLowerCase().includes(q) || v.chinese.includes(q)
          );
        }
        return true;
      });

      const counts = { learned: 0, review: 0, new: 0 };
      filtered.forEach((w) => {
        const status = getWordStatus(w.id, cardStatesMap as any);
        counts[status]++;
      });

      this.setData({ filteredWords: filtered, counts });
    },

    onLevelSelect(e: any) {
      const level = e.currentTarget.dataset.level;
      this.setData({ levelFilter: level, expandedId: "" });
      this.filterWords();
    },

    onTypeSelect(e: any) {
      const type = e.currentTarget.dataset.type;
      this.setData({ typeFilter: type, expandedId: "" });
      this.filterWords();
    },

    onSearchInput(e: any) {
      this.setData({ searchText: e.detail.value, expandedId: "" });
      this.filterWords();
    },

    toggleExpand(e: any) {
      const id = e.currentTarget.dataset.id;
      this.setData({
        expandedId: this.data.expandedId === id ? "" : id,
      });
    },

    getWordStatus(wordId: string): WordStatus {
      const map = this.data.cardStatesMap as any;
      return getWordStatus(wordId, map);
    },

    onSpeak() {
      wx.showToast({ title: "发音功能开发中", icon: "none" });
    },
  },
});
