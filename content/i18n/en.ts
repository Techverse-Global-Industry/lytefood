import type { Dictionary } from "./fr";

export const en: Dictionary = {
  meta: {
    title: "LYTE FOOD, order in Cotonou (demo)",
    description:
      "Demo of an ordering app for LYTE FOOD in Cotonou: the menu of the moment, the cart, and sending your order by WhatsApp.",
  },
  language: {
    name: "English",
    switchLabel: "Read this page in English",
  },
  header: {
    homeLink: "LYTE FOOD, home",
  },
  home: {
    menuButton: "See today’s menu",
    scenes: {
      midi: { title: "Midday in Cotonou.", line: "The fish is ready." },
    },
  },
  whatsapp: {
    open: "Open WhatsApp",
    preparing: "Preparing the message…",
    demoNumberMissing: "Sending is off: the demo’s WhatsApp test number has not been set yet.",
    branchNumberMissing: "Sending is off: this restaurant’s WhatsApp number is not known yet.",
  },
  board: {
    title: "Orders",
    intro: "An order appears here when you open its link from WhatsApp on this device.",
    empty: "No orders on this device yet. Open the link of an order you received on WhatsApp.",
    loading: "Loading orders…",
    added: "Order {id} added.",
    already: "Order {id} is already on the board.",
    damaged: "This order link is damaged. Ask the customer to send their message again.",
    storageError: "This browser cannot keep orders. Open the link in Chrome or another browser.",
    due: "For {time}",
    total: "Estimated total",
    customer: "Customer",
    note: "Note",
    modes: { retrait: "Pickup", livraison: "Delivery", "sur-place": "Eat in" },
    stages: {
      nouvelle: "New",
      preparation: "Being prepared",
      prete: "Ready",
      remise: "Handed over",
      annulee: "Cancelled",
    },
    trialLink: "Send a trial order",
  },
  trial: {
    title: "Trial order",
    intro:
      "To test the link between two devices: choose a restaurant and a size, open WhatsApp and send. Then open the link in the message on the other device.",
    branch: "Restaurant",
    size: "Number of lines",
    name: "Customer name",
    defaultName: "Trial",
    message: "Message sent",
    linkLength: "Staff link: {count} characters",
    back: "Back to orders",
  },
  footer: {
    demo: "Demo. Illustrative photos and sample prices.",
  },
};
