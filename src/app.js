import {DayPilot} from "@daypilot/daypilot-lite-javascript";

const scheduler = new DayPilot.Scheduler("scheduler", {
  timeHeaders: [{groupBy: "Month"}, {groupBy: "Day", format: "d"}],
  scale: "Day",
  days: 31,
  startDate: "2026-03-01",
  eventBorderRadius: 20,
  durationBarVisible: false,
  eventPadding: 10,
  onTimeRangeSelected: async args => {
    const data = {
      text: "Event 1",
      start: args.start,
      end: args.end,
      resource: args.resource,
      id: DayPilot.guid(),
      tags: {
        type: "standard"
      }
    };
    const modal = await DayPilot.Modal.form(app.form, data);
    scheduler.clearSelection();
    if (modal.canceled) { return; }
    scheduler.events.add(modal.result);
  },
  onEventClick: async args => app.edit(args.e),
  onBeforeEventRender: args => {
    const type = args.data.tags?.type;
    switch (type) {
      case "standard":
        args.data.backColor = "#6aa84faa";
        args.data.fontColor = "#fff";
        break;
      case "important":
        args.data.backColor = "#f18832aa";
        args.data.fontColor = "#fff";
        break;
    }
    args.data.borderColor = "darker";

    args.data.areas = [
      {
        right: 6,
        top: 6,
        height: 24,
        width: 24,
        symbol: "/icons/daypilot.svg#minichevron-down-2",
        action: "ContextMenu",
        padding: 2,
        fontColor: "#666",
        backColor: "#ffffffdd",
        borderRadius: "50%"
      }
    ]
  },
  contextMenu: new DayPilot.Menu({
    items: [],
    onShow: args => {
      const e = args.source;

      // generate menu items dynamically
      scheduler.contextMenu.items = [
        {text: "Edit...", onClick: async args =>  app.edit(args.source) },
        {text: "-"}
      ];
      app.types.forEach(type => {
        const item = {
          text: type.name,
          onClick: args => app.changeType(args.source, type.id)
        };
        if (type.id === e.data.tags.type) {
          item.symbol = "/icons/daypilot.svg#checkmark-2";
        }
        scheduler.contextMenu.items.push(item);
      });
    }
  }),
});
scheduler.init();

const app = {
  get form() {
    return [
      { name: "Event name", id: "text" },
      { name: "Event type", id: "tags.type", type: "select", options: this.types },
    ];
  },
  types: [
    {name: "Standard", id: "standard"},
    {name: "Important", id: "important"},
  ],
  async edit(e) {
    const modal = await DayPilot.Modal.form(app.form, e.data);
    if (modal.canceled) {
      return;
    }
    scheduler.events.update(modal.result);
  },
  changeType(e, type) {
    e.data.tags.type = type;
    scheduler.events.update(e);
  },
  init() {
    const events = [
      {
        id: 1,
        text: "Event 1",
        start: "2026-03-05T00:00:00",
        end: "2026-03-09T00:00:00",
        resource: "R2",
        tags: {
          type: "standard"
        }
      },
      {
        id: 2,
        text: "Event 2",
        start: "2026-03-07T00:00:00",
        end: "2026-03-15T00:00:00",
        resource: "R4",
        tags: {
          type: "important"
        }
      },
    ];
    const resources = [
      {name: "Resource 1", id: "R1"},
      {name: "Resource 2", id: "R2"},
      {name: "Resource 3", id: "R3"},
      {name: "Resource 4", id: "R4"},
      {name: "Resource 5", id: "R5"},
      {name: "Resource 6", id: "R6"},
      {name: "Resource 7", id: "R7"},
      {name: "Resource 8", id: "R8"},
      {name: "Resource 9", id: "R9"},
    ];

    scheduler.update({resources, events});
  }
};
app.init();
