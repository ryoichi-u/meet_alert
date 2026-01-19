// Google Meet Alert - Content Script
// Google Meet画面でアラートを表示する

console.log('Google Meet Alert: Content script loaded');

// 現在のアラート状態
let currentAlertLevel = null; // null, '5min', '2min', 'timeup'
let alertBorder = null;
let alertMessage = null;
let timerDisplay = null;

// DOMの初期化
function initializeAlertUI() {
  // 警告枠を作成
  if (!alertBorder) {
    alertBorder = document.createElement('div');
    alertBorder.className = 'meet-alert-border';
    document.body.appendChild(alertBorder);
  }

  // タイマー表示を作成
  if (!timerDisplay) {
    timerDisplay = document.createElement('div');
    timerDisplay.className = 'meet-alert-timer';
    timerDisplay.style.display = 'none';
    document.body.appendChild(timerDisplay);
  }
}

// アラートメッセージを表示
function showAlertMessage(level, message) {
  // 既存のメッセージを削除
  if (alertMessage && alertMessage.parentNode) {
    alertMessage.remove();
  }

  // 新しいメッセージを作成
  alertMessage = document.createElement('div');
  alertMessage.className = `meet-alert-message warning-${level}`;
  
  // アイコン
  const icon = document.createElement('span');
  icon.className = 'meet-alert-icon';
  icon.textContent = level === 'timeup' ? '⏰' : '⚠️';
  
  // テキスト
  const text = document.createElement('span');
  text.className = 'meet-alert-text';
  text.textContent = message;
  
  // 閉じるボタン
  const closeBtn = document.createElement('button');
  closeBtn.className = 'meet-alert-close';
  closeBtn.textContent = '✕';
  closeBtn.onclick = () => {
    alertMessage.remove();
  };
  
  alertMessage.appendChild(icon);
  alertMessage.appendChild(text);
  alertMessage.appendChild(closeBtn);
  
  document.body.appendChild(alertMessage);
  
  // 10秒後に自動で閉じる
  setTimeout(() => {
    if (alertMessage && alertMessage.parentNode) {
      alertMessage.remove();
    }
  }, 10000);
}

// アラートレベルを設定
function setAlertLevel(level, remainingMinutes = 0) {
  if (currentAlertLevel === level) return;
  
  currentAlertLevel = level;
  
  // 枠の状態を更新
  if (alertBorder) {
    alertBorder.className = 'meet-alert-border';
    
    if (level === '5min') {
      alertBorder.classList.add('alert-5min');
      showAlertMessage('5min', '⚠️ 会議終了まで残り5分です');
    } else if (level === '2min') {
      alertBorder.classList.add('alert-2min');
      showAlertMessage('2min', '🚨 会議終了まで残り2分です！');
    } else if (level === 'timeup') {
      alertBorder.classList.add('alert-2min');
      showAlertMessage('timeup', '⏰ 会議の予定時刻になりました');
    }
  }
}

// アラートをクリア
function clearAlert() {
  currentAlertLevel = null;
  
  if (alertBorder) {
    alertBorder.className = 'meet-alert-border';
  }
  
  if (alertMessage && alertMessage.parentNode) {
    alertMessage.remove();
  }
}

// タイマー表示を更新
function updateTimerDisplay(endTime) {
  if (!timerDisplay) return;
  
  const now = new Date();
  const end = new Date(endTime);
  const diff = end - now;
  
  if (diff < 0) {
    // 時間切れ
    timerDisplay.textContent = '時間終了';
    timerDisplay.className = 'meet-alert-timer danger';
    timerDisplay.style.display = 'block';
    return;
  }
  
  const minutes = Math.floor(diff / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);
  
  timerDisplay.textContent = `残り ${minutes}:${seconds.toString().padStart(2, '0')}`;
  timerDisplay.style.display = 'block';
  
  // 状態に応じてスタイルを変更
  timerDisplay.className = 'meet-alert-timer';
  if (minutes < 2) {
    timerDisplay.classList.add('danger');
  } else if (minutes < 5) {
    timerDisplay.classList.add('warning');
  }
}

// バックグラウンドからのメッセージを受信
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('Content script received message:', message);
  
  switch (message.type) {
    case 'INIT_ALERT':
      initializeAlertUI();
      sendResponse({ success: true });
      break;
      
    case 'SET_ALERT_LEVEL':
      setAlertLevel(message.level, message.remainingMinutes);
      sendResponse({ success: true });
      break;
      
    case 'CLEAR_ALERT':
      clearAlert();
      sendResponse({ success: true });
      break;
      
    case 'UPDATE_TIMER':
      updateTimerDisplay(message.endTime);
      sendResponse({ success: true });
      break;
      
    case 'HIDE_TIMER':
      if (timerDisplay) {
        timerDisplay.style.display = 'none';
      }
      sendResponse({ success: true });
      break;
  }
  
  return true; // 非同期レスポンスを有効化
});

// ページ読み込み時に初期化
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeAlertUI);
} else {
  initializeAlertUI();
}

// バックグラウンドに会議ページであることを通知
chrome.runtime.sendMessage({ 
  type: 'MEET_PAGE_LOADED',
  url: window.location.href 
});

