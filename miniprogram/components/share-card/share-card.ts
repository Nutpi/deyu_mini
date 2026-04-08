import { Vocabulary } from "../../data/types";
import { vocabulary } from "../../data/vocabulary";

Component({
  properties: {
    mode: {
      type: String,
      value: "checkin", // "checkin" | "word"
    },
    streak: { type: Number, value: 0 },
    todayNew: { type: Number, value: 0 },
    todayReview: { type: Number, value: 0 },
    totalLearned: { type: Number, value: 0 },
    totalWords: { type: Number, value: 0 },
    word: { type: Object, value: null },
  },

  data: {
    exporting: false,
  },

  methods: {
    onShare() {
      if (this.data.exporting) return;
      this.setData({ exporting: true });

      const query = this.createSelectorQuery();
      query
        .select("#shareCanvas")
        .fields({ node: true, size: true })
        .exec((res) => {
          if (!res[0]) {
            this.setData({ exporting: false });
            return;
          }
          const canvas = res[0].node;
          const ctx = canvas.getContext("2d");

          const dpr = wx.getWindowInfo().pixelRatio;
          const cw = 630;
          const ch = this.data.mode === "checkin" ? 1060 : 900;
          canvas.width = cw * dpr;
          canvas.height = ch * dpr;
          ctx.scale(dpr, dpr);

          try {
            if (this.data.mode === "word" && this.data.word) {
              this.drawWordCard(ctx, this.data.word as Vocabulary, cw, ch);
            } else {
              this.drawCheckInCard(ctx, cw, ch);
            }
          } catch (e) {
            console.error("draw error", e);
            this.setData({ exporting: false });
            return;
          }

          setTimeout(() => {
            wx.canvasToTempFilePath({
              canvas,
              width: canvas.width,
              height: canvas.height,
              destWidth: cw * 3,
              destHeight: ch * 3,
              success: (res) => {
                wx.saveImageToPhotosAlbum({
                  filePath: res.tempFilePath,
                  success: () => {
                    wx.showToast({ title: "已保存到相册", icon: "success" });
                  },
                  fail: (err) => {
                    if (
                      err.errMsg.includes("auth deny") ||
                      err.errMsg.includes("authorize")
                    ) {
                      wx.showModal({
                        title: "需要授权",
                        content: "请允许保存图片到相册",
                        confirmText: "去设置",
                        success: (r) => {
                          if (r.confirm) wx.openSetting();
                        },
                      });
                    }
                  },
                });
              },
              complete: () => {
                this.setData({ exporting: false });
              },
            });
          }, 300);
        });
    },

    // --- 打卡卡片 ---
    drawCheckInCard(
      ctx: any,
      W: number,
      H: number
    ) {
      const { streak, todayNew, todayReview, totalLearned, totalWords } =
        this.data;

      // 背景渐变
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, "#0f172a");
      bg.addColorStop(0.4, "#1e3a5f");
      bg.addColorStop(1, "#1e40af");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // 装饰圆
      ctx.fillStyle = "rgba(255,255,255,0.03)";
      ctx.beginPath();
      ctx.arc(520, 60, 240, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(50, 900, 200, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(590, 750, 140, 0, Math.PI * 2);
      ctx.fill();

      ctx.textAlign = "center";

      // 标题
      ctx.fillStyle = "rgba(255,255,255,0.95)";
      ctx.font = "bold 30px sans-serif";
      ctx.fillText("🔥 德语学习打卡", W / 2, 100);

      // 日期
      const today = new Date();
      const dateStr = `${today.getFullYear()}.${String(today.getMonth() + 1).padStart(2, "0")}.${String(today.getDate()).padStart(2, "0")}`;
      ctx.fillStyle = "rgba(255,255,255,0.45)";
      ctx.font = "17px sans-serif";
      ctx.fillText(dateStr, W / 2, 136);

      this.drawDivider(ctx, 80, 168, 550);

      // 连续打卡
      ctx.fillStyle = "rgba(255,255,255,0.06)";
      this.drawRoundRect(ctx, 60, 200, W - 120, 170, 20);
      ctx.fill();

      ctx.fillStyle = "#fbbf24";
      ctx.font = "bold 100px sans-serif";
      ctx.fillText(String(streak), W / 2, 320);
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      ctx.font = "bold 21px sans-serif";
      ctx.fillText("天连续打卡", W / 2, 355);

      // 每日一词
      ctx.fillStyle = "rgba(255,255,255,0.08)";
      this.drawRoundRect(ctx, 55, 405, W - 110, 310, 20);
      ctx.fill();

      ctx.fillStyle = "rgba(255,255,255,0.4)";
      ctx.font = "14px sans-serif";
      ctx.fillText("📖 每日一词", W / 2, 442);

      const seed =
        today.getFullYear() * 10000 +
        (today.getMonth() + 1) * 100 +
        today.getDate();
      const wotd = vocabulary[seed % vocabulary.length];

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 48px sans-serif";
      ctx.fillText(wotd.german, W / 2, 510);

      if (wotd.article || wotd.plural) {
        ctx.fillStyle = "rgba(255,255,255,0.5)";
        ctx.font = "18px sans-serif";
        let sub = "";
        if (wotd.article) sub += wotd.article;
        if (wotd.article && wotd.plural && wotd.plural !== "-") sub += " · ";
        if (wotd.plural && wotd.plural !== "-") sub += "复数: " + wotd.plural;
        if (sub) ctx.fillText(sub, W / 2, 545);
      }

      ctx.fillStyle = "#93c5fd";
      ctx.font = "bold 26px sans-serif";
      ctx.fillText(wotd.chinese, W / 2, 590);

      if (wotd.example) {
        ctx.fillStyle = "rgba(255,255,255,0.45)";
        ctx.font = "italic 15px sans-serif";
        const ex =
          wotd.example.length > 60
            ? wotd.example.slice(0, 57) + "..."
            : wotd.example;
        ctx.fillText(`"${ex}"`, W / 2, 635);
        if (wotd.exampleTranslation) {
          const tr =
            wotd.exampleTranslation.length > 40
              ? wotd.exampleTranslation.slice(0, 37) + "..."
              : wotd.exampleTranslation;
          ctx.font = "14px sans-serif";
          ctx.fillStyle = "rgba(255,255,255,0.3)";
          ctx.fillText(tr, W / 2, 665);
        }
      }

      ctx.fillStyle = "rgba(255,255,255,0.3)";
      ctx.font = "12px sans-serif";
      ctx.fillText(wotd.level, W / 2, 700);

      // 三列数据
      const cY = 750;
      const cH = 100;
      const cW = 155;
      const cGap = 17;
      const cX = (W - cW * 3 - cGap * 2) / 2;

      [
        { label: "新学", value: todayNew },
        { label: "复习", value: todayReview },
        { label: "累计掌握", value: totalLearned },
      ].forEach((c, i) => {
        const x = cX + i * (cW + cGap);
        ctx.fillStyle = "rgba(255,255,255,0.1)";
        this.drawRoundRect(ctx, x, cY, cW, cH, 16);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 38px sans-serif";
        ctx.fillText(String(c.value), x + cW / 2, cY + 50);
        ctx.fillStyle = "rgba(255,255,255,0.5)";
        ctx.font = "14px sans-serif";
        ctx.fillText(c.label, x + cW / 2, cY + 82);
      });

      // 进度条
      const pct =
        totalWords > 0 ? Math.round((totalLearned / totalWords) * 100) : 0;
      const bY = 895;
      const bW = 420;
      const bH = 12;
      const bX = (W - bW) / 2;

      ctx.fillStyle = "rgba(255,255,255,0.12)";
      this.drawRoundRect(ctx, bX, bY, bW, bH, 6);
      ctx.fill();
      if (pct > 0) {
        const fW = Math.max(bH, (bW * pct) / 100);
        ctx.fillStyle = "#10b981";
        this.drawRoundRect(ctx, bX, bY, fW, bH, 6);
        ctx.fill();
      }
      ctx.fillStyle = "rgba(255,255,255,0.45)";
      ctx.font = "14px sans-serif";
      ctx.fillText(
        `已掌握 ${totalLearned}/${totalWords} 词 · 完成率 ${pct}%`,
        W / 2,
        bY + 38
      );

      // 品牌
      ctx.fillStyle = "rgba(255,255,255,0.2)";
      ctx.font = "13px sans-serif";
      ctx.fillText("Deutsch Lernen · 德语学习", W / 2, H - 30);
    },

    // --- 单词卡片 ---
    drawWordCard(
      ctx: any,
      word: Vocabulary,
      W: number,
      H: number
    ) {
      const { streak, totalLearned, totalWords } = this.data;

      // 背景
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, "#1a1a2e");
      bg.addColorStop(0.5, "#16213e");
      bg.addColorStop(1, "#0f3460");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // 装饰
      ctx.fillStyle = "rgba(255,255,255,0.03)";
      ctx.beginPath();
      ctx.arc(500, 100, 250, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(80, 800, 200, 0, Math.PI * 2);
      ctx.fill();

      ctx.textAlign = "center";

      // 标题
      ctx.fillStyle = "rgba(255,255,255,0.95)";
      ctx.font = "bold 28px sans-serif";
      ctx.fillText("📚 德语词汇分享", W / 2, 90);

      // 级别
      ctx.fillStyle = "rgba(147,197,253,0.6)";
      ctx.font = "15px sans-serif";
      ctx.fillText(word.level, W / 2, 125);

      this.drawDivider(ctx, 80, 155, 550);

      // 词汇卡片区域
      ctx.fillStyle = "rgba(255,255,255,0.07)";
      this.drawRoundRect(ctx, 55, 185, W - 110, 420, 24);
      ctx.fill();

      // 冠词
      if (word.article) {
        const artColors: Record<string, string> = {
          der: "#60a5fa",
          die: "#f87171",
          das: "#34d399",
        };
        ctx.fillStyle = artColors[word.article] || "#ffffff";
        ctx.font = "bold 22px sans-serif";
        ctx.fillText(word.article, W / 2, 235);
      }

      // 德语
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 56px sans-serif";
      ctx.fillText(word.german, W / 2, 310);

      // 复数
      if (word.plural && word.plural !== "-") {
        ctx.fillStyle = "rgba(255,255,255,0.4)";
        ctx.font = "18px sans-serif";
        ctx.fillText("复数: " + word.plural, W / 2, 348);
      }

      // 词性
      ctx.fillStyle = "rgba(255,255,255,0.3)";
      ctx.font = "14px sans-serif";
      ctx.fillText(word.wordType, W / 2, 382);

      this.drawDivider(ctx, 140, 408, 490);

      // 中文
      ctx.fillStyle = "#93c5fd";
      ctx.font = "bold 32px sans-serif";
      ctx.fillText(word.chinese, W / 2, 455);

      // 例句
      if (word.example) {
        ctx.fillStyle = "rgba(255,255,255,0.55)";
        ctx.font = "italic 17px sans-serif";
        const ex =
          word.example.length > 55
            ? word.example.slice(0, 52) + "..."
            : word.example;
        ctx.fillText(`"${ex}"`, W / 2, 515);

        if (word.exampleTranslation) {
          ctx.fillStyle = "rgba(255,255,255,0.35)";
          ctx.font = "15px sans-serif";
          const tr =
            word.exampleTranslation.length > 40
              ? word.exampleTranslation.slice(0, 37) + "..."
              : word.exampleTranslation;
          ctx.fillText(tr, W / 2, 548);
        }
      }

      // 底部统计
      this.drawDivider(ctx, 80, 650, 550);

      const pct =
        totalWords > 0 ? Math.round((totalLearned / totalWords) * 100) : 0;
      ctx.fillStyle = "rgba(255,255,255,0.5)";
      ctx.font = "15px sans-serif";
      ctx.fillText(
        `🔥 连续 ${streak} 天打卡 · 已掌握 ${totalLearned} 词 · 完成率 ${pct}%`,
        W / 2,
        695
      );

      ctx.fillStyle = "rgba(255,255,255,0.2)";
      ctx.font = "13px sans-serif";
      ctx.fillText("Deutsch Lernen · 德语学习", W / 2, H - 30);
    },

    // --- 工具方法 ---
    drawDivider(ctx: any, x1: number, y: number, x2: number) {
      ctx.strokeStyle = "rgba(255,255,255,0.1)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x1, y);
      ctx.lineTo(x2, y);
      ctx.stroke();
    },

    drawRoundRect(
      ctx: any,
      x: number,
      y: number,
      w: number,
      h: number,
      r: number
    ) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    },
  },
});
