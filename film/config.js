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
    // what Snowki and he say (cinematic subtitles at the bottom). dur = seconds on screen
    dialogue: {
      snowki1: { who: 'snowki', text: 'It’s you! Hiding behind the tree again? Come and say hi to her!', dur: 3.5 },
      man1: { who: 'man', text: 'Shh… she mustn’t see me. Tonight is only about her smile.', dur: 3.6 },
      man2: { who: 'man', text: 'Take this back to her. When the sky lights up, I’ll be right here – behind this tree.', dur: 4.8 }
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

  // seconds per scene (scene 0 waits for the wish). Total ≈ 117 s.
  // 1 opening · 2 Jessi and Snowki notice him · 3 he steps out, Snowki goes to him · 4 the memory · 5 the conversation
  // 6 Snowki returns while he hides · 7 he lights the fuse · 8 she searches the shore · 9 Helen stays with Jessi and Snowki; he watches from behind the tree, happy
  timings: { 1: 12, 2: 10, 3: 13, 4: 10, 5: 16, 6: 12, 7: 14, 8: 9, 9: 21 },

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
