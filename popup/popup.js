// Google Meet Alert - Popup Script

document.addEventListener('DOMContentLoaded', async () => {
  console.log('Popup loaded');
  
  // 要素の取得
  const authSection = document.getElementById('authSection');
  const authStatusIcon = document.getElementById('authStatusIcon');
  const authStatusText = document.getElementById('authStatusText');
  const authButton = document.getElementById('authButton');
  
  const meetingSection = document.getElementById('meetingSection');
  const meetingStatus = document.getElementById('meetingStatus');
  const eventDetails = document.getElementById('eventDetails');
  const eventTitle = document.getElementById('eventTitle');
  const eventEndTime = document.getElementById('eventEndTime');
  
  const manualSection = document.getElementById('manualSection');
  const endTimeInput = document.getElementById('endTimeInput');
  const durationButtons = document.querySelectorAll('.btn-duration');
  const setManualTimeBtn = document.getElementById('setManualTimeBtn');
  
  const activeTimerSection = document.getElementById('activeTimerSection');
  const remainingTime = document.getElementById('remainingTime');
  const timerEndTime = document.getElementById('timerEndTime');
  const stopTimerBtn = document.getElementById('stopTimerBtn');
  
  // 初期化
  await initialize();
  
  // 認証ボタン
  authButton.addEventListener('click', async () => {
    authButton.disabled = true;
    authButton.textContent = '認証中...';
    
    try {
      const response = await chrome.runtime.sendMessage({ type: 'REQUEST_AUTH' });
      
      if (response.success) {
        authStatusIcon.textContent = '✅';
        authStatusText.textContent = '認証成功';
        authButton.style.display = 'none';
        
        // 会議情報を再取得
        await fetchMeetingInfo();
      }
    } catch (error) {
      console.error('Auth error:', error);
      authStatusText.textContent = '認証に失敗しました';
      authButton.disabled = false;
      authButton.textContent = 'Googleアカウントで認証';
    }
  });
  
  // 手動設定ボタン
  setManualTimeBtn.addEventListener('click', async () => {
    const timeValue = endTimeInput.value;
    
    if (!timeValue) {
      alert('終了時刻を入力してください');
      return;
    }
    
    // 今日の日付と入力された時刻を組み合わせて終了時刻を作成
    const now = new Date();
    const [hours, minutes] = timeValue.split(':');
    const endTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hours, minutes);
    
    // 過去の時刻の場合は明日にする
    if (endTime <= now) {
      endTime.setDate(endTime.getDate() + 1);
    }
    
    // 現在のタブを取得
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    try {
      const response = await chrome.runtime.sendMessage({
        type: 'SET_MANUAL_END_TIME',
        endTime: endTime.toISOString()
      });
      
      if (response.success) {
        alert('タイマーを開始しました');
        await initialize(); // 表示を更新
      }
    } catch (error) {
      console.error('Error setting manual time:', error);
      alert('タイマーの設定に失敗しました');
    }
  });
  
  // 時間ボタン
  durationButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const minutes = parseInt(btn.dataset.minutes);
      const endTime = new Date(Date.now() + minutes * 60 * 1000);
      
      // 時刻入力欄に設定
      const hours = endTime.getHours().toString().padStart(2, '0');
      const mins = endTime.getMinutes().toString().padStart(2, '0');
      endTimeInput.value = `${hours}:${mins}`;
    });
  });
  
  // タイマー停止ボタン
  stopTimerBtn.addEventListener('click', async () => {
    try {
      await chrome.runtime.sendMessage({ type: 'STOP_TIMER' });
      alert('タイマーを停止しました');
      await initialize();
    } catch (error) {
      console.error('Error stopping timer:', error);
    }
  });
  
  // 初期化処理
  async function initialize() {
    // 認証状態をチェック
    await checkAuthStatus();
    
    // 現在のタブがMeetページか確認
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    if (tab && tab.url && tab.url.includes('meet.google.com')) {
      meetingSection.style.display = 'block';
      await fetchMeetingInfo();
    }
    
    // TODO: アクティブなタイマーがあるかチェック
    // （実装を簡略化するため、この機能は省略）
  }
  
  // 認証状態をチェック
  async function checkAuthStatus() {
    try {
      const response = await chrome.runtime.sendMessage({ type: 'GET_AUTH_STATUS' });
      
      if (response.authenticated) {
        authStatusIcon.textContent = '✅';
        authStatusText.textContent = '認証済み';
        authButton.style.display = 'none';
      } else {
        authStatusIcon.textContent = '🔒';
        authStatusText.textContent = '未認証（カレンダー連携には認証が必要）';
        authButton.style.display = 'block';
      }
    } catch (error) {
      console.error('Error checking auth status:', error);
      authStatusText.textContent = '認証状態の確認に失敗';
    }
  }
  
  // 会議情報を取得
  async function fetchMeetingInfo() {
    try {
      meetingStatus.textContent = '検索中...';
      eventDetails.style.display = 'none';
      
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      if (!tab || !tab.url || !tab.url.includes('meet.google.com')) {
        meetingStatus.textContent = 'Google Meetのページではありません';
        return;
      }
      
      const response = await chrome.runtime.sendMessage({
        type: 'FETCH_MEETING_INFO',
        meetUrl: tab.url
      });
      
      if (response.success) {
        meetingStatus.textContent = '✅ 会議を検出';
        eventDetails.style.display = 'block';
        eventTitle.textContent = response.eventTitle || '（タイトルなし）';
        
        const endTime = new Date(response.endTime);
        eventEndTime.textContent = formatTime(endTime);
      } else if (response.requireAuth) {
        meetingStatus.textContent = '⚠️ 認証が必要です';
      } else if (response.requireManual) {
        meetingStatus.textContent = 'カレンダーに予定が見つかりません';
      } else {
        meetingStatus.textContent = `❌ ${response.error || '不明なエラー'}`;
      }
    } catch (error) {
      console.error('Error fetching meeting info:', error);
      meetingStatus.textContent = '❌ 情報取得に失敗';
    }
  }
  
  // 時刻をフォーマット
  function formatTime(date) {
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  }
});

