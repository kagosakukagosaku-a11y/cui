// netlify/functions/status.js
// Netlify Blobs を使って診療状態を保存・取得する関数

const { getStore } = require('@netlify/blobs');

exports.handler = async (event) => {
  const store = getStore('clinic');

  // GET: 現在のステータスを返す
  if (event.httpMethod === 'GET') {
    try {
      const raw = await store.get('status');
      if (!raw) {
        return {
          statusCode: 200,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'open', message: '' })
        };
      }
      return {
        statusCode: 200,
        headers: { 'Content-Type': 'application/json' },
        body: raw
      };
    } catch (e) {
      return {
        statusCode: 200,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'open', message: '' })
      };
    }
  }

  // POST: ステータスを保存する
  if (event.httpMethod === 'POST') {
    try {
      const body = JSON.parse(event.body);
      const allowed = ['open', 'finished', 'morning-only', 'afternoon-only', 'closed'];
      if (!allowed.includes(body.status)) {
        return { statusCode: 400, body: 'Invalid status' };
      }
      await store.set('status', JSON.stringify({
        status: body.status,
        message: body.message || ''
      }));
      return { statusCode: 200, body: 'OK' };
    } catch (e) {
      return { statusCode: 500, body: 'Error' };
    }
  }

  return { statusCode: 405, body: 'Method not allowed' };
};
