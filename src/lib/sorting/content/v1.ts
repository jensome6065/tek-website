import type { PublicQuizContent } from "@/lib/sorting/types";

/**
 * Public quiz wording for Quiz Version 1 (`2026-v1`).
 * Safe to import from client components. No weights or house scores.
 * After real submissions exist, do not mutate wording in place; ship a new version.
 */
export const sortingQuizContentV1: PublicQuizContent = {
  id: "2026-v1",
  revision: 1,
  label: "Fall 2026 Sorting",
  questions: [
    {
      id: "q01",
      prompt:
        "You're offered $10,000 to disappear for a week. What's your first thought?",
      options: [
        { id: "q01-a", label: "How much of that is taxable?" },
        { id: "q01-b", label: "Who would notice first?" },
        { id: "q01-c", label: "Can I choose where I disappear to?" },
        { id: "q01-d", label: "What exactly counts as disappearing?" },
      ],
    },
    {
      id: "q02",
      prompt: "You accidentally join a cult. How long until you realize?",
      options: [
        { id: "q02-a", label: "Immediately. I've read the fine print." },
        { id: "q02-b", label: "After I've made a few friends." },
        { id: "q02-c", label: "When they start asking for money." },
        { id: "q02-d", label: "I might be running it by then." },
      ],
    },
    {
      id: "q03",
      prompt:
        "You wake up and everyone on Earth has forgotten who you are. What do you do?",
      options: [
        { id: "q03-a", label: "Start a completely new life." },
        {
          id: "q03-b",
          label: "Find someone and try to convince them we know each other.",
        },
        { id: "q03-c", label: "Figure out what caused this." },
        { id: "q03-d", label: "Go home and assess the situation." },
      ],
    },
    {
      id: "q04",
      prompt: "You're stuck in an elevator with three strangers. What happens?",
      options: [
        { id: "q04-a", label: "We figure out how to get out." },
        { id: "q04-b", label: "I leave knowing everyone's life story." },
        { id: "q04-c", label: "I quietly wait for help." },
        { id: "q04-d", label: "Somehow we start playing a game." },
      ],
    },
    {
      id: "q05",
      prompt: "What is your most toxic trait?",
      options: [
        { id: "q05-a", label: "I think I'm right most of the time." },
        { id: "q05-b", label: "I say yes to things I don't want to do." },
        { id: "q05-c", label: "I need things done a certain way." },
        { id: "q05-d", label: "I get bored way too easily." },
      ],
    },
    {
      id: "q06",
      prompt: "You have to fight 100 of something. What are you choosing?",
      options: [
        { id: "q06-a", label: "100 duck-sized horses" },
        { id: "q06-b", label: "100 angry toddlers" },
        { id: "q06-c", label: "100 sentient Roombas" },
        { id: "q06-d", label: "100 versions of myself" },
      ],
    },
    {
      id: "q07",
      prompt: "Someone cuts you in line.",
      options: [
        { id: "q07-a", label: "Say something immediately." },
        { id: "q07-b", label: "Assume they didn't notice." },
        { id: "q07-c", label: "Give them a death stare." },
        { id: "q07-d", label: "Start plotting a disproportionate response." },
      ],
    },
    {
      id: "q08",
      prompt: "Among your friends, what role do you play?",
      options: [
        { id: "q08-a", label: "Planner" },
        { id: "q08-b", label: "Joker" },
        { id: "q08-c", label: "Observer" },
        { id: "q08-d", label: "Therapist" },
      ],
    },
    {
      id: "q09",
      prompt: "What makes the biggest impression when you meet someone new?",
      options: [
        {
          id: "q09-a",
          label:
            "How they look, how they dress, and their social media presence",
        },
        {
          id: "q09-b",
          label:
            "How they talk, how smart they seem to be, and their political views",
        },
        {
          id: "q09-c",
          label: "Who they are friends with and their music taste",
        },
        {
          id: "q09-d",
          label: "Their demeanor, energy, and confidence",
        },
      ],
    },
    {
      id: "q10",
      prompt: "What do you think most about?",
      options: [
        { id: "q10-a", label: "The present" },
        { id: "q10-b", label: "The past" },
        { id: "q10-c", label: "The future" },
        {
          id: "q10-d",
          label: "I think about all of it, what do you mean…",
        },
      ],
    },
    {
      id: "q11",
      prompt: "Birks with socks or no?",
      options: [
        { id: "q11-a", label: "Yes" },
        { id: "q11-b", label: "No" },
        { id: "q11-c", label: "Depends on the situation" },
        { id: "q11-d", label: "I don’t wear Birks" },
      ],
    },
    {
      id: "q12",
      prompt: "What would you enjoy the most?",
      options: [
        { id: "q12-a", label: "A long talk" },
        { id: "q12-b", label: "A day that goes exactly as planned" },
        { id: "q12-c", label: "Winning" },
        { id: "q12-d", label: "Exploring somewhere new" },
      ],
    },
    {
      id: "q13",
      prompt: "Which do you most resonate with?",
      options: [
        { id: "q13-a", label: "I notice how people are feeling" },
        { id: "q13-b", label: "I remember the little details" },
        { id: "q13-c", label: "I figure things out" },
        { id: "q13-d", label: "I try things" },
      ],
    },
    {
      id: "q14",
      prompt: "Do you think you are superior to the average population?",
      options: [
        { id: "q14-a", label: "Obviously" },
        { id: "q14-b", label: "Yes, I think so in some aspects" },
        { id: "q14-c", label: "I’m probably average" },
        { id: "q14-d", label: "No" },
      ],
    },
    {
      id: "q15",
      prompt: "You wake up and time has stopped. What do you do next?",
      options: [
        {
          id: "q15-a",
          label: "Go to your best friend’s house to make sure they are okay",
        },
        {
          id: "q15-b",
          label:
            "Get a head start on everything. Finish your work, learn a skill you’ve been meaning to.",
        },
        {
          id: "q15-c",
          label:
            "Make sure your home is locked and everything is in order, then try to work out how to get time running again",
        },
        {
          id: "q15-d",
          label:
            "Go somewhere you’re definitely not allowed to be, like a museum after hours or the cockpit of a frozen plane",
        },
      ],
    },
    {
      id: "q16",
      prompt: "What bothers you most?",
      options: [
        { id: "q16-a", label: "Wasted potential" },
        { id: "q16-b", label: "Being stuck" },
        { id: "q16-c", label: "Unkindness" },
        { id: "q16-d", label: "Mess" },
      ],
    },
    {
      id: "q17",
      prompt: "What do you trust?",
      options: [
        { id: "q17-a", label: "My gut" },
        { id: "q17-b", label: "My people" },
        { id: "q17-c", label: "My plan" },
        { id: "q17-d", label: "My judgment" },
      ],
    },
    {
      id: "q18",
      prompt: "What would you rather be?",
      options: [
        { id: "q18-a", label: "Trusted" },
        { id: "q18-b", label: "Respected" },
        { id: "q18-c", label: "Free" },
        { id: "q18-d", label: "Loved" },
      ],
    },
    {
      id: "q19",
      prompt: "How do you ask someone out?",
      options: [
        { id: "q19-a", label: "I don’t ask people out" },
        {
          id: "q19-b",
          label:
            "Asking for their number, texting them, and figuring it out from there",
        },
        { id: "q19-c", label: "Making a whole plan" },
        { id: "q19-d", label: "You make a mutual friend ask" },
      ],
    },
    {
      id: "q20",
      prompt: "Who are you most attracted to?",
      options: [
        {
          id: "q20-a",
          label: "Someone who remembers how you take your coffee",
        },
        {
          id: "q20-b",
          label: "Someone who’s weirdly competitive about board games",
        },
        {
          id: "q20-c",
          label:
            "Someone who always has a phone charger, snacks, and a good spotify playlist on them",
        },
        {
          id: "q20-d",
          label: "Someone who once said “let’s just drive” and meant it",
        },
      ],
    },
  ],
};
