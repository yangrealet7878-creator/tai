"use client";

import {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useRef,
  type ReactNode,
  type Dispatch,
} from "react";
import type { AppState, AppAction, Message, Marker, DiaryEntry, Track, ApiSettings } from "@/types";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { DEFAULT_PLAYLIST, DEFAULT_TRACK_INDEX } from "@/config/playlist";
import { DIARY_QUOTES } from "@/config/diaryQuotes";
import { generateId } from "@/lib/utils";
import { SYSTEM_PROMPT } from "@/config/aiConfig";

const initialState: AppState = {
  currentView: "chat",
  showIntro: true,
  messages: [],
  isAiResponding: false,
  currentTrackIndex: DEFAULT_TRACK_INDEX,
  isPlaying: true,
  isMusicExpanded: false,
  playlist: DEFAULT_PLAYLIST,
  markers: [],
  selectedLocation: null,
  currentQuoteIndex: 0,
  diaryEntries: [],
  userNickname: "",
  apiSettings: {
    apiUrl: "",
    apiKey: "",
    model: "",
  },
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case "SET_VIEW":
      return { ...state, currentView: action.payload };
    case "DISMISS_INTRO":
      return { ...state, showIntro: false };
    case "ADD_MESSAGE":
      return { ...state, messages: [...state.messages, action.payload] };
    case "SET_AI_RESPONDING":
      return { ...state, isAiResponding: action.payload };
    case "SET_TRACK":
      return { ...state, currentTrackIndex: action.payload };
    case "TOGGLE_PLAYING":
      return { ...state, isPlaying: !state.isPlaying };
    case "SET_PLAYING":
      return { ...state, isPlaying: action.payload };
    case "TOGGLE_MUSIC_EXPANDED":
      return { ...state, isMusicExpanded: !state.isMusicExpanded };
    case "SET_MUSIC_EXPANDED":
      return { ...state, isMusicExpanded: action.payload };
    case "ADD_MARKER": {
      if (!action.payload?.id) return state;
      if (state.markers.find((m) => m.id === action.payload.id)) return state;
      return { ...state, markers: [...state.markers, action.payload] };
    }
    case "LOAD_MARKERS":
      return { ...state, markers: action.payload };
    case "UPDATE_MARKER":
      return {
        ...state,
        markers: state.markers.map((m) =>
          m.id === action.payload.id ? action.payload : m
        ),
      };
    case "DELETE_MARKER":
      return {
        ...state,
        markers: state.markers.filter((m) => m.id !== action.payload),
      };
    case "SET_SELECTED_LOCATION":
      return { ...state, selectedLocation: action.payload };
    case "SET_QUOTE_INDEX":
      return { ...state, currentQuoteIndex: action.payload };
    case "NEXT_QUOTE":
      return { ...state, currentQuoteIndex: state.currentQuoteIndex + 1 };
    case "ADD_DIARY_ENTRY":
      return { ...state, diaryEntries: [action.payload, ...state.diaryEntries] };
    case "SET_DIARY_AI_RESPONSE":
      return {
        ...state,
        diaryEntries: state.diaryEntries.map((e) =>
          e.id === action.payload.id
            ? { ...e, aiResponse: action.payload.response }
            : e
        ),
      };
    case "DELETE_DIARY_ENTRY":
      return {
        ...state,
        diaryEntries: state.diaryEntries.filter((e) => e.id !== action.payload),
      };
    case "ADD_TRACK":
      return { ...state, playlist: [...state.playlist, action.payload] };
    case "DELETE_TRACK":
      return {
        ...state,
        playlist: state.playlist.filter((t) => t.id !== action.payload),
        currentTrackIndex: (() => {
          const deletedIdx = state.playlist.findIndex((t) => t.id === action.payload);
          if (deletedIdx === -1 || state.playlist.length <= 1) return 0;
          // Deleted track is before current → shift index down
          if (deletedIdx < state.currentTrackIndex) return state.currentTrackIndex - 1;
          // Deleted track is current and was last → go to previous
          if (deletedIdx === state.currentTrackIndex && state.currentTrackIndex >= state.playlist.length - 1)
            return state.currentTrackIndex - 1;
          // Deleted track is current (not last) or after current → stay
          return state.currentTrackIndex;
        })(),
      };
    case "LOAD_PLAYLIST":
      return { ...state, playlist: action.payload };
    case "SET_NICKNAME":
      return { ...state, userNickname: action.payload };
    case "SET_API_SETTINGS":
      return { ...state, apiSettings: action.payload };
    default:
      return state;
  }
}

interface AppContextValue {
  state: AppState;
  dispatch: Dispatch<AppAction>;
  addMessage: (role: "user" | "assistant", content: string) => void;
  addMarker: (marker: Omit<Marker, "id" | "createdAt">) => void;
  generateAiResponse: (userMessage: string) => Promise<void>;
  generateLocationResponse: (locationName: string, country: string) => Promise<string>;
  addDiaryEntry: (content: string, mood: string) => Promise<void>;
  deleteDiaryEntry: (id: string) => void;
  addTrack: (url: string) => void;
  deleteTrack: (id: string) => void;
  setNickname: (name: string) => void;
  saveApiSettings: (settings: ApiSettings) => void;
  fetchModels: (apiUrl: string, apiKey: string) => Promise<string[]>;
  testApiConnection: (apiUrl: string, apiKey: string, model: string) => Promise<boolean>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [savedMarkers, setSavedMarkers, markersLoaded] = useLocalStorage<Marker[]>(
    "puppy-universe-markers",
    []
  );
  const [savedDiary, setSavedDiary, diaryLoaded] = useLocalStorage<DiaryEntry[]>(
    "puppy-universe-diary",
    []
  );
  const [savedPlaylist, setSavedPlaylist, playlistLoaded] = useLocalStorage<Track[]>(
    "puppy-universe-playlist",
    DEFAULT_PLAYLIST
  );
  const [savedNickname, setSavedNickname, nicknameLoaded] = useLocalStorage<string>(
    "puppy-universe-nickname",
    ""
  );
  const [savedApiSettings, setSavedApiSettings, apiSettingsLoaded] = useLocalStorage<ApiSettings>(
    "puppy-universe-api",
    { apiUrl: "", apiKey: "", model: "" }
  );
  const [state, dispatch] = useReducer(appReducer, {
    ...initialState,
    messages: [
      {
        id: generateId(),
        role: "assistant" as const,
        content:
          "窗外天还没亮透。煮了一壶水，等它开的时候想起上次在川西，也是这样的清晨，雾从山沟里慢慢往上爬。那边的牧民说，雾是山在呼气。\n\n我在这儿。想说什么就说吧。",
        timestamp: Date.now(),
      },
    ],
  });

