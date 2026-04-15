/**
 * crop.js - 裁剪算法核心模块
 */

/**
 * 平台尺寸配置
 */
export const PLATFORMS = {
  douyin: {
    id: 'douyin',
    name: '抖音',
    ratio: 9 / 16,
    width: 1080,
    height: 1920,
    color: '#fe2c55'
  },
  redbook3_4: {
    id: 'redbook3_4',
    name: '小红书',
    subName: '3:4',
    ratio: 3 / 4,
    width: 1080,
    height: 1440,
    color: '#ff4757'
  },
  redbook1_1: {
    id: 'redbook1_1',
    name: '小红书',
    subName: '1:1',
    ratio: 1,
    width: 1080,
    height: 1080,
    color: '#ff4757'
  },
  weibo: {
    id: 'weibo',
    name: '微博',
    ratio: 16 / 9,
    width: 1080,
    height: 608,
    color: '#ffc107'
  }
};

/**
 * 水印位置映射
 */
const POSITION_MAP = {
  'top-left': { x: 'margin', y: 'margin', anchorX: 0, anchorY: 0 },
  'top-center': { x: 'center', y: 'margin', anchorX: 0.5, anchorY: 0 },
  'top-right': { x: 'right', y: 'margin', anchorX: 1, anchorY: 0 },
  'middle-left': { x: 'margin', y: 'center', anchorX: 0, anchorY: 0.5 },
  'center': { x: 'center', y: 'center', anchorX: 0.5, anchorY: 0.5 },
  'middle-right': { x: 'right', y: 'center', anchorX: 1, anchorY: 0.5 },
  'bottom-left': { x: 'margin', y: 'bottom', anchorX: 0, anchorY: 1 },
  'bottom-center': { x: 'center', y: 'bottom', anchorX: 0.5, anchorY: 1 },
  'bottom-right': { x: 'right', y: 'bottom', anchorX: 1, anchorY: 1 }
};

/**
 * 计算裁剪区域（居中裁剪）
 * @param {number} srcWidth - 原始图片宽度
 * @param {number} srcHeight - 原始图片高度
 * @param {number} targetRatio - 目标比例 (width/height)
 * @returns {Object} 裁剪参数 { x, y, width, height }
 */
export function calculateCrop(srcWidth, srcHeight, targetRatio) {
  const srcRatio = srcWidth / srcHeight;

  let cropWidth, cropHeight;

  if (srcRatio > targetRatio) {
    cropHeight = srcHeight;
    cropWidth = srcHeight * targetRatio;
  } else {
    cropWidth = srcWidth;
    cropHeight = srcWidth / targetRatio;
  }

  return {
    x: Math.round((srcWidth - cropWidth) / 2),
    y: Math.round((srcHeight - cropHeight) / 2),
    width: Math.round(cropWidth),
    height: Math.round(cropHeight)
  };
}

/**
 * 在 Canvas 上裁剪图片
 * @param {HTMLImageElement|HTMLCanvasElement} source - 源图片
 * @param {Object} cropParams - 裁剪参数 { x, y, width, height }
 * @param {number} targetWidth - 目标宽度
 * @param {number} targetHeight - 目标高度
 * @returns {HTMLCanvasElement} 裁剪后的 Canvas
 */
export function cropImage(source, cropParams, targetWidth, targetHeight) {
  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  ctx.drawImage(
    source,
    cropParams.x,
    cropParams.y,
    cropParams.width,
    cropParams.height,
    0,
    0,
    targetWidth,
    targetHeight
  );

  return canvas;
}

/**
 * 应用水印到 Canvas
 * @param {HTMLCanvasElement} canvas - 目标 Canvas
 * @param {Object} watermarkConfig - 水印配置
 * @param {HTMLImageElement|null} watermarkImage - 水印图片元素（图片水印时）
 */
