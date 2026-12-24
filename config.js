/* ✏️ EDIT ONLY THIS FILE. Keep the quotes and commas.
   Put pictures in the "photos" folder. */
const CONFIG = {
  // Photos and screenshots. kind: "photo" or "screenshot"
  memories: [
    { image: "photos/photo1.jpg", caption: "Write a caption here", description: "Add the story behind this one.", kind: "photo" },
    { image: "photos/photo2.jpg", caption: "Write a caption here", description: "", kind: "photo" },
    { image: "photos/photo3.jpg", caption: "Write a caption here", description: "", kind: "photo" },
    { image: "photos/photo4.jpg", caption: "Write a caption here", description: "", kind: "photo" },
    { image: "photos/screenshot1.jpg", caption: "A chat worth keeping", description: "", kind: "screenshot" }
  ],
  // Hidden notes. Replace with your own words.
  notes: [
    { title: "Something I appreciate about you", message: "You're someone I'm glad to call a close friend." },
    { title: "A little thing that makes you special", message: "(Write something only you would notice.)" },
    { title: "A moment worth remembering", message: "(Write a real moment you both remember.)" }
  ],
  // Optional song, e.g. "photos/song.mp3". Empty = built-in soft chime tune.
  music: ""
};

// Secret letters (put your own words here)
CONFIG.letters = [
  { title: "Open when you need a smile", message: "Consider this a reminder that you're appreciated." },
  { title: "Open on a long day", message: "Go gently. One thing at a time." },
  { title: "Just because", message: "(Write your own message here.)" }
];
// Five hidden treasures, in order: star, flower, envelope, bell, ribbon
CONFIG.treasures = ["You found a little star. Keep shining.", "A flower for you, no occasion needed.", "Hidden mail: you're a lovely friend to have.", "Ring it for good news in the new year.", "A ribbon, because you're a gift of a friend."];
// Letter unlocked by the puzzle
CONFIG.secret = "Dear Jhanvi, you solved it! (Add your secret letter here.)";
