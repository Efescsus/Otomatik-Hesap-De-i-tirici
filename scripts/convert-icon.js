const fs = require('fs');
const path = require('path');

const input = path.join(__dirname, '../assets/logolar/steam.png');
const outputDir = path.join(__dirname, '../build');
const output = path.join(outputDir, 'icon.ico');

if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
}

try {
    const png = fs.readFileSync(input);

    // Check PNG signature
    if (png[0] !== 0x89 || png[1] !== 0x50 || png[2] !== 0x4E || png[3] !== 0x47) {
        console.error('Not a valid PNG file');
        process.exit(1);
    }

    // ICO Header
    // 0-1: Reserved (0)
    // 2-3: Type (1 = ICO)
    // 4-5: Number of images (1)
    const header = Buffer.alloc(6);
    header.writeUInt16LE(0, 0);
    header.writeUInt16LE(1, 2);
    header.writeUInt16LE(1, 4);

    // Image Directory Entry
    // 6: Width (0 for 256)
    // 7: Height (0 for 256)
    // 8: Color palette (0 for no palette)
    // 9: Reserved (0)
    // 10-11: Color planes (1)
    // 12-13: Bits per pixel (32)
    // 14-17: Size of image data
    // 18-21: Offset of image data
    const entry = Buffer.alloc(16);
    entry.writeUInt8(0, 0); // Width: 0 means 256
    entry.writeUInt8(0, 1); // Height: 0 means 256
    entry.writeUInt8(0, 2);
    entry.writeUInt8(0, 3);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(png.length, 8);
    entry.writeUInt32LE(header.length + 16, 12); // Offset is after header (6) + entry (16)

    const ico = Buffer.concat([header, entry, png]);
    fs.writeFileSync(output, ico);
    console.log(`Successfully created icon at ${output}`);

} catch (err) {
    console.error('Error creating icon:', err);
    process.exit(1);
}
