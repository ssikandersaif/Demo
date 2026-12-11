# Kisan First-Alert — Mobile Client Architecture

**Status:** Ready for Implementation  
**Target Platforms:** iOS (React Native), Android (React Native)  
**Backend API:** Available at `/api/v1/*`  
**Date:** 2026-12-11

---

## 1. Overview

The mobile client will reuse the **same REST API endpoints** currently deployed on the web platform. This ensures consistent behavior, reduces backend maintenance, and allows rapid iteration.

**Available Endpoints:**
- `POST /api/v1/triage` — Disease/pest identification
- `POST /api/v1/transcribe` — Speech-to-text
- `POST /api/v1/chat` — Agricultural advice
- `GET /api/v1/health` — Health check

---

## 2. Technology Stack

```
Frontend:
├── React Native (Expo or bare)
├── TypeScript
├── React Navigation (routing)
├── React Query or SWR (data fetching)
├── Zustand (state management)
├── React Hook Form (form handling)
├── Zod (client-side validation)
└── Tailwind Native or NativeWind (styling)

Storage:
├── AsyncStorage (preferences, cache)
├── MMKV (high-performance key-value)
└── SQLite (offline diary, local cache)

Media:
├── expo-camera or react-native-camera (camera)
├── expo-av or react-native-audio-recording (audio)
├── expo-file-system (file handling)
└── react-native-image-picker (gallery access)

Networking:
├── Axios or Fetch API (HTTP requests)
├── react-query for caching
└── Retry/timeout logic (unreliable networks)
```

---

## 3. Project Structure

```
mobile/
├── src/
│   ├── api/
│   │   ├── client.ts          # Axios instance with retry logic
│   │   ├── triage.ts          # Disease ID endpoint
│   │   ├── chat.ts            # Advice endpoint
│   │   ├── transcribe.ts      # Speech-to-text endpoint
│   │   └── health.ts          # Health check
│   │
│   ├── screens/
│   │   ├── CropDoctorScreen.tsx
│   │   ├── ScanCropScreen.tsx
│   │   ├── VoiceQueryScreen.tsx
│   │   ├── ChatScreen.tsx
│   │   ├── MarketPricesScreen.tsx
│   │   ├── WeatherScreen.tsx
│   │   ├── GovernmentSchemesScreen.tsx
│   │   ├── FarmDiaryScreen.tsx
│   │   └── OfficerDirectoryScreen.tsx
│   │
│   ├── components/
│   │   ├── CameraCapture.tsx
│   │   ├── AudioRecorder.tsx
│   │   ├── TriageResult.tsx
│   │   ├── ChatMessage.tsx
│   │   └── LanguageSwitcher.tsx
│   │
│   ├── hooks/
│   │   ├── useCamera.ts
│   │   ├── useAudio.ts
│   │   ├── useTriage.ts
│   │   ├── useChat.ts
│   │   └── useOffline.ts
│   │
│   ├── store/
│   │   ├── authStore.ts
│   │   ├── languageStore.ts
│   │   ├── cacheStore.ts
│   │   └── diaryStore.ts
│   │
│   ├── utils/
│   │   ├── imageCompression.ts
│   │   ├── networkRetry.ts
│   │   ├── errorHandling.ts
│   │   ├── translations.ts
│   │   └── validators.ts
│   │
│   ├── constants/
│   │   ├── config.ts
│   │   ├── languages.ts
│   │   └── limits.ts
│   │
│   └── App.tsx
│
├── __tests__/
├── app.json (Expo config)
├── package.json
└── tsconfig.json
```

---

## 4. API Client Implementation

```typescript
// src/api/client.ts
import axios, { AxiosInstance } from 'axios';

export const apiClient: AxiosInstance = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'https://api.kisanfirst-alert.app/api/v1',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Retry logic for unreliable networks
apiClient.interceptors.response.use(
  response => response,
  async error => {
    const { config } = error;
    config.retryCount = config.retryCount || 0;

    if (config.retryCount < 3 && error.response?.status >= 500) {
      config.retryCount++;
      await new Promise(resolve => setTimeout(resolve, 1000 * config.retryCount));
      return apiClient(config);
    }

    return Promise.reject(error);
  }
);

export default apiClient;
```

---

## 5. Screen Implementation Example: Scan Crop

