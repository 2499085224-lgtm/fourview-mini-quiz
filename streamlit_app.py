from pathlib import Path
import streamlit as st
import streamlit.components.v1 as components

st.set_page_config(
    page_title="日常学情判断小测",
    layout="wide",
    initial_sidebar_state="collapsed",
)

# 隐藏 Streamlit 默认边距和菜单，让网页像独立应用一样干净
st.markdown(
    """
    <style>
      #MainMenu, header, footer { visibility: hidden; }
      .block-container { padding: 0 !important; max-width: 100% !important; }
      iframe { border: none !important; }
    </style>
    """,
    unsafe_allow_html=True,
)

base_dir = Path(__file__).parent
html = (base_dir / "index.html").read_text(encoding="utf-8")
css = (base_dir / "styles.css").read_text(encoding="utf-8")
questions_js = (base_dir / "questions.js").read_text(encoding="utf-8")
app_js = (base_dir / "app.js").read_text(encoding="utf-8")

# 读取 Streamlit 外层 URL 参数（支持 ?mode=test）
mode = "test" if st.query_params.get("mode") == "test" else "train"
mode_script = f'<script>window.INITIAL_MODE = "{mode}";</script>'

# 内联 CSS 与 JS，确保在 iframe 中零外链依赖运行
bundle = (
    html.replace('<link rel="stylesheet" href="styles.css">', f"<style>{css}</style>")
    .replace('<script src="questions.js"></script>', f"{mode_script}\n<script>{questions_js}</script>")
    .replace('<script src="app.js"></script>', f"<script>{app_js}</script>")
)

components.html(bundle, height=820, scrolling=True)
