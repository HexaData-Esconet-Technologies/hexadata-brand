// Adobe Swatch Exchange (.ase) writer for Photoshop, Illustrator and InDesign. Big-endian; one global RGB swatch per colour.
const u16 = (n) => {
  const b = Buffer.alloc(2);
  b.writeUInt16BE(n);
  return b;
};
const u32 = (n) => {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
};
const f32 = (n) => {
  const b = Buffer.alloc(4);
  b.writeFloatBE(n);
  return b;
};
const name = (text) => Buffer.concat([u16(text.length + 1), Buffer.from(`${text}\0`, 'utf16le').swap16()]);
const block = (type, body) => Buffer.concat([u16(type), u32(body.length), body]);

/** @param {Record<string, string>} colours name -> #RRGGBB */
export function toAse(group, colours) {
  const swatches = Object.entries(colours).map(([label, hex]) => {
    if (!/^#[0-9A-Fa-f]{6}$/.test(hex)) throw new Error(`ase: ${label} is not #RRGGBB: ${hex}`);
    const rgb = [1, 3, 5].map((i) => f32(parseInt(hex.slice(i, i + 2), 16) / 255));
    return block(0x0001, Buffer.concat([name(label), Buffer.from('RGB '), ...rgb, u16(0)]));
  });
  const blocks = [block(0xc001, name(group)), ...swatches, block(0xc002, Buffer.alloc(0))];
  return Buffer.concat([Buffer.from('ASEF'), u16(1), u16(0), u32(blocks.length), ...blocks]);
}
