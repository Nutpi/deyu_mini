Component({
  properties: {
    streak: {
      type: Number,
      value: 0,
    },
    todayNew: {
      type: Number,
      value: 0,
    },
    todayReview: {
      type: Number,
      value: 0,
    },
    todayGoal: {
      type: Number,
      value: 30,
    },
  },

  data: {
    progress: 0,
    todayTotal: 0,
  },

  observers: {
    "todayNew, todayReview, todayGoal": function (
      todayNew: number,
      todayReview: number,
      todayGoal: number
    ) {
      const total = todayNew + todayReview;
      const progress = Math.min((total / todayGoal) * 100, 100);
      this.setData({ progress, todayTotal: total });
    },
  },
});
