/**
 * main.js - 主逻辑模块
 */

import { PLATFORMS, calculateCrop, cropToBlob } from './crop.js';

// ===== DOM Elements =====
const uploadArea = document.getElementById('uploadArea');
const uploadInput = document.getElementById('uploadInput');
const uploadContent = document.getElementById('uploadContent');
const uploadPreview = document.getElementById('uploadPreview');
const uploadFileName = document.getElementById('uploadFileName');
const uploadDelete = document.getElementById('uploadDelete');
const uploadErrorMsg = document.getElementById('uploadErrorMsg');
const platformList = document.getElementById('platformList');
const cropBtn = document.getElementById('cropBtn');
const previewSection = document.getElementById('previewSection');
const previewGrid = document.getElementById('previewGrid');
const imageInfo = document.getElementById('imageInfo');
const downloadSection = document.getElementById('downloadSection');
const downloadActions = document.getElementById('downloadActions');

// Watermark Elements
const watermarkEnabled = document.getElementById('watermarkEnabled');
const watermarkOptions = document.getElementById('watermarkOptions');
const watermarkText = document.getElementById('watermarkText');
const watermarkColor = document.getElementById('watermarkColor');
const watermarkFontSize = document.getElementById('watermarkFontSize');
const fontSizeValue = document.getElementById('fontSizeValue');
const watermarkOpacity = document.getElementById('watermarkOpacity');
const opacityValue = document.getElementById('opacityValue');
const watermarkMargin = document.getElementById('watermarkMargin');
const marginValue = document.getElementById('marginValue');
const positionGrid = document.getElementById('positionGrid');
const textPanel = document.getElementById('textPanel');
const imagePanel = document.getElementById('imagePanel');
const watermarkImageInput = document.getElementById('watermarkImageInput');
const watermarkUploadArea = document.getElementById('watermarkUploadArea');
const watermarkUploadContent = document.getElementById('watermarkUploadContent');
const watermarkImagePreview = document.getElementById('watermarkImagePreview');
const watermarkImageRemove = document.getElementById('watermarkImageRemove');

// ===== State =====
let state = {
  originalImage: null,
  originalDataUrl: null,
  selectedPlatforms: new Set(),
  croppedResults: new Map(),
  hasCropped: false,
  watermark: {
    enabled: false,
    type: 'text',
    text: '封面裁剪助手',
    color: '#ffffff',
    fontSize: 24,
    opacity: 0.5,
    margin: 20,
    position: 'bottom-left',
    image: null, // HTMLImageElement for image watermark
    imageDataUrl: null
  }
};

// ===== Icons (Lucide) =====
const icons = {
  upload: `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>`,
  x: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
  check: `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
  download: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
  image: `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`,
  crop: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="3"/><path d="M6 9v12"/><rect x="9" y="9" width="9" height="9" rx="2"/></svg>`,
  zap: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
  package: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16.5 9.4 7.55 4.24"/><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.29 7 12 12 20.71 7"/><line x1="12" y1="22" x2="12" y2="12"/></svg>`,
  fileImage: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`,
  shield: `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`
};

// ===== Initialize =====
function init() {
  renderPlatformList();
  bindEvents();
  updateUI();
}

// ===== Render Platform List =====
function renderPlatformList() {
  platformList.innerHTML = Object.values(PLATFORMS).map(platform => {
    const isChecked = state.selectedPlatforms.has(platform.id);
    const dotColor = platform.color;
    const displayName = platform.subName ? `${platform.name} ${platform.subName}` : platform.name;

    return `
      <div class="platform-item ${isChecked ? 'checked' : ''}" data-platform="${platform.id}">
        <div class="platform-checkbox">
          ${icons.check}
        </div>
        <div class="platform-info">
          <span class="platform-dot" style="background: ${dotColor}"></span>
          <span class="platform-name">${displayName}</span>
          <span class="platform-ratio">${platform.width}×${platform.height}</span>
        </div>
      </div>
    `;
  }).join('');
}

