export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
}

export interface Marker {
  id: string;
  lat: number;
  lng: number;
  label: string;
  description: string;
  createdAt: number;
}

export interface GeoLocation {
  lat: number;
  lng: number;
  name: string;
  country: string;
}

export type AppView = "chat" | "globe";

export interface DiaryEntry {
  id: string;
  content: string;
  quote: { text: string; source: string };
  aiResponse: string | null;
  timestamp: number;
  mood: string;
}

export interface Track {
  id: string;
  title: string;
  artist: string;
  url: string;
  coverEmoji: string;
}

export interface ApiSettings {
  apiUrl: string;
  apiKey: string;
  model: string;
}

export interface AppState {
  currentView: AppView;
  showIntro: boolean;
  messages: Message[];
  isAiResponding: boolean;
  currentTrackIndex: number;
  isPlaying: boolean;
  isMusicExpanded: boolean;
  playlist: Track[];
  markers: Marker[];
  selectedLocation: GeoLocation | null;
  currentQuoteIndex: number;
  diaryEntries: DiaryEntry[];
  userNickname: string;
  apiSettings: ApiSettings;
}

export type AppAction =
  | { type: "SET_VIEW"; payload: AppView }
  | { type: "DISMISS_INTRO" }
  | { type: "ADD_MESSAGE"; payload: Message }
  | { type: "SET_AI_RESPONDING"; payload: boolean }
  | { type: "SET_TRACK"; payload: number }
  | { type: "TOGGLE_PLAYING" }
  | { type: "SET_PLAYING"; payload: boolean }
  | { type: "TOGGLE_MUSIC_EXPANDED" }
  | { type: "SET_MUSIC_EXPANDED"; payload: boolean }
  | { type: "ADD_MARKER"; payload: Marker }
  | { type: "LOAD_MARKERS"; payload: Marker[] }
  | { type: "UPDATE_MARKER"; payload: Marker }
  | { type: "DELETE_MARKER"; payload: string }
  | { type: "SET_SELECTED_LOCATION"; payload: GeoLocation | null }
  | { type: "SET_QUOTE_INDEX"; payload: number }
  | { type: "NEXT_QUOTE" }
  | { type: "ADD_DIARY_ENTRY"; payload: DiaryEntry }
  | { type: "SET_DIARY_AI_RESPONSE"; payload: { id: string; response: string } }
  | { type: "DELETE_DIARY_ENTRY"; payload: string }
  | { type: "ADD_TRACK"; payload: Track }
  | { type: "DELETE_TRACK"; payload: string }
  | { type: "LOAD_PLAYLIST"; payload: Track[] }
  | { type: "SET_NICKNAME"; payload: string }
  | { type: "SET_API_SETTINGS"; payload: ApiSettings };
