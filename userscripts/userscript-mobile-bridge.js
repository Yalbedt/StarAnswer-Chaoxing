// The Android app owns the subscription login. The userscript sends only the pairing code.
async function callChatGPTBridge(action, data = {}, context) {
  checkCancelled(context);
  const {chatgptBridgeKey: key} = await chrome.storage.local.get('chatgptBridgeKey');
  if (!/^[a-f0-9]{64}$/.test(key || '')) throw new Error('请在手机助手的 Edge 入口启动连接，再粘贴连接码。');
  const timeout = AbortSignal.timeout(20000);
  let response;
  try {
    response = await fetch('http://127.0.0.1:17361/userscript/rpc', {
      method: 'POST',
      headers: {'Content-Type': 'application/json', 'X-Chaoxing-Client': key, 'X-CQA-Channel': 'tampermonkey'},
      body: JSON.stringify({...data, action}),
      signal: context ? AbortSignal.any([context.controller.signal, timeout]) : timeout
    });
  } catch {
    checkCancelled(context);
    throw new Error('手机本机连接不可用，请在手机助手的 Edge 入口启动连接。');
  }
  if (response.status === 403) throw new Error('连接码校验失败，请从手机助手重新复制。');
  const result = await response.json().catch(() => ({error: '本机连接返回格式错误。'}));
  if (!response.ok || result.error) throw new Error(result.error || '本机连接请求失败。');
  return result;
}