// ===== Event Bindings =====
function bindEvents() {
  // Upload area click
  uploadArea.addEventListener('click', (e) => {
    if (e.target !== uploadDelete && !uploadDelete.contains(e.target)) {
      uploadInput.click();
    }
  });

  // File input change
  uploadInput.addEventListener('change', handleFileSelect);

  // Drag and drop
  uploadArea.addEventListener('dragover', handleDragOver);
  uploadArea.addEventListener('dragleave', handleDragLeave);
  uploadArea.addEventListener('drop', handleDrop);

  // Delete button
  uploadDelete.addEventListener('click', handleDeleteImage);

  // Platform selection
  platformList.addEventListener('click', handlePlatformClick);

  // Crop button
  cropBtn.addEventListener('click', handleCrop);

  // Download buttons (use event delegation since downloadSection is dynamically rendered)
  downloadSection.addEventListener('click', handleDownload);

  // Watermark events
  watermarkEnabled.addEventListener('change', handleWatermarkToggle);
  document.querySelectorAll('input[name="watermarkType"]').forEach(radio => {
    radio.addEventListener('change', handleWatermarkTypeChange);
  });
  watermarkText.addEventListener('input', handleWatermarkTextChange);
  watermarkColor.addEventListener('input', handleWatermarkColorChange);
  watermarkFontSize.addEventListener('input', handleWatermarkFontSizeChange);
  watermarkOpacity.addEventListener('input', handleWatermarkOpacityChange);
  watermarkMargin.addEventListener('input', handleWatermarkMarginChange);
  positionGrid.addEventListener('click', handlePositionClick);
  watermarkUploadArea.addEventListener('click', () => watermarkImageInput.click());
  watermarkImageInput.addEventListener('change', handleWatermarkImageSelect);
  watermarkImageRemove.addEventListener('click', handleWatermarkImageRemove);
}

// ===== File Handling =====
function handleFileSelect(e) {
  const file = e.target.files[0];
  if (file) processFile(file);
}

function handleDragOver(e) {
  e.preventDefault();
  e.stopPropagation();
  uploadArea.classList.add('dragover');
}

function handleDragLeave(e) {
  e.preventDefault();
  e.stopPropagation();
  uploadArea.classList.remove('dragover');
}

function handleDrop(e) {
  e.preventDefault();
  e.stopPropagation();
  uploadArea.classList.remove('dragover');

  const file = e.dataTransfer.files[0];
  if (file) processFile(file);
}

function processFile(file) {
  // Validate file type
  if (!['image/jpeg', 'image/png'].includes(file.type)) {
    showUploadError('仅支持 JPG/PNG 格式');
    return;
  }

  // Validate file size (10MB)
  if (file.size > 10 * 1024 * 1024) {
    showUploadError('图片需≤10MB');
    return;
  }

  // Clear previous errors
  hideUploadError();

  // Read file
  const reader = new FileReader();
  reader.onload = (e) => {
    const dataUrl = e.target.result;

    // Load image to get dimensions
    const img = new Image();
    img.onload = () => {
      state.originalImage = img;
      state.originalDataUrl = dataUrl;
      state.hasCropped = false;
      state.croppedResults.clear();

      showUploadPreview(dataUrl, file.name);
      updateUI();
    };
    img.onerror = () => showUploadError('图片加载失败');
    img.src = dataUrl;
  };
  reader.onerror = () => showUploadError('文件读取失败');
  reader.readAsDataURL(file);
}

function handleDeleteImage(e) {
  e.stopPropagation();
  e.preventDefault();

  state.originalImage = null;
  state.originalDataUrl = null;
  state.hasCropped = false;
  state.croppedResults.clear();
  uploadInput.value = '';
  uploadPreview.src = '';
  uploadFileName.classList.add('hidden');
  uploadFileName.textContent = '';
  uploadContent.classList.remove('hidden');
  uploadDelete.setAttribute('hidden', '');
  uploadArea.classList.remove('has-image');

  updateUI();
}

// ===== Watermark Handlers =====
function handleWatermarkToggle() {
  state.watermark.enabled = watermarkEnabled.checked;
  watermarkOptions.classList.toggle('hidden', !state.watermark.enabled);
}

function handleWatermarkTypeChange(e) {
  state.watermark.type = e.target.value;
  textPanel.classList.toggle('hidden', e.target.value !== 'text');
  imagePanel.classList.toggle('hidden', e.target.value !== 'image');
}

function handleWatermarkTextChange() {
  state.watermark.text = watermarkText.value;
}

function handleWatermarkColorChange() {
  state.watermark.color = watermarkColor.value;
}

function handleWatermarkFontSizeChange() {
  state.watermark.fontSize = parseInt(watermarkFontSize.value);
  fontSizeValue.textContent = watermarkFontSize.value + 'px';
}

function handleWatermarkOpacityChange() {
  state.watermark.opacity = parseInt(watermarkOpacity.value) / 100;
  opacityValue.textContent = watermarkOpacity.value + '%';
}

function handleWatermarkMarginChange() {
  state.watermark.margin = parseInt(watermarkMargin.value);
  marginValue.textContent = watermarkMargin.value + 'px';
}

