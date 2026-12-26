import type { Language } from './mindmom-i18n'

export interface SyntheticPrompt {
  id: string
  text: Record<Language, string>
  options: Array<{
    id: string
    label: Record<Language, string>
  }>
  optional: boolean
}

export interface SyntheticCase {
  id: string
  label: string
  description: string
  availableInputs: string[]
  missingInputs: string[]
  observedPatterns: string[]
  uncertainty: string
  reviewStatus: 'pending' | 'reviewed'
  followUpStatus: 'not_requested' | 'requested'
  simulationLabel: 'Synthetic demonstration case'
}

export interface CompanionTurn {
  id: string
  text: Record<Language, string>
  nextPromptIds: string[]
}

export const syntheticQuestionnaireLabel: Record<Language, string> = {
  en: 'Synthetic wellbeing reflection',
  hi: 'काल्पनिक कल्याण चिंतन',
}

export const syntheticQuestionnaireNotice: Record<Language, string> = {
  en: 'A demonstration reflection only. It is not the EPDS, is not clinically validated, and does not assess or diagnose a health condition.',
  hi: 'यह केवल एक प्रदर्शन चिंतन है। यह EPDS नहीं है, चिकित्सकीय रूप से सत्यापित नहीं है, और किसी स्वास्थ्य स्थिति का आकलन या निदान नहीं करता।',
}

export const syntheticPrompts: SyntheticPrompt[] = [
  {
    id: 'daily-moments',
    text: {
      en: 'Over the past few days, how have ordinary moments felt for you?',
      hi: 'पिछले कुछ दिनों में, रोज़मर्रा के पल आपको कैसे महसूस हुए हैं?',
    },
    options: [
      { id: 'lighter', label: { en: 'Mostly manageable', hi: 'अधिकतर संभालने योग्य' } },
      { id: 'mixed', label: { en: 'A mixture of easier and harder moments', hi: 'आसान और कठिन पलों का मिश्रण' } },
      { id: 'heavy', label: { en: 'Often felt heavy', hi: 'अक्सर भारी महसूस हुए' } },
    ],
    optional: false,
  },
  {
    id: 'rest',
    text: {
      en: 'How has rest been fitting into your days?',
      hi: 'आपके दिनों में आराम के लिए जगह कैसी रही है?',
    },
    options: [
      { id: 'some-rest', label: { en: 'I have found some moments to rest', hi: 'मुझे आराम के कुछ पल मिले हैं' } },
      { id: 'interrupted', label: { en: 'Rest has been interrupted', hi: 'आराम में बार-बार रुकावट आई है' } },
      { id: 'little-rest', label: { en: 'I have had very little chance to rest', hi: 'मुझे आराम का बहुत कम अवसर मिला है' } },
    ],
    optional: false,
  },
  {
    id: 'support',
    text: {
      en: 'What kind of support would feel useful right now?',
      hi: 'इस समय किस तरह का सहयोग आपके लिए उपयोगी होगा?',
    },
    options: [
      { id: 'listen', label: { en: 'Someone to listen', hi: 'कोई जो मेरी बात सुने' } },
      { id: 'practical', label: { en: 'Practical help with everyday tasks', hi: 'रोज़मर्रा के कामों में व्यावहारिक मदद' } },
      { id: 'professional', label: { en: 'A conversation with a healthcare professional', hi: 'स्वास्थ्य पेशेवर से बातचीत' } },
      { id: 'unsure', label: { en: 'I am not sure yet', hi: 'मुझे अभी निश्चित नहीं है' } },
    ],
    optional: false,
  },
  {
    id: 'sharing',
    text: {
      en: 'Would you like to share anything else about how you are feeling?',
      hi: 'क्या आप अपनी भावनाओं के बारे में कुछ और साझा करना चाहेंगी?',
    },
    options: [
      { id: 'yes', label: { en: 'Yes, I would like to add a reflection', hi: 'हाँ, मैं एक चिंतन जोड़ना चाहूँगी' } },
      { id: 'no', label: { en: 'No, not right now', hi: 'नहीं, अभी नहीं' } },
      { id: 'skip', label: { en: 'Skip this prompt', hi: 'इस प्रश्न को छोड़ें' } },
    ],
    optional: true,
  },
]

