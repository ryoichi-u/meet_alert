// Google Meet Alert - OAuth認証処理

/**
 * OAuth認証を行い、アクセストークンを取得
 * @param {boolean} interactive - ユーザーインタラクションを許可するか
 * @returns {Promise<string>} アクセストークン
 */
async function getAuthToken(interactive = false) {
  return new Promise((resolve, reject) => {
    chrome.identity.getAuthToken({ interactive }, (token) => {
      if (chrome.runtime.lastError) {
        console.error('Auth error:', chrome.runtime.lastError);
        reject(chrome.runtime.lastError);
      } else if (token) {
        console.log('Auth token obtained');
        resolve(token);
      } else {
        reject(new Error('Failed to obtain auth token'));
      }
    });
  });
}

/**
 * トークンをキャッシュから削除
 * @param {string} token - 削除するトークン
 * @returns {Promise<void>}
 */
async function removeAuthToken(token) {
  return new Promise((resolve, reject) => {
    chrome.identity.removeCachedAuthToken({ token }, () => {
      if (chrome.runtime.lastError) {
        reject(chrome.runtime.lastError);
      } else {
        console.log('Auth token removed from cache');
        resolve();
      }
    });
  });
}

/**
 * 認証をリセット（再認証が必要な場合）
 * @returns {Promise<string>} 新しいアクセストークン
 */
async function resetAuth() {
  try {
    // 現在のトークンを取得（あれば）
    const oldToken = await getAuthToken(false).catch(() => null);
    
    // トークンをキャッシュから削除
    if (oldToken) {
      await removeAuthToken(oldToken);
    }
    
    // 新しいトークンを取得（ユーザーインタラクション付き）
    const newToken = await getAuthToken(true);
    return newToken;
  } catch (error) {
    console.error('Failed to reset auth:', error);
    throw error;
  }
}

/**
 * 認証状態を確認
 * @returns {Promise<boolean>} 認証済みかどうか
 */
async function checkAuthStatus() {
  try {
    const token = await getAuthToken(false);
    return !!token;
  } catch (error) {
    return false;
  }
}

// エクスポート
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    getAuthToken,
    removeAuthToken,
    resetAuth,
    checkAuthStatus
  };
}