function handlePositionClick(e) {
  const btn = e.target.closest('.position-btn');
  if (!btn) return;

  positionGrid.querySelectorAll('.position-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  state.watermark.position = btn.dataset.position;
}

function handleWatermarkImageSelect(e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (ev) => {
    const dataUrl = ev.target.result;
    const img = new Image();
    img.onload = () => {
      state.watermark.image = img;
      state.watermark.imageDataUrl = dataUrl;
      watermarkImagePreview.src = dataUrl;
      watermarkImagePreview.classList.remove('hidden');
      watermarkUploadContent.classList.add('hidden');
      watermarkImageRemove.classList.remove('hidden');
    };
    img.src = dataUrl;
  };
  reader.readAsDataURL(file);
}

function handleWatermarkImageRemove(e) {
  e.stopPropagation();
  state.watermark.image = null;
  state.watermark.imageDataUrl = null;
  watermarkImageInput.value = '';
  watermarkImagePreview.src = '';
  watermarkImagePreview.classList.add('hidden');
  watermarkUploadContent.classList.remove('hidden');
  watermarkImageRemove.classList.add('hidden');
}

function showUploadError(message) {
  uploadErrorMsg.textContent = message;
  uploadErrorMsg.classList.remove('hidden');
  uploadArea.classList.add('error');
  setTimeout(() => {
    uploadArea.classList.remove('error');
  }, 400);
}

function hideUploadError() {
  uploadErrorMsg.classList.add('hidden');
  uploadArea.classList.remove('error');
}

function showUploadPreview(dataUrl, fileName) {
  uploadPreview.src = dataUrl;
  uploadFileName.textContent = fileName;
  uploadFileName.classList.remove('hidden');
  uploadContent.classList.add('hidden');
  uploadDelete.removeAttribute('hidden');
  uploadArea.classList.add('has-image');
}

// ===== Platform Selection =====
function handlePlatformClick(e) {
  const item = e.target.closest('.platform-item');
  if (!item) return;

  const platformId = item.dataset.platform;

  if (state.selectedPlatforms.has(platformId)) {
    // Don't allow deselecting if it's the last one
    if (state.selectedPlatforms.size > 1) {
      state.selectedPlatforms.delete(platformId);
    }
  } else {
    state.selectedPlatforms.add(platformId);
  }

  // Update UI
  item.classList.toggle('checked');
  updateCropButton();
}

// ===== Crop =====
async function handleCrop() {
  if (!state.originalImage || state.selectedPlatforms.size === 0) return;

  // Disable button during processing
  cropBtn.disabled = true;
  cropBtn.innerHTML = `<span class="spinner"></span> 裁剪中...`;

  try {
    state.croppedResults.clear();

    // Prepare watermark config
    const watermarkConfig = state.watermark.enabled ? {
      enabled: true,
      type: state.watermark.type,
      text: state.watermark.text,
      color: state.watermark.color,
      fontSize: state.watermark.fontSize,
      opacity: state.watermark.opacity,
      margin: state.watermark.margin,
      position: state.watermark.position,
      scale: 1
    } : null;

    for (const platformId of state.selectedPlatforms) {
      const platform = PLATFORMS[platformId];
      const blob = await cropToBlob(
        state.originalImage,
        platform,
        watermarkConfig,
        state.watermark.image
      );

      // Create canvas for preview
      const canvas = document.createElement('canvas');
      canvas.width = platform.width;
      canvas.height = platform.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(await createImageFromBlob(blob), 0, 0);

      state.croppedResults.set(platformId, { blob, canvas });
    }

    state.hasCropped = true;
    renderPreviews();
    updateImageInfo();
    updateDownloadSection();

  } catch (err) {
    console.error('Crop failed:', err);
    alert('裁剪失败，请重试');
  } finally {
    cropBtn.disabled = false;
    cropBtn.innerHTML = `${icons.crop} 重新裁剪`;
  }
}

function createImageFromBlob(blob) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = URL.createObjectURL(blob);
  });
}

