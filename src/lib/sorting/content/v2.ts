import type { PublicQuizContent } from "@/lib/sorting/types";

/**
 * Public quiz wording for Quiz Version 2 (`2026-v2`).
 * All prompts and options are intentionally lowercase.
 * Safe to import from client components. No weights or house scores.
 * After real submissions exist, do not mutate wording in place; ship a new version.
 */
export const sortingQuizContentV2: PublicQuizContent = {
  id: "2026-v2",
  revision: 1,
  label: "2026 Sorting v2 (15 questions)",
  questions: [
    {
      id: "q01",
      prompt:
        "you're magically given $10,000 a month for the rest of your life. what do you do?",
      intro: { kind: "money-rain" },
      options: [
        {
          id: "q01-a",
          label: "save, invest, and/or provide for your friends and family",
        },
        { id: "q01-b", label: "pursue your dream job (or jobs)" },
        {
          id: "q01-c",
          label: "drop all school and career plans to travel the world",
        },
        {
          id: "q01-d",
          label: "spend it on a private jet, mansion, or boujee clothing",
        },
      ],
    },
    {
      id: "q02",
      prompt: "birks with socks or no?",
      intro: {
        kind: "photo-zoom",
        src: "/sorting/birks.webp",
        alt: "two friends in a mirror selfie wearing birkenstocks",
        width: 533,
        height: 1238,
        // the navy clog + beige sandal in the bottom-left
        focusX: 19,
        focusY: 92,
      },
      options: [
        { id: "q02-a", label: "yes" },
        { id: "q02-b", label: "no" },
        { id: "q02-c", label: "depends on the situation" },
        { id: "q02-d", label: "i don't wear birks" },
      ],
    },
    {
      id: "q03",
      prompt: "would you ever join a cult?",
      intro: {
        kind: "photo-zoom",
        src: "/sorting/illuminati.jpg",
        alt: "the eye of providence on the dollar bill",
        width: 720,
        height: 726,
        // center of the pupil
        focusX: 49.8,
        focusY: 25.6,
        zoom: 16,
        finish: "black",
      },
      options: [
        { id: "q03-a", label: "yeah, for the plot" },
        { id: "q03-b", label: "sure, if i had a couple of friends in it" },
        { id: "q03-c", label: "only if i was running it" },
        { id: "q03-d", label: "never, cults are stupid" },
      ],
    },
    {
      id: "q04",
      prompt: "what would you enjoy the most?",
      media: {
        kind: "image",
        src: "/sorting/happymeme.jpg",
        alt: "an overjoyed cartoon creature in front of a rainbow",
        width: 524,
        height: 531,
      },
      options: [
        { id: "q04-a", label: "a long conversation that can't seem to end" },
        { id: "q04-b", label: "a day that goes exactly as planned" },
        { id: "q04-c", label: "exploring somewhere new" },
        { id: "q04-d", label: "winning" },
      ],
    },
    {
      id: "q05",
      prompt: "you're on a deserted island with one item. you picked…",
      layout: "picture-row",
      options: [
        { id: "q05-a", label: "a needoh", image: "/sorting/needoh.webp" },
        {
          id: "q05-b",
          label:
            "a crypto wallet with a billion dollars worth of bitcoin in it",
          image: "/sorting/cryptowallet.webp",
        },
        {
          id: "q05-c",
          label: "a newborn baby",
          image: "/sorting/newborn-baby.webp",
        },
        {
          id: "q05-d",
          label: "toilet paper",
          image: "/sorting/toilet-paper.webp",
        },
      ],
    },
    {
      id: "q06",
      prompt: "what is your most toxic trait?",
      outro: {
        src: "/sorting/toxictraitanakin.webp",
        width: 498,
        height: 498,
      },
      options: [
        { id: "q06-a", label: "i think i'm right most of the time" },
        { id: "q06-b", label: "i say yes to things i don't want to do" },
        { id: "q06-c", label: "i need things done a certain way" },
        { id: "q06-d", label: "i get bored way too easily" },
      ],
    },
    {
      id: "q07",
      prompt: "who are you most attracted to?",
      intro: {
        kind: "pop-out-kiss",
        photo: "/sorting/josh.webp",
        cutout: "/sorting/josh-cutout.webp",
        alt: "josh hutcherson",
        width: 736,
        height: 727,
        faceX: 49,
        faceY: 23,
      },
      options: [
        {
          id: "q07-a",
          label: "someone who remembers your favorite places, foods, and songs",
        },
        {
          id: "q07-b",
          label: "someone who's weirdly competitive about board games",
        },
        {
          id: "q07-c",
          label:
            "someone who always has a phone charger, snacks, and a good spotify playlist on them",
        },
        {
          id: "q07-d",
          label:
            "someone who randomly calls you up to go on random side quests with them",
        },
      ],
    },
    {
      id: "q08",
      prompt: "you have to fight 100 of something. what are you choosing?",
      media: {
        kind: "video",
        src: "/sorting/trio-fight.mp4",
        poster: "/sorting/trio-fight-poster.webp",
        width: 480,
        height: 270,
      },
      options: [
        { id: "q08-a", label: "100 duck-sized horses" },
        { id: "q08-b", label: "100 angry toddlers" },
        { id: "q08-c", label: "100 sentient roombas" },
        { id: "q08-d", label: "100 versions of myself" },
      ],
    },
    {
      id: "q09",
      prompt: "among your friends, what role do you play?",
      intro: {
        kind: "zoom-away",
        src: "/sorting/friendgroup.webp",
        width: 660,
        height: 720,
      },
      options: [
        { id: "q09-a", label: "planner" },
        { id: "q09-b", label: "joker" },
        { id: "q09-c", label: "genius" },
        { id: "q09-d", label: "therapist" },
      ],
    },
    {
      id: "q10",
      prompt: "what bothers you most?",
      intro: {
        kind: "zoom-away",
        src: "/sorting/annoyed.webp",
        width: 582,
        height: 615,
      },
      options: [
        { id: "q10-a", label: "wasted potential" },
        { id: "q10-b", label: "being stuck" },
        { id: "q10-c", label: "unkindness" },
        { id: "q10-d", label: "mess" },
      ],
    },
    {
      id: "q11",
      prompt: "how do you ask someone out?",
      intro: {
        kind: "slideshow",
        slides: [
          {
            src: "/sorting/askingsomeoneout-notebook.webp",
            width: 736,
            height: 737,
          },
          { src: "/sorting/askingsomeoneout2.webp", width: 735, height: 485 },
          {
            src: "/sorting/askingsomeoneout-shrek.webp",
            width: 735,
            height: 443,
          },
        ],
      },
      options: [
        { id: "q11-a", label: "i don't ask people out" },
        {
          id: "q11-b",
          label:
            "asking for their number, texting them, and figuring it out from there",
        },
        { id: "q11-c", label: "making a whole plan" },
        { id: "q11-d", label: "making a mutual friend ask" },
      ],
    },
    {
      id: "q12",
      prompt: "what makes the biggest impression when you meet someone new?",
      media: {
        kind: "image",
        src: "/sorting/impression-meangirls.webp",
        alt: "the mean girls posing together",
        width: 634,
        height: 737,
      },
      options: [
        {
          id: "q12-a",
          label: "who they are friends with and their social media presence",
        },
        {
          id: "q12-b",
          label: "how they talk and how intelligent they seem to be",
        },
        {
          id: "q12-c",
          label: "how they look, how they dress, and their music taste",
        },
        { id: "q12-d", label: "their demeanor, energy, and confidence" },
      ],
    },
    {
      id: "q13",
      prompt: "what do you think most about?",
      media: {
        kind: "image",
        src: "/sorting/thinkingbear.webp",
        alt: "a bear sitting by a lake looking at a mountain",
        width: 530,
        height: 800,
      },
      options: [
        { id: "q13-a", label: "the present" },
        { id: "q13-b", label: "the past" },
        { id: "q13-c", label: "the future" },
        { id: "q13-d", label: "i think about all of it, what do you mean…" },
      ],
    },
    {
      id: "q14",
      prompt: "do you think you are superior to the average population?",
      intro: {
        kind: "zoom-away",
        src: "/sorting/superior-ironman.webp",
        width: 735,
        height: 603,
      },
      options: [
        { id: "q14-a", label: "obviously" },
        { id: "q14-b", label: "yes, i think so in some aspects" },
        { id: "q14-c", label: "i'm probably average" },
        { id: "q14-d", label: "no" },
      ],
    },
    {
      id: "q15",
      prompt: "what would you rather be?",
      media: {
        kind: "image",
        src: "/sorting/remembered.webp",
        alt: "two aliens holding hands in a glowing field",
        width: 520,
        height: 431,
      },
      options: [
        { id: "q15-a", label: "trusted" },
        { id: "q15-b", label: "respected" },
        { id: "q15-c", label: "free" },
        { id: "q15-d", label: "loved" },
      ],
    },
  ],
};
