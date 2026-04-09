// ═══════════════════════════════════════════════════════
// SHIFT — Transformation Protocols
// These are the structured NLP & Hypnotherapy programs
// that users work through. The AI personalizes content
// but the STRUCTURE is fixed and deliberate.
// ═══════════════════════════════════════════════════════

export const BELIEF_CATEGORIES = [
  { id: 'self_worth', label: 'Self-Worth', icon: '◯', description: 'How you see yourself — your value, capabilities, and deserving' },
  { id: 'relationships', label: 'Relationships', icon: '◈', description: 'How you connect with others — trust, love, vulnerability' },
  { id: 'abundance', label: 'Abundance', icon: '◇', description: 'Your relationship with money, success, and having enough' },
  { id: 'fear_safety', label: 'Fear & Safety', icon: '△', description: 'What feels dangerous — risk, change, the unknown' },
  { id: 'purpose', label: 'Purpose', icon: '☆', description: 'Your sense of direction, meaning, and what you\'re here for' },
  { id: 'control', label: 'Control & Power', icon: '◎', description: 'How much agency you feel you have over your life' },
]

// Each scanner question is designed to surface specific limiting beliefs
// without the user knowing that's what's happening.
// Uses embedded presuppositions and clean language patterns.
export const SCANNER_QUESTIONS = [
  // Self-Worth
  {
    category: 'self_worth',
    phase: 1,
    prompt: 'When you imagine yourself achieving something you deeply want, what\'s the first thought that follows?',
    type: 'open',
  },
  {
    category: 'self_worth',
    phase: 1,
    prompt: 'How comfortable are you receiving compliments or praise?',
    type: 'scale',
    scale: { min: 1, max: 7, minLabel: 'Very uncomfortable', maxLabel: 'Completely at ease' },
  },
  {
    category: 'self_worth',
    phase: 1,
    prompt: 'Which of these feels most true right now?',
    type: 'choice',
    options: [
      'I need to prove myself before I can feel good about who I am',
      'I often feel like I\'m not doing enough',
      'I\'m harder on myself than I am on anyone else',
      'I feel good about who I am most of the time',
    ],
  },
  // Relationships
  {
    category: 'relationships',
    phase: 1,
    prompt: 'When someone gets close to you, what do you notice happening inside?',
    type: 'open',
  },
  {
    category: 'relationships',
    phase: 1,
    prompt: 'How easy is it for you to ask for help?',
    type: 'scale',
    scale: { min: 1, max: 7, minLabel: 'Nearly impossible', maxLabel: 'Very easy' },
  },
  {
    category: 'relationships',
    phase: 1,
    prompt: 'Which pattern do you recognize most?',
    type: 'choice',
    options: [
      'I give more than I receive in most relationships',
      'I keep people at a distance to stay safe',
      'I lose myself when I\'m in a close relationship',
      'My relationships feel balanced and nourishing',
    ],
  },
  // Abundance
  {
    category: 'abundance',
    phase: 1,
    prompt: 'Complete this sentence honestly: "Money is..."',
    type: 'open',
  },
  {
    category: 'abundance',
    phase: 1,
    prompt: 'How much do you believe good things can last?',
    type: 'scale',
    scale: { min: 1, max: 7, minLabel: 'They always end', maxLabel: 'Absolutely, they can' },
  },
  {
    category: 'abundance',
    phase: 1,
    prompt: 'What feels most familiar?',
    type: 'choice',
    options: [
      'When something good happens, I wait for the other shoe to drop',
      'I feel guilty when I have more than others',
      'I believe I have to struggle to earn what I get',
      'I trust that there\'s enough for me and everyone else',
    ],
  },
  // Fear & Safety
  {
    category: 'fear_safety',
    phase: 1,
    prompt: 'What\'s the worst thing that could happen if you fully went after what you want?',
    type: 'open',
  },
  {
    category: 'fear_safety',
    phase: 1,
    prompt: 'How comfortable are you with uncertainty?',
    type: 'scale',
    scale: { min: 1, max: 7, minLabel: 'It paralyzes me', maxLabel: 'I thrive in it' },
  },
  {
    category: 'fear_safety',
    phase: 1,
    prompt: 'Which statement resonates most?',
    type: 'choice',
    options: [
      'I often choose safety over growth',
      'I worry about things that haven\'t happened yet',
      'Change feels threatening even when I know it\'s good',
      'I feel capable of handling whatever comes',
    ],
  },
  // Purpose
  {
    category: 'purpose',
    phase: 1,
    prompt: 'If fear and money weren\'t factors, how would you spend your time?',
    type: 'open',
  },
  {
    category: 'purpose',
    phase: 1,
    prompt: 'How connected do you feel to a sense of purpose?',
    type: 'scale',
    scale: { min: 1, max: 7, minLabel: 'Completely lost', maxLabel: 'Deeply aligned' },
  },
  // Control & Power
  {
    category: 'control',
    phase: 1,
    prompt: 'How much influence do you feel you have over the direction of your life?',
    type: 'scale',
    scale: { min: 1, max: 7, minLabel: 'Life happens to me', maxLabel: 'I create my life' },
  },
  {
    category: 'control',
    phase: 1,
    prompt: 'Which feels most true?',
    type: 'choice',
    options: [
      'Other people\'s actions control how I feel',
      'I often feel powerless to change my circumstances',
      'I know I have choices but something holds me back from making them',
      'I feel empowered to shape my reality',
    ],
  },
]

