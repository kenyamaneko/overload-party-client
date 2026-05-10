# Client Architecture

## 通信境界

- クライアントは Gateway (port 9001) のみと通信する。下流サービス (battle / shop / account / card / scenario / news 等) には直接接続しない