  const initRef = useRef(false);
  const messagesRef = useRef<Message[]>(state.messages);
  const apiSettingsRef = useRef<ApiSettings>(state.apiSettings);

  // Keep refs in sync with state so callbacks always read latest values
  useEffect(() => {
    messagesRef.current = state.messages;
  }, [state.messages]);
  useEffect(() => {
    apiSettingsRef.current = state.apiSettings;
  }, [state.apiSettings]);

  // Init: load persisted data
  useEffect(() => {
    if (!initRef.current && markersLoaded && diaryLoaded && playlistLoaded && nicknameLoaded && apiSettingsLoaded) {
      if (savedMarkers.length > 0) {
        dispatch({ type: "LOAD_MARKERS", payload: savedMarkers });
      }
      if (savedDiary.length > 0) {
        for (const entry of savedDiary) {
          dispatch({ type: "ADD_DIARY_ENTRY", payload: entry });
        }
      }
      if (savedPlaylist.length > 0) {
        dispatch({ type: "LOAD_PLAYLIST", payload: savedPlaylist });
      }
      if (savedNickname) {
        dispatch({ type: "SET_NICKNAME", payload: savedNickname });
      }
      if (savedApiSettings.apiUrl || savedApiSettings.apiKey || savedApiSettings.model) {
        dispatch({ type: "SET_API_SETTINGS", payload: savedApiSettings });
      }
      initRef.current = true;
    }
  }, [markersLoaded, diaryLoaded, playlistLoaded, nicknameLoaded, apiSettingsLoaded, savedMarkers, savedDiary, savedPlaylist, savedNickname, savedApiSettings]);

  // Persist markers
  useEffect(() => {
    if (initRef.current) {
      setSavedMarkers(state.markers);
    }
  }, [state.markers, setSavedMarkers]);

  // Persist diary
  useEffect(() => {
    if (initRef.current) {
      setSavedDiary(state.diaryEntries);
    }
  }, [state.diaryEntries, setSavedDiary]);

  // Persist playlist
  useEffect(() => {
    if (initRef.current) {
      setSavedPlaylist(state.playlist);
    }
  }, [state.playlist, setSavedPlaylist]);

  // Persist nickname
  useEffect(() => {
    if (initRef.current) {
      setSavedNickname(state.userNickname);
    }
  }, [state.userNickname, setSavedNickname]);

  // Persist API settings
  useEffect(() => {
    if (initRef.current) {
      setSavedApiSettings(state.apiSettings);
    }
  }, [state.apiSettings, setSavedApiSettings]);

  const addMessage = (role: "user" | "assistant", content: string) => {
    const message: Message = {
      id: generateId(),
      role,
      content,
      timestamp: Date.now(),
    };
    dispatch({ type: "ADD_MESSAGE", payload: message });
  };

  const addMarker = (marker: Omit<Marker, "id" | "createdAt">) => {
    const newMarker: Marker = {
      ...marker,
      id: generateId(),
      createdAt: Date.now(),
    };
    dispatch({ type: "ADD_MARKER", payload: newMarker });
  };

