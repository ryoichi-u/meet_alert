// Google Meet Alert - Service Worker (Background Script)

// auth.jsとcalendar_api.jsをインポート
importScripts('auth.js', 'calendar_api.js');

// グローバル状態
let activeMeetingTab = null;
let meetingEndTime = null;
let alertCheckInterval = null;
let timerUpdateInterval = null;
let currentMeetUrl = null;

// アラーム名
const ALARM_5MIN = 'alert-5min';
const ALARM_2MIN = 'alert-2min';
const ALARM_TIMEUP = 'alert-timeup';

console.log('Google Meet Alert: Service worker initialized');

// 拡張機能インストール時
chrome.runtime.onInstalled.addListener(() => {
  console.log('Google Meet Alert installed');
});

// メッセージリスナー
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('Service worker received message:', message);
  
  (async () => {
    try {
      switch (message.type) {
        case 'MEET_PAGE_LOADED':
          await handleMeetPageLoaded(sender.tab, message.url);
          sendResponse({ success: true });
          break;
          
        case 'GET_AUTH_STATUS':
          const isAuthed = await checkAuthStatus();
          sendResponse({ authenticated: isAuthed });
          break;
          
        case 'REQUEST_AUTH':
          await requestAuth();
          sendResponse({ success: true });
          break;
          
        case 'FETCH_MEETING_INFO':
          const info = await fetchMeetingInfo(message.meetUrl);
          sendResponse(info);
          break;
          
        case 'SET_MANUAL_END_TIME':
          await setManualEndTime(message.endTime, sender.tab.id);
          sendResponse({ success: true });
          break;
          
        case 'STOP_TIMER':
          stopTimer();
          sendResponse({ success: true });
          break;
          
        default:
          sendResponse({ error: 'Unknown message type' });
      }
    } catch (error) {
      console.error('Error handling message:', error);
      sendResponse({ error: error.message });
    }
  })();
  
  return true; // 非同期レスポンスを有効化
});

// Meet ページ読み込み時の処理
async function handleMeetPageLoaded(tab, url) {
  console.log('Meet page loaded:', url);
  
  activeMeetingTab = tab.id;
  currentMeetUrl = url;
  
  // コンテンツスクリプトを初期化
  await chrome.tabs.sendMessage(tab.id, { type: 'INIT_ALERT' });
  
  // カレンダーから会議情報を取得
  try {
    const meetingInfo = await fetchMeetingInfo(url);
    
    if (meetingInfo.success && meetingInfo.endTime) {
      console.log('Meeting end time found:', meetingInfo.endTime);
      await startTimer(meetingInfo.endTime, tab.id);
    } else {
      console.log('No meeting end time found, waiting for manual setup');
    }
  } catch (error) {
    console.error('Error fetching meeting info:', error);
  }
}

// 認証を要求
async function requestAuth() {
  try {
    const token = await getAuthToken(true);
    console.log('Auth successful');
    return token;
  } catch (error) {
    console.error('Auth failed:', error);
    throw error;
  }
}

// 会議情報を取得
async function fetchMeetingInfo(meetUrl) {
  try {
    // 認証トークンを取得
    const token = await getAuthToken(false);
    
    if (!token) {
      return { 
        success: false, 
        error: 'Not authenticated',
        requireAuth: true 
      };
    }
    
    // カレンダーから現在の会議を検索
    const event = await findMeetingInAllCalendars(token, meetUrl);
    
    if (!event) {
      return { 
        success: false, 
        error: 'No matching calendar event found',
        requireManual: true 
      };
    }
    
    const endTime = getEventEndTime(event);
    
    return {
      success: true,
      endTime: endTime.toISOString(),
      eventTitle: event.summary,
      eventId: event.id
    };
  } catch (error) {
    console.error('Error fetching meeting info:', error);
    
    // 認証エラーの場合
    if (error.message && error.message.includes('401')) {
      return { 
        success: false, 
        error: 'Authentication failed',
        requireAuth: true 
      };
    }
    
    return { 
      success: false, 
      error: error.message,
      requireManual: true 
    };
  }
}

// 手動で終了時刻を設定
async function setManualEndTime(endTimeStr, tabId) {
  const endTime = new Date(endTimeStr);
  console.log('Manual end time set:', endTime);
  
  activeMeetingTab = tabId;
  await startTimer(endTime.toISOString(), tabId);
}