export const companionTurns: Record<string, CompanionTurn> = {
  start: {
    id: 'start',
    text: {
      en: 'You can take this one moment at a time. What has felt most present for you today?',
      hi: 'आप एक समय में एक पल पर ध्यान दे सकती हैं। आज आपके मन में सबसे अधिक क्या रहा है?',
    },
    nextPromptIds: ['sharing', 'rest', 'support'],
  },
  sharing: {
    id: 'sharing',
    text: {
      en: 'Thank you for putting that into words. Would it help to pause, or would you like to explore what kind of support feels right?',
      hi: 'इसे शब्दों में साझा करने के लिए धन्यवाद। क्या आप थोड़ा रुकना चाहेंगी, या यह देखना चाहेंगी कि किस तरह का सहयोग सही लगेगा?',
    },
    nextPromptIds: ['pause', 'support'],
  },
  rest: {
    id: 'rest',
    text: {
      en: 'Rest can be difficult to find while caring for a new baby. Is there someone you trust who could help you make a little space for rest?',
      hi: 'नए बच्चे की देखभाल करते हुए आराम का समय निकालना कठिन हो सकता है। क्या कोई भरोसेमंद व्यक्ति है जो आपको थोड़ा आराम करने में मदद कर सके?',
    },
    nextPromptIds: ['support', 'pause'],
  },
  support: {
    id: 'support',
    text: {
      en: 'It is okay not to have a clear answer. You could consider talking with someone you trust or a qualified healthcare professional.',
      hi: 'स्पष्ट उत्तर न होना भी ठीक है। आप किसी भरोसेमंद व्यक्ति या योग्य स्वास्थ्य पेशेवर से बात करने पर विचार कर सकती हैं।',
    },
    nextPromptIds: ['pause', 'sharing'],
  },
  pause: {
    id: 'pause',
    text: {
      en: 'Let’s pause here. This scripted companion does not monitor emergencies or connect you with live support.',
      hi: 'आइए यहीं रुकते हैं। यह पूर्व-लिखित साथी आपात स्थितियों की निगरानी नहीं करता और न ही आपको लाइव सहायता से जोड़ता है।',
    },
    nextPromptIds: ['start'],
  },
}

export const syntheticCases: SyntheticCase[] = [
  {
    id: 'DEMO-104',
    label: 'Synthetic demonstration case',
    description: 'A sample reflection with a request to discuss everyday support.',
    availableInputs: ['Synthetic questionnaire reflections', 'Synthetic check-in reflection'],
    missingInputs: ['Voice', 'Wearable information', 'Verified clinical history'],
    observedPatterns: ['A request for practical support was selected in the demonstration flow.'],
    uncertainty: 'This record is synthetic. The available demonstration inputs cannot establish a clinical conclusion.',
    reviewStatus: 'pending',
    followUpStatus: 'requested',
    simulationLabel: 'Synthetic demonstration case',
  },
  {
    id: 'DEMO-208',
    label: 'Synthetic demonstration case',
    description: 'A sample reflection with incomplete information and no stated support preference.',
    availableInputs: ['Synthetic questionnaire reflections'],
    missingInputs: ['Wellbeing check-in', 'Voice', 'Wearable information', 'Verified clinical history'],
    observedPatterns: ['Some prompts were skipped in the demonstration flow.'],
    uncertainty: 'Skipped or missing information remains unknown. No low-risk or clinical interpretation is inferred.',
    reviewStatus: 'pending',
    followUpStatus: 'not_requested',
    simulationLabel: 'Synthetic demonstration case',
  },
  {
    id: 'DEMO-316',
    label: 'Synthetic demonstration case',
    description: 'A sample reflection that identifies a wish to speak with a professional.',
    availableInputs: ['Synthetic questionnaire reflections', 'Synthetic check-in reflection'],
    missingInputs: ['Voice', 'Wearable information', 'Verified clinical history'],
    observedPatterns: ['A conversation with a healthcare professional was selected in the demonstration flow.'],
    uncertainty: 'This record is synthetic and does not represent a real person, verified screening, or automated referral.',
    reviewStatus: 'reviewed',
    followUpStatus: 'requested',
    simulationLabel: 'Synthetic demonstration case',
  },
  {
    id: 'DEMO-427',
    label: 'Synthetic demonstration case',
    description: 'A sample reflection with mixed descriptions of everyday moments.',
    availableInputs: ['Synthetic questionnaire reflections'],
    missingInputs: ['Wellbeing check-in', 'Voice', 'Wearable information', 'Verified clinical history'],
    observedPatterns: ['The demonstration response described both easier and harder moments.'],
    uncertainty: 'A brief self-reported demonstration response cannot establish a health status.',
    reviewStatus: 'pending',
    followUpStatus: 'not_requested',
    simulationLabel: 'Synthetic demonstration case',
  },
]

export const syntheticWearableExample = {
  label: 'Synthetic wearable example',
  description: 'A display-only example, not linked to a person or device.',
  status: 'Unavailable for personal assessment',
} as const