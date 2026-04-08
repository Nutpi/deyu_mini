import { Vocabulary, Grade } from "../../data/types";

Component({
  properties: {
    word: Object,
    showActions: {
      type: Boolean,
      value: true,
    },
  },

  data: {
    flipped: false,
  },

  observers: {
    "word.id": function () {
      this.setData({ flipped: false });
    },
  },

  methods: {
    onTapCard() {
      if (!this.data.flipped) {
        this.setData({ flipped: true });
      }
    },

    onShowAnswer() {
      this.setData({ flipped: true });
    },

    onKnow() {
      this.triggerEvent("grade", { grade: 4 });
    },

    onDontKnow() {
      this.setData({ flipped: true });
    },

    onRemembered() {
      this.triggerEvent("grade", { grade: 5 });
    },

    onStillDontKnow() {
      this.triggerEvent("grade", { grade: 1 });
    },

    onSpeak() {
      // TODO: 接入 TTS 服务
      wx.showToast({ title: "发音功能开发中", icon: "none" });
    },
  },
});
