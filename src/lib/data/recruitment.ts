/** Hero live line - set `active: false` to hide it. */
export const recruitmentSignal = {
  active: true,
  label: "Recruitment closed",
  detail: "Meet the Fall '26 Beta class",
  href: "/members",
  cta: "Meet the class",
} as const;

export const recruitmentStatus = {
  title: "Recruitment is closed",
  eyebrow: "Fall '26 · Beta Class",
  highlight: "Fall '26 Beta class recruitment is complete",
  description:
    "Thank you to everyone who applied and showed up this season. Fall '26 Beta class recruitment has wrapped, and our newest members are here. Follow us on Instagram for future updates.",
} as const;

export const recruitmentSteps = [
  {
    title: "Application",
    description:
      "Applicants shared their story, interests, and why they wanted to join TEK.",
  },
  {
    title: "Open Events",
    description:
      "Open recruitment events to meet members and learn what TEK is about.",
  },
  {
    title: "Closed Events",
    description:
      "Invite-only events for applicants advancing past open recruitment. A closer look at TEK before decisions.",
  },
  {
    title: "Offers",
    description:
      "If it's a mutual fit, applicants receive an invitation to join TEK.",
  },
];

export const importantDateGroups = [
  {
    title: "Kickoff",
    items: [
      {
        date: "Oct 7",
        title: "Info Night",
        detail: "6-7 PM · ILC",
      },
      {
        date: "Oct 7",
        title: "Applications Opened",
        detail: "Due Oct 13",
      },
    ],
  },
  {
    title: "Open events",
    items: [
      {
        date: "Oct 13",
        title: "Panel + Networking",
        detail: "7-9 PM",
        tag: "Open",
      },
      {
        date: "Oct 13",
        title: "Applications Due",
        detail: "11:59 PM",
        tag: "Deadline",
      },
      {
        date: "Oct 15",
        title: "Game Night",
        detail: "7-9 PM",
        tag: "Open",
      },
    ],
  },
  {
    title: "Closed events",
    items: [
      {
        date: "Oct 16",
        title: "Closed event",
        detail: "Invite-only",
        tag: "Invite-only",
      },
      {
        date: "Oct 17",
        title: "Closed event",
        detail: "Invite-only",
        tag: "Invite-only",
      },
    ],
  },
  {
    title: "Beta class",
    items: [
      {
        date: "Fall '26",
        title: "Beta Class Revealed",
        detail: "Welcome to our newest members",
      },
    ],
  },
] as const;

export const recruitmentFaqs = [
  {
    question: "Do I need prior experience to join?",
    answer:
      "No. TEK welcomes students at every stage - whether you're writing your first line of code or shipping your third side project. Curiosity and community matter more than credentials.",
  },
  {
    question: "Is TEK only for Computer Science majors?",
    answer:
      "Not at all. We include engineers, designers, product managers, founders, and anyone passionate about technology and building with others.",
  },
  {
    question: "How time-intensive is membership?",
    answer:
      "We ask members to show up consistently, but we also respect academics and life. Most members attend a few events each month and engage with their family group.",
  },
  {
    question: "What does the application process look like?",
    answer:
      "Apply, attend open events, then invite-only closed events. We designed it to be thoughtful - not stressful.",
  },
  {
    question: "What's the difference between open and closed events?",
    answer:
      "Open events are for anyone interested in joining. Closed events are invite-only for applicants who advance past open recruitment.",
  },
  {
    question: "When does recruitment happen?",
    answer:
      "Fall '26 Beta class recruitment ran in October and is now closed. Meet our newest members on the Members page, and follow us on Instagram for future updates.",
  },
  {
    question: "Can I still attend events if I'm not a member?",
    answer:
      "Some events are open to the broader campus community. Follow us on Instagram or join our interest list to stay informed.",
  },
];
