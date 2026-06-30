const fs = require('fs');

function createProperICO() {
    const sizes = [16, 32, 48, 64, 128, 256];
    const images = [];

    for (const size of sizes) {
        const imageData = Buffer.alloc(size * size * 4);
        const cx = size / 2, cy = size / 2;
        const outerR = size / 2 - 1;
        const innerR = outerR * 0.7;
        const dotR = outerR * 0.15;

        for (let y = 0; y < size; y++) {
            for (let x = 0; x < size; x++) {
                const idx = (y * size + x) * 4;
                const dx = x - cx, dy = y - cy;
                const dist = Math.sqrt(dx * dx + dy * dy);
                const angle = Math.atan2(dy, dx);

                // Outer circle - neon cyan border
                if (dist <= outerR && dist > outerR - size * 0.06) {
                    const t = (angle + Math.PI) / (2 * Math.PI);
                    imageData[idx]     = Math.floor(255 * (1 - t) + 0 * t);     // B
                    imageData[idx + 1] = Math.floor(0 * (1 - t) + 240 * t);     // G
                    imageData[idx + 2] = Math.floor(255 * (1 - t) + 255 * t);   // R
                    imageData[idx + 3] = 255;
                }
                // Inner dark fill
                else if (dist <= innerR) {
                    imageData[idx]     = 12;   // B
                    imageData[idx + 1] = 17;   // G
                    imageData[idx + 2] = 21;   // R
                    imageData[idx + 3] = 255;
                }
                // Middle ring - gradient
                else if (dist <= outerR && dist > innerR) {
                    const ringDist = (dist - innerR) / (outerR - innerR);
                    // Neon gradient: magenta -> cyan
                    imageData[idx]     = Math.floor(255 * (1 - ringDist) + 0 * ringDist);     // B
                    imageData[idx + 1] = Math.floor(0 * (1 - ringDist) + 240 * ringDist);     // G
                    imageData[idx + 2] = Math.floor(255 * (1 - ringDist) + 255 * ringDist);   // R
                    imageData[idx + 3] = Math.floor(200 + 55 * (1 - ringDist));
                }
                else {
                    imageData[idx]     = 0;
                    imageData[idx + 1] = 0;
                    imageData[idx + 2] = 0;
                    imageData[idx + 3] = 0;
                }

                // Play triangle in center
                if (dist <= innerR * 0.6) {
                    // Normalize point to triangle space
                    const tx = (dx / innerR) * 1.2;
                    const ty = (dy / innerR) * 1.2;
                    // Triangle: pointing right
                    const inTriangle = (tx > -0.3) && (tx < 0.5) &&
                        (ty > -(tx + 0.3) * 1.2) && (ty < (tx + 0.3) * 1.2);
                    if (inTriangle) {
                        imageData[idx]     = 0;     // B
                        imageData[idx + 1] = 255;   // G
                        imageData[idx + 2] = 255;   // R
                        imageData[idx + 3] = 255;
                    }
                }

                // EQ bars at bottom
                if (size >= 32) {
                    const barWidth = size * 0.08;
                    const barGap = size * 0.04;
                    const numBars = 5;
                    const totalWidth = numBars * barWidth + (numBars - 1) * barGap;
                    const startX = cx - totalWidth / 2;
                    const barBottom = cy + innerR * 0.45;

                    for (let b = 0; b < numBars; b++) {
                        const bx = startX + b * (barWidth + barGap);
                        const barHeight = innerR * (0.15 + Math.sin(b * 1.2 + 1) * 0.1);
                        const barTop = barBottom - barHeight;

                        if (x >= bx && x <= bx + barWidth && y >= barTop && y <= barBottom) {
                            const colors = [
                                [255, 0, 128],   // magenta
                                [255, 0, 255],   // purple
                                [0, 240, 255],   // cyan
                                [0, 255, 136],   // green
                                [255, 255, 0]    // yellow
                            ];
                            imageData[idx]     = colors[b][0]; // B (stored as BGR)
                            imageData[idx + 1] = colors[b][1]; // G
                            imageData[idx + 2] = colors[b][2]; // R
                            imageData[idx + 3] = 255;
                        }
                    }
                }
            }
        }
        images.push({ size, data: imageData });
    }

    // Build ICO file
    const numImages = images.length;
    const header = Buffer.alloc(6);
    header.writeUInt16LE(0, 0);
    header.writeUInt16LE(1, 2);
    header.writeUInt16LE(numImages, 4);

    let offset = 6 + numImages * 16;
    const directory = Buffer.alloc(numImages * 16);

    for (let i = 0; i < numImages; i++) {
        const img = images[i];
        const entry = i * 16;
        directory.writeUInt8(img.size < 256 ? img.size : 0, entry);
        directory.writeUInt8(img.size < 256 ? img.size : 0, entry + 1);
        directory.writeUInt8(0, entry + 2);
        directory.writeUInt8(0, entry + 3);
        directory.writeUInt16LE(1, entry + 4);
        directory.writeUInt16LE(32, entry + 6);
        directory.writeUInt32LE(img.data.length, entry + 8);
        directory.writeUInt32LE(offset, entry + 12);
        offset += img.data.length;
    }

    const ico = Buffer.concat([header, directory, ...images.map(i => i.data)]);
    fs.writeFileSync('icon.ico', ico);
    console.log('icon.ico created (' + ico.length + ' bytes)');
}

createProperICO();
