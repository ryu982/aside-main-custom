<div align="center">
  <img src="icons/toolbar-128.png" width="56" alt="">
  <h1>Aside 바로가기 7×2</h1>
  <p><strong>새 탭은 그대로, 자주 가는 사이트는 한 번에.</strong><br>Aside의 기본 화면 위에 14칸짜리 바로가기 팝업을 띄우는 브라우저 확장입니다.</p>
  <p><a href="https://github.com/ryu982/aside-main-custom/archive/refs/heads/main.zip"><strong>ZIP 다운로드</strong></a> · <a href="#install">설치하기</a> · <a href="#usage">사용법</a> · <a href="#local">개인 설정</a></p>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/dark.jpg">
    <img src="docs/light.jpg" width="728" alt="사이트 12개와 빈칸 2개를 배치한 7열 2행 바로가기 팝업">
  </picture>
  <p><sub>예시 화면입니다. 처음 설치하면 빈칸 14개로 시작합니다.</sub></p>
</div>

<a id="install"></a>
## 설치하기

1. [ZIP 파일](https://github.com/ryu982/aside-main-custom/archive/refs/heads/main.zip)을 내려받아 **계속 사용할 폴더**에 압축을 풉니다.
2. Aside 주소창에 `chrome://extensions/`를 입력하고 **개발자 모드**를 켭니다.
3. **압축해제된 확장 프로그램을 로드합니다**를 누르고 `manifest.json`이 들어 있는 폴더를 선택합니다.
4. 새 탭을 엽니다. 팝업이 보이지 않으면 툴바의 바로가기 아이콘을 누르거나 Mac에서 <kbd>⌥</kbd> + <kbd>S</kbd>, Windows에서 <kbd>Alt</kbd> + <kbd>S</kbd>를 누르세요.

> [!TIP]
> 설치한 폴더를 옮기거나 이름을 바꾸면 확장 ID가 달라져 기존 바로가기가 보이지 않을 수 있습니다.

<a id="usage"></a>
## 첫 바로가기 만들기

빈칸의 **＋ 추가**를 누르고 이름과 주소를 입력한 뒤 **저장**을 누르세요. 예를 들어 `docs.github.com`만 입력해도 HTTPS 주소로 열립니다. 이름을 비우면 사이트 주소가 이름이 됩니다.

<p align="center"><img src="docs/add.jpg" width="600" alt="바로가기 추가 창에 개발 문서와 docs.github.com을 입력한 모습"></p>

| 하고 싶은 일 | 이렇게 하세요 |
| :--- | :--- |
| 사이트 열기 | 새 탭에서는 현재 탭에, 작업 중인 페이지에서는 바로 오른쪽 탭에 열립니다. |
| 여러 사이트 열기 | <kbd>⌘</kbd> 또는 <kbd>Ctrl</kbd>을 누른 채 클릭하면 팝업을 유지하고 백그라운드 탭에 엽니다. |
| 자리 바꾸기 | 바로가기를 다른 칸으로 끌어 놓으면 두 칸의 위치가 바뀝니다. |
| 수정하거나 삭제하기 | 바로가기에 마우스를 올리고 **⋯**를 누릅니다. |
| 원래 화면으로 돌아가기 | 편집 중이 아닐 때 글자를 입력하거나 붙여넣으면 팝업이 닫힙니다. |

<a id="local"></a>
## 개인 설정과 저장 위치

팝업에서 저장한 바로가기는 브라우저의 확장 전용 로컬 저장소(`chrome.storage.local`)에 남습니다. 일반적인 사용에는 설정 파일이 필요 없습니다.

<details>
<summary><strong>기본 목록과 아이콘을 파일로 지정하려면</strong></summary>

[local.example.js](local.example.js)를 같은 폴더에 `local.js`로 복사하고 `shortcuts`에 이름과 주소를 최대 14개까지 적으세요.

```js
self.LOCAL = {
  shortcuts: [
    ['개발 문서', 'https://docs.github.com/'],
    ['MDN', 'https://developer.mozilla.org/ko/'],
  ],
  icons: {},
};
```

저장된 목록이 없을 때만 이 기본값을 사용합니다. 사이트 아이콘을 직접 지정하려면 이미지를 `icons/local/`에 넣고 예시 파일처럼 `icons`에 호스트명과 파일 경로를 연결하세요. `local.js`와 `icons/local/`은 Git 추적 대상에서 제외됩니다.

</details>

<details>
<summary><strong>확장 권한은 어디에 쓰나요?</strong></summary>

- **storage**: 바로가기 이름, 주소, 배치를 저장합니다.
- **favicon**: 브라우저에 저장된 사이트 아이콘을 불러옵니다.
- **tabs**: 새 탭인지 확인하고 현재 페이지를 덮어쓰지 않도록 열 위치를 정합니다.

</details>
