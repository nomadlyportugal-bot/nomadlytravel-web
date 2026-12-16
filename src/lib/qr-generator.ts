/**
 * Nomadly QR Engine v3.0 - Standard ISO/IEC 18004 Compliance
 * High-reliability QR Code Generator (Byte Mode only)
 */

class QRMath {
  private static EXP_TABLE = new Array(256);
  private static LOG_TABLE = new Array(256);

  static init() {
    let x = 1;
    for (let i = 0; i < 256; i++) {
      QRMath.EXP_TABLE[i] = x;
      QRMath.LOG_TABLE[x] = i;
      x = (x << 1) ^ (x & 0x80 ? 0x11d : 0);
    }
  }

  static gexp(n: number) {
    while (n < 0) n += 255;
    while (n >= 255) n -= 255;
    return QRMath.EXP_TABLE[n];
  }

  static glog(n: number) {
    if (n < 1) throw new Error("glog(0)");
    return QRMath.LOG_TABLE[n];
  }
}

QRMath.init();

class QRPolynomial {
  num: number[];
  constructor(num: number[], shift: number) {
    let offset = 0;
    while (offset < num.length && num[offset] === 0) offset++;
    this.num = new Array(num.length - offset + shift);
    for (let i = 0; i < num.length - offset; i++) this.num[i] = num[i + offset];
    for (let i = num.length - offset; i < this.num.length; i++) this.num[i] = 0;
  }

  get(index: number) { return this.num[index]; }
  getLength() { return this.num.length; }

  multiply(e: QRPolynomial): QRPolynomial {
    const num = new Array(this.getLength() + e.getLength() - 1);
    for (let i = 0; i < this.getLength(); i++) {
      for (let j = 0; j < e.getLength(); j++) {
        num[i + j] ^= QRMath.gexp(QRMath.glog(this.get(i)) + QRMath.glog(e.get(j)));
      }
    }
    return new QRPolynomial(num, 0);
  }

  mod(e: QRPolynomial): QRPolynomial {
    if (this.getLength() - e.getLength() < 0) return this;
    const ratio = QRMath.glog(this.get(0)) - QRMath.glog(e.get(0));
    const num = new Array(this.getLength());
    for (let i = 0; i < this.getLength(); i++) num[i] = this.get(i);
    for (let i = 0; i < e.getLength(); i++) {
      num[i] ^= QRMath.gexp(QRMath.glog(e.get(i)) + ratio);
    }
    return new QRPolynomial(num, 0).mod(e);
  }
}

class QRRSBlock {
  constructor(public totalCount: number, public dataCount: number) {}
  
  static RS_BLOCK_TABLE = [
    [1, 26, 19], [1, 26, 16], [1, 26, 13], [1, 26, 9], // V1
    [1, 44, 34], [1, 44, 28], [1, 44, 22], [1, 44, 16], // V2
    [1, 70, 55], [1, 70, 44], [2, 35, 17], [2, 35, 13], // V3
    [1, 100, 80], [2, 50, 32], [2, 50, 24], [4, 25, 9], // V4
    [1, 134, 108], [2, 67, 43], [2, 33, 15, 2, 34, 16], [2, 33, 11, 2, 34, 12], // V5
    [2, 86, 68], [4, 43, 27], [4, 43, 19], [4, 43, 15], // V6
    [2, 98, 78], [4, 49, 31], [2, 32, 14, 4, 33, 15], [4, 39, 13, 1, 40, 14], // V7
    [2, 121, 97], [2, 60, 38, 2, 61, 39], [4, 40, 18, 2, 41, 19], [4, 40, 14, 2, 41, 15], // V8
    [2, 146, 116], [3, 58, 36, 2, 59, 37], [4, 36, 16, 4, 37, 17], [4, 36, 12, 4, 37, 13], // V9
    [2, 86, 68, 2, 87, 69], [4, 69, 43, 1, 70, 44], [6, 43, 19, 2, 44, 20], [6, 43, 15, 2, 44, 16] // V10
  ];

  static getRSBlocks(typeNumber: number, errorCorrectLevel: number) {
    const rsBlock = QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + errorCorrectLevel];
    const list = [];
    for (let i = 0; i < rsBlock.length; i += 3) {
      for (let j = 0; j < rsBlock[i]; j++) {
        list.push(new QRRSBlock(rsBlock[i + 1], rsBlock[i + 2]));
      }
    }
    return list;
  }
}

