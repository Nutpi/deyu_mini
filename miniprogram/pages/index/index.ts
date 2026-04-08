import { getStreak, getAllCardStates, getDailyRecord, getSettings } from "../../utils/db";
import { isDueForReview } from "../../data/sm2";
import { vocabulary } from "../../data/vocabulary";

Component({
  data: {
    streak: 0,
    todayNew: 0,
    todayReview: 0,
    totalLearned: 0,
    dueCount: 0,
    unlearnedCount: 0,
    totalWords: vocabulary.length,
    completionRate: 0,
    todayGoal: 30,
  },

  pageLifetimes: {
    show() {
      this.loadData();
    },
  },

  methods: {
    loadData() {
      const today = new Date().toISOString().slice(0, 10);
      const streak = getStreak();
      const cardStates = getAllCardStates();
      const dailyRecord = getDailyRecord(today);
      const settings = getSettings();

      const dueCount = cardStates.filter(
        (s) => isDueForReview(s) && s.repetitions > 0
      ).length;
      const totalLearned = cardStates.length;
      const unlearnedCount = vocabulary.length - totalLearned;
      const completionRate =
        vocabulary.length > 0
          ? Math.round((totalLearned / vocabulary.length) * 100)
          : 0;

      this.setData({
        streak,
        todayNew: dailyRecord?.newWords ?? 0,
        todayReview: dailyRecord?.reviewWords ?? 0,
        totalLearned,
        dueCount,
        unlearnedCount: unlearnedCount > 0 ? unlearnedCount : 0,
        completionRate,
        todayGoal: settings.dailyGoal,
      });
    },

    goToLearn() {
      wx.switchTab({ url: "/pages/learn/index" });
    },

    goToReview() {
      wx.switchTab({ url: "/pages/review/index" });
    },

    goToWords() {
      wx.switchTab({ url: "/pages/words/index" });
    },
  },
});
