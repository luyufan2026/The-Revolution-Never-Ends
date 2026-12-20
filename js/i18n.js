export let language=localStorage.getItem('janus-language')==='zh'?'zh':'en';
export const tr=(en,zh)=>language==='zh'?zh:en;
export function setLanguage(value) {language=value==='zh'?'zh':'en';localStorage.setItem('janus-language',language);document.documentElement.lang=language==='zh'?'zh-CN':'en';}
export const ERRORS={
  SESSION_FULL:['SESSION FULL — this channel has two operators.','房间已满，此通讯频道已有两名操作员。'],
  SESSION_STARTED:['This session has already begun. Reconnect using the original tab.','游戏已开始，请从原来的标签页恢复身份。'],
  ROOM_NOT_FOUND:['Session not found. Check the code; a restarted server may have lost the room.','找不到房间，请检查编号。服务器重启可能导致房间丢失。'],
  INVALID_TOKEN:['Your temporary identity could not be restored.','无法恢复临时身份。'],
  VERSION_CONFLICT:['Your partner changed this answer. Review the new choice before choosing again.','对方已更换这一答案，请检查新选项后再选择。'],
  STATE_CHANGED:['The shared state changed. Review it and confirm again.','共享状态已更新，请检查后再次确认。'],
  CONNECTION_LOST:['CONNECTION LOST — reconnecting. Shared choices are preserved by the server.','连接中断，正在重连。共同选择已保存在服务器。'],
  PARTNER_OFFLINE:['Waiting for your partner to reconnect.','等待对方重新连接。'],
  CHOICES_REQUIRED:['Choose an answer for every required question before confirming.','请先为全部必答题选择答案，再进行确认。'],
  INVALID_OPTION:['Please choose one of the available answers.','请从提供的选项中选择答案。'],
  ARTICLES_REQUIRED:['Both operators must approve all six articles at the current version before signing.','双方必须先批准当前版本的全部六项条款，才能签署。'],
  POLICY_REQUIRED:['Select a publication policy before confirming.','请先选择出版政策。'],
  PERMISSION_DENIED:['This operation belongs to the other operator.','此操作属于另一名操作员的权限。'],
  RATE_LIMIT:['Too many updates. Please pause briefly.','操作过于频繁，请稍候。'],
  SERVER_BUSY:['All channels are occupied. Try again later.','服务器频道已满，请稍后重试。'],
  INVALID_EVENT:['The request could not be accepted.','请求未被接受。'],
  WRONG_CHAPTER:['The chapter has changed. Review the current screen.','章节已更新，请查看当前画面。'],
  GAME_FINISHED:['This history has already been sealed.','本段历史已封存。'],
  HISTORY_FULL:['This session has reached its record limit. Export the archive at the end.','房间记录已达到限制，请在结局处导出档案。']
};
export const errorText=code=>{const p=ERRORS[code]||ERRORS.INVALID_EVENT;return tr(...p);};