export function applyWatermark(canvas, watermarkConfig, watermarkImage = null) {
  if (!watermarkConfig || !watermarkConfig.enabled) return;

  const ctx = canvas.getContext('2d');
  const { width, height } = canvas;
  const { position, opacity, margin } = watermarkConfig;

  ctx.globalAlpha = opacity;

  const posConfig = POSITION_MAP[position] || POSITION_MAP['bottom-left'];

  let x, y;
  const marginPx = margin;

  // Calculate X position
  if (posConfig.x === 'margin') {
    x = marginPx;
  } else if (posConfig.x === 'center') {
    x = width / 2;
  } else if (posConfig.x === 'right') {
    x = width - marginPx;
  }

  // Calculate Y position
  if (posConfig.y === 'margin') {
    y = marginPx;
  } else if (posConfig.y === 'center') {
    y = height / 2;
  } else if (posConfig.y === 'bottom') {
    y = height - marginPx;
  }

  ctx.textBaseline = 'top';

  if (watermarkConfig.type === 'text' && watermarkConfig.text) {
    const fontSize = watermarkConfig.fontSize || 24;
    ctx.font = `${fontSize}px "DM Sans", "PingFang SC", "Microsoft YaHei", sans-serif`;
    ctx.fillStyle = watermarkConfig.color || '#ffffff';
    ctx.textAlign = posConfig.x === 'center' ? 'center' : posConfig.x === 'right' ? 'right' : 'left';

    // Add subtle shadow for readability
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetX = 1;
    ctx.shadowOffsetY = 1;

    ctx.fillText(watermarkConfig.text, x, y);
  } else if (watermarkConfig.type === 'image' && watermarkImage) {
    // Calculate watermark image size (relative to canvas)
    const maxWatermarkWidth = width * 0.2; // Max 20% of canvas width
    const scale = watermarkConfig.scale || 1;
    const imgWidth = Math.min(watermarkImage.naturalWidth, maxWatermarkWidth) * scale;
    const imgHeight = (imgWidth / watermarkImage.naturalWidth) * watermarkImage.naturalHeight;

    ctx.shadowColor = 'rgba(0,0,0,0.3)';
    ctx.shadowBlur = 6;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 2;

    let drawX = x;
    let drawY = y;

    // Adjust for anchor point
    if (posConfig.anchorX === 0.5) drawX -= imgWidth / 2;
    else if (posConfig.anchorX === 1) drawX -= imgWidth;

    if (posConfig.anchorY === 0.5) drawY -= imgHeight / 2;
    else if (posConfig.anchorY === 1) drawY -= imgHeight;

    ctx.drawImage(watermarkImage, drawX, drawY, imgWidth, imgHeight);
  }

  // Reset shadow
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
  ctx.globalAlpha = 1;
}

/**
 * 裁剪并导出为 Blob
 * @param {HTMLImageElement} sourceImg - 源图片元素
 * @param {Object} platform - 平台配置
 * @param {Object|null} watermarkConfig - 水印配置（可选）
 * @param {HTMLImageElement|null} watermarkImage - 水印图片元素（可选）
 * @returns {Promise<Blob>} 裁剪后的图片 Blob
 */
export async function cropToBlob(sourceImg, platform, watermarkConfig = null, watermarkImage = null) {
  const cropParams = calculateCrop(
    sourceImg.naturalWidth,
    sourceImg.naturalHeight,
    platform.ratio
  );

  const canvas = cropImage(sourceImg, cropParams, platform.width, platform.height);

  // Apply watermark if enabled
  if (watermarkConfig && watermarkConfig.enabled) {
    applyWatermark(canvas, watermarkConfig, watermarkImage);
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Canvas toBlob failed'));
      },
      'image/png',
      1.0
    );
  });
}

/**
 * 获取图片的自然尺寸
 * @param {string} dataUrl - 图片的 data URL
 * @returns {Promise<{width: number, height: number}>}
 */
export function getImageDimensions(dataUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = reject;
    img.src = dataUrl;
  });
}
