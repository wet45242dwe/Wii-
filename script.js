// Wii-style menu with Gamepad API support
// Edit the `items` array to change channels/links and icons in /assets/

const items = [
  { id: "mii", title: "Mii Plaza", url: "https://example.com/mii", img: "assets/icon-mii.svg" },
  { id: "settings", title: "Settings", url: "https://example.com/settings", img: "assets/icon-settings.svg" },
  { id: "photo", title: "Photo Channel", url: "https://example.com/photo", img: "assets/icon-photo.svg" },
  { id: "weather", title: "Weather", url: "https://example.com/weather", img: "assets/icon-weather.svg" },
  { id: "news", title: "News", url: "https://example.com/news", img: "assets/icon-news.svg" },
  { id: "games", title: "Games", url: "https://example.com/games", img: "assets/icon-games.svg" },
  { id: "store", title: "Shop", url: "https://example.com/shop", img: "assets/icon-store.svg" },
  { id: "music", title: "Music", url: "https://example.com/music", img: "assets/icon-music.svg" },
  { id: "friends", title: "Friends", url: "https://example.com/friends", img: "assets/icon-friends.svg" },
  { id: "help", title: "Help", url: "https://example.com/help", img: "assets/icon-help.svg" },
];

const menu = document.getElementById("wii-menu");

function createTile(item, index){
  const wrapper = document.createElement("div");
  wrapper.className = "tile-wrapper";
  wrapper.style.display = "flex";
  wrapper.style.flexDirection = "column";
  wrapper.style.alignItems = "center";

  const btn = document.createElement("button");
  btn.className = "tile";
  btn.setAttribute("role","gridcell");
  btn.setAttribute("aria-label", item.title);
  btn.dataset.index = index;
  btn.dataset.id = item.id;

  const icon = document.createElement("div");
  icon.className = "icon";

  const img = document.createElement("img");
  img.src = item.img;
  img.alt = item.title + " icon";
  // If image fails to load, fallback to a tiny inline SVG data URL
  img.onerror = () => { img.src = fallbackDataUrl(item.title[0]); };

  icon.appendChild(img);
  btn.appendChild(icon);

  const label = document.createElement("div");
  label.className = "tile-label";
  label.textContent = item.title;

  wrapper.appendChild(btn);
  wrapper.appendChild(label);

  btn.addEventListener("click", () => {
    window.open(item.url, "_blank");
    // attempt haptic feedback if available
    tryVibrateForButton();
  });

  btn.addEventListener("mouseenter", () => btn.focus());

  return wrapper;
}

function render(){
  menu.innerHTML = "";
  items.forEach((it, i) => {
    menu.appendChild(createTile(it, i));
  });
}
render();

/* ----- Keyboard / grid navigation ----- */
function getColumns(){
  return Number(getComputedStyle(document.documentElement).getPropertyValue("--columns")) || 5;
}

let focusedIndex = 0;
const tileSelector = ".tile";
function focusTile(index){
  const tiles = menu.querySelectorAll(tileSelector);
  if(!tiles[index]) return;
  focusedIndex = index;
  tiles[index].focus({preventScroll:true});
  ensureInView(tiles[index]);
}
function ensureInView(el){
  el.scrollIntoView({behavior:"smooth", block:"nearest", inline:"center"});
}

document.addEventListener("keydown", (ev) => {
  const cols = getColumns();
  const total = items.length;
  const key = ev.key;

  const active = document.activeElement;
  if(active && (active.tagName === "INPUT" || active.tagName === "TEXTAREA")) return;

  if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Enter"," "].includes(key)) return;

  ev.preventDefault();

  if(key === "Enter" || key === " "){ 
    const tiles = menu.querySelectorAll(tileSelector);
    const btn = tiles[focusedIndex];
    if(btn) btn.click();
    return;
  }

  let rowLen = cols;
  let col = focusedIndex % rowLen;
  let row = Math.floor(focusedIndex / rowLen);

  if(key === "ArrowLeft"){ 
    if(col > 0) focusedIndex -= 1;
  } else if(key === "ArrowRight"){ 
    if(col < rowLen - 1 && focusedIndex + 1 < total) focusedIndex += 1;
  } else if(key === "ArrowUp"){ 
    if(row > 0) focusedIndex -= rowLen;
  } else if(key === "ArrowDown"){ 
    if((row+1)*rowLen + col < total) focusedIndex += rowLen;
  }

  focusTile(Math.max(0, Math.min(total-1, focusedIndex)));
});
window.addEventListener("load", () => setTimeout(() => focusTile(0), 120));

/* ----- Gamepad support ----- */
/* We'll poll gamepads and translate D-pad / left stick to navigation + A button to activate. */

let lastAxisTime = 0;
let axisRepeatDelay = 400; // ms initial delay
let axisRepeatRate = 120; // ms between repeats
let axisState = { x: 0, y: 0 };
const deadzone = 0.45;