// ═══════════════════════════════════════════════════════
// REPROGRAMMING PROTOCOLS
// Each protocol is a structured multi-step transformation
// ═══════════════════════════════════════════════════════

export const PROTOCOLS = [
  {
    id: 'belief_rewrite',
    name: 'Belief Rewrite',
    icon: '⟲',
    duration: '15-20 min',
    description: 'Identify a limiting belief, trace it to its origin, and install a new empowering belief in its place.',
    category: 'core',
    steps: [
      {
        id: 'identify',
        title: 'Surface the Belief',
        instruction: 'Select a belief that\'s been holding you back, or let the system suggest one based on your scan.',
        type: 'belief_select', // UI shows their identified beliefs to pick from
      },
      {
        id: 'feel',
        title: 'Feel It Fully',
        instruction: 'Close your eyes for a moment. Say this belief to yourself silently. Notice where you feel it in your body. Notice how strong it feels.',
        type: 'body_scan', // Interactive body map + intensity slider
      },
      {
        id: 'origin',
        title: 'Trace the Origin',
        instruction: 'When was the first time you remember feeling this way? Don\'t overthink it — let the memory come.',
        type: 'open_response',
        ai_prompt: 'The user is tracing the origin of their limiting belief: "{belief}". They shared this memory: "{response}". Generate a brief, warm 2-sentence acknowledgment that validates this memory and gently reframes it — help them see that this belief was a child\'s way of making sense of the world, and that younger self was doing their best to stay safe. Do NOT use therapy jargon.',
      },
      {
        id: 'reframe',
        title: 'See It Differently',
        instruction: '',  // AI generates this based on their belief + origin
        type: 'ai_guided', // AI generates the reframe content
        ai_prompt: 'The user has a limiting belief: "{belief}". It originated from: "{origin}". Generate a powerful perspective shift — 3-4 sentences that help them see this belief as a protective strategy that served them as a child but no longer fits who they\'re becoming. End with a question: "What would you like to believe instead?" Be warm, direct, no jargon.',
      },
      {
        id: 'new_belief',
        title: 'Choose Your New Belief',
        instruction: 'What do you want to believe instead? Write it in the present tense, as if it\'s already true.',
        type: 'open_response',
        ai_prompt: 'The user wants to replace "{belief}" with this new belief: "{response}". If their new belief is well-formed (present tense, positive, personal), affirm it powerfully in 1 sentence. If it could be stronger, gently suggest a refined version while honoring their words. Keep it to 2 sentences max.',
      },
      {
        id: 'install',
        title: 'Installation',
        instruction: '',
        type: 'guided_experience', // Full guided hypnotherapy-style installation
        ai_prompt: 'Generate a guided inner experience (4-5 paragraphs) to install the new belief: "{new_belief}", replacing the old belief: "{belief}". Use hypnotherapeutic language: present tense, sensory-rich, permissive suggestions ("you might notice...", "perhaps you can feel..."), embedded commands, metaphor. Include: progressive relaxation (brief), visualization of releasing the old belief, vivid installation of the new belief, future pacing (imagining tomorrow/next week living from this new belief). Use "..." for natural pauses. Make it beautiful and powerful.',
      },
      {
        id: 'anchor',
        title: 'Set Your Anchor',
        instruction: 'Choose a simple physical gesture — pressing your thumb and finger together, touching your heart, placing your hand on your chest. This will be your anchor. Every time you use this gesture, you\'ll reconnect with this new belief.',
        type: 'anchor_set', // UI guides them through anchoring
      },
      {
        id: 'complete',
        title: 'Integration',
        instruction: '',
        type: 'ai_guided',
        ai_prompt: 'The user just completed a Belief Rewrite protocol. Old belief: "{belief}" → New belief: "{new_belief}". Generate a brief (2-3 sentence) closing that honors what they just did, reminds them of their anchor, and suggests noticing how things feel different over the next few days. Warm, grounded, no hype.',
      },
    ],
  },
  {
    id: 'pattern_interrupt',
    name: 'Pattern Interrupt',
    icon: '⚡',
    duration: '10-12 min',
    description: 'Break an automatic emotional or behavioral pattern and install a new response.',
    category: 'core',
    steps: [
      {
        id: 'identify_pattern',
        title: 'Name the Pattern',
        instruction: 'Describe the pattern you want to break. What triggers it? What do you automatically do or feel?',
        type: 'structured_input',
        fields: [
          { id: 'trigger', label: 'What triggers it?', placeholder: 'e.g., "When someone criticizes me..."' },
          { id: 'response', label: 'What happens automatically?', placeholder: 'e.g., "I shut down and go quiet"' },
          { id: 'cost', label: 'What does this pattern cost you?', placeholder: 'e.g., "I never speak up for myself"' },
        ],
      },
      {
        id: 'intensity',
        title: 'Rate the Intensity',
        instruction: 'Think about the last time this pattern ran. How intense was the reaction?',
        type: 'scale',
        scale: { min: 1, max: 10, minLabel: 'Barely noticeable', maxLabel: 'Overwhelming' },
      },
      {
        id: 'scramble',
        title: 'Scramble the Pattern',
        instruction: '',
        type: 'guided_experience',
        ai_prompt: 'Generate a pattern interrupt / scramble exercise (3-4 paragraphs). The user\'s pattern: Trigger: "{trigger}", Response: "{response}". Guide them through a visualization where they replay the triggering scene but make it absurd — shrink the trigger, add cartoon music, run it backwards, change the colors. The goal is to break the automatic emotional charge. Use NLP submodality shifts naturally without naming them. Playful but purposeful tone.',
      },
      {
        id: 'new_response',
        title: 'Install New Response',
        instruction: 'Now imagine that same trigger happening — but this time, you respond exactly how you WANT to. What does that look like?',
        type: 'open_response',
        ai_prompt: 'The user wants to respond to "{trigger}" with: "{response}". Generate a brief (2 paragraph) guided visualization where they vividly rehearse this new response — seeing it, feeling it, making it real. Use future pacing. End with: "The next time this situation arises, you might be surprised by how naturally this new response comes."',
      },
      {
        id: 'test',
        title: 'Test It',
        instruction: 'Think about that trigger one more time. How intense does it feel now?',
        type: 'scale',
        scale: { min: 1, max: 10, minLabel: 'Barely noticeable', maxLabel: 'Overwhelming' },
      },
      {
        id: 'complete',
        title: 'Integration',
        instruction: '',
        type: 'ai_guided',
        ai_prompt: 'The user completed a Pattern Interrupt. Trigger: "{trigger}", Old response: "{old_response}", New response: "{new_response}", Intensity before: {before}/10, Intensity after: {after}/10. Generate a 2-sentence closing acknowledging the shift (reference the numbers if they changed significantly). Encourage them to notice the difference in real life over the next few days.',
      },
    ],
  },
  {
    id: 'identity_shift',
    name: 'Identity Shift',
    icon: '◈',
    duration: '20-25 min',
    description: 'Connect with your future self — the version of you that has already transformed — and begin living from that identity now.',
    category: 'core',
    steps: [
      {
        id: 'current',
        title: 'Who You Are Now',
        instruction: 'In a few words, how would you describe who you are right now? Not who you want to be — who you currently feel yourself to be.',
        type: 'open_response',
      },
      {
        id: 'future',
        title: 'Who You\'re Becoming',
        instruction: 'Now describe the version of you that has already made the shift. How do they carry themselves? How do they feel when they wake up? What\'s different about their energy?',
        type: 'open_response',
      },
      {
        id: 'gap',
        title: 'The Gap',
        instruction: '',
        type: 'ai_guided',
        ai_prompt: 'The user describes their current self as: "{current}". Their future self as: "{future}". Generate 2-3 sentences that gently and insightfully name the gap between these two — not as a problem, but as the space where transformation happens. End with: "Let\'s close that gap right now."',
      },
      {
        id: 'meet_future_self',
        title: 'Meeting Your Future Self',
        instruction: '',
        type: 'guided_experience',
        ai_prompt: 'Generate a powerful guided visualization (5-6 paragraphs) where the user meets their future self. Their current self: "{current}". Their future self: "{future}". Structure: 1) Brief relaxation and going inward, 2) Walking down a path toward their future self, 3) Meeting them — what they look like, how they feel, 4) Their future self gives them one piece of wisdom (make it specific to their situation), 5) Integration — feeling the future self merge with them, becoming one, 6) Coming back with this new energy. Rich sensory language, present tense, hypnotherapeutic pacing.',
      },
      {
        id: 'one_thing',
        title: 'One Thing Different',
        instruction: 'Your future self is now part of you. What\'s ONE thing you\'ll do differently today — even something small — that this version of you would do?',
        type: 'open_response',
        ai_prompt: 'The user committed to this action: "{response}". Affirm it in 1 powerful sentence that connects it to their larger transformation. Make them feel the weight and beauty of this small step.',
      },
      {
        id: 'complete',
        title: 'New Identity Anchored',
        instruction: '',
        type: 'ai_guided',
        ai_prompt: 'Close the Identity Shift protocol. The user is shifting from "{current}" to "{future}" and committed to: "{one_thing}". Generate a 2-3 sentence powerful closing. Reference their specific shift. Remind them that identity is built one choice at a time, and they just made the first one.',
      },
    ],
  },
  {
    id: 'state_change',
    name: 'Quick State Change',
    icon: '↻',
    duration: '3-5 min',
    description: 'Rapidly shift your emotional state when you\'re stuck in a negative loop.',
    category: 'quick',
    steps: [
      {
        id: 'current_state',
        title: 'Where Are You Now?',
        instruction: 'What are you feeling right now?',
        type: 'emotion_select',
        options: ['Anxious', 'Stuck', 'Overwhelmed', 'Frustrated', 'Sad', 'Angry', 'Numb', 'Scattered'],
      },
      {
        id: 'desired_state',
        title: 'Where Do You Want to Be?',
        instruction: 'How do you want to feel?',
        type: 'emotion_select',
        options: ['Calm', 'Focused', 'Confident', 'Energized', 'Clear', 'Grounded', 'Open', 'Peaceful'],
      },
      {
        id: 'shift',
        title: 'The Shift',
        instruction: '',
        type: 'guided_experience',
        ai_prompt: 'Generate a quick state change exercise (2-3 paragraphs). The user feels "{current_state}" and wants to feel "{desired_state}". Use a combination of: 1) Brief body awareness (3 deep breaths with specific instruction), 2) A vivid 30-second visualization that embodies the desired state, 3) An anchoring moment. Keep it punchy, immediate, present-tense. This should feel like a reset button, not a therapy session.',
      },
      {
        id: 'check',
        title: 'Check In',
        instruction: 'How do you feel now?',
        type: 'scale',
        scale: { min: 1, max: 7, minLabel: 'No change', maxLabel: 'Completely shifted' },
      },
    ],
  },
]

// Daily practice content
export const DAILY_PRACTICES = {
  morning: {
    id: 'morning_intention',
    name: 'Morning Intention',
    icon: '☀',
    duration: '5 min',
    description: 'Set your direction for the day from your new identity.',
  },
  evening: {
    id: 'evening_reflection',
    name: 'Evening Reflection',
    icon: '☽',
    duration: '5 min',
    description: 'Notice what shifted today. Celebrate the smallest changes.',
  },
}

// AI prompt templates for daily practices
export const DAILY_AI_PROMPTS = {
  morning: 'The user is doing their morning intention practice. Their current transformation focus: "{focus}". Their new belief: "{new_belief}". Generate a brief morning intention (3-4 sentences) that: 1) Acknowledges where they are on their journey, 2) Sets a clear intention for the day rooted in their new belief, 3) Ends with a single powerful affirmation in their voice. Present tense, personal, warm.',
  evening: 'The user is reflecting on their day. Their focus: "{focus}". They noticed: "{reflection}". Generate a brief evening reflection (2-3 sentences) that: 1) Acknowledges what they noticed (even if nothing changed — that\'s awareness too), 2) Connects it to their larger transformation, 3) Closes the day with peace. Warm, grounding, honest.',
}
