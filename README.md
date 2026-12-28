# 2027 D:TAIL 강남 3D 통로 구슬 추첨기 (통합 3모드 아케이드 · `uplus-lotto-pinball`)

캡콤 『원더 3 (Three Wonders)』 `GAME SELECT` 구도를 모티브로 한 **D:TAIL 강남 3D 네오아케이드 & 실시간 구슬 호퍼 메인 화면(후보 B)**에서 3가지 추첨 모드를 바로 선택해 진입하는 통합 핀볼 추첨기입니다.

## 3가지 게임 모드 (100% 공정 순수 물리 랜덤)
1. **STAGE 01 · 시무식 81인 전체 추첨 (`play.html?mode=kickoff81`)**
   - 마케터·내부 구성원 61인 + 직영점장 20인 실사 프로필 탑재 (`전체 81인` / `마케터 61인` / `점장 20인` 원클릭 프리셋)
2. **STAGE 02 · 7대 영업팀장 어벤져스 (`play.html?mode=leaders7`)**
   - 경인(황세범)·남부(방정준)·서초(송혜미)·수원(서진혁)·안산(이미숙)·인천(함영균)·평택(정찬근) 7개 소매영업팀장 전용 스테이지
   - 6인 고해상도 실사 프로필 + 안산소매 이미숙 팀장 U+ 프리미엄 배지 탑재, 화면 내 `[📸 사진]` 클릭 업로드 시 Tailscale 서버(`./__submit`) 자동 영구 저장 지원
3. **STAGE 03 · 내 맘대로 커스텀 추첨 (`play.html?mode=custom`)**
   - 6인/10인/2인 커스텀 프리셋, 명단 일괄 붙여넣기(`홍길동*3` 가중치 지원), 다중 사진 드래그앤드롭 자동 등록 (타 모드 명단과 독립 저장)

## 공통 기능
- **후보 B 정식 메인(`index.html`)**: 3D 시네마틱 원화 ↔ 원더3 도트 원화 전환, 실시간 구슬 호퍼 물리 충돌, 카드 클릭/방향키+Enter 시 하단 해치 오픈 연출 후 게임 즉시 진입
- **원클릭 모드 전환 & 메인 복귀**: 모든 게임 상단 바에 `◀ 메인` 버튼과 3모드 빠른 전환 탭 탑재
- **서체 기준**: `Microsoft GothicNeo` (`'Microsoft GothicNeo', 'Microsoft 고딕Neo', sans-serif`) 전 화면 통일 적용

## 빌드 및 배포
```bash
node tools/verify_all_modes.mjs
python3 tools/build_bundle.py
/Users/guardians/orca/html-hub/publish.sh /Users/guardians/orca/workspaces/Game/pinball/dist uplus-pinball "2027 D:TAIL 강남 3D 핀볼 (3모드 통합 메인 · 시무식 81인 · 7대 영업팀장 · 커스텀)"
```
