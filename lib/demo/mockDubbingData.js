// Mock presentation data used exclusively for the interactive landing-page demos.
// No live AI processing, transcription, translation, or audio synthesis occurs here.

export const mockDemoScenes = [
  {
    id: 'scene-1',
    title: 'Action Sequence',
    originalText: "You have no idea what you're dealing with.",
    translations: {
      urdu: 'آپ اس کے بارے میں پوری طرح تیار نہیں ہیں۔',
      hindi: 'आपको अंदाज़ा नहीं है कि आप किस चीज़ का सामना कर रहे हैं।',
    },
    tone: 'Cinematic / Intense',
  },
  {
    id: 'scene-2',
    title: 'Dialogue Scene',
    originalText: 'An idea is like a virus. Resilient, highly contagious.',
    translations: {
      urdu: 'ایک خیال وائرس کی طرح ہوتا ہے—مضبوط اور بہت متعدی۔',
      hindi: 'एक विचार वायरस की तरह होता है—मज़बूत और बेहद संक्रामक।',
    },
    tone: 'Philosophical / Calm',
  },
];

export const mockPipelineSteps = [
  { id: 'speech', label: 'Speech recognition (sample)', durationMs: 1200 },
  { id: 'translate', label: 'Translation (sample)', durationMs: 1500 },
  { id: 'voice', label: 'Voice generation (sample)', durationMs: 1700 },
  { id: 'sync', label: 'Sync & export (sample)', durationMs: 1300 },
];

export const mockShowcaseSegments = [
  {
    label: 'Opening',
    time: '00:00 - 00:12',
    original: "You have no idea what you're dealing with.",
    dub: 'آپ اس کا مطلب پوری طرح سمجھ نہیں پاتے۔',
    tone: 'Angry',
  },
  {
    label: 'Climax',
    time: '00:12 - 00:28',
    original: "You don't understand what's at stake.",
    dub: 'آپ اس کے نتیجے کو سمجھ نہیں رہے۔',
    tone: 'Serious',
  },
  {
    label: 'Resolution',
    time: '00:28 - 00:46',
    original: 'There are rules in this world. And consequences.',
    dub: 'اس دنیا میں قوانین ہیں اور ان کے نتائج بھی۔',
    tone: 'Calm',
  },
];
