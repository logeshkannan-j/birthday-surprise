/* ============================================================================
   "The Memories That Never Fade" – everything you may want to change lives here.
   Names, date, every line of text, timings, music and optional character art.
   ========================================================================== */
export default {
  recipient: 'Helen Darlu',        // the name in the sky and in the final lines
  date: '2026-12-01',              // her birthday (shown nowhere by default; kept here for reference)

  text: {
    wishTitle: 'Make a wish…',
    // she opens the microphone and says it: the candle goes out and the film begins (tapping the candle works too)
    wishHint: 'Tap the microphone and say “It’s my birthday!” – the candle will go out and the film will begin. Or simply tap the candle.',
    micButton: '🎤  Say “It’s my birthday!”',
    micListening: '🎤  Listening… say “It’s my birthday!”',
    micHeard: 'I heard: ',
    micUnavailable: 'Microphone unavailable – just tap the candle',
    speechLang: 'en-IN',
    // browsers that cannot recognise speech: blow into the microphone instead
    wishHintBlow: 'Tap the candle to blow it out',
    micBlowButton: 'or blow into your microphone',
    micBlowListening: 'Listening… blow gently',
    // one subtitle per scene (empty = no subtitle). Scene 0 is the candle.
    subtitles: {
      1: 'After the cake and the candles… a quiet night by the sea.',
      4: 'A long time ago, he gave her Snowki…',
      8: 'Who sent this…? She turns and searches the whole shore.',
      9: 'Behind the tree, he holds his breath – she must not see him.'
    },
    // the names shown above the subtitles
    speakers: { snowki: 'Snowki', man: 'Loki' },
    // what Snowki and Loki say while he kneels with Snowki in his arms (cinematic subtitles at the bottom). dur = seconds on screen
    // (about 14 characters a second); the lines are placed in scene 5 of js/timeline.js
    dialogue: {
      why: { who: 'snowki', text: 'Loki… it’s really you. Why did you come all the way here?', dur: 5.0 },
      surprise: { who: 'man', text: 'Only to give her a surprise, Snowki.', dur: 3.5 },
      promise: { who: 'man', text: 'I promised her, long ago, that I would surprise her on every birthday.', dur: 5.9 },
      leave: { who: 'man', text: 'So this year too, I came. I’ll give her this surprise… and then I’ll leave.', dur: 6.3 },
      hello: { who: 'snowki', text: 'Won’t you even say hello? Shall I tell her you’re here?', dur: 4.8 },
      noAsk: { who: 'man', text: 'No. I won’t ask her for anything, and you don’t have to tell her I was here.', dur: 6.3 },
      hurt: { who: 'man', text: 'She once told me that however hard I tried to make her happy, I only gave her more hurt.', dur: 7.2 },
      happy: { who: 'man', text: 'So now, seeing her happy is all I want. That is enough for me.', dur: 5.3 },
      same: { who: 'man', text: 'My heart will always stay the same.', dur: 3.4 },
      care: { who: 'man', text: 'Please, Snowki… take this to her, and take care of her for me.', dur: 5.3 }
    },
    // the birthday message written into the fireworks. {NAME} becomes the recipient in capitals.
    skyMessage: ['HAPPY BIRTHDAY', '{NAME}'],
    skyHeart: true,                // ❤️ after the name
    finalLines: [
      'Not every surprise requires presence.\nOnce again – happy birthday, my past.'
    ],
    watchAgain: 'Watch again',
    continue: 'Continue',
    skip: 'Skip',
    mute: 'Sound off', unmute: 'Sound on'
  },

  // seconds per scene (scene 0 waits for the wish). Total ≈ 166 s.
  // 1 opening · 2 Jessi and Snowki notice him · 3 he steps out, Snowki goes to him · 4 the memory · 5 the conversation (Snowki and Loki, 65 s)
  // 6 Snowki returns while he hides · 7 he lights the fuse · 8 she searches the shore · 9 Helen stays with Jessi and Snowki; he watches from behind the tree, happy
  timings: { 1: 12, 2: 10, 3: 13, 4: 10, 5: 65, 6: 12, 7: 14, 8: 9, 9: 21 },

  // drop an mp3 here to replace the generated score (waves, wind and firework sounds stay)
  music: '/assets/music.mp3',

  // Optional: your own character art. Set e.g. helen: { src: '/assets/helen.png', height: 75, anchorX: 0.5, anchorY: 1 }
  // height is in character units (Helen seated ≈ 75, the boy standing ≈ 104, the dog sitting ≈ 41).
  // Drawn images get breathing, lighting, shadows and depth of field; the built-in rigs also get hair/cloth physics.
  assets: { helen: null, boy: null, dog: null, teddy: null },

  // Optional AI-generated video per scene (made with tools/generate-clips.mjs using Seedance 2.5 or Veo 3.1).
  // e.g. clips: { 1: 'clips/s1.mp4', 7: 'clips/s7.mp4' }. A clip replaces the painted world for that scene;
  // subtitles, the sky message sparks, light and the final lines still play on top. clips/clips.json (written by
  // the tool) is picked up automatically, so you normally leave this empty.
  clips: {},

  quality: 'auto'                  // 'auto' | 'high' | 'medium' | 'low'
};