// タイマーを開始
async function startTimer(endTimeStr, tabId) {
  // 既存のタイマーを停止
  stopTimer();
  
  meetingEndTime = new Date(endTimeStr);
  activeMeetingTab = tabId;
  
  console.log('Timer started, end time:', meetingEndTime);
  
  // アラームを設定
  const now = new Date();
  const timeToEnd = meetingEndTime - now;
  
  if (timeToEnd > 5 * 60 * 1000) {
    // 5分前のアラーム
    const alarm5min = new Date(meetingEndTime.getTime() - 5 * 60 * 1000);
    chrome.alarms.create(ALARM_5MIN, { when: alarm5min.getTime() });
    console.log('5-minute alarm set for:', alarm5min);
  }
  
  if (timeToEnd > 2 * 60 * 1000) {
    // 2分前のアラーム
    const alarm2min = new Date(meetingEndTime.getTime() - 2 * 60 * 1000);
    chrome.alarms.create(ALARM_2MIN, { when: alarm2min.getTime() });
    console.log('2-minute alarm set for:', alarm2min);
  }
  
  // 終了時刻のアラーム
  chrome.alarms.create(ALARM_TIMEUP, { when: meetingEndTime.getTime() });
  console.log('Time-up alarm set for:', meetingEndTime);
  
  // 定期的にタイマー表示を更新（5秒ごと）
  timerUpdateInterval = setInterval(async () => {
    await updateTimerDisplay();
  }, 5000);
  
  // 即座に一度更新
  await updateTimerDisplay();
  
  // アラートレベルをチェック（10秒ごと）
  alertCheckInterval = setInterval(async () => {
    await checkAlertLevel();
  }, 10000);
  
  // 即座に一度チェック
  await checkAlertLevel();
}

// タイマーを停止
function stopTimer() {
  console.log('Timer stopped');
  
  // アラームをクリア
  chrome.alarms.clear(ALARM_5MIN);
  chrome.alarms.clear(ALARM_2MIN);
  chrome.alarms.clear(ALARM_TIMEUP);
  
  // インターバルをクリア
  if (alertCheckInterval) {
    clearInterval(alertCheckInterval);
    alertCheckInterval = null;
  }
  
  if (timerUpdateInterval) {
    clearInterval(timerUpdateInterval);
    timerUpdateInterval = null;
  }
  
  // 状態をリセット
  meetingEndTime = null;
  
  // タイマー表示を隠す
  if (activeMeetingTab) {
    chrome.tabs.sendMessage(activeMeetingTab, { type: 'HIDE_TIMER' })
      .catch(err => console.log('Tab may be closed:', err));
  }
}

// タイマー表示を更新
async function updateTimerDisplay() {
  if (!activeMeetingTab || !meetingEndTime) return;
  
  try {
    await chrome.tabs.sendMessage(activeMeetingTab, {
      type: 'UPDATE_TIMER',
      endTime: meetingEndTime.toISOString()
    });
  } catch (error) {
    console.log('Failed to update timer display:', error);
  }
}

// アラートレベルをチェック
async function checkAlertLevel() {
  if (!activeMeetingTab || !meetingEndTime) return;
  
  const now = new Date();
  const diff = meetingEndTime - now;
  const minutes = Math.floor(diff / 60000);
  
  let level = null;
  
  if (diff <= 0) {
    level = 'timeup';
  } else if (minutes < 2) {
    level = '2min';
  } else if (minutes < 5) {
    level = '5min';
  }
  
  if (level) {
    try {
      await chrome.tabs.sendMessage(activeMeetingTab, {
        type: 'SET_ALERT_LEVEL',
        level: level,
        remainingMinutes: minutes
      });
    } catch (error) {
      console.log('Failed to set alert level:', error);
    }
  }
}

// アラーム発火時
chrome.alarms.onAlarm.addListener(async (alarm) => {
  console.log('Alarm fired:', alarm.name);
  
  if (!activeMeetingTab) return;
  
  switch (alarm.name) {
    case ALARM_5MIN:
      await chrome.tabs.sendMessage(activeMeetingTab, {
        type: 'SET_ALERT_LEVEL',
        level: '5min',
        remainingMinutes: 5
      }).catch(err => console.log('Tab may be closed:', err));
      break;
      
    case ALARM_2MIN:
      await chrome.tabs.sendMessage(activeMeetingTab, {
        type: 'SET_ALERT_LEVEL',
        level: '2min',
        remainingMinutes: 2
      }).catch(err => console.log('Tab may be closed:', err));
      break;
      
    case ALARM_TIMEUP:
      await chrome.tabs.sendMessage(activeMeetingTab, {
        type: 'SET_ALERT_LEVEL',
        level: 'timeup',
        remainingMinutes: 0
      }).catch(err => console.log('Tab may be closed:', err));
      
      // 時間終了後、タイマーを停止
      setTimeout(() => {
        stopTimer();
      }, 30000); // 30秒後
      break;
  }
});

// タブが閉じられた時
chrome.tabs.onRemoved.addListener((tabId) => {
  if (tabId === activeMeetingTab) {
    console.log('Meeting tab closed');
    stopTimer();
    activeMeetingTab = null;
    currentMeetUrl = null;
  }
});

// タブが更新された時（URLが変わった場合）
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (tabId === activeMeetingTab && changeInfo.url) {
    // Meet ページから離れた場合
    if (!changeInfo.url.includes('meet.google.com')) {
      console.log('Left Meet page');
      stopTimer();
      activeMeetingTab = null;
      currentMeetUrl = null;
    }
  }
});

