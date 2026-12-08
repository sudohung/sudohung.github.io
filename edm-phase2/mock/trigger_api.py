#!/usr/bin/env python3
"""触发器概念原型 Mock API（仅本地验收，不连接业务环境）。

端口：8911
接口：
  GET  /email/template/detail?templateCode=tpl_1001
  GET  /sms/template/detail?templateCode=SMS_TD_THANKS
  GET  /webhook/template/detail?templateCode=WH_TEST_DRIVE
  POST /trigger/binding/validate   {"scenario":"delete-referenced"}
  POST /trigger/event/expired/scan {"now":"2026-12-08T12:00:00"}
"""
import json
from pathlib import Path
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.parse import urlparse, parse_qs

EMAIL = {
    "tpl_1001": {"name": "试驾完成感谢信", "version": 3, "variables": [
        {"key": "customer.firstName", "type": "TEXT", "required": True},
        {"key": "testDrive.model", "type": "TEXT", "required": True},
        {"key": "testDrive.storeName", "type": "TEXT", "required": False},
        {"key": "links.reportUrl", "type": "URL", "required": True},
    ]},
    "tpl_1006": {"name": "试驾预约提醒（24h）", "version": 2, "variables": [
        {"key": "customer.firstName", "type": "TEXT", "required": True},
        {"key": "testDrive.bookedTime", "type": "DATE", "required": True},
        {"key": "testDrive.storeName", "type": "TEXT", "required": False},
    ]},
}
SMS = {
    "SMS_TD_THANKS": {"name": "试驾完成短信", "variables": [
        {"key": "customer.firstName", "type": "TEXT", "required": True},
        {"key": "testDrive.model", "type": "TEXT", "required": True},
    ]},
    "SMS_BOOKING": {"name": "试驾预约提醒短信", "variables": [
        {"key": "customer.firstName", "type": "TEXT", "required": True},
        {"key": "testDrive.bookedTime", "type": "DATE", "required": True},
    ]},
}
WEBHOOK = {
    "WH_TEST_DRIVE": {"name": "试驾完成 Webhook", "payload": [
        {"key": "eventId", "type": "TEXT", "required": True},
        {"key": "customerName", "type": "TEXT", "required": True},
        {"key": "vehicleModel", "type": "TEXT", "required": False},
        {"key": "storeName", "type": "TEXT", "required": False},
        {"key": "reportUrl", "type": "URL", "required": False},
    ]},
}

ERRORS = {
    "object-missing": (42040, "对象不存在或未注册"),
    "path-duplicate": (42041, "对象变量路径重复"),
    "not-found": (42042, "对象变量不存在或已删除"),
    "delete-referenced": (42043, "对象变量被绑定引用，不能删除"),
    "type": (42044, "对象变量类型与目标变量不兼容"),
    "rename": (42045, "对象变量路径已变更，请重新绑定"),
    "disabled": (42046, "对象变量已停用"),
    "required": (42047, "绑定缺少必填目标变量"),
    "conflict": (42048, "绑定目标变量命名冲突"),
    "object-referenced": (42049, "对象/对象变量/事件被引用，不能删除"),
}

STATE_FILE = Path(__file__).with_name("scan-state.json")
def load_seen():
    if STATE_FILE.exists():
        try:
            return set(json.loads(STATE_FILE.read_text(encoding="utf-8")))
        except Exception:
            return set()
    return set()
def save_seen():
    STATE_FILE.write_text(json.dumps(sorted(SEEN), ensure_ascii=False, indent=2), encoding="utf-8")

SEEN = load_seen()
OBJECTS = [
    {"id": "td_88", "status": "2", "entered": "2026-12-06T10:00:00", "expireHours": 24, "terminal": False, "version": 17},
    {"id": "td_89", "status": "4", "entered": "2026-12-05T10:00:00", "expireHours": 24, "terminal": True, "version": 18},
    {"id": "td_90", "status": "6", "entered": "2026-12-08T09:00:00", "expireHours": 24, "terminal": False, "version": 19},
    {"id": "opp_88", "status": "40", "entered": "2026-12-05T10:00:00", "expireHours": 24, "terminal": False, "version": 5},
]


def scan(now="2026-12-08T12:00:00"):
    from datetime import datetime
    n = datetime.fromisoformat(now)
    events, suppressed = [], []
    for o in OBJECTS:
        if o["terminal"]:
            continue
        hours = int((n - datetime.fromisoformat(o["entered"])).total_seconds() // 3600)
        if hours < o["expireHours"]:
            continue
        key = f'{o["id"]}:STATUS_EXPIRED:{o["status"]}:{o["version"]}'
        row = {"objectId": o["id"], "status": o["status"], "idempotencyKey": key,
               "hours": hours, "eventId": f"evt:{key}"}
        if key in SEEN:
            suppressed.append(row)
        else:
            SEEN.add(key)
            events.append(row)
    save_seen()
    return {"now": now, "generated": events, "suppressed": suppressed,
            "summary": {"generated": len(events), "suppressed": len(suppressed)}}


class H(BaseHTTPRequestHandler):
    def _send(self, code, body):
        data = json.dumps(body, ensure_ascii=False).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        u = urlparse(self.path)
        q = parse_qs(u.query)
        code = q.get("templateCode", [""])[0]
        if u.path == "/email/template/detail":
            self._send(200, {"code": 0, "data": EMAIL.get(code)})
        elif u.path == "/sms/template/detail":
            self._send(200, {"code": 0, "data": SMS.get(code)})
        elif u.path == "/webhook/template/detail":
            self._send(200, {"code": 0, "data": WEBHOOK.get(code)})
        else:
            self._send(404, {"code": 404, "message": "not found"})

    def do_POST(self):
        n = int(self.headers.get("Content-Length", "0"))
        body = json.loads(self.rfile.read(n) or b"{}")
        if self.path == "/trigger/binding/validate":
            code, msg = ERRORS.get(body.get("scenario"), (0, "OK"))
            self._send(200 if code == 0 else 422, {"code": code, "message": msg, "scenario": body.get("scenario")})
        elif self.path == "/trigger/event/expired/scan":
            self._send(200, {"code": 0, "data": scan(body.get("now", "2026-12-08T12:00:00"))})
        else:
            self._send(404, {"code": 404, "message": "not found"})

    def log_message(self, fmt, *args):
        print("[mock]", fmt % args)


if __name__ == "__main__":
    print("mock api on http://127.0.0.1:8911")
    HTTPServer(("127.0.0.1", 8911), H).serve_forever()
