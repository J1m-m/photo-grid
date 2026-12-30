<script setup>
import { computed, ref } from 'vue';
import LogoMark from './components/LogoMark.vue';
import { cutPiece, pieceRect, saveBlob } from './grid.js';

const picker = ref(null);
const bitmap = ref(null);
const previewUrl = ref('');
const fileName = ref('');
const rows = ref(3);
const cols = ref(3);
const dragging = ref(false);
const saving = ref(false);
const status = ref({ text: 'ยังไม่มีรูป', error: false });

const total = computed(() => rows.value * cols.value);
const baseName = computed(() => fileName.value.replace(/\.[^.]+$/, '') || 'photo');
const pieceSize = computed(() => bitmap.value
  ? `${Math.round(bitmap.value.width / cols.value)}×${Math.round(bitmap.value.height / rows.value)}px`
  : '—');
const sourceSize = computed(() => bitmap.value ? `${bitmap.value.width}×${bitmap.value.height}px · ${fileName.value}` : '—');

async function load(file) {
  if (!file) return;
  try {
    bitmap.value = await createImageBitmap(file);
  } catch {
    status.value = { text: `เปิด "${file.name}" ไม่ได้ — เบราว์เซอร์ไม่รองรับไฟล์ชนิดนี้ (เช่น HEIC/RAW) ลองแปลงเป็น JPG/PNG ก่อน`, error: true };
    return;
  }
  fileName.value = file.name;
  URL.revokeObjectURL(previewUrl.value);
  previewUrl.value = URL.createObjectURL(file);
  status.value = { text: 'พร้อมแล้ว ปรับแถว/คอลัมน์ได้เลย', error: false };
}

async function download(index) {
  const rect = pieceRect(bitmap.value.width, bitmap.value.height, rows.value, cols.value, index);
  saveBlob(await cutPiece(bitmap.value, rect), `${baseName.value}_${index + 1}.png`);
}

async function downloadOne(index) {
  try {
    await download(index);
  } catch (err) {
    status.value = { text: `ดาวน์โหลดไม่สำเร็จ: ${err.message}`, error: true };
  }
}

async function downloadAll() {
  saving.value = true;
  try {
    for (let i = 0; i < total.value; i++) {
      status.value = { text: `กำลังดาวน์โหลด ${i + 1}/${total.value}…`, error: false };
      await download(i);
    }
    status.value = { text: `ดาวน์โหลดครบ ${total.value} ชิ้นแล้ว`, error: false };
  } catch (err) {
    status.value = { text: `ดาวน์โหลดไม่สำเร็จ: ${err.message}`, error: true };
  } finally {
    saving.value = false;
  }
}

function onPick(event) {
  load(event.target.files[0]);
  event.target.value = '';
}

function onDrop(event) {
  dragging.value = false;
  load(event.dataTransfer.files[0]);
}

function toggleTheme() {
  const root = document.documentElement;
  const next = root.dataset.theme === 'light' ? 'dark' : 'light';
  if (next === 'light') root.dataset.theme = 'light';
  else delete root.dataset.theme;
  try { localStorage.setItem('theme', next); } catch (err) { console.warn('theme not saved', err); }
}
</script>

<template>
  <header>
    <div class="brand"><LogoMark /></div>
    <div class="header-actions">
      <button v-if="bitmap" class="btn" type="button" @click="picker.click()">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M17 8l-5-5-5 5"/><path d="M12 3v12"/></svg>
        เปลี่ยนรูป
      </button>
      <button class="btn btn-icon" type="button" aria-label="สลับธีมสว่าง/มืด" @click="toggleTheme">
        <svg class="icon-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>
        <svg class="icon-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z"/></svg>
      </button>
    </div>
    <input ref="picker" class="file-input" type="file" accept="image/*" tabindex="-1" aria-hidden="true" @change="onPick">
  </header>

  <main class="app">
    <section
      class="stage" :class="{ over: dragging }" aria-label="พื้นที่รูป"
      @dragover.prevent="dragging = true" @dragleave="dragging = false" @drop.prevent="onDrop"
    >
      <button v-if="!bitmap" class="empty" type="button" @click="picker.click()">
        <span class="empty-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="M21 15l-5-5L5 21"/></svg></span>
        <h2>ลากรูปมาวาง หรือกดเพื่อเลือก</h2>
        <p>JPG, PNG, WebP, GIF, AVIF — แล้วค่อยปรับจำนวนช่องทีหลัง</p>
      </button>
      <div v-else class="canvas">
        <img :src="previewUrl" alt="รูปที่เลือก" draggable="false">
        <div class="cells" :style="{ gridTemplate: `repeat(${rows}, 1fr) / repeat(${cols}, 1fr)` }">
          <button v-for="i in total" :key="i" type="button" :aria-label="`ดาวน์โหลดชิ้นที่ ${i}`" @click="downloadOne(i - 1)">
            <span>{{ i }}</span>
          </button>
        </div>
      </div>
    </section>

    <aside class="panel" aria-label="ตั้งค่าการแบ่ง">
      <h2>แบ่งช่อง</h2>
      <div class="field">
        <label class="field-head" for="rows">แถว <output for="rows">{{ rows }}</output></label>
        <input id="rows" v-model.number="rows" type="range" min="1" max="10">
      </div>
      <div class="field">
        <label class="field-head" for="cols">คอลัมน์ <output for="cols">{{ cols }}</output></label>
        <input id="cols" v-model.number="cols" type="range" min="1" max="10">
      </div>
      <dl class="stats">
        <div><dt>จำนวนชิ้น</dt><dd>{{ total }}</dd></div>
        <div><dt>ขนาดต่อชิ้น</dt><dd>{{ pieceSize }}</dd></div>
        <div class="wide"><dt>รูปต้นฉบับ</dt><dd>{{ sourceSize }}</dd></div>
      </dl>
      <button class="btn btn-primary" type="button" :disabled="!bitmap || saving" @click="downloadAll">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5"/><path d="M12 15V3"/></svg>
        ดาวน์โหลดทั้งหมด
      </button>
      <p class="status" :class="{ error: status.error }" role="status" aria-live="polite">{{ status.text }}</p>
      <p class="hint">กดที่ช่องบนรูปเพื่อดาวน์โหลดเฉพาะชิ้นนั้น</p>
    </aside>
  </main>
</template>