// ===== Render Previews =====
function renderPreviews() {
  if (state.croppedResults.size === 0) {
    previewGrid.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">${icons.image}</div>
        <p class="empty-state-text">等待裁剪...</p>
      </div>
    `;
    return;
  }

  previewGrid.innerHTML = '';

  for (const [platformId, data] of state.croppedResults) {
    const platform = PLATFORMS[platformId];
    const previewUrl = URL.createObjectURL(data.blob);

    const card = document.createElement('div');
    card.className = 'preview-card animate-fadeIn';
    card.style.setProperty('--card-ratio', `${platform.width}/${platform.height}`);
    card.dataset.platform = platformId;

    card.innerHTML = `
      <img class="preview-card-image" src="${previewUrl}" alt="${platform.name} 封面预览" />
      <div class="preview-card-info">
        <div class="preview-card-label">
          <span class="platform-dot" style="background: ${platform.color}"></span>
          <span class="preview-card-name">${platform.name}</span>
        </div>
        <span class="preview-card-size">${platform.width}×${platform.height}</span>
      </div>
    `;

    previewGrid.appendChild(card);
  }
}

// ===== Update UI =====
function updateUI() {
  updatePlatformListState();
  updateCropButton();
  updatePreviewSection();
  updateImageInfo();
  updateDownloadSection();
}

function updatePlatformListState() {
  const items = platformList.querySelectorAll('.platform-item');
  items.forEach(item => {
    const platformId = item.dataset.platform;
    item.classList.toggle('checked', state.selectedPlatforms.has(platformId));
  });
}

function updateCropButton() {
  const canCrop = state.originalImage && state.selectedPlatforms.size > 0;
  cropBtn.disabled = !canCrop;
}

function updatePreviewSection() {
  if (!state.originalImage) {
    previewGrid.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">${icons.image}</div>
        <p class="empty-state-text">上传图片后即可预览裁剪效果</p>
      </div>
    `;
    return;
  }

  if (!state.hasCropped) {
    previewGrid.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">${icons.crop}</div>
        <p class="empty-state-text">选择平台后点击"开始裁剪"</p>
      </div>
    `;
    return;
  }

  renderPreviews();
}

function updateImageInfo() {
  if (!state.originalImage) {
    imageInfo.classList.add('hidden');
    return;
  }

  imageInfo.classList.remove('hidden');
  imageInfo.innerHTML = `
    <div class="info-item">
      <span class="info-label">原始尺寸</span>
      <span class="info-value">${state.originalImage.naturalWidth} × ${state.originalImage.naturalHeight}</span>
    </div>
    <div class="info-item">
      <span class="info-label">平台</span>
      <span class="info-value">${state.selectedPlatforms.size} 个</span>
    </div>
    <div class="info-item">
      <span class="info-label">格式</span>
      <span class="info-value">PNG</span>
    </div>
  `;
}

function updateDownloadSection() {
  if (!state.hasCropped || state.croppedResults.size === 0) {
    downloadSection.classList.add('hidden');
    return;
  }

  downloadSection.classList.remove('hidden');
  downloadSection.innerHTML = `
    <span class="download-label">下载</span>
    <div class="download-actions">
      <button class="btn btn-accent btn-sm" data-action="zip">
        ${icons.package} 打包下载 ZIP
      </button>
      <button class="btn btn-ghost btn-sm" data-action="single" data-platform="all">
        ${icons.download} 下载全部
      </button>
    </div>
  `;
}

// ===== Download =====
async function handleDownload(e) {
  const btn = e.target.closest('button');
  if (!btn || btn.disabled) return;

  const action = btn.dataset.action;

  if (action === 'zip') {
    await downloadZip(btn);
  } else if (action === 'single') {
    await downloadAll(btn);
  }
}

async function downloadZip(btn) {
  const originalText = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = `<span class="spinner"></span> 打包中...`;

  try {
    // Dynamically load JSZip
    if (typeof JSZip === 'undefined') {
      await loadJSZip();
    }

    const zip = new JSZip();

    for (const [platformId, data] of state.croppedResults) {
      const platform = PLATFORMS[platformId];
      const filename = `封面_${platform.name}_${platform.width}x${platform.height}.png`;
      zip.file(filename, data.blob);
    }

    const content = await zip.generateAsync({ type: 'blob' });
    downloadBlob(content, '封面适配包.zip');

  } catch (err) {
    console.error('Zip failed:', err);
    alert('打包失败，请重试');
  } finally {
    btn.disabled = false;
    btn.innerHTML = originalText;
  }
}

async function downloadAll(btn) {
  const originalText = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = `<span class="spinner"></span> 下载中...`;

  try {
    const downloads = [];
    for (const [platformId, data] of state.croppedResults) {
      const platform = PLATFORMS[platformId];
      const filename = `封面_${platform.name}_${platform.width}x${platform.height}.png`;
      downloads.push({ blob: data.blob, filename });
    }

    // Download each file
    for (const { blob, filename } of downloads) {
      downloadBlob(blob, filename);
      await sleep(100); // Small delay between downloads
    }

  } catch (err) {
    console.error('Download failed:', err);
    alert('下载失败，请重试');
  } finally {
    btn.disabled = false;
    btn.innerHTML = originalText;
  }
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function loadJSZip() {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
    script.onload = resolve;
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ===== Start =====
init();
