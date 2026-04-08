Component({
  properties: {
    selected: {
      type: String,
      value: "all",
    },
  },

  data: {
    levels: ["all", "A1", "A2", "B1", "B2", "C1", "C2"],
  },

  methods: {
    onSelect(e: any) {
      const level = e.currentTarget.dataset.level;
      if (level !== this.data.selected) {
        this.triggerEvent("select", { level });
      }
    },
  },
});
