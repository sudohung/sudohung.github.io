/* 对象变量 + 三类渠道模板变量契约（与 demo/mock/trigger_api.py 响应一致；生产替换为真实模板服务） */
window.OBJECT_VARIABLES = {
  'recipient.firstName': { type: 'TEXT', required: true, sample: 'Alex' },
  'recipient.lastName': { type: 'TEXT', required: true, sample: 'Chen' },
  'recipient.email': { type: 'EMAIL', required: true, sample: 'alex@example.com' },
  'attributes.vehicleModel': { type: 'TEXT', required: true, sample: 'XPENG G6' },
  'attributes.storeName': { type: 'TEXT', required: false, sample: 'XPENG London' },
  'attributes.bookedTime': { type: 'DATETIME', required: false, sample: '2026-12-06 10:00' },
  'attributes.amount': { type: 'NUMBER', required: false, sample: '1299.00' },
  'links.reportUrl': { type: 'URL', required: true, sample: 'https://xpeng.com/report/td_88' },
  'links.bookingUrl': { type: 'URL', required: false, sample: 'https://xpeng.com/book/td_88' },
  'links.confirmUrl': { type: 'URL', required: false, sample: 'https://xpeng.com/confirm/td_88' }
};

window.TEMPLATE_CONTRACTS = {
  email: {
    tpl_1001: { name: '试驾完成感谢信', version: 3, variables: [
      { key: 'customer.firstName', type: 'TEXT', required: true },
      { key: 'testDrive.model', type: 'TEXT', required: true },
      { key: 'testDrive.storeName', type: 'TEXT', required: false },
      { key: 'links.reportUrl', type: 'URL', required: true }
    ] },
    tpl_1006: { name: '试驾预约提醒（24h）', version: 2, variables: [
      { key: 'customer.firstName', type: 'TEXT', required: true },
      { key: 'testDrive.bookedTime', type: 'DATE', required: true },
      { key: 'testDrive.storeName', type: 'TEXT', required: false }
    ] },
    tpl_1002: { name: 'G9L 上市发布邀请', version: 2, variables: [
      { key: 'customer.firstName', type: 'TEXT', required: true },
      { key: 'links.bookingUrl', type: 'URL', required: true }
    ] },
    tpl_1004: { name: '订阅确认 Double Opt-in', version: 4, variables: [
      { key: 'customer.firstName', type: 'TEXT', required: true },
      { key: 'links.confirmUrl', type: 'URL', required: true }
    ] }
  },
  sms: {
    SMS_TD_THANKS: { name: '试驾完成短信', variables: [
      { key: 'customer.firstName', type: 'TEXT', required: true },
      { key: 'testDrive.model', type: 'TEXT', required: true }
    ] },
    SMS_BOOKING: { name: '试驾预约提醒短信', variables: [
      { key: 'customer.firstName', type: 'TEXT', required: true },
      { key: 'testDrive.bookedTime', type: 'DATE', required: true }
    ] }
  },
  webhook: {
    WH_TEST_DRIVE: { name: '试驾完成 Webhook', payload: [
      { key: 'eventId', type: 'TEXT', required: true },
      { key: 'customerName', type: 'TEXT', required: true },
      { key: 'vehicleModel', type: 'TEXT', required: false },
      { key: 'storeName', type: 'TEXT', required: false },
      { key: 'reportUrl', type: 'URL', required: false }
    ] }
  }
};