function pollGamepads(){
  const gps = navigator.getGamepads ? navigator.getGamepads() : [];
  for(let i=0;i<gps.length;i++){ 
    const gp = gps[i];
    if(!gp) continue;

    // Some controllers map dpad to buttons 12-15, some use axes.
    // Buttons: 0 is typically A, 12-15 are dpad up/down/left/right on many controllers.
    handleGamepadButtons(gp.buttons);

    // Axes mapping: left stick typically axes[0] (x), axes[1] (y)
    const ax = gp.axes ? gp.axes[0] : 0;
    const ay = gp.axes ? gp.axes[1] : 0;
    const nx = Math.abs(ax) > deadzone ? Math.sign(ax) : 0;
    const ny = Math.abs(ay) > deadzone ? Math.sign(ay) : 0;

    // If axes changed to a new direction, move immediately; if held, repeat at rate
    if(nx !== axisState.x || ny !== axisState.y){
      axisState.x = nx; axisState.y = ny;
      lastAxisTime = performance.now() - axisRepeatDelay; // allow immediate move
    }

    const now = performance.now();
    if((nx !== 0 || ny !== 0) && now - lastAxisTime >= axisRepeatDelay){
      // perform move
      if(now - lastAxisTime >= axisRepeatDelay){
        // move once then set repeat timing shorter for subsequent moves
        moveByAxis(nx, ny);
        lastAxisTime = now - (axisRepeatDelay - axisRepeatRate);
        axisRepeatDelay = axisRepeatRate;
      }
    } else if(nx === 0 && ny === 0){
      axisRepeatDelay = 400; // reset when released
    }
  }
  requestAnimationFrame(pollGamepads);
}

function handleGamepadButtons(buttons){
  if(!buttons) return;

  // Map D-pad buttons to navigation if present
  // Standard mapping: 12 up, 13 down, 14 left, 15 right
  const up = buttons[12] && buttons[12].pressed;
  const down = buttons[13] && buttons[13].pressed;
  const left = buttons[14] && buttons[14].pressed;
  const right = buttons[15] && buttons[15].pressed;

  // A / primary button (0) to 'click'
  const aBtn = buttons[0] && buttons[0].pressed;

  // Simple edge detection to avoid repeated input flooding:
  if(!handleGamepadButtons.prev) handleGamepadButtons.prev = {};
  const prev = handleGamepadButtons.prev;

  if(left && !prev.left) navLeft();
  if(right && !prev.right) navRight();
  if(up && !prev.up) navUp();
  if(down && !prev.down) navDown();

  if(aBtn && !prev.aBtn){
    // Activate focused tile
    const tiles = menu.querySelectorAll(tileSelector);
    const btn = tiles[focusedIndex];
    if(btn) btn.click();
  }

  prev.left = left; prev.right = right; prev.up = up; prev.down = down; prev.aBtn = aBtn;
}

function moveByAxis(nx, ny){
  if(nx < 0) navLeft();
  else if(nx > 0) navRight();

  if(ny < 0) navUp();
  else if(ny > 0) navDown();
}

/* Navigation helpers reuse grid logic */
function navLeft(){ document.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowLeft'})); }
function navRight(){ document.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight'})); }
function navUp(){ document.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowUp'})); }
function navDown(){ document.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowDown'})); }

/* Wake up the gamepad polling when a gamepad is connected or a button is pressed
   (some browsers don't report axes until interaction happens). */
window.addEventListener("gamepadconnected", (e) => {
  console.log("Gamepad connected:", e.gamepad);
});
window.addEventListener("gamepaddisconnected", (e) => {
  console.log("Gamepad disconnected:", e.gamepad);
});

// Start polling loop
requestAnimationFrame(pollGamepads);

// If user presses any gamepad button, we try to vibrate if supported
function tryVibrateForButton(){
  // Attempt to vibrate any connected gamepad with haptics
  const gps = navigator.getGamepads ? navigator.getGamepads() : [];
  for(let gp of gps){
    if(!gp) continue;
    if(gp.vibrationActuator && gp.vibrationActuator.playEffect){
      try {
        gp.vibrationActuator.playEffect("dual-rumble", {
          duration: 50,
          strongMagnitude: 0.2,
          weakMagnitude: 0.3
        }).catch(()=>{});
      } catch(e){}
    }
  }
}

/* Fallback small SVG as data URL for missing icons */
function fallbackDataUrl(letter){
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'>
    <rect width='100' height='100' rx='12' fill='#6ce0ff'/>
    <text x='50' y='62' text-anchor='middle' font-size='44' font-family='sans-serif' font-weight='700' fill='#022'>${letter}</text>
  </svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

/* Attempt to give initial focus to first tile */
function initFocus(){
  setTimeout(() => {
    const tiles = menu.querySelectorAll(tileSelector);
    if(tiles.length) {
      tiles[0].focus({preventScroll:true});
      focusedIndex = 0;
    }
  }, 120);
}
initFocus();