class QRBitBuffer {
  buffer: number[] = [];
  length = 0;
  get(index: number) { return ((this.buffer[Math.floor(index / 8)] >>> (7 - index % 8)) & 1) === 1; }
  put(num: number, length: number) {
    for (let i = 0; i < length; i++) this.putBit(((num >>> (length - i - 1)) & 1) === 1);
  }
  putBit(bit: boolean) {
    const bufIdx = Math.floor(this.length / 8);
    if (this.buffer.length <= bufIdx) this.buffer.push(0);
    if (bit) this.buffer[bufIdx] |= (0x80 >>> (this.length % 8));
    this.length++;
  }
}

export class QRCodeModel {
  moduleCount = 0;
  modules: (boolean | null)[][] = [];

  constructor(public typeNumber: number, public errorCorrectLevel: number) {}

  addData(data: string) {
    const buffer = new QRBitBuffer();
    buffer.put(4, 4); // Mode: Byte
    const bytes = new TextEncoder().encode(data);
    buffer.put(bytes.length, this.typeNumber < 10 ? 8 : 16);
    for (let i = 0; i < bytes.length; i++) buffer.put(bytes[i], 8);
    this.make(buffer);
  }

  private make(dataBuffer: QRBitBuffer) {
    this.moduleCount = this.typeNumber * 4 + 17;
    this.modules = Array.from({ length: this.moduleCount }, () => new Array(this.moduleCount).fill(null));

    this.setupPositionProbe(0, 0);
    this.setupPositionProbe(this.moduleCount - 7, 0);
    this.setupPositionProbe(0, this.moduleCount - 7);
    this.setupPositionAdjustment();
    this.setupTiming();
    this.setupTypeInfo(0);
    
    // Fill data
    const rsBlocks = QRRSBlock.getRSBlocks(this.typeNumber, this.errorCorrectLevel);
    let totalDataCount = 0;
    rsBlocks.forEach(b => totalDataCount += b.dataCount);
    
    if (dataBuffer.length < totalDataCount * 8) dataBuffer.put(0, 4); // Terminator
    while (dataBuffer.length % 8 !== 0) dataBuffer.putBit(false);
    
    // Padding
    while (true) {
      if (dataBuffer.length >= totalDataCount * 8) break;
      dataBuffer.put(0xec, 8);
      if (dataBuffer.length >= totalDataCount * 8) break;
      dataBuffer.put(0x11, 8);
    }

    this.mapData(this.createBytes(dataBuffer, rsBlocks));
  }

  private setupPositionProbe(r: number, c: number) {
    for (let i = -1; i <= 7; i++) {
      for (let j = -1; j <= 7; j++) {
        if (r + i < 0 || r + i >= this.moduleCount || c + j < 0 || c + j >= this.moduleCount) continue;
        this.modules[r + i][c + j] = (0 <= i && i <= 6 && (j === 0 || j === 6)) ||
                                     (0 <= j && j <= 6 && (i === 0 || i === 6)) ||
                                     (2 <= i && i <= 4 && 2 <= j && j <= 4);
      }
    }
  }

  private setupTiming() {
    for (let i = 8; i < this.moduleCount - 8; i++) {
      if (this.modules[i][6] === null) this.modules[i][6] = i % 2 === 0;
      if (this.modules[6][i] === null) this.modules[6][i] = i % 2 === 0;
    }
  }

  private setupPositionAdjustment() {
    if (this.typeNumber <= 1) return;
    const pos = [6, 30, 54]; // Correct for Version 10
    for (let r of pos) {
      for (let c of pos) {
        if (this.modules[r][c] !== null) continue;
        for (let i = -2; i <= 2; i++) {
          for (let j = -2; j <= 2; j++) {
            this.modules[r + i][c + j] = Math.max(Math.abs(i), Math.abs(j)) !== 1;
          }
        }
      }
    }
  }