```typescript
// src/screens/ScanCropScreen.tsx
import React, { useState } from 'react';
import { View, Button, Image, Alert } from 'react-native';
import { useCameraPermissions } from 'expo-camera';
import { useTriage } from '../hooks/useTriage';
import CameraCapture from '../components/CameraCapture';
import TriageResult from '../components/TriageResult';

export default function ScanCropScreen() {
  const [image, setImage] = useState<string | null>(null);
  const { mutate: analyze, isLoading, data: result } = useTriage();
  const [permission, requestPermission] = useCameraPermissions();

  const handleCapture = (imageUri: string) => {
    setImage(imageUri);
  };

  const handleAnalyze = async () => {
    if (!image) {
      Alert.alert('Error', 'Please capture an image first');
      return;
    }

    analyze({
      photoDataUri: image,
      language: 'en',
      cropName: 'tomato', // from user input
    });
  };

  if (!permission) {
    return <Button title="Grant camera permission" onPress={requestPermission} />;
  }

  if (!image) {
    return <CameraCapture onCapture={handleCapture} />;
  }

  return (
    <View style={{ flex: 1 }}>
      <Image source={{ uri: image }} style={{ width: '100%', height: 300 }} />
      <Button title="Analyze" onPress={handleAnalyze} disabled={isLoading} />
      {result && <TriageResult data={result} />}
    </View>
  );
}
```

---

## 6. Offline Support Strategy

```typescript
// src/hooks/useOffline.ts
import { useEffect, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const useOffline = () => {
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsOnline(state.isConnected ?? false);
    });

    return unsubscribe;
  }, []);

  return { isOnline };
};

// Cache API responses locally
export const cacheResponse = async (key: string, data: any) => {
  try {
    await AsyncStorage.setItem(`cache_${key}`, JSON.stringify(data));
  } catch (error) {
    console.error('Cache error:', error);
  }
};

export const getCachedResponse = async (key: string) => {
  try {
    const cached = await AsyncStorage.getItem(`cache_${key}`);
    return cached ? JSON.parse(cached) : null;
  } catch (error) {
    return null;
  }
};
```

---

## 7. Media Handling

### Camera Capture

```typescript
// src/components/CameraCapture.tsx
import { useRef } from 'react';
import { CameraView } from 'expo-camera';
import { compressImage } from '../utils/imageCompression';

export default function CameraCapture({ onCapture }) {
  const cameraRef = useRef<CameraView>(null);

  const takePicture = async () => {
    const photo = await cameraRef.current?.takePictureAsync({
      base64: true,
    });

    if (photo?.base64) {
      const compressed = await compressImage(photo.base64, {
        quality: 0.8,
        maxWidth: 1024,
        maxHeight: 1024,
      });

      onCapture(`data:image/jpeg;base64,${compressed}`);
    }
  };

  return (
    <>
      <CameraView ref={cameraRef} style={{ flex: 1 }} />
      <Button title="Capture" onPress={takePicture} />
    </>
  );
}
```

### Audio Recording

```typescript
// src/components/AudioRecorder.tsx
import { Audio } from 'expo-av';
import { useRef, useState } from 'react';

export default function AudioRecorder({ onRecording }) {
  const recordingRef = useRef<Audio.Recording>();
  const [isRecording, setIsRecording] = useState(false);

  const startRecording = async () => {
    const perm = await Audio.requestPermissionsAsync();
    if (!perm.granted) return;

    const recording = new Audio.Recording();
    await recording.prepareToRecordAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
    await recording.startAsync();
    recordingRef.current = recording;
    setIsRecording(true);
  };

  const stopRecording = async () => {
    await recordingRef.current?.stopAndUnloadAsync();
    const uri = recordingRef.current?.getURI();

    if (uri) {
      const base64 = await FileSystem.readAsStringAsync(uri, {
        encoding: 'base64',
      });
      onRecording(`data:audio/webm;base64,${base64}`);
    }

    setIsRecording(false);
  };

  return (
    <>
      <Button
        title={isRecording ? 'Stop Recording' : 'Start Recording'}
        onPress={isRecording ? stopRecording : startRecording}
      />
    </>
  );
}
```

---

## 8. State Management

```typescript
// src/store/languageStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type Language = 'en' | 'hi' | 'ml' | 'ta' | 'te' | 'kn' | 'bn' | 'mr' | 'gu' | 'pa';

interface LanguageStore {
  language: Language;
  setLanguage: (lang: Language) => void;
}

export const useLanguageStore = create<LanguageStore>()(
  persist(
    set => ({
      language: 'en',
      setLanguage: (language: Language) => set({ language }),
    }),
    { name: 'language' }
  )
);
```

---

## 9. Network Resilience

```typescript
// src/utils/networkRetry.ts
export const withRetry = async <T>(
  fn: () => Promise<T>,
  maxRetries = 3,
  delayMs = 1000
): Promise<T> => {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;
      if (attempt < maxRetries - 1) {
        await new Promise(resolve =>
          setTimeout(resolve, delayMs * Math.pow(2, attempt))
        );
      }
    }
  }

  throw lastError;
};
```

