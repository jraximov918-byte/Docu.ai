@import "tailwindcss";

:root {
  --background: #fbfcfe;
  --foreground: #172033;
}

html { scroll-behavior: smooth; }
body {
  background: var(--background);
  color: var(--foreground);
  font-family: Arial, Helvetica, sans-serif;
}

button, a { cursor: pointer; }

.hero-grid {
  background-image:
    radial-gradient(circle at 1px 1px, rgba(66, 111, 168, .13) 1px, transparent 0);
  background-size: 26px 26px;
  mask-image: linear-gradient(to bottom, rgba(0,0,0,.8), transparent 85%);
}

.tool-icon {
  display: grid;
  width: 44px;
  height: 44px;
  place-items: center;
  border-radius: 12px;
  background: #edf5ff;
  color: #2d67ba;
}
.tool-icon.violet { background: #f2efff; color: #7559c9; }
.tool-icon.orange { background: #fff4e8; color: #ca7837; }
.tool-icon.green { background: #eaf8f1; color: #32966a; }
.tool-icon.pink { background: #fff0f5; color: #bd5d80; }
.tool-icon.cyan { background: #eaf8f8; color: #397f91; }