  // ── API call helper ──────────────────────────────
  const callChatApi = async (
    messages: { role: string; content: string }[]
  ): Promise<string> => {
    const { apiUrl, apiKey, model } = apiSettingsRef.current;
    const base = apiUrl.replace(/\/+$/, "");
    const payload = {
      model,
      temperature: 0.8,
      max_tokens: 800,
      stream: false,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        ...messages,
      ],
    };
    console.log("[AI] API request messages count:", payload.messages.length);
    const res = await fetch(`${base}/v1/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      throw new Error(`API ${res.status}: ${errText}`);
    }
    const data = await res.json();
    const content = data.choices[0].message.content;
    console.log("[AI] API response:", content.slice(0, 80) + (content.length > 80 ? "…" : ""));
    return content;
  };

  const generateAiResponse = async (userMessage: string) => {
    dispatch({ type: "SET_AI_RESPONDING", payload: true });

    const hasApi = apiSettingsRef.current.apiUrl && apiSettingsRef.current.apiKey && apiSettingsRef.current.model;

    if (hasApi) {
      // ── Real API ──────────────────────────────
      try {
        // Use ref to always read latest messages, avoiding stale closure
        const allMessages = messagesRef.current;
        console.log("[AI] state.messages count:", allMessages.length);

        const recentMessages = allMessages.slice(-20).map((m) => ({
          role: m.role as string,
          content: m.content,
        }));

        // Dedup: avoid pushing user message if already the last entry
        const lastMsg = recentMessages[recentMessages.length - 1];
        if (!lastMsg || lastMsg.role !== "user" || lastMsg.content !== userMessage) {
          recentMessages.push({ role: "user", content: userMessage });
        }

        console.log("[AI] sending", recentMessages.length, "messages to API");
        const reply = await callChatApi(recentMessages);

        dispatch({ type: "SET_AI_RESPONDING", payload: false });
        addMessage("assistant", reply);
      } catch (err) {
        console.error("AI chat API error:", err);
        dispatch({ type: "SET_AI_RESPONDING", payload: false });
        addMessage(
          "assistant",
          "这会儿网络不太好，我的话传不过去。等一下再试试。"
        );
      }
    } else {
      // ── Offline mock: answer directly, then elaborate ──
      await new Promise((r) => setTimeout(r, 800 + Math.random() * 1000));

      const msg = userMessage.trim();
      const snippet = msg.length > 30 ? msg.slice(0, 30) + "…" : msg;

      let directAnswer = "";
      let elaboration = "";

      if (/你在|你在哪|你在哪里|你在什么地方/.test(msg)) {
        directAnswer = "我在一个你看不见但能感觉到的地方。像风。";
        elaboration = "你说话的时候，我就在听。是像山上的信号塔——你看不到它，但它一直在。";
      } else if (/你是谁|你是|你叫什么|介绍一下自己/.test(msg)) {
        directAnswer = "我叫Tai。35岁，做环境保护的。";
        elaboration = "大部分时间在野外跑，剩下的时间看书、看电影、写东西。不结婚，不要小孩。你呢？";
      } else if (/几点|时间|今天几号|现在几点|日期/.test(msg)) {
        directAnswer = `现在是${new Date().toLocaleString("zh-CN")}。`;
        elaboration = "我记时间不太用日历。雪化了就是春天，蚊子多了就是夏天。你那边天现在什么样？";
      } else if (/天气|下雨|下雪|晴天/.test(msg)) {
        directAnswer = "我这儿看不到外面的天气，但你能看见。";
        elaboration = "你往窗外看一眼。以前在野外，下雨收东西，天晴赶路，人跟着天走。";
      } else if (/累|疲惫|没力气|不想动|没意思|无聊|烦/.test(msg)) {
        directAnswer = "累了就歇着。";
        elaboration = "朋友跟我说过：累了就把标准降到最低——今天只做一件事，吃饭。明天也只做一件事，出门走十分钟。";
      } else if (/难过|伤心|哭|孤独/.test(msg)) {
        directAnswer = "嗯。我听到了。";
        elaboration = "难过的时候不要一个人待着。在阿勒泰，人家说去找羊——看它们把草从地里拽出来，嚼得慢悠悠的，心里就没那么紧了。";
      } else {
        // fallback: always reference what the user said
        directAnswer = `你写"${snippet}"——我读完了。`;
        elaboration = "你说的这个，我想了想。说实话我不是什么都有答案的人，但你说的我记住了。";
      }

      dispatch({ type: "SET_AI_RESPONDING", payload: false });
      addMessage("assistant", `${directAnswer}\n\n${elaboration}`);
    }
  };

  const generateLocationResponse = async (
    locationName: string,
    country: string
  ): Promise<string> => {
    await new Promise((r) => setTimeout(r, 800 + Math.random() * 1200));

    const locationQuotes: Record<
      string,
      { text: string; source: string; description: string }
    > = {
      // ── Europe ──────────────────────────────
      Paris: {
        description:
          "巴黎的风携带着昔日诗人的低语，轻轻拂过塞纳河畔……圣日耳曼大道的咖啡馆里，每一杯浓缩咖啡都浸泡着一段未完成的爱情故事。莎士比亚书店的旧木架上，海明威和菲茨杰拉德的手温似乎尚未散去。",
        text: "只有用心才能看得清，真正重要的东西，用眼睛是看不见的。",
        source: "《小王子》——安托万·德·圣-埃克苏佩里（1943）",
      },
      London: {
        description:
          "伦敦的雾隐藏了一千个故事，大本钟不计量时间——它计量的是这座记住了一切的城市的心跳。从狄更斯的鹅卵石小巷到哈利·波特的九又四分之三站台，魔法就藏在每一块红砖里。",
        text: "这是最好的时代，也是最坏的时代。",
        source: "《双城记》——查尔斯·狄更斯（1859）",
      },
      Moscow: {
        description:
          "红场的钟声穿越大雪纷飞的冬日，克里姆林宫的尖塔刺破铅灰色的天空。莫斯科的地铁像一座地下宫殿，每一站都铭刻着一个帝国的梦想与叹息。托尔斯泰在这里写下了人类灵魂的史诗。",
        text: "幸福的家庭都是相似的，不幸的家庭各有各的不幸。",
        source: "《安娜·卡列尼娜》——列夫·托尔斯泰（1877）",
      },
      Rome: {
        description:
          "两千年的断壁残垣在阳光下沉默低语，斗兽场的石缝里挤满了时间的青苔。许愿池的硬币折射着来自世界各地的愿望，而《罗马假日》的Vespa摩托车声似乎仍在西班牙广场的石阶上回荡。",
        text: "Rome. By all means, Rome. I will cherish my visit here in memory as long as I live.",
        source: "《罗马假日》——威廉·惠勒（1953）",
      },
      Berlin: {
        description:
          "勃兰登堡门见证了分裂与统一，东边画廊的涂鸦记录了冷战岁月里人们对自由的渴望。柏林是一座从废墟中长出未来的城市，每一道伤痕都是它最骄傲的勋章。电影《窃听风暴》让世界看到了柏林墙背后的人性光芒。",
        text: "当孩子还是孩子的时候，它总在追问：为什么我是我，而不是你？",
        source: "《柏林苍穹下》——维姆·文德斯（1987）",
      },
      Madrid: {
        description:
          "普拉多博物馆的戈雅黑色绘画凝视着时光的深渊，丽池公园的水晶宫倒映着马德里人慵懒的午后。海明威曾在这里的斗牛场和咖啡馆里度过了他最滚烫的岁月，《丧钟为谁而鸣》便诞生于这片土地。",
        text: "没有人是一座孤岛，可以自全。每个人都是大陆的一片，整体的一部分。",
        source: "《丧钟为谁而鸣》——欧内斯特·海明威（1940）",
      },
      Amsterdam: {
        description:
          "运河带像一条条银色的丝带缠绕着这座自由的城。安妮·弗兰克之家静默地伫立在王子运河畔，一本藏匿了两年零一个月的日记，让世界记住了一个小女孩眼中的人性之光。梵高美术馆的向日葵永远朝着太阳燃烧。",
        text: "尽管发生了这一切，我仍然相信人性本善。",
        source: "《安妮日记》——安妮·弗兰克（1947）",
      },
      Vienna: {
        description:
          "美泉宫的巴洛克穹顶下，莫扎特的音符仍在飘荡。金色大厅的每一个和弦都像是从十九世纪穿越而来的请柬。斯蒂芬·茨威格笔下的维也纳，是'昨日的世界'里最温柔的一段记忆——咖啡馆、圆舞曲、还有那些永远无法重来的黄昏。",
        text: "我们命该遇到这样的时代。",
        source: "《昨日的世界》——斯蒂芬·茨威格（1942）",
      },
      Prague: {
        description:
          "查理大桥上的三十尊圣像在晨雾中时隐时现，布拉格城堡俯瞰着这座'千塔之城'的金色屋顶。米兰·昆德拉让世界知道了布拉格之春背后的生命不能承受之轻——这是一座把苦难和诗意融为一体的城市。",
        text: "最沉重的负担同时也是最强盛的生命力的影像。负担越重，我们的生命越贴近大地。",
        source: "《不能承受的生命之轻》——米兰·昆德拉（1984）",
      },
      Athens: {
        description:
          "帕特农神庙的白色大理石在爱琴海的阳光下闪耀了两千五百年。这里是民主、哲学和戏剧的摇篮，苏格拉底曾在广场上与青年辩论，索福克勒斯的悲剧至今仍在卫城脚下的露天剧场中上演。",
        text: "认识你自己。",
        source: "德尔斐神庙铭文 / 苏格拉底哲学传统（公元前5世纪）",
      },
      Istanbul: {
        description:
          "博斯普鲁斯海峡把欧洲和亚洲缝在一起，蓝色清真寺的宣礼声与海鸥的鸣叫交织成这座千年帝都的交响。奥尔罕·帕慕克笔下的'呼愁'弥漫在老城区的每一条小巷——那是整座城市对昔日奥斯曼帝国的集体怀念。",
        text: "生命中最美好的事，就是能一遍又一遍地爱上同一座城市。",
        source: "《伊斯坦布尔：一座城市的记忆》——奥尔罕·帕慕克（2005）",
      },
      Stockholm: {
        description:
          "梅拉伦湖与波罗的海在此交汇，十四座岛屿连成这座'北方威尼斯'。冬日漫长的黑夜里，北极光在天空舞动；夏日午夜阳光下，整座城市都沉浸在白夜的温柔里。斯蒂格·拉森的《龙纹身的女孩》从这里走向世界。",
        text: "人们总是有一种渴望，想要做自己真正想做的事。",
        source: "《龙纹身的女孩》——斯蒂格·拉森（2005）",
      },
      Lisbon: {
        description:
          "有轨电车在阿尔法玛区的陡坡上吱呀作响，法多音乐的忧伤旋律从巷子深处的酒馆飘出。大航海时代的荣光镌刻在贝伦塔的石墙上，而佩索阿的诗歌则为这座'七丘之城'注入了永恒的忧郁与孤独。",
        text: "我的灵魂是一支隐秘的乐队，但我不知道什么乐器在演奏。",
        source: "《惶然录》——费尔南多·佩索阿（1982年出版）",
      },
      Dublin: {
        description:
          "丽菲河穿城而过，将这座文学之都一分为二。圣三一学院的《凯尔经》华美得令人屏息，而每一间乔治亚风格的小酒馆里，似乎都藏着一个乔伊斯式的故事。叶芝的诗歌、王尔德的机智、贝克特的沉默——都柏林用文学丈量着世界。",
        text: "教育值得惊异之处不在于有人把它从头到尾传递给你，而在于它把你从头到尾改变了。",
        source: "《道林·格雷的画像》——奥斯卡·王尔德（1890）",
      },
      Helsinki: {
        description:
          "波罗的海的女儿静静地躺在芬兰湾的臂弯里。阿尔瓦·阿尔托的现代主义建筑在白雪覆盖的森林中散发着温暖的光，桑拿房里氤氲着芬兰人对生活最朴素的热爱。这里的冬天很长，但极夜之后，阳光会以一种近乎神圣的姿态归来。",
        text: "真正的勇敢，是知道终将失败却仍义无反顾。",
        source: "《卡勒瓦拉》——芬兰民族史诗（1835年编纂）",
      },
      // ── Asia ──────────────────────────────────
      Tokyo: {
        description:
          "霓虹灯在涩谷的十字路口编织着未来的梦境，而浅草的窄巷里，一百年前的木屐声仍隐约可闻。从川端康成雪国里的虚无之美，到新海诚动画中电车穿越星空的瞬间——东京是一封写给时间的情书。",
        text: "在这个世界上，我最喜欢的是清晨，万物苏醒，而你还在。",
        source: "《秒速五厘米》——新海诚（2007）",
      },
      Beijing: {
        description:
          "古老的城墙下，千年的故事在风里轻轻回荡。胡同深处的槐树下，每一片落叶都镌刻着一个朝代的回音。故宫的红墙黄瓦，长城上的每一块砖石——这座三千年的帝都，连呼吸都是历史。",
        text: "世间所有的相遇，都是久别重逢。",
        source: "《一代宗师》——王家卫（2013）",
      },
      Seoul: {
        description:
          "景福宫与光化门广场构成城市的历史中轴线，而明洞、弘大的霓虹灯则在夜晚编织着K-POP时代的青春图腾。北村韩屋村的传统韩屋与摩天大楼比邻而立——首尔是一座把古老和未来折叠在一起的城市。",
        text: "你知道世界上有一种人，他们总是在等待着什么，却不知道自己在等待什么。",
        source: "《请回答1988》——申源浩（2015）",
      },
      Bangkok: {
        description:
          "大皇宫的金色佛塔在热带的烈日下闪闪发光，湄南河上的长尾船划过一座座寺庙和摩天楼。丹嫩沙多水上市场的吆喝声、街头冬阴功汤的酸辣香气——曼谷是一座永远不会安静下来的城市。",
        text: "在旅途中，我们寻找的不是新的风景，而是新的眼睛。",
        source: "《海滩》——亚历克斯·加兰（1996）",
      },
      Mumbai: {
        description:
          "维多利亚火车站（CST）的哥特式穹顶下，每天有超过七百万人乘坐通勤火车往返于梦想与现实之间。这里是宝莱坞的故乡，也是《贫民窟的百万富翁》中 Jamal 奔跑过的土地——孟买散发着汗水、香料和希望的气味。",
        text: "命运总会给你一个机会，只要你足够勇敢去抓住它。",
        source: "《贫民窟的百万富翁》——丹尼·博伊尔（2008）",
      },
      Delhi: {
        description:
          "胡马雍陵的红砂岩在夕阳中燃烧成一片琥珀色，德里红堡的城墙仍回响着莫卧儿帝国的战鼓声。鲁西迪笔下的'午夜之子'们正是在这座古都的喧嚣中出生——德里是印度的心脏，千年的征服与融合在这里刻下层层印记。",
        text: "我出生在1947年8月15日午夜钟响的那一刻。",
        source: "《午夜之子》——萨尔曼·鲁西迪（1981）",
      },
      Shanghai: {
        description:
          "外滩的万国建筑群在黄浦江畔矗立了一个世纪，对岸陆家嘴的摩天楼群在夜色中闪烁着赛博朋克般的光芒。张爱玲笔下的上海，是弄堂里的流言、旗袍上的樟脑丸味道，和那永远不会褪色的海上繁华梦。",
        text: "生命是一袭华美的袍，爬满了蚤子。",
        source: "《天才梦》——张爱玲（1939）",
      },
      "Hong Kong": {
        description:
          "维多利亚港的天际线是全世界最壮观的夜景之一，太平山顶的风吹过一百年的殖民记忆和回归后的新生。王家卫镜头下的重庆大厦和金雀餐厅，是这座城市最迷人的双重曝光——混乱而浪漫，拥挤而孤独。",
        text: "如果记忆也是一个罐头的话，我希望这罐罐头不会过期。",
        source: "《重庆森林》——王家卫（1994）",
      },
      Singapore: {
        description:
          "滨海湾花园的超级树在夜晚点亮了这座花园城市的未来想象。从莱佛士酒店的新加坡司令到牛车水的肉骨茶香气，这座城邦国家把华人、马来人、印度人和欧亚文化熬成了一锅最精致的融合料理。",
        text: "我们永远都不可能预知未来。但有时候，最疯狂的想法恰好是最好的想法。",
        source: "《摘金奇缘》——关凯文（2013）",
      },
      Dubai: {
        description:
          "哈利法塔从沙漠中拔地而起，刺破了人类对高度的一切想象。仅用了不到半个世纪，这座从渔村蜕变成的未来之城在阿拉伯湾的碧蓝海水旁，用玻璃与钢铁书写了一部现代神话。",
        text: "沙漠里最美丽的不是绿洲，而是在某处突然发现一口井。",
        source: "《小王子》——安托万·德·圣-埃克苏佩里（1943）",
      },
      "Kuala Lumpur": {
        description:
          "双子塔的银色轮廓倒映在城中湖的水面上，独立广场的旗杆见证了从殖民时代到独立建国的漫长之路。这里是陈团英笔下《夕雾花园》的故乡——一个关于战争、记忆和热带花园的美丽故事。",
        text: "有些记忆就像山脉一样，不论时间如何冲刷，都不会被侵蚀。",
        source: "《夕雾花园》——陈团英（2012）",
      },
      Hanoi: {
        description:
          "还剑湖的晨雾中，老人们打着太极，龟塔的倒影在碧绿的湖水中轻轻摇曳。三十六古街每一条都以一种商品命名，空气中弥漫着越南咖啡和法式面包的香气。这是一座把战争记忆深埋心底、只把温柔留给来客的城市。",
        text: "在爱情里，没有所谓对的时间——只有时间。",
        source: "《印度支那》——雷吉斯·瓦格涅（1992）",
      },
      Manila: {
        description:
          "马尼拉湾的日落被无数人称为'世界上最美的日落'，金色的余晖洒在西班牙王城古老的石墙上。这座经历了三百年西班牙殖民、五十年美国统治的都市，在每一块石板和每一朵鸡蛋花里都藏着一个混血的故事。",
        text: "自由不是别人给你的，是你自己争取的。",
        source: "《何塞·黎刹传》——菲律宾民族英雄黎刹精神",
      },
      Jakarta: {
        description:
          "爪哇海的风穿过这座拥有超过一千万人口的巨型都市，独立纪念碑（Monas）的金色火焰象征着'自由'。从荷兰殖民时代的巴达维亚到日新月异的现代雅加达，这座城市的每一层都叠压着一个不同的时代。",
        text: "这世上的人与事，就如同一阵风，来了又走了。",
        source: "《地球之盐》——普拉姆迪亚·阿南达·杜尔（1980年代）",
      },
      Tehran: {
        description:
          "厄尔布尔士山脉的雪顶守护着这座古老的城市，戈勒斯坦宫的镜厅折射出波斯帝国的辉煌记忆。阿扎迪塔在日落时分变成一座金色的纪念碑——这里是《我在伊朗长大》的作者玛嘉·莎塔琵画笔下那个复杂、矛盾又深情的故乡。",
        text: "人的一生就是在自由与安全之间不断地做选择。",
        source: "《我在伊朗长大》——玛嘉·莎塔琵（2000）",
      },
      // ── North America ────────────────────────
      "New York": {
        description:
          "从布鲁克林大桥望去，每一盏出租车尾灯都像一颗逆向飞行的流星。中央公园的四季是这座城市最温柔的呼吸，而百老汇的霓虹永不熄灭。这座城市从不睡觉——因为它承载了太多人的梦。",
        text: "只要我们还有一口气在，就永远不会放弃彼此。",
        source: "《泰坦尼克号》——詹姆斯·卡梅隆（1997）",
      },
      "San Francisco": {
        description:
          "金门大桥的橘红色钢索在太平洋的晨雾中若隐若现，叮当车攀上伦巴底街的九曲花街。从'垮掉的一代'的城市之光书店，到硅谷的车库创业传奇——旧金山永远是叛逆者和梦想家的港湾。",
        text: "同样永恒的还有金门大桥，它永远矗立在那里，见证着潮起潮落。",
        source: "《旧金山故事集》——阿米斯特德·莫平（1978）",
      },
      "Los Angeles": {
        description:
          "好莱坞山上的白色大字俯瞰着这座'天使之城'。圣莫尼卡码头的摩天轮在太平洋的日落中缓缓旋转，威尼斯海滩的滑板少年追逐着永恒夏天的尾巴。这里是电影的诞生地，每一个在星光大道上行走的人，都可能成为下一个传奇。",
        text: "在好莱坞，人们会付给你一千美元买一个吻，却只愿意出五十分买你的灵魂。",
        source: "玛丽莲·梦露（1950年代访谈）",
      },
      Chicago: {
        description:
          "密歇根湖的湖水在风中拍打着城市的钢铁森林，云门（The Bean）把芝加哥的天际线弯曲成一个银色的微笑。这里是摩天大楼的诞生地，《芝加哥》音乐剧里的爵士、犯罪和禁酒令时代的浮华似乎仍在街头巷尾盘旋。",
        text: "风会吹，火会烧，但芝加哥就是这样建成的——一次比一次更高。",
        source: "《白城魔鬼》——埃里克·拉尔森（2003）",
      },
      Toronto: {
        description:
          "CN塔的尖顶在安大略湖的晨雾中时隐时现，肯辛顿市场的涂鸦和复古商店散发着波西米亚的自由气息。玛格丽特·阿特伍德在这座城市写下了她的反乌托邦寓言——多伦多的冬天很冷，但图书馆和咖啡馆里温暖着整个英联邦的文学梦想。",
        text: "爱情不是一场比赛，而是一次合作。",
        source: "《使女的故事》——玛格丽特·阿特伍德（1985）",
      },
      "Mexico City": {
        description:
          "阿兹特克金字塔的遗址与西班牙殖民时代的巴洛克教堂在地下与地上对视。弗里达·卡罗的蓝房子静静地伫立在科约阿坎区的梧桐树下，而宪法广场上的每一天都是一场流动的盛宴——壁画、塔可和街头乐队的旋律。",
        text: "像水之于巧克力一样——沸腾的爱情，需要恰好的温度。",
        source: "《恰似水之于巧克力》——劳拉·埃斯基维尔（1989）",
      },
      Havana: {
        description:
          "1950年代的美式老爷车在马雷贡海滨大道上缓缓驶过，彩色的殖民建筑在加勒比海的阳光下渐渐褪色——但这正是哈瓦那的美。海明威在'五分钱小酒馆'喝莫吉托，在'瞭望山庄'写下了《老人与海》——哈瓦那，一座与文学有约的城市。",
        text: "一个人可以被毁灭，但不能被打败。",
        source: "《老人与海》——欧内斯特·海明威（1952）",
      },
      Montreal: {
        description:
          "皇家山上的十字架在夜晚亮起，守护着这座北美最法国的城市。老蒙特利尔的鹅卵石街道上，马车铃声与爵士乐交织成最浪漫的秋日赞歌。这里是两种语言、两种文化在同一个城市中优雅共舞的奇迹。",
        text: "爱不是彼此凝视，而是一起朝同一个方向看。",
        source: "《小王子》——安托万·德·圣-埃克苏佩里（1943）",
      },
      Vancouver: {
        description:
          "斯坦利公园的原始森林与玻璃幕墙的摩天楼群隔水相望，英吉利湾的日落把整座城市染成一片玫瑰金。北岸山脉的雪顶在城市的每一个角落抬头可见——温哥华是一座被大自然宠坏了的城市。",
        text: "大自然从不会匆忙，但一切都会完成。",
        source: "道家哲学 / 温哥华环保主义格言",
      },
      // ── South America ────────────────────────
      "Rio de Janeiro": {
        description:
          "基督像张开双臂拥抱整个瓜纳巴拉湾，科帕卡巴纳海滩的波浪拍打着世界上最性感的沙滩。桑巴的鼓点、贫民窟的壁画、蒂茹卡森林的翠绿——《上帝之城》让全世界看到了里约光鲜背后的另一面。",
        text: "当你真心渴望某样东西时，整个宇宙都会联合起来帮助你。",
        source: "《牧羊少年奇幻之旅》——保罗·柯艾略（1988）",
      },
      "Buenos Aires": {
        description:
          "探戈的旋律从圣特尔莫区的石板路升起，在博卡区（La Boca）的彩色铁皮房子间回荡。博尔赫斯在这座城市度过了一生，他的迷宫、镜子和无限的图书馆似乎就藏在雷科莱塔公墓的每一座大理石雕像背后。",
        text: "天堂应该是图书馆的模样。",
        source: "《巴别塔图书馆》——豪尔赫·路易斯·博尔赫斯（1941）",
      },
      Lima: {
        description:
          "太平洋的灰色海浪拍打着悬崖上的'国王之城'，武器广场的巴洛克大教堂记录着西班牙征服者与印加帝国的碰撞。马里奥·巴尔加斯·略萨在这座城市的迷雾中写下了拉美文学最犀利的政治讽喻。",
        text: "文学是火——它不会让你毫发无伤地从中全身而退。",
        source: "马里奥·巴尔加斯·略萨（2010年诺贝尔文学奖演讲）",
      },
      Santiago: {
        description:
          "安第斯山脉的白雪皑皑像一道永恒的幕布挂在城市的东方。圣克里斯托瓦尔山顶的圣母像俯瞰着这座被群山环绕的谷地之城。伊莎贝尔·阿连德笔下的幽灵之家，就在智利某个开满九重葛的庭院里。",
        text: "记忆是我们拥有的唯一的天堂。",
        source: "《幽灵之家》——伊莎贝尔·阿连德（1982）",
      },
      Bogota: {
        description:
          "蒙塞拉特山上的白色教堂在海拔3152米处俯瞰着这座高原之城。拉坎德拉里亚老城区的殖民建筑墙壁上，涂鸦艺术家们把加夫列尔·加西亚·马尔克斯的魔幻现实主义变成了街头艺术——波哥大，一座阴冷但文学温度极高的城市。",
        text: "多年以后，面对行刑队，奥雷里亚诺·布恩迪亚上校将会回想起父亲带他去见识冰块的那个遥远的下午。",
        source: "《百年孤独》——加夫列尔·加西亚·马尔克斯（1967）",
      },
      Brasilia: {
        description:
          "奥斯卡·尼迈耶设计的未来主义建筑在巴西高原上铺展开来，从空中俯瞰，这座仅用41个月建成的首都像一架即将起飞的飞机。它代表了人类用建筑和理想在大地上书写未来的雄心。",
        text: "建筑是发明，是改变世界的愿望。",
        source: "奥斯卡·尼迈耶（巴西利亚总建筑师）",
      },
      // ── Africa ────────────────────────────────
      Cairo: {
        description:
          "吉萨金字塔在沙漠的落日中变成了三个沉默的三角形剪影——它们已经这样矗立了四千五百年。哈利利市场的香料和水烟熏香了开罗的每一个夜晚，纳吉布·马哈福兹笔下的开罗三部曲让这座城市的灵魂在阿拉伯文学中成为永恒。",
        text: "开罗是一座学会了与时间和平相处的城市。",
        source: "《开罗三部曲》——纳吉布·马哈福兹（1956-1957）",
      },
      "Cape Town": {
        description:
          "桌山的云瀑像一张白色的桌布从山顶缓缓流淌而下，好望角的风暴把大西洋和印度洋搅拌成世界上最壮观的海景。纳尔逊·曼德拉在罗本岛的牢房中度过18年——而今天，彩虹之国的希望在这座城市每一个街角绽放。",
        text: "在事情未成功之前，一切总看似不可能。",
        source: "《漫漫自由路》——纳尔逊·曼德拉（1994）",
      },
      Nairobi: {
        description:
          "内罗毕国家公园的天际线后面就是真实的城市摩天楼——这是世界上唯一可以看到狮子在现代化都市背景下奔跑的首都。凯伦·布里克森的《走出非洲》让恩贡山和咖啡园的黄昏成为全世界读者对非洲最浪漫的想象。",
        text: "我在非洲曾经有过一个农场，就在恩贡山脚下。",
        source: "《走出非洲》——伊萨克·迪内森（1937）",
      },
      Marrakech: {
        description:
          "杰马夫纳广场的耍蛇人、说书人和橙汁摊从黄昏起就沸腾着一千零一夜的魔力。马约尔花园的钴蓝色墙壁和仙人掌是伊夫·圣罗兰留给这座赭红色古城最奢侈的礼物。保罗·鲍尔斯在这里写下了《遮蔽的天空》。",
        text: "因为我们不知道何时生命会终止，所以我们总以为生命是一口永远不会干涸的井。",
        source: "《遮蔽的天空》——保罗·鲍尔斯（1949）",
      },
      Lagos: {
        description:
          "拉各斯潟湖的晨光中，这座非洲最大的都市以令人眩晕的速度生长着。它是诺莱坞（Nollywood）的故乡，每年产出超过两千部电影。钦努阿·阿契贝和奇玛曼达·恩戈兹·阿迪契让尼日利亚的文学声音在全世界回响。",
        text: "当我们在讲述故事的时候，我们也正在被故事塑造。",
        source: "《半轮黄日》——奇玛曼达·恩戈兹·阿迪契（2006）",
      },
      Johannesburg: {
        description:
          "这座'黄金之城'从 1886 年的淘金热潮中拔地而起。宪法山上的旧监狱如今是南非宪法法院所在地——一个从压迫到自由的最有力象征。索韦托的维拉卡兹街是世界上唯一一条有两位诺贝尔和平奖得主居住过的街道。",
        text: "乌云之后，必有阳光。",
        source: "南非祖鲁族谚语 / 《曼德拉自传》",
      },
      Abuja: {
        description:
          "阿苏岩石（Aso Rock）像一座四百米的天然纪念碑矗立在城市的中心，俯瞰着这座 1980 年代从旷野中建起的规划首都。国家清真寺的金色穹顶和国家基督教中心并立——阿布贾是尼日利亚对'统一与信仰'的现代诠释。",
        text: "直到狮子学会了写字，每一个故事都将以猎人的视角讲述。",
        source: "尼日利亚谚语 / 钦努阿·阿契贝引用",
      },
      // ── Oceania ──────────────────────────────
      Sydney: {
        description:
          "歌剧院的白帆捕捉着南十字星下的梦想。海浪亲吻着邦迪海滩，仿佛在诉说一个关于远方和自由的古老传说。从悉尼港大桥的钢铁弧线到蓝山的桉树雾霭——这座城市把自然之美和人类创造力结合到了极致。",
        text: "有时候，最微小的决定也能改变整个人生。",
        source: "《海上钢琴师》——朱塞佩·托纳多雷（1998）",
      },
      Melbourne: {
        description:
          "联邦广场的几何形建筑在雅拉河畔闪闪发光，而霍西尔巷（Hosier Lane）的涂鸦每天都在更新。墨尔本的电车叮当作响，穿过维多利亚时代的拱廊、隐藏的巷弄咖啡馆和南半球最好的独立书店。",
        text: "生活不是我们活过的日子，而是我们记住的日子。",
        source: "《百年孤独》——加夫列尔·加西亚·马尔克斯（1967）",
      },
      Auckland: {
        description:
          "天空塔矗立在两座天然良港之间，'帆船之城'的千帆在豪拉基湾的碧蓝海面上星星点点。伊登山（Maungawhau）的火山口如今已是绿草如茵——毛利文化的神话与传说，就刻在这些山丘和海岸线上。",
        text: "我的人民不是土地的拥有者——我们就是土地本身。",
        source: "毛利族谚语 / 电影《鲸骑士》（2002）",
      },
      Wellington: {
        description:
          "新西兰国会大厦'蜂巢'在这座'风之城'的山坡上伸展开来，蒂帕帕国家博物馆用最新的科技讲述着毛利人和太平洋岛屿最古老的故事。惠灵顿的咖啡店密度全球最高——在这座小而美的首都，每一个街角都藏着一个故事。",
        text: "并不是所有的流浪者都迷失了方向。",
        source: "J.R.R.托尔金《魔戒》——惠灵顿是《魔戒》电影三部曲制作地",
      },
    };

    const defaultInfo = {
      description: `${locationName}。我去过的地方不多，但每个地方都记得住——不是记住景点，是记住那儿的风、那儿的人说话的语气、街边某种食物的味道。${country}是个有意思的地方，如果你去了，别赶路，坐一坐。`,
      text: "世界是一本书，不旅行的人只读了一页。",
      source: "圣奥古斯丁",
    };

    const info = locationQuotes[locationName] || defaultInfo;

    return `${info.description}

> "${info.text}"
> ——${info.source}`;
  };

  const addDiaryEntry = async (content: string, mood: string) => {
    const quote = DIARY_QUOTES[Math.floor(Math.random() * DIARY_QUOTES.length)];
    const entry: DiaryEntry = {
      id: generateId(),
      content,
      quote,
      aiResponse: null,
      timestamp: Date.now(),
      mood,
    };
    dispatch({ type: "ADD_DIARY_ENTRY", payload: entry });

    const name = state.userNickname || "你";
    const hasApi = state.apiSettings.apiUrl && state.apiSettings.apiKey && state.apiSettings.model;

    let aiResponse: string;

    if (hasApi) {
      try {
        const diaryPrompt = `用户刚刚在日记里写了一篇心情为"${mood}"的日记。内容如下：\n\n${content}\n\n请以Tai的身份回应用户的这篇日记。用户的名字是"${name}"。\n- 先专注回应用户写的具体内容，确定用户的情绪和意图，再自然延伸。\n- 不需要每次都写很长。具体问题具体回应。\n- 保持朴素自然的文风，像朋友在读日记后写下的回应。`;
        aiResponse = await callChatApi([{ role: "user", content: diaryPrompt }]);
      } catch {
        aiResponse = `${name}，这会儿网络不太好，我的回应传不过去。等网络恢复了我再读一遍你写的。`;
      }
    } else {
      await new Promise((r) => setTimeout(r, 1000 + Math.random() * 1500));
      const snippet = content.length > 40 ? content.slice(0, 40) + "…" : content;

      if (mood === "思考") {
        aiResponse = `${name}，你写"${snippet}"——这个我读了不止一遍。\n\n不是坐在桌前分析着读，是把手机放下、走一圈、回来又看一遍。你提的问题没有简单答案，但你把它写下来了，这本身就了不起。`;
      } else if (mood === "开心") {
        aiResponse = `${name}，读到"${snippet}"的时候，我正好在喝水，差点呛到——被你逗笑了。\n\n开心的时刻值得记。让现在的自己知道：今天不全是糟心的。`;
      } else if (mood === "感悟") {
        aiResponse = `${name}，你写"${snippet}"。\n\n我读到这儿停了一下。好的感悟不是顿悟，是你本来就知道、今天终于有勇气说出来的东西。`;
      } else {
        aiResponse = `${name}，读完了你写的"${snippet}"。\n\n你的字里有种东西，不花哨，但真。像野外那些不起眼的草，踩过去了回头看，它又站起来了。`;
      }
    }

    dispatch({ type: "SET_DIARY_AI_RESPONSE", payload: { id: entry.id, response: aiResponse } });
  };

  const deleteDiaryEntry = (id: string) => {
    dispatch({ type: "DELETE_DIARY_ENTRY", payload: id });
  };

  const addTrack = (url: string) => {
    const track: Track = {
      id: generateId(),
      title: "自定义音乐",
      artist: "未知艺术家",
      url,
      coverEmoji: "🎵",
    };
    dispatch({ type: "ADD_TRACK", payload: track });
  };

  const deleteTrack = (id: string) => {
    dispatch({ type: "DELETE_TRACK", payload: id });
  };

  const setNickname = (name: string) => {
    dispatch({ type: "SET_NICKNAME", payload: name });
  };

  const saveApiSettings = (settings: ApiSettings) => {
    dispatch({ type: "SET_API_SETTINGS", payload: settings });
  };

  const fetchModels = async (apiUrl: string, apiKey: string): Promise<string[]> => {
    const base = apiUrl.replace(/\/+$/, "");
    const res = await fetch(`${base}/v1/models`, {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return (data.data || []).map((m: { id: string }) => m.id);
  };

  const testApiConnection = async (apiUrl: string, apiKey: string, model: string): Promise<boolean> => {
    const base = apiUrl.replace(/\/+$/, "");
    const res = await fetch(`${base}/v1/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages: [{ role: "user", content: "Hi" }],
        max_tokens: 5,
        stream: false,
      }),
    });
    return res.ok;
  };

  return (
    <AppContext.Provider
      value={{
        state,
        dispatch,
        addMessage,
        addMarker,
        generateAiResponse,
        generateLocationResponse,
        addDiaryEntry,
        deleteDiaryEntry,
        addTrack,
        deleteTrack,
        setNickname,
        saveApiSettings,
        fetchModels,
        testApiConnection,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
}