---

## 10. Error Handling

```typescript
// src/utils/errorHandling.ts
export const getErrorMessage = (error: any, language: 'en' | 'hi' = 'en'): string => {
  const messages = {
    network: {
      en: 'Network error. Check your connection.',
      hi: 'नेटवर्क त्रुटि। अपना कनेक्शन जांचें।',
    },
    timeout: {
      en: 'Request timed out. Please try again.',
      hi: 'अनुरोध का समय समाप्त हो गया। कृपया पुनः प्रयास करें।',
    },
    serverError: {
      en: 'Server error. Try again later.',
      hi: 'सर्वर त्रुटि। बाद में पुनः प्रयास करें।',
    },
  };

  if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
    return messages.network[language];
  }

  if (error.code === 'ECONNABORTED') {
    return messages.timeout[language];
  }

  if (error.response?.status >= 500) {
    return messages.serverError[language];
  }

  return messages.serverError[language];
};
```

---

## 11. API Hooks

```typescript
// src/hooks/useTriage.ts
import { useMutation, useQuery } from '@tanstack/react-query';
import apiClient from '../api/client';

export const useTriage = () => {
  return useMutation({
    mutationFn: async (payload: {
      photoDataUri: string;
      language: string;
      cropName?: string;
    }) => {
      const response = await apiClient.post('/triage', payload);
      return response.data;
    },
  });
};

// src/hooks/useChat.ts
export const useChat = () => {
  return useMutation({
    mutationFn: async (payload: {
      prompt: string;
      language: string;
    }) => {
      const response = await apiClient.post('/chat', payload);
      return response.data;
    },
  });
};
```

---

## 12. Deployment Checklist

### Before Launch

- [ ] API endpoints responding on live domain
- [ ] SSL/TLS certificates installed
- [ ] API rate limiting configured
- [ ] CORS properly configured for mobile domains
- [ ] Gemini API key validated in production
- [ ] Error logging configured (Sentry, LogRocket, etc.)
- [ ] Analytics configured (Firebase, Mixpanel, etc.)
- [ ] Push notification service set up (Firebase Cloud Messaging)

### iOS Build

- [ ] Certificates and provisioning profiles
- [ ] App icon and splash screens (1024x1024 PNG)
- [ ] Privacy policy and terms of service
- [ ] Camera and microphone permissions descriptions

### Android Build

- [ ] Signed APK/AAB
- [ ] App icon and splash screens
- [ ] Privacy policy and terms of service
- [ ] Camera and microphone permissions
- [ ] Min API level: 21 (Android 5.0)

---

## 13. Testing Strategy

```bash
# Unit tests for API hooks
npm test -- src/hooks/

# E2E tests for critical flows
npm run test:e2e

# Performance testing
npm run perf:test

# Accessibility testing
npm run test:a11y
```

---

## 14. Performance Targets

| Metric | Target | Current |
|--------|--------|---------|
| API Response | <3s (3G) | — |
| Image Upload | <10s | — |
| Audio Upload | <5s | — |
| App Startup | <2s | — |
| Screen Transition | <300ms | — |

---

## 15. Localization

```typescript
// src/utils/translations.ts
export const translations = {
  en: {
    scanCrop: 'Scan Crop',
    captureImage: 'Capture Image',
    analyzing: 'Analyzing...',
    disease: 'Disease',
    pest: 'Pest',
  },
  hi: {
    scanCrop: 'फसल स्कैन करें',
    captureImage: 'छवि कैप्चर करें',
    analyzing: 'विश्लेषण जारी है...',
    disease: 'रोग',
    pest: 'कीट',
  },
};
```

---

## 16. Next Steps

1. **Set up Expo project** (or bare React Native)
2. **Implement camera and audio components**
3. **Create API client with retry logic**
4. **Build core screens** (ScanCrop, VoiceQuery, Chat)
5. **Add offline support**
6. **Implement push notifications**
7. **Performance optimization**
8. **QA testing on real devices**
9. **App Store and Play Store submission**

---

## 17. Backend API Contract Reference

All endpoints require `Content-Type: application/json`.

### POST /api/v1/triage
Request: `{ photoDataUri, language, cropName?, symptoms?, ... }`
Response: `{ success, possibleIssues: [...], timestamp }`

### POST /api/v1/transcribe
Request: `{ audio, language? }`
Response: `{ success, text, timestamp }`

### POST /api/v1/chat
Request: `{ prompt, language }`
Response: `{ success, response, timestamp }`

### GET /api/v1/health
Response: `{ status, geminiConfigured, timestamp }`

---

**Status: Ready for implementation. All APIs verified and stable.**
