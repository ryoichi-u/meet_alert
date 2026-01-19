// Google Meet Alert - Calendar API通信処理

const CALENDAR_API_BASE = 'https://www.googleapis.com/calendar/v3';

/**
 * Calendar APIを呼び出す
 * @param {string} token - アクセストークン
 * @param {string} endpoint - APIエンドポイント
 * @param {object} params - クエリパラメータ
 * @returns {Promise<object>} APIレスポンス
 */
async function callCalendarAPI(token, endpoint, params = {}) {
  const url = new URL(`${CALENDAR_API_BASE}${endpoint}`);
  
  // クエリパラメータを追加
  Object.keys(params).forEach(key => {
    if (params[key] !== undefined && params[key] !== null) {
      url.searchParams.append(key, params[key]);
    }
  });
  
  const response = await fetch(url.toString(), {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });
  
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Calendar API error: ${response.status} - ${errorText}`);
  }
  
  return await response.json();
}

/**
 * 現在進行中の会議イベントを検索
 * @param {string} token - アクセストークン
 * @param {string} meetUrl - Google MeetのURL（オプション）
 * @returns {Promise<object|null>} 会議イベント、または null
 */
async function findCurrentMeetingEvent(token, meetUrl = null) {
  try {
    const now = new Date();
    const timeMin = new Date(now.getTime() - 10 * 60000); // 10分前から
    const timeMax = new Date(now.getTime() + 8 * 60 * 60000); // 8時間後まで
    
    // カレンダーイベントを取得
    const data = await callCalendarAPI(token, '/calendars/primary/events', {
      timeMin: timeMin.toISOString(),
      timeMax: timeMax.toISOString(),
      singleEvents: true,
      orderBy: 'startTime',
      maxResults: 50
    });
    
    if (!data.items || data.items.length === 0) {
      console.log('No calendar events found');
      return null;
    }
    
    // 現在進行中のイベントを探す
    const currentEvents = data.items.filter(event => {
      if (!event.start || !event.end) return false;
      
      const start = new Date(event.start.dateTime || event.start.date);
      const end = new Date(event.end.dateTime || event.end.date);
      
      // 現在時刻がイベントの開始〜終了の範囲内か
      const isOngoing = start <= now && now <= end;
      
      if (!isOngoing) return false;
      
      // Meet URLが指定されている場合は、URLが一致するか確認
      if (meetUrl) {
        // イベントにGoogle MeetのリンクまたはhangoutLinkが含まれているか
        const hasMeetLink = 
          event.hangoutLink || 
          (event.conferenceData && event.conferenceData.entryPoints);
        
        if (!hasMeetLink) return false;
        
        // URLの会議コードを抽出
        const meetCode = extractMeetCode(meetUrl);
        
        // イベントのMeetリンクにも会議コードが含まれているか
        if (event.hangoutLink && event.hangoutLink.includes(meetCode)) {
          return true;
        }
        
        if (event.conferenceData && event.conferenceData.entryPoints) {
          for (const entry of event.conferenceData.entryPoints) {
            if (entry.uri && entry.uri.includes(meetCode)) {
              return true;
            }
          }
        }
        
        return false;
      }
      
      // Meet URLが指定されていない場合は、Google Meetを持つイベントを返す
      return event.hangoutLink || 
             (event.conferenceData && event.conferenceData.entryPoints);
    });
    
    if (currentEvents.length === 0) {
      console.log('No ongoing meeting events found');
      return null;
    }
    
    // 最初のイベントを返す（通常は1つだけのはず）
    const event = currentEvents[0];
    console.log('Found current meeting event:', event.summary);
    
    return event;
  } catch (error) {
    console.error('Error finding current meeting event:', error);
    throw error;
  }
}

/**
 * Meet URLから会議コードを抽出
 * @param {string} url - Meet URL
 * @returns {string} 会議コード
 */
function extractMeetCode(url) {
  // https://meet.google.com/abc-defg-hij のような形式から abc-defg-hij を抽出
  const match = url.match(/meet\.google\.com\/([a-z0-9-]+)/i);
  return match ? match[1] : '';
}

/**
 * イベント情報から終了時刻を取得
 * @param {object} event - カレンダーイベント
 * @returns {Date} 終了時刻
 */
function getEventEndTime(event) {
  if (!event || !event.end) {
    throw new Error('Invalid event or missing end time');
  }
  
  return new Date(event.end.dateTime || event.end.date);
}

/**
 * 複数のカレンダーから現在の会議を検索
 * @param {string} token - アクセストークン
 * @param {string} meetUrl - Meet URL
 * @returns {Promise<object|null>} 会議イベント
 */
async function findMeetingInAllCalendars(token, meetUrl = null) {
  try {
    // まずプライマリカレンダーを検索
    const primaryEvent = await findCurrentMeetingEvent(token, meetUrl);
    if (primaryEvent) {
      return primaryEvent;
    }
    
    // プライマリカレンダーで見つからない場合、カレンダーリストを取得
    const calendarsData = await callCalendarAPI(token, '/users/me/calendarList');
    
    if (!calendarsData.items) {
      return null;
    }
    
    // 各カレンダーを検索
    for (const calendar of calendarsData.items) {
      if (calendar.id === 'primary') continue; // 既に検索済み
      
      try {
        const now = new Date();
        const timeMin = new Date(now.getTime() - 10 * 60000);
        const timeMax = new Date(now.getTime() + 8 * 60 * 60000);
        
        const data = await callCalendarAPI(token, `/calendars/${encodeURIComponent(calendar.id)}/events`, {
          timeMin: timeMin.toISOString(),
          timeMax: timeMax.toISOString(),
          singleEvents: true,
          orderBy: 'startTime',
          maxResults: 10
        });
        
        if (data.items) {
          const currentEvent = data.items.find(event => {
            if (!event.start || !event.end) return false;
            
            const start = new Date(event.start.dateTime || event.start.date);
            const end = new Date(event.end.dateTime || event.end.date);
            const isOngoing = start <= now && now <= end;
            
            if (!isOngoing) return false;
            
            return event.hangoutLink || 
                   (event.conferenceData && event.conferenceData.entryPoints);
          });
          
          if (currentEvent) {
            console.log(`Found event in calendar: ${calendar.summary}`);
            return currentEvent;
          }
        }
      } catch (err) {
        console.warn(`Error searching calendar ${calendar.id}:`, err);
        // 続行
      }
    }
    
    return null;
  } catch (error) {
    console.error('Error finding meeting in all calendars:', error);
    throw error;
  }
}

// エクスポート
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    findCurrentMeetingEvent,
    findMeetingInAllCalendars,
    getEventEndTime,
    extractMeetCode
  };
}