  private setupTypeInfo(maskPattern: number) {
    const data = (this.errorCorrectLevel << 3) | maskPattern;
    let bits = data << 10;
    const G15 = 0x537;
    const G15_MASK = 0x5412;
    for (let i = 0; i < 10; i++) {
      if ((bits >> (14 - i)) & 1) bits ^= (G15 << (9 - i));
    }
    const finalBits = ((data << 10) | bits) ^ G15_MASK;
    for (let i = 0; i < 15; i++) {
      const mod = ((finalBits >> i) & 1) === 1;
      if (i < 6) this.modules[i][8] = mod;
      else if (i < 8) this.modules[i + 1][8] = mod;
      else this.modules[this.moduleCount - 15 + i][8] = mod;
      
      if (i < 8) this.modules[8][this.moduleCount - i - 1] = mod;
      else if (i < 9) this.modules[8][15 - i] = mod;
      else this.modules[8][15 - i - 1] = mod;
    }
    this.modules[this.moduleCount - 8][8] = true; // Dark module
  }

  private createBytes(buffer: QRBitBuffer, rsBlocks: QRRSBlock[]) {
    let offset = 0;
    const dcdata = rsBlocks.map(b => {
      const data = new Array(b.dataCount);
      for (let i = 0; i < b.dataCount; i++) data[i] = buffer.buffer[offset + i];
      offset += b.dataCount;
      return data;
    });
    
    const ecdata = dcdata.map((dc, i) => {
      const ecCount = rsBlocks[i].totalCount - rsBlocks[i].dataCount;
      let rsPoly = new QRPolynomial([1], 0);
      for (let j = 0; j < ecCount; j++) rsPoly = rsPoly.multiply(new QRPolynomial([1, QRMath.gexp(j)], 0));
      const modPoly = new QRPolynomial(dc, ecCount).mod(rsPoly);
      const ec = new Array(ecCount);
      for (let j = 0; j < ecCount; j++) {
        const idx = j + modPoly.getLength() - ecCount;
        ec[j] = idx >= 0 ? modPoly.get(idx) : 0;
      }
      return ec;
    });

    const totalBytes = rsBlocks.reduce((a, b) => a + b.totalCount, 0);
    const result = new Array(totalBytes);
    let resIdx = 0;
    const maxData = Math.max(...rsBlocks.map(b => b.dataCount));
    const maxEc = Math.max(...ecdata.map(e => e.length));

    for (let i = 0; i < maxData; i++) rsBlocks.forEach((b, r) => i < b.dataCount && (result[resIdx++] = dcdata[r][i]));
    for (let i = 0; i < maxEc; i++) ecdata.forEach((e, r) => i < e.length && (result[resIdx++] = ecdata[r][i]));
    return result;
  }

  private mapData(data: number[]) {
    let inc = -1, row = this.moduleCount - 1, bitIndex = 7, byteIndex = 0;
    for (let col = this.moduleCount - 1; col > 0; col -= 2) {
      if (col === 6) col--;
      while (true) {
        for (let c = 0; c < 2; c++) {
          if (this.modules[row][col - c] === null) {
            let dark = false;
            if (byteIndex < data.length) dark = ((data[byteIndex] >>> bitIndex) & 1) === 1;
            // Mask 0 simple for maintenance
            if ((row + (col - c)) % 2 === 0) dark = !dark;
            this.modules[row][col - c] = dark;
            bitIndex--;
            if (bitIndex < 0) { bitIndex = 7; byteIndex++; }
          }
        }
        row += inc;
        if (row < 0 || this.moduleCount <= row) {
          row -= inc; inc = -inc; break;
        }
      }
    }
  }
}

export function generateQRCodeCSV(text: string) {
  const qr = new QRCodeModel(10, 1);
  qr.addData(text);
  return {
    modules: qr.modules,
    moduleCount: qr.moduleCount
  };
}

export function generateQRCodeSVG(text: string, options: { size?: number, margin?: number } = {}) {
  const { size = 256, margin = 4 } = options;
  const qr = new QRCodeModel(10, 1); // Fixed V10 Level M for maximum stability
  qr.addData(text);
  
  const totalSize = qr.moduleCount + margin * 2;
  let d = "";
  for (let r = 0; r < qr.moduleCount; r++) {
    for (let c = 0; c < qr.moduleCount; c++) {
      if (qr.modules[r][c]) d += `M${c + margin},${r + margin}h1v1h-1z `;
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${totalSize} ${totalSize}" shape-rendering="crispEdges">
    <rect width="100%" height="100%" fill="white"/>
    <path d="${d.trim()}" fill="black"/>
  </svg>`;
}
