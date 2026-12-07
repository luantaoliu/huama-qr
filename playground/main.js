var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key2 of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key2) && key2 !== except)
        __defProp(to, key2, { get: () => from[key2], enumerable: !(desc = __getOwnPropDesc(from, key2)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// node_modules/qrcode/lib/can-promise.js
var require_can_promise = __commonJS({
  "node_modules/qrcode/lib/can-promise.js"(exports, module) {
    "use strict";
    module.exports = function() {
      return typeof Promise === "function" && Promise.prototype && Promise.prototype.then;
    };
  }
});

// node_modules/qrcode/lib/core/utils.js
var require_utils = __commonJS({
  "node_modules/qrcode/lib/core/utils.js"(exports) {
    "use strict";
    var toSJISFunction;
    var CODEWORDS_COUNT = [
      0,
      // Not used
      26,
      44,
      70,
      100,
      134,
      172,
      196,
      242,
      292,
      346,
      404,
      466,
      532,
      581,
      655,
      733,
      815,
      901,
      991,
      1085,
      1156,
      1258,
      1364,
      1474,
      1588,
      1706,
      1828,
      1921,
      2051,
      2185,
      2323,
      2465,
      2611,
      2761,
      2876,
      3034,
      3196,
      3362,
      3532,
      3706
    ];
    exports.getSymbolSize = function getSymbolSize(version) {
      if (!version) throw new Error('"version" cannot be null or undefined');
      if (version < 1 || version > 40) throw new Error('"version" should be in range from 1 to 40');
      return version * 4 + 17;
    };
    exports.getSymbolTotalCodewords = function getSymbolTotalCodewords(version) {
      return CODEWORDS_COUNT[version];
    };
    exports.getBCHDigit = function(data) {
      let digit = 0;
      while (data !== 0) {
        digit++;
        data >>>= 1;
      }
      return digit;
    };
    exports.setToSJISFunction = function setToSJISFunction(f) {
      if (typeof f !== "function") {
        throw new Error('"toSJISFunc" is not a valid function.');
      }
      toSJISFunction = f;
    };
    exports.isKanjiModeEnabled = function() {
      return typeof toSJISFunction !== "undefined";
    };
    exports.toSJIS = function toSJIS(kanji) {
      return toSJISFunction(kanji);
    };
  }
});

// node_modules/qrcode/lib/core/error-correction-level.js
var require_error_correction_level = __commonJS({
  "node_modules/qrcode/lib/core/error-correction-level.js"(exports) {
    "use strict";
    exports.L = { bit: 1 };
    exports.M = { bit: 0 };
    exports.Q = { bit: 3 };
    exports.H = { bit: 2 };
    function fromString(string) {
      if (typeof string !== "string") {
        throw new Error("Param is not a string");
      }
      const lcStr = string.toLowerCase();
      switch (lcStr) {
        case "l":
        case "low":
          return exports.L;
        case "m":
        case "medium":
          return exports.M;
        case "q":
        case "quartile":
          return exports.Q;
        case "h":
        case "high":
          return exports.H;
        default:
          throw new Error("Unknown EC Level: " + string);
      }
    }
    exports.isValid = function isValid(level) {
      return level && typeof level.bit !== "undefined" && level.bit >= 0 && level.bit < 4;
    };
    exports.from = function from(value, defaultValue) {
      if (exports.isValid(value)) {
        return value;
      }
      try {
        return fromString(value);
      } catch (e) {
        return defaultValue;
      }
    };
  }
});

// node_modules/qrcode/lib/core/bit-buffer.js
var require_bit_buffer = __commonJS({
  "node_modules/qrcode/lib/core/bit-buffer.js"(exports, module) {
    "use strict";
    function BitBuffer() {
      this.buffer = [];
      this.length = 0;
    }
    BitBuffer.prototype = {
      get: function(index) {
        const bufIndex = Math.floor(index / 8);
        return (this.buffer[bufIndex] >>> 7 - index % 8 & 1) === 1;
      },
      put: function(num, length) {
        for (let i = 0; i < length; i++) {
          this.putBit((num >>> length - i - 1 & 1) === 1);
        }
      },
      getLengthInBits: function() {
        return this.length;
      },
      putBit: function(bit) {
        const bufIndex = Math.floor(this.length / 8);
        if (this.buffer.length <= bufIndex) {
          this.buffer.push(0);
        }
        if (bit) {
          this.buffer[bufIndex] |= 128 >>> this.length % 8;
        }
        this.length++;
      }
    };
    module.exports = BitBuffer;
  }
});

// node_modules/qrcode/lib/core/bit-matrix.js
var require_bit_matrix = __commonJS({
  "node_modules/qrcode/lib/core/bit-matrix.js"(exports, module) {
    "use strict";
    function BitMatrix(size) {
      if (!size || size < 1) {
        throw new Error("BitMatrix size must be defined and greater than 0");
      }
      this.size = size;
      this.data = new Uint8Array(size * size);
      this.reservedBit = new Uint8Array(size * size);
    }
    BitMatrix.prototype.set = function(row, col, value, reserved) {
      const index = row * this.size + col;
      this.data[index] = value;
      if (reserved) this.reservedBit[index] = true;
    };
    BitMatrix.prototype.get = function(row, col) {
      return this.data[row * this.size + col];
    };
    BitMatrix.prototype.xor = function(row, col, value) {
      this.data[row * this.size + col] ^= value;
    };
    BitMatrix.prototype.isReserved = function(row, col) {
      return this.reservedBit[row * this.size + col];
    };
    module.exports = BitMatrix;
  }
});

// node_modules/qrcode/lib/core/alignment-pattern.js
var require_alignment_pattern = __commonJS({
  "node_modules/qrcode/lib/core/alignment-pattern.js"(exports) {
    "use strict";
    var getSymbolSize = require_utils().getSymbolSize;
    exports.getRowColCoords = function getRowColCoords(version) {
      if (version === 1) return [];
      const posCount = Math.floor(version / 7) + 2;
      const size = getSymbolSize(version);
      const intervals = size === 145 ? 26 : Math.ceil((size - 13) / (2 * posCount - 2)) * 2;
      const positions = [size - 7];
      for (let i = 1; i < posCount - 1; i++) {
        positions[i] = positions[i - 1] - intervals;
      }
      positions.push(6);
      return positions.reverse();
    };
    exports.getPositions = function getPositions(version) {
      const coords = [];
      const pos = exports.getRowColCoords(version);
      const posLength = pos.length;
      for (let i = 0; i < posLength; i++) {
        for (let j = 0; j < posLength; j++) {
          if (i === 0 && j === 0 || // top-left
          i === 0 && j === posLength - 1 || // bottom-left
          i === posLength - 1 && j === 0) {
            continue;
          }
          coords.push([pos[i], pos[j]]);
        }
      }
      return coords;
    };
  }
});

// node_modules/qrcode/lib/core/finder-pattern.js
var require_finder_pattern = __commonJS({
  "node_modules/qrcode/lib/core/finder-pattern.js"(exports) {
    "use strict";
    var getSymbolSize = require_utils().getSymbolSize;
    var FINDER_PATTERN_SIZE = 7;
    exports.getPositions = function getPositions(version) {
      const size = getSymbolSize(version);
      return [
        // top-left
        [0, 0],
        // top-right
        [size - FINDER_PATTERN_SIZE, 0],
        // bottom-left
        [0, size - FINDER_PATTERN_SIZE]
      ];
    };
  }
});

// node_modules/qrcode/lib/core/mask-pattern.js
var require_mask_pattern = __commonJS({
  "node_modules/qrcode/lib/core/mask-pattern.js"(exports) {
    "use strict";
    exports.Patterns = {
      PATTERN000: 0,
      PATTERN001: 1,
      PATTERN010: 2,
      PATTERN011: 3,
      PATTERN100: 4,
      PATTERN101: 5,
      PATTERN110: 6,
      PATTERN111: 7
    };
    var PenaltyScores = {
      N1: 3,
      N2: 3,
      N3: 40,
      N4: 10
    };
    exports.isValid = function isValid(mask) {
      return mask != null && mask !== "" && !isNaN(mask) && mask >= 0 && mask <= 7;
    };
    exports.from = function from(value) {
      return exports.isValid(value) ? parseInt(value, 10) : void 0;
    };
    exports.getPenaltyN1 = function getPenaltyN1(data) {
      const size = data.size;
      let points = 0;
      let sameCountCol = 0;
      let sameCountRow = 0;
      let lastCol = null;
      let lastRow = null;
      for (let row = 0; row < size; row++) {
        sameCountCol = sameCountRow = 0;
        lastCol = lastRow = null;
        for (let col = 0; col < size; col++) {
          let module2 = data.get(row, col);
          if (module2 === lastCol) {
            sameCountCol++;
          } else {
            if (sameCountCol >= 5) points += PenaltyScores.N1 + (sameCountCol - 5);
            lastCol = module2;
            sameCountCol = 1;
          }
          module2 = data.get(col, row);
          if (module2 === lastRow) {
            sameCountRow++;
          } else {
            if (sameCountRow >= 5) points += PenaltyScores.N1 + (sameCountRow - 5);
            lastRow = module2;
            sameCountRow = 1;
          }
        }
        if (sameCountCol >= 5) points += PenaltyScores.N1 + (sameCountCol - 5);
        if (sameCountRow >= 5) points += PenaltyScores.N1 + (sameCountRow - 5);
      }
      return points;
    };
    exports.getPenaltyN2 = function getPenaltyN2(data) {
      const size = data.size;
      let points = 0;
      for (let row = 0; row < size - 1; row++) {
        for (let col = 0; col < size - 1; col++) {
          const last = data.get(row, col) + data.get(row, col + 1) + data.get(row + 1, col) + data.get(row + 1, col + 1);
          if (last === 4 || last === 0) points++;
        }
      }
      return points * PenaltyScores.N2;
    };
    exports.getPenaltyN3 = function getPenaltyN3(data) {
      const size = data.size;
      let points = 0;
      let bitsCol = 0;
      let bitsRow = 0;
      for (let row = 0; row < size; row++) {
        bitsCol = bitsRow = 0;
        for (let col = 0; col < size; col++) {
          bitsCol = bitsCol << 1 & 2047 | data.get(row, col);
          if (col >= 10 && (bitsCol === 1488 || bitsCol === 93)) points++;
          bitsRow = bitsRow << 1 & 2047 | data.get(col, row);
          if (col >= 10 && (bitsRow === 1488 || bitsRow === 93)) points++;
        }
      }
      return points * PenaltyScores.N3;
    };
    exports.getPenaltyN4 = function getPenaltyN4(data) {
      let darkCount = 0;
      const modulesCount = data.data.length;
      for (let i = 0; i < modulesCount; i++) darkCount += data.data[i];
      const k = Math.abs(Math.ceil(darkCount * 100 / modulesCount / 5) - 10);
      return k * PenaltyScores.N4;
    };
    function getMaskAt(maskPattern, i, j) {
      switch (maskPattern) {
        case exports.Patterns.PATTERN000:
          return (i + j) % 2 === 0;
        case exports.Patterns.PATTERN001:
          return i % 2 === 0;
        case exports.Patterns.PATTERN010:
          return j % 3 === 0;
        case exports.Patterns.PATTERN011:
          return (i + j) % 3 === 0;
        case exports.Patterns.PATTERN100:
          return (Math.floor(i / 2) + Math.floor(j / 3)) % 2 === 0;
        case exports.Patterns.PATTERN101:
          return i * j % 2 + i * j % 3 === 0;
        case exports.Patterns.PATTERN110:
          return (i * j % 2 + i * j % 3) % 2 === 0;
        case exports.Patterns.PATTERN111:
          return (i * j % 3 + (i + j) % 2) % 2 === 0;
        default:
          throw new Error("bad maskPattern:" + maskPattern);
      }
    }
    exports.applyMask = function applyMask(pattern, data) {
      const size = data.size;
      for (let col = 0; col < size; col++) {
        for (let row = 0; row < size; row++) {
          if (data.isReserved(row, col)) continue;
          data.xor(row, col, getMaskAt(pattern, row, col));
        }
      }
    };
    exports.getBestMask = function getBestMask(data, setupFormatFunc) {
      const numPatterns = Object.keys(exports.Patterns).length;
      let bestPattern = 0;
      let lowerPenalty = Infinity;
      for (let p = 0; p < numPatterns; p++) {
        setupFormatFunc(p);
        exports.applyMask(p, data);
        const penalty = exports.getPenaltyN1(data) + exports.getPenaltyN2(data) + exports.getPenaltyN3(data) + exports.getPenaltyN4(data);
        exports.applyMask(p, data);
        if (penalty < lowerPenalty) {
          lowerPenalty = penalty;
          bestPattern = p;
        }
      }
      return bestPattern;
    };
  }
});

// node_modules/qrcode/lib/core/error-correction-code.js
var require_error_correction_code = __commonJS({
  "node_modules/qrcode/lib/core/error-correction-code.js"(exports) {
    "use strict";
    var ECLevel = require_error_correction_level();
    var EC_BLOCKS_TABLE = [
      // L  M  Q  H
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      2,
      2,
      1,
      2,
      2,
      4,
      1,
      2,
      4,
      4,
      2,
      4,
      4,
      4,
      2,
      4,
      6,
      5,
      2,
      4,
      6,
      6,
      2,
      5,
      8,
      8,
      4,
      5,
      8,
      8,
      4,
      5,
      8,
      11,
      4,
      8,
      10,
      11,
      4,
      9,
      12,
      16,
      4,
      9,
      16,
      16,
      6,
      10,
      12,
      18,
      6,
      10,
      17,
      16,
      6,
      11,
      16,
      19,
      6,
      13,
      18,
      21,
      7,
      14,
      21,
      25,
      8,
      16,
      20,
      25,
      8,
      17,
      23,
      25,
      9,
      17,
      23,
      34,
      9,
      18,
      25,
      30,
      10,
      20,
      27,
      32,
      12,
      21,
      29,
      35,
      12,
      23,
      34,
      37,
      12,
      25,
      34,
      40,
      13,
      26,
      35,
      42,
      14,
      28,
      38,
      45,
      15,
      29,
      40,
      48,
      16,
      31,
      43,
      51,
      17,
      33,
      45,
      54,
      18,
      35,
      48,
      57,
      19,
      37,
      51,
      60,
      19,
      38,
      53,
      63,
      20,
      40,
      56,
      66,
      21,
      43,
      59,
      70,
      22,
      45,
      62,
      74,
      24,
      47,
      65,
      77,
      25,
      49,
      68,
      81
    ];
    var EC_CODEWORDS_TABLE = [
      // L  M  Q  H
      7,
      10,
      13,
      17,
      10,
      16,
      22,
      28,
      15,
      26,
      36,
      44,
      20,
      36,
      52,
      64,
      26,
      48,
      72,
      88,
      36,
      64,
      96,
      112,
      40,
      72,
      108,
      130,
      48,
      88,
      132,
      156,
      60,
      110,
      160,
      192,
      72,
      130,
      192,
      224,
      80,
      150,
      224,
      264,
      96,
      176,
      260,
      308,
      104,
      198,
      288,
      352,
      120,
      216,
      320,
      384,
      132,
      240,
      360,
      432,
      144,
      280,
      408,
      480,
      168,
      308,
      448,
      532,
      180,
      338,
      504,
      588,
      196,
      364,
      546,
      650,
      224,
      416,
      600,
      700,
      224,
      442,
      644,
      750,
      252,
      476,
      690,
      816,
      270,
      504,
      750,
      900,
      300,
      560,
      810,
      960,
      312,
      588,
      870,
      1050,
      336,
      644,
      952,
      1110,
      360,
      700,
      1020,
      1200,
      390,
      728,
      1050,
      1260,
      420,
      784,
      1140,
      1350,
      450,
      812,
      1200,
      1440,
      480,
      868,
      1290,
      1530,
      510,
      924,
      1350,
      1620,
      540,
      980,
      1440,
      1710,
      570,
      1036,
      1530,
      1800,
      570,
      1064,
      1590,
      1890,
      600,
      1120,
      1680,
      1980,
      630,
      1204,
      1770,
      2100,
      660,
      1260,
      1860,
      2220,
      720,
      1316,
      1950,
      2310,
      750,
      1372,
      2040,
      2430
    ];
    exports.getBlocksCount = function getBlocksCount(version, errorCorrectionLevel) {
      switch (errorCorrectionLevel) {
        case ECLevel.L:
          return EC_BLOCKS_TABLE[(version - 1) * 4 + 0];
        case ECLevel.M:
          return EC_BLOCKS_TABLE[(version - 1) * 4 + 1];
        case ECLevel.Q:
          return EC_BLOCKS_TABLE[(version - 1) * 4 + 2];
        case ECLevel.H:
          return EC_BLOCKS_TABLE[(version - 1) * 4 + 3];
        default:
          return void 0;
      }
    };
    exports.getTotalCodewordsCount = function getTotalCodewordsCount(version, errorCorrectionLevel) {
      switch (errorCorrectionLevel) {
        case ECLevel.L:
          return EC_CODEWORDS_TABLE[(version - 1) * 4 + 0];
        case ECLevel.M:
          return EC_CODEWORDS_TABLE[(version - 1) * 4 + 1];
        case ECLevel.Q:
          return EC_CODEWORDS_TABLE[(version - 1) * 4 + 2];
        case ECLevel.H:
          return EC_CODEWORDS_TABLE[(version - 1) * 4 + 3];
        default:
          return void 0;
      }
    };
  }
});

// node_modules/qrcode/lib/core/galois-field.js
var require_galois_field = __commonJS({
  "node_modules/qrcode/lib/core/galois-field.js"(exports) {
    "use strict";
    var EXP_TABLE = new Uint8Array(512);
    var LOG_TABLE = new Uint8Array(256);
    (function initTables() {
      let x = 1;
      for (let i = 0; i < 255; i++) {
        EXP_TABLE[i] = x;
        LOG_TABLE[x] = i;
        x <<= 1;
        if (x & 256) {
          x ^= 285;
        }
      }
      for (let i = 255; i < 512; i++) {
        EXP_TABLE[i] = EXP_TABLE[i - 255];
      }
    })();
    exports.log = function log(n) {
      if (n < 1) throw new Error("log(" + n + ")");
      return LOG_TABLE[n];
    };
    exports.exp = function exp(n) {
      return EXP_TABLE[n];
    };
    exports.mul = function mul(x, y) {
      if (x === 0 || y === 0) return 0;
      return EXP_TABLE[LOG_TABLE[x] + LOG_TABLE[y]];
    };
  }
});

// node_modules/qrcode/lib/core/polynomial.js
var require_polynomial = __commonJS({
  "node_modules/qrcode/lib/core/polynomial.js"(exports) {
    "use strict";
    var GF = require_galois_field();
    exports.mul = function mul(p1, p2) {
      const coeff = new Uint8Array(p1.length + p2.length - 1);
      for (let i = 0; i < p1.length; i++) {
        for (let j = 0; j < p2.length; j++) {
          coeff[i + j] ^= GF.mul(p1[i], p2[j]);
        }
      }
      return coeff;
    };
    exports.mod = function mod(divident, divisor) {
      let result = new Uint8Array(divident);
      while (result.length - divisor.length >= 0) {
        const coeff = result[0];
        for (let i = 0; i < divisor.length; i++) {
          result[i] ^= GF.mul(divisor[i], coeff);
        }
        let offset = 0;
        while (offset < result.length && result[offset] === 0) offset++;
        result = result.slice(offset);
      }
      return result;
    };
    exports.generateECPolynomial = function generateECPolynomial(degree) {
      let poly = new Uint8Array([1]);
      for (let i = 0; i < degree; i++) {
        poly = exports.mul(poly, new Uint8Array([1, GF.exp(i)]));
      }
      return poly;
    };
  }
});

// node_modules/qrcode/lib/core/reed-solomon-encoder.js
var require_reed_solomon_encoder = __commonJS({
  "node_modules/qrcode/lib/core/reed-solomon-encoder.js"(exports, module) {
    "use strict";
    var Polynomial = require_polynomial();
    function ReedSolomonEncoder(degree) {
      this.genPoly = void 0;
      this.degree = degree;
      if (this.degree) this.initialize(this.degree);
    }
    ReedSolomonEncoder.prototype.initialize = function initialize(degree) {
      this.degree = degree;
      this.genPoly = Polynomial.generateECPolynomial(this.degree);
    };
    ReedSolomonEncoder.prototype.encode = function encode(data) {
      if (!this.genPoly) {
        throw new Error("Encoder not initialized");
      }
      const paddedData = new Uint8Array(data.length + this.degree);
      paddedData.set(data);
      const remainder = Polynomial.mod(paddedData, this.genPoly);
      const start = this.degree - remainder.length;
      if (start > 0) {
        const buff = new Uint8Array(this.degree);
        buff.set(remainder, start);
        return buff;
      }
      return remainder;
    };
    module.exports = ReedSolomonEncoder;
  }
});

// node_modules/qrcode/lib/core/version-check.js
var require_version_check = __commonJS({
  "node_modules/qrcode/lib/core/version-check.js"(exports) {
    "use strict";
    exports.isValid = function isValid(version) {
      return !isNaN(version) && version >= 1 && version <= 40;
    };
  }
});

// node_modules/qrcode/lib/core/regex.js
var require_regex = __commonJS({
  "node_modules/qrcode/lib/core/regex.js"(exports) {
    "use strict";
    var numeric = "[0-9]+";
    var alphanumeric = "[A-Z $%*+\\-./:]+";
    var kanji = "(?:[u3000-u303F]|[u3040-u309F]|[u30A0-u30FF]|[uFF00-uFFEF]|[u4E00-u9FAF]|[u2605-u2606]|[u2190-u2195]|u203B|[u2010u2015u2018u2019u2025u2026u201Cu201Du2225u2260]|[u0391-u0451]|[u00A7u00A8u00B1u00B4u00D7u00F7])+";
    kanji = kanji.replace(/u/g, "\\u");
    var byte = "(?:(?![A-Z0-9 $%*+\\-./:]|" + kanji + ")(?:.|[\r\n]))+";
    exports.KANJI = new RegExp(kanji, "g");
    exports.BYTE_KANJI = new RegExp("[^A-Z0-9 $%*+\\-./:]+", "g");
    exports.BYTE = new RegExp(byte, "g");
    exports.NUMERIC = new RegExp(numeric, "g");
    exports.ALPHANUMERIC = new RegExp(alphanumeric, "g");
    var TEST_KANJI = new RegExp("^" + kanji + "$");
    var TEST_NUMERIC = new RegExp("^" + numeric + "$");
    var TEST_ALPHANUMERIC = new RegExp("^[A-Z0-9 $%*+\\-./:]+$");
    exports.testKanji = function testKanji(str) {
      return TEST_KANJI.test(str);
    };
    exports.testNumeric = function testNumeric(str) {
      return TEST_NUMERIC.test(str);
    };
    exports.testAlphanumeric = function testAlphanumeric(str) {
      return TEST_ALPHANUMERIC.test(str);
    };
  }
});

// node_modules/qrcode/lib/core/mode.js
var require_mode = __commonJS({
  "node_modules/qrcode/lib/core/mode.js"(exports) {
    "use strict";
    var VersionCheck = require_version_check();
    var Regex = require_regex();
    exports.NUMERIC = {
      id: "Numeric",
      bit: 1 << 0,
      ccBits: [10, 12, 14]
    };
    exports.ALPHANUMERIC = {
      id: "Alphanumeric",
      bit: 1 << 1,
      ccBits: [9, 11, 13]
    };
    exports.BYTE = {
      id: "Byte",
      bit: 1 << 2,
      ccBits: [8, 16, 16]
    };
    exports.KANJI = {
      id: "Kanji",
      bit: 1 << 3,
      ccBits: [8, 10, 12]
    };
    exports.MIXED = {
      bit: -1
    };
    exports.getCharCountIndicator = function getCharCountIndicator(mode, version) {
      if (!mode.ccBits) throw new Error("Invalid mode: " + mode);
      if (!VersionCheck.isValid(version)) {
        throw new Error("Invalid version: " + version);
      }
      if (version >= 1 && version < 10) return mode.ccBits[0];
      else if (version < 27) return mode.ccBits[1];
      return mode.ccBits[2];
    };
    exports.getBestModeForData = function getBestModeForData(dataStr) {
      if (Regex.testNumeric(dataStr)) return exports.NUMERIC;
      else if (Regex.testAlphanumeric(dataStr)) return exports.ALPHANUMERIC;
      else if (Regex.testKanji(dataStr)) return exports.KANJI;
      else return exports.BYTE;
    };
    exports.toString = function toString(mode) {
      if (mode && mode.id) return mode.id;
      throw new Error("Invalid mode");
    };
    exports.isValid = function isValid(mode) {
      return mode && mode.bit && mode.ccBits;
    };
    function fromString(string) {
      if (typeof string !== "string") {
        throw new Error("Param is not a string");
      }
      const lcStr = string.toLowerCase();
      switch (lcStr) {
        case "numeric":
          return exports.NUMERIC;
        case "alphanumeric":
          return exports.ALPHANUMERIC;
        case "kanji":
          return exports.KANJI;
        case "byte":
          return exports.BYTE;
        default:
          throw new Error("Unknown mode: " + string);
      }
    }
    exports.from = function from(value, defaultValue) {
      if (exports.isValid(value)) {
        return value;
      }
      try {
        return fromString(value);
      } catch (e) {
        return defaultValue;
      }
    };
  }
});

// node_modules/qrcode/lib/core/version.js
var require_version = __commonJS({
  "node_modules/qrcode/lib/core/version.js"(exports) {
    "use strict";
    var Utils = require_utils();
    var ECCode = require_error_correction_code();
    var ECLevel = require_error_correction_level();
    var Mode = require_mode();
    var VersionCheck = require_version_check();
    var G18 = 1 << 12 | 1 << 11 | 1 << 10 | 1 << 9 | 1 << 8 | 1 << 5 | 1 << 2 | 1 << 0;
    var G18_BCH = Utils.getBCHDigit(G18);
    function getBestVersionForDataLength(mode, length, errorCorrectionLevel) {
      for (let currentVersion = 1; currentVersion <= 40; currentVersion++) {
        if (length <= exports.getCapacity(currentVersion, errorCorrectionLevel, mode)) {
          return currentVersion;
        }
      }
      return void 0;
    }
    function getReservedBitsCount(mode, version) {
      return Mode.getCharCountIndicator(mode, version) + 4;
    }
    function getTotalBitsFromDataArray(segments, version) {
      let totalBits = 0;
      segments.forEach(function(data) {
        const reservedBits = getReservedBitsCount(data.mode, version);
        totalBits += reservedBits + data.getBitsLength();
      });
      return totalBits;
    }
    function getBestVersionForMixedData(segments, errorCorrectionLevel) {
      for (let currentVersion = 1; currentVersion <= 40; currentVersion++) {
        const length = getTotalBitsFromDataArray(segments, currentVersion);
        if (length <= exports.getCapacity(currentVersion, errorCorrectionLevel, Mode.MIXED)) {
          return currentVersion;
        }
      }
      return void 0;
    }
    exports.from = function from(value, defaultValue) {
      if (VersionCheck.isValid(value)) {
        return parseInt(value, 10);
      }
      return defaultValue;
    };
    exports.getCapacity = function getCapacity(version, errorCorrectionLevel, mode) {
      if (!VersionCheck.isValid(version)) {
        throw new Error("Invalid QR Code version");
      }
      if (typeof mode === "undefined") mode = Mode.BYTE;
      const totalCodewords = Utils.getSymbolTotalCodewords(version);
      const ecTotalCodewords = ECCode.getTotalCodewordsCount(version, errorCorrectionLevel);
      const dataTotalCodewordsBits = (totalCodewords - ecTotalCodewords) * 8;
      if (mode === Mode.MIXED) return dataTotalCodewordsBits;
      const usableBits = dataTotalCodewordsBits - getReservedBitsCount(mode, version);
      switch (mode) {
        case Mode.NUMERIC:
          return Math.floor(usableBits / 10 * 3);
        case Mode.ALPHANUMERIC:
          return Math.floor(usableBits / 11 * 2);
        case Mode.KANJI:
          return Math.floor(usableBits / 13);
        case Mode.BYTE:
        default:
          return Math.floor(usableBits / 8);
      }
    };
    exports.getBestVersionForData = function getBestVersionForData(data, errorCorrectionLevel) {
      let seg;
      const ecl = ECLevel.from(errorCorrectionLevel, ECLevel.M);
      if (Array.isArray(data)) {
        if (data.length > 1) {
          return getBestVersionForMixedData(data, ecl);
        }
        if (data.length === 0) {
          return 1;
        }
        seg = data[0];
      } else {
        seg = data;
      }
      return getBestVersionForDataLength(seg.mode, seg.getLength(), ecl);
    };
    exports.getEncodedBits = function getEncodedBits(version) {
      if (!VersionCheck.isValid(version) || version < 7) {
        throw new Error("Invalid QR Code version");
      }
      let d = version << 12;
      while (Utils.getBCHDigit(d) - G18_BCH >= 0) {
        d ^= G18 << Utils.getBCHDigit(d) - G18_BCH;
      }
      return version << 12 | d;
    };
  }
});

// node_modules/qrcode/lib/core/format-info.js
var require_format_info = __commonJS({
  "node_modules/qrcode/lib/core/format-info.js"(exports) {
    "use strict";
    var Utils = require_utils();
    var G15 = 1 << 10 | 1 << 8 | 1 << 5 | 1 << 4 | 1 << 2 | 1 << 1 | 1 << 0;
    var G15_MASK = 1 << 14 | 1 << 12 | 1 << 10 | 1 << 4 | 1 << 1;
    var G15_BCH = Utils.getBCHDigit(G15);
    exports.getEncodedBits = function getEncodedBits(errorCorrectionLevel, mask) {
      const data = errorCorrectionLevel.bit << 3 | mask;
      let d = data << 10;
      while (Utils.getBCHDigit(d) - G15_BCH >= 0) {
        d ^= G15 << Utils.getBCHDigit(d) - G15_BCH;
      }
      return (data << 10 | d) ^ G15_MASK;
    };
  }
});

// node_modules/qrcode/lib/core/numeric-data.js
var require_numeric_data = __commonJS({
  "node_modules/qrcode/lib/core/numeric-data.js"(exports, module) {
    "use strict";
    var Mode = require_mode();
    function NumericData(data) {
      this.mode = Mode.NUMERIC;
      this.data = data.toString();
    }
    NumericData.getBitsLength = function getBitsLength(length) {
      return 10 * Math.floor(length / 3) + (length % 3 ? length % 3 * 3 + 1 : 0);
    };
    NumericData.prototype.getLength = function getLength() {
      return this.data.length;
    };
    NumericData.prototype.getBitsLength = function getBitsLength() {
      return NumericData.getBitsLength(this.data.length);
    };
    NumericData.prototype.write = function write(bitBuffer) {
      let i, group, value;
      for (i = 0; i + 3 <= this.data.length; i += 3) {
        group = this.data.substr(i, 3);
        value = parseInt(group, 10);
        bitBuffer.put(value, 10);
      }
      const remainingNum = this.data.length - i;
      if (remainingNum > 0) {
        group = this.data.substr(i);
        value = parseInt(group, 10);
        bitBuffer.put(value, remainingNum * 3 + 1);
      }
    };
    module.exports = NumericData;
  }
});

// node_modules/qrcode/lib/core/alphanumeric-data.js
var require_alphanumeric_data = __commonJS({
  "node_modules/qrcode/lib/core/alphanumeric-data.js"(exports, module) {
    "use strict";
    var Mode = require_mode();
    var ALPHA_NUM_CHARS = [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9",
      "A",
      "B",
      "C",
      "D",
      "E",
      "F",
      "G",
      "H",
      "I",
      "J",
      "K",
      "L",
      "M",
      "N",
      "O",
      "P",
      "Q",
      "R",
      "S",
      "T",
      "U",
      "V",
      "W",
      "X",
      "Y",
      "Z",
      " ",
      "$",
      "%",
      "*",
      "+",
      "-",
      ".",
      "/",
      ":"
    ];
    function AlphanumericData(data) {
      this.mode = Mode.ALPHANUMERIC;
      this.data = data;
    }
    AlphanumericData.getBitsLength = function getBitsLength(length) {
      return 11 * Math.floor(length / 2) + 6 * (length % 2);
    };
    AlphanumericData.prototype.getLength = function getLength() {
      return this.data.length;
    };
    AlphanumericData.prototype.getBitsLength = function getBitsLength() {
      return AlphanumericData.getBitsLength(this.data.length);
    };
    AlphanumericData.prototype.write = function write(bitBuffer) {
      let i;
      for (i = 0; i + 2 <= this.data.length; i += 2) {
        let value = ALPHA_NUM_CHARS.indexOf(this.data[i]) * 45;
        value += ALPHA_NUM_CHARS.indexOf(this.data[i + 1]);
        bitBuffer.put(value, 11);
      }
      if (this.data.length % 2) {
        bitBuffer.put(ALPHA_NUM_CHARS.indexOf(this.data[i]), 6);
      }
    };
    module.exports = AlphanumericData;
  }
});

// node_modules/qrcode/lib/core/byte-data.js
var require_byte_data = __commonJS({
  "node_modules/qrcode/lib/core/byte-data.js"(exports, module) {
    "use strict";
    var Mode = require_mode();
    function ByteData(data) {
      this.mode = Mode.BYTE;
      if (typeof data === "string") {
        this.data = new TextEncoder().encode(data);
      } else {
        this.data = new Uint8Array(data);
      }
    }
    ByteData.getBitsLength = function getBitsLength(length) {
      return length * 8;
    };
    ByteData.prototype.getLength = function getLength() {
      return this.data.length;
    };
    ByteData.prototype.getBitsLength = function getBitsLength() {
      return ByteData.getBitsLength(this.data.length);
    };
    ByteData.prototype.write = function(bitBuffer) {
      for (let i = 0, l = this.data.length; i < l; i++) {
        bitBuffer.put(this.data[i], 8);
      }
    };
    module.exports = ByteData;
  }
});

// node_modules/qrcode/lib/core/kanji-data.js
var require_kanji_data = __commonJS({
  "node_modules/qrcode/lib/core/kanji-data.js"(exports, module) {
    "use strict";
    var Mode = require_mode();
    var Utils = require_utils();
    function KanjiData(data) {
      this.mode = Mode.KANJI;
      this.data = data;
    }
    KanjiData.getBitsLength = function getBitsLength(length) {
      return length * 13;
    };
    KanjiData.prototype.getLength = function getLength() {
      return this.data.length;
    };
    KanjiData.prototype.getBitsLength = function getBitsLength() {
      return KanjiData.getBitsLength(this.data.length);
    };
    KanjiData.prototype.write = function(bitBuffer) {
      let i;
      for (i = 0; i < this.data.length; i++) {
        let value = Utils.toSJIS(this.data[i]);
        if (value >= 33088 && value <= 40956) {
          value -= 33088;
        } else if (value >= 57408 && value <= 60351) {
          value -= 49472;
        } else {
          throw new Error(
            "Invalid SJIS character: " + this.data[i] + "\nMake sure your charset is UTF-8"
          );
        }
        value = (value >>> 8 & 255) * 192 + (value & 255);
        bitBuffer.put(value, 13);
      }
    };
    module.exports = KanjiData;
  }
});

// node_modules/dijkstrajs/dijkstra.js
var require_dijkstra = __commonJS({
  "node_modules/dijkstrajs/dijkstra.js"(exports, module) {
    "use strict";
    var dijkstra = {
      single_source_shortest_paths: function(graph, s, d) {
        var predecessors = {};
        var costs = {};
        costs[s] = 0;
        var open = dijkstra.PriorityQueue.make();
        open.push(s, 0);
        var closest, u, v, cost_of_s_to_u, adjacent_nodes, cost_of_e, cost_of_s_to_u_plus_cost_of_e, cost_of_s_to_v, first_visit;
        while (!open.empty()) {
          closest = open.pop();
          u = closest.value;
          cost_of_s_to_u = closest.cost;
          adjacent_nodes = graph[u] || {};
          for (v in adjacent_nodes) {
            if (adjacent_nodes.hasOwnProperty(v)) {
              cost_of_e = adjacent_nodes[v];
              cost_of_s_to_u_plus_cost_of_e = cost_of_s_to_u + cost_of_e;
              cost_of_s_to_v = costs[v];
              first_visit = typeof costs[v] === "undefined";
              if (first_visit || cost_of_s_to_v > cost_of_s_to_u_plus_cost_of_e) {
                costs[v] = cost_of_s_to_u_plus_cost_of_e;
                open.push(v, cost_of_s_to_u_plus_cost_of_e);
                predecessors[v] = u;
              }
            }
          }
        }
        if (typeof d !== "undefined" && typeof costs[d] === "undefined") {
          var msg = ["Could not find a path from ", s, " to ", d, "."].join("");
          throw new Error(msg);
        }
        return predecessors;
      },
      extract_shortest_path_from_predecessor_list: function(predecessors, d) {
        var nodes = [];
        var u = d;
        var predecessor;
        while (u) {
          nodes.push(u);
          predecessor = predecessors[u];
          u = predecessors[u];
        }
        nodes.reverse();
        return nodes;
      },
      find_path: function(graph, s, d) {
        var predecessors = dijkstra.single_source_shortest_paths(graph, s, d);
        return dijkstra.extract_shortest_path_from_predecessor_list(
          predecessors,
          d
        );
      },
      /**
       * A very naive priority queue implementation.
       */
      PriorityQueue: {
        make: function(opts) {
          var T = dijkstra.PriorityQueue, t = {}, key2;
          opts = opts || {};
          for (key2 in T) {
            if (T.hasOwnProperty(key2)) {
              t[key2] = T[key2];
            }
          }
          t.queue = [];
          t.sorter = opts.sorter || T.default_sorter;
          return t;
        },
        default_sorter: function(a, b) {
          return a.cost - b.cost;
        },
        /**
         * Add a new item to the queue and ensure the highest priority element
         * is at the front of the queue.
         */
        push: function(value, cost) {
          var item = { value, cost };
          this.queue.push(item);
          this.queue.sort(this.sorter);
        },
        /**
         * Return the highest priority element in the queue.
         */
        pop: function() {
          return this.queue.shift();
        },
        empty: function() {
          return this.queue.length === 0;
        }
      }
    };
    if (typeof module !== "undefined") {
      module.exports = dijkstra;
    }
  }
});

// node_modules/qrcode/lib/core/segments.js
var require_segments = __commonJS({
  "node_modules/qrcode/lib/core/segments.js"(exports) {
    "use strict";
    var Mode = require_mode();
    var NumericData = require_numeric_data();
    var AlphanumericData = require_alphanumeric_data();
    var ByteData = require_byte_data();
    var KanjiData = require_kanji_data();
    var Regex = require_regex();
    var Utils = require_utils();
    var dijkstra = require_dijkstra();
    function getStringByteLength(str) {
      return unescape(encodeURIComponent(str)).length;
    }
    function getSegments(regex, mode, str) {
      const segments = [];
      let result;
      while ((result = regex.exec(str)) !== null) {
        segments.push({
          data: result[0],
          index: result.index,
          mode,
          length: result[0].length
        });
      }
      return segments;
    }
    function getSegmentsFromString(dataStr) {
      const numSegs = getSegments(Regex.NUMERIC, Mode.NUMERIC, dataStr);
      const alphaNumSegs = getSegments(Regex.ALPHANUMERIC, Mode.ALPHANUMERIC, dataStr);
      let byteSegs;
      let kanjiSegs;
      if (Utils.isKanjiModeEnabled()) {
        byteSegs = getSegments(Regex.BYTE, Mode.BYTE, dataStr);
        kanjiSegs = getSegments(Regex.KANJI, Mode.KANJI, dataStr);
      } else {
        byteSegs = getSegments(Regex.BYTE_KANJI, Mode.BYTE, dataStr);
        kanjiSegs = [];
      }
      const segs = numSegs.concat(alphaNumSegs, byteSegs, kanjiSegs);
      return segs.sort(function(s1, s2) {
        return s1.index - s2.index;
      }).map(function(obj) {
        return {
          data: obj.data,
          mode: obj.mode,
          length: obj.length
        };
      });
    }
    function getSegmentBitsLength(length, mode) {
      switch (mode) {
        case Mode.NUMERIC:
          return NumericData.getBitsLength(length);
        case Mode.ALPHANUMERIC:
          return AlphanumericData.getBitsLength(length);
        case Mode.KANJI:
          return KanjiData.getBitsLength(length);
        case Mode.BYTE:
          return ByteData.getBitsLength(length);
      }
    }
    function mergeSegments(segs) {
      return segs.reduce(function(acc, curr) {
        const prevSeg = acc.length - 1 >= 0 ? acc[acc.length - 1] : null;
        if (prevSeg && prevSeg.mode === curr.mode) {
          acc[acc.length - 1].data += curr.data;
          return acc;
        }
        acc.push(curr);
        return acc;
      }, []);
    }
    function buildNodes(segs) {
      const nodes = [];
      for (let i = 0; i < segs.length; i++) {
        const seg = segs[i];
        switch (seg.mode) {
          case Mode.NUMERIC:
            nodes.push([
              seg,
              { data: seg.data, mode: Mode.ALPHANUMERIC, length: seg.length },
              { data: seg.data, mode: Mode.BYTE, length: seg.length }
            ]);
            break;
          case Mode.ALPHANUMERIC:
            nodes.push([
              seg,
              { data: seg.data, mode: Mode.BYTE, length: seg.length }
            ]);
            break;
          case Mode.KANJI:
            nodes.push([
              seg,
              { data: seg.data, mode: Mode.BYTE, length: getStringByteLength(seg.data) }
            ]);
            break;
          case Mode.BYTE:
            nodes.push([
              { data: seg.data, mode: Mode.BYTE, length: getStringByteLength(seg.data) }
            ]);
        }
      }
      return nodes;
    }
    function buildGraph(nodes, version) {
      const table = {};
      const graph = { start: {} };
      let prevNodeIds = ["start"];
      for (let i = 0; i < nodes.length; i++) {
        const nodeGroup = nodes[i];
        const currentNodeIds = [];
        for (let j = 0; j < nodeGroup.length; j++) {
          const node = nodeGroup[j];
          const key2 = "" + i + j;
          currentNodeIds.push(key2);
          table[key2] = { node, lastCount: 0 };
          graph[key2] = {};
          for (let n = 0; n < prevNodeIds.length; n++) {
            const prevNodeId = prevNodeIds[n];
            if (table[prevNodeId] && table[prevNodeId].node.mode === node.mode) {
              graph[prevNodeId][key2] = getSegmentBitsLength(table[prevNodeId].lastCount + node.length, node.mode) - getSegmentBitsLength(table[prevNodeId].lastCount, node.mode);
              table[prevNodeId].lastCount += node.length;
            } else {
              if (table[prevNodeId]) table[prevNodeId].lastCount = node.length;
              graph[prevNodeId][key2] = getSegmentBitsLength(node.length, node.mode) + 4 + Mode.getCharCountIndicator(node.mode, version);
            }
          }
        }
        prevNodeIds = currentNodeIds;
      }
      for (let n = 0; n < prevNodeIds.length; n++) {
        graph[prevNodeIds[n]].end = 0;
      }
      return { map: graph, table };
    }
    function buildSingleSegment(data, modesHint) {
      let mode;
      const bestMode = Mode.getBestModeForData(data);
      mode = Mode.from(modesHint, bestMode);
      if (mode !== Mode.BYTE && mode.bit < bestMode.bit) {
        throw new Error('"' + data + '" cannot be encoded with mode ' + Mode.toString(mode) + ".\n Suggested mode is: " + Mode.toString(bestMode));
      }
      if (mode === Mode.KANJI && !Utils.isKanjiModeEnabled()) {
        mode = Mode.BYTE;
      }
      switch (mode) {
        case Mode.NUMERIC:
          return new NumericData(data);
        case Mode.ALPHANUMERIC:
          return new AlphanumericData(data);
        case Mode.KANJI:
          return new KanjiData(data);
        case Mode.BYTE:
          return new ByteData(data);
      }
    }
    exports.fromArray = function fromArray(array) {
      return array.reduce(function(acc, seg) {
        if (typeof seg === "string") {
          acc.push(buildSingleSegment(seg, null));
        } else if (seg.data) {
          acc.push(buildSingleSegment(seg.data, seg.mode));
        }
        return acc;
      }, []);
    };
    exports.fromString = function fromString(data, version) {
      const segs = getSegmentsFromString(data, Utils.isKanjiModeEnabled());
      const nodes = buildNodes(segs);
      const graph = buildGraph(nodes, version);
      const path = dijkstra.find_path(graph.map, "start", "end");
      const optimizedSegs = [];
      for (let i = 1; i < path.length - 1; i++) {
        optimizedSegs.push(graph.table[path[i]].node);
      }
      return exports.fromArray(mergeSegments(optimizedSegs));
    };
    exports.rawSplit = function rawSplit(data) {
      return exports.fromArray(
        getSegmentsFromString(data, Utils.isKanjiModeEnabled())
      );
    };
  }
});

// node_modules/qrcode/lib/core/qrcode.js
var require_qrcode = __commonJS({
  "node_modules/qrcode/lib/core/qrcode.js"(exports) {
    "use strict";
    var Utils = require_utils();
    var ECLevel = require_error_correction_level();
    var BitBuffer = require_bit_buffer();
    var BitMatrix = require_bit_matrix();
    var AlignmentPattern = require_alignment_pattern();
    var FinderPattern = require_finder_pattern();
    var MaskPattern = require_mask_pattern();
    var ECCode = require_error_correction_code();
    var ReedSolomonEncoder = require_reed_solomon_encoder();
    var Version = require_version();
    var FormatInfo = require_format_info();
    var Mode = require_mode();
    var Segments = require_segments();
    function setupFinderPattern(matrix, version) {
      const size = matrix.size;
      const pos = FinderPattern.getPositions(version);
      for (let i = 0; i < pos.length; i++) {
        const row = pos[i][0];
        const col = pos[i][1];
        for (let r = -1; r <= 7; r++) {
          if (row + r <= -1 || size <= row + r) continue;
          for (let c = -1; c <= 7; c++) {
            if (col + c <= -1 || size <= col + c) continue;
            if (r >= 0 && r <= 6 && (c === 0 || c === 6) || c >= 0 && c <= 6 && (r === 0 || r === 6) || r >= 2 && r <= 4 && c >= 2 && c <= 4) {
              matrix.set(row + r, col + c, true, true);
            } else {
              matrix.set(row + r, col + c, false, true);
            }
          }
        }
      }
    }
    function setupTimingPattern(matrix) {
      const size = matrix.size;
      for (let r = 8; r < size - 8; r++) {
        const value = r % 2 === 0;
        matrix.set(r, 6, value, true);
        matrix.set(6, r, value, true);
      }
    }
    function setupAlignmentPattern(matrix, version) {
      const pos = AlignmentPattern.getPositions(version);
      for (let i = 0; i < pos.length; i++) {
        const row = pos[i][0];
        const col = pos[i][1];
        for (let r = -2; r <= 2; r++) {
          for (let c = -2; c <= 2; c++) {
            if (r === -2 || r === 2 || c === -2 || c === 2 || r === 0 && c === 0) {
              matrix.set(row + r, col + c, true, true);
            } else {
              matrix.set(row + r, col + c, false, true);
            }
          }
        }
      }
    }
    function setupVersionInfo(matrix, version) {
      const size = matrix.size;
      const bits = Version.getEncodedBits(version);
      let row, col, mod;
      for (let i = 0; i < 18; i++) {
        row = Math.floor(i / 3);
        col = i % 3 + size - 8 - 3;
        mod = (bits >> i & 1) === 1;
        matrix.set(row, col, mod, true);
        matrix.set(col, row, mod, true);
      }
    }
    function setupFormatInfo(matrix, errorCorrectionLevel, maskPattern) {
      const size = matrix.size;
      const bits = FormatInfo.getEncodedBits(errorCorrectionLevel, maskPattern);
      let i, mod;
      for (i = 0; i < 15; i++) {
        mod = (bits >> i & 1) === 1;
        if (i < 6) {
          matrix.set(i, 8, mod, true);
        } else if (i < 8) {
          matrix.set(i + 1, 8, mod, true);
        } else {
          matrix.set(size - 15 + i, 8, mod, true);
        }
        if (i < 8) {
          matrix.set(8, size - i - 1, mod, true);
        } else if (i < 9) {
          matrix.set(8, 15 - i - 1 + 1, mod, true);
        } else {
          matrix.set(8, 15 - i - 1, mod, true);
        }
      }
      matrix.set(size - 8, 8, 1, true);
    }
    function setupData(matrix, data) {
      const size = matrix.size;
      let inc = -1;
      let row = size - 1;
      let bitIndex = 7;
      let byteIndex = 0;
      for (let col = size - 1; col > 0; col -= 2) {
        if (col === 6) col--;
        while (true) {
          for (let c = 0; c < 2; c++) {
            if (!matrix.isReserved(row, col - c)) {
              let dark = false;
              if (byteIndex < data.length) {
                dark = (data[byteIndex] >>> bitIndex & 1) === 1;
              }
              matrix.set(row, col - c, dark);
              bitIndex--;
              if (bitIndex === -1) {
                byteIndex++;
                bitIndex = 7;
              }
            }
          }
          row += inc;
          if (row < 0 || size <= row) {
            row -= inc;
            inc = -inc;
            break;
          }
        }
      }
    }
    function createData(version, errorCorrectionLevel, segments) {
      const buffer = new BitBuffer();
      segments.forEach(function(data) {
        buffer.put(data.mode.bit, 4);
        buffer.put(data.getLength(), Mode.getCharCountIndicator(data.mode, version));
        data.write(buffer);
      });
      const totalCodewords = Utils.getSymbolTotalCodewords(version);
      const ecTotalCodewords = ECCode.getTotalCodewordsCount(version, errorCorrectionLevel);
      const dataTotalCodewordsBits = (totalCodewords - ecTotalCodewords) * 8;
      if (buffer.getLengthInBits() + 4 <= dataTotalCodewordsBits) {
        buffer.put(0, 4);
      }
      while (buffer.getLengthInBits() % 8 !== 0) {
        buffer.putBit(0);
      }
      const remainingByte = (dataTotalCodewordsBits - buffer.getLengthInBits()) / 8;
      for (let i = 0; i < remainingByte; i++) {
        buffer.put(i % 2 ? 17 : 236, 8);
      }
      return createCodewords(buffer, version, errorCorrectionLevel);
    }
    function createCodewords(bitBuffer, version, errorCorrectionLevel) {
      const totalCodewords = Utils.getSymbolTotalCodewords(version);
      const ecTotalCodewords = ECCode.getTotalCodewordsCount(version, errorCorrectionLevel);
      const dataTotalCodewords = totalCodewords - ecTotalCodewords;
      const ecTotalBlocks = ECCode.getBlocksCount(version, errorCorrectionLevel);
      const blocksInGroup2 = totalCodewords % ecTotalBlocks;
      const blocksInGroup1 = ecTotalBlocks - blocksInGroup2;
      const totalCodewordsInGroup1 = Math.floor(totalCodewords / ecTotalBlocks);
      const dataCodewordsInGroup1 = Math.floor(dataTotalCodewords / ecTotalBlocks);
      const dataCodewordsInGroup2 = dataCodewordsInGroup1 + 1;
      const ecCount = totalCodewordsInGroup1 - dataCodewordsInGroup1;
      const rs = new ReedSolomonEncoder(ecCount);
      let offset = 0;
      const dcData = new Array(ecTotalBlocks);
      const ecData = new Array(ecTotalBlocks);
      let maxDataSize = 0;
      const buffer = new Uint8Array(bitBuffer.buffer);
      for (let b = 0; b < ecTotalBlocks; b++) {
        const dataSize = b < blocksInGroup1 ? dataCodewordsInGroup1 : dataCodewordsInGroup2;
        dcData[b] = buffer.slice(offset, offset + dataSize);
        ecData[b] = rs.encode(dcData[b]);
        offset += dataSize;
        maxDataSize = Math.max(maxDataSize, dataSize);
      }
      const data = new Uint8Array(totalCodewords);
      let index = 0;
      let i, r;
      for (i = 0; i < maxDataSize; i++) {
        for (r = 0; r < ecTotalBlocks; r++) {
          if (i < dcData[r].length) {
            data[index++] = dcData[r][i];
          }
        }
      }
      for (i = 0; i < ecCount; i++) {
        for (r = 0; r < ecTotalBlocks; r++) {
          data[index++] = ecData[r][i];
        }
      }
      return data;
    }
    function createSymbol(data, version, errorCorrectionLevel, maskPattern) {
      let segments;
      if (Array.isArray(data)) {
        segments = Segments.fromArray(data);
      } else if (typeof data === "string") {
        let estimatedVersion = version;
        if (!estimatedVersion) {
          const rawSegments = Segments.rawSplit(data);
          estimatedVersion = Version.getBestVersionForData(rawSegments, errorCorrectionLevel);
        }
        segments = Segments.fromString(data, estimatedVersion || 40);
      } else {
        throw new Error("Invalid data");
      }
      const bestVersion = Version.getBestVersionForData(segments, errorCorrectionLevel);
      if (!bestVersion) {
        throw new Error("The amount of data is too big to be stored in a QR Code");
      }
      if (!version) {
        version = bestVersion;
      } else if (version < bestVersion) {
        throw new Error(
          "\nThe chosen QR Code version cannot contain this amount of data.\nMinimum version required to store current data is: " + bestVersion + ".\n"
        );
      }
      const dataBits = createData(version, errorCorrectionLevel, segments);
      const moduleCount = Utils.getSymbolSize(version);
      const modules = new BitMatrix(moduleCount);
      setupFinderPattern(modules, version);
      setupTimingPattern(modules);
      setupAlignmentPattern(modules, version);
      setupFormatInfo(modules, errorCorrectionLevel, 0);
      if (version >= 7) {
        setupVersionInfo(modules, version);
      }
      setupData(modules, dataBits);
      if (isNaN(maskPattern)) {
        maskPattern = MaskPattern.getBestMask(
          modules,
          setupFormatInfo.bind(null, modules, errorCorrectionLevel)
        );
      }
      MaskPattern.applyMask(maskPattern, modules);
      setupFormatInfo(modules, errorCorrectionLevel, maskPattern);
      return {
        modules,
        version,
        errorCorrectionLevel,
        maskPattern,
        segments
      };
    }
    exports.create = function create(data, options) {
      if (typeof data === "undefined" || data === "") {
        throw new Error("No input text");
      }
      let errorCorrectionLevel = ECLevel.M;
      let version;
      let mask;
      if (typeof options !== "undefined") {
        errorCorrectionLevel = ECLevel.from(options.errorCorrectionLevel, ECLevel.M);
        version = Version.from(options.version);
        mask = MaskPattern.from(options.maskPattern);
        if (options.toSJISFunc) {
          Utils.setToSJISFunction(options.toSJISFunc);
        }
      }
      return createSymbol(data, version, errorCorrectionLevel, mask);
    };
  }
});

// node_modules/qrcode/lib/renderer/utils.js
var require_utils2 = __commonJS({
  "node_modules/qrcode/lib/renderer/utils.js"(exports) {
    "use strict";
    function hex2rgba(hex) {
      if (typeof hex === "number") {
        hex = hex.toString();
      }
      if (typeof hex !== "string") {
        throw new Error("Color should be defined as hex string");
      }
      let hexCode = hex.slice().replace("#", "").split("");
      if (hexCode.length < 3 || hexCode.length === 5 || hexCode.length > 8) {
        throw new Error("Invalid hex color: " + hex);
      }
      if (hexCode.length === 3 || hexCode.length === 4) {
        hexCode = Array.prototype.concat.apply([], hexCode.map(function(c) {
          return [c, c];
        }));
      }
      if (hexCode.length === 6) hexCode.push("F", "F");
      const hexValue = parseInt(hexCode.join(""), 16);
      return {
        r: hexValue >> 24 & 255,
        g: hexValue >> 16 & 255,
        b: hexValue >> 8 & 255,
        a: hexValue & 255,
        hex: "#" + hexCode.slice(0, 6).join("")
      };
    }
    exports.getOptions = function getOptions(options) {
      if (!options) options = {};
      if (!options.color) options.color = {};
      const margin = typeof options.margin === "undefined" || options.margin === null || options.margin < 0 ? 4 : options.margin;
      const width = options.width && options.width >= 21 ? options.width : void 0;
      const scale = options.scale || 4;
      return {
        width,
        scale: width ? 4 : scale,
        margin,
        color: {
          dark: hex2rgba(options.color.dark || "#000000ff"),
          light: hex2rgba(options.color.light || "#ffffffff")
        },
        type: options.type,
        rendererOpts: options.rendererOpts || {}
      };
    };
    exports.getScale = function getScale(qrSize, opts) {
      return opts.width && opts.width >= qrSize + opts.margin * 2 ? opts.width / (qrSize + opts.margin * 2) : opts.scale;
    };
    exports.getImageWidth = function getImageWidth(qrSize, opts) {
      const scale = exports.getScale(qrSize, opts);
      return Math.floor((qrSize + opts.margin * 2) * scale);
    };
    exports.qrToImageData = function qrToImageData(imgData, qr2, opts) {
      const size = qr2.modules.size;
      const data = qr2.modules.data;
      const scale = exports.getScale(size, opts);
      const symbolSize = Math.floor((size + opts.margin * 2) * scale);
      const scaledMargin = opts.margin * scale;
      const palette = [opts.color.light, opts.color.dark];
      for (let i = 0; i < symbolSize; i++) {
        for (let j = 0; j < symbolSize; j++) {
          let posDst = (i * symbolSize + j) * 4;
          let pxColor = opts.color.light;
          if (i >= scaledMargin && j >= scaledMargin && i < symbolSize - scaledMargin && j < symbolSize - scaledMargin) {
            const iSrc = Math.floor((i - scaledMargin) / scale);
            const jSrc = Math.floor((j - scaledMargin) / scale);
            pxColor = palette[data[iSrc * size + jSrc] ? 1 : 0];
          }
          imgData[posDst++] = pxColor.r;
          imgData[posDst++] = pxColor.g;
          imgData[posDst++] = pxColor.b;
          imgData[posDst] = pxColor.a;
        }
      }
    };
  }
});

// node_modules/qrcode/lib/renderer/canvas.js
var require_canvas = __commonJS({
  "node_modules/qrcode/lib/renderer/canvas.js"(exports) {
    "use strict";
    var Utils = require_utils2();
    function clearCanvas(ctx, canvas, size) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (!canvas.style) canvas.style = {};
      canvas.height = size;
      canvas.width = size;
      canvas.style.height = size + "px";
      canvas.style.width = size + "px";
    }
    function getCanvasElement() {
      try {
        return document.createElement("canvas");
      } catch (e) {
        throw new Error("You need to specify a canvas element");
      }
    }
    exports.render = function render2(qrData, canvas, options) {
      let opts = options;
      let canvasEl = canvas;
      if (typeof opts === "undefined" && (!canvas || !canvas.getContext)) {
        opts = canvas;
        canvas = void 0;
      }
      if (!canvas) {
        canvasEl = getCanvasElement();
      }
      opts = Utils.getOptions(opts);
      const size = Utils.getImageWidth(qrData.modules.size, opts);
      const ctx = canvasEl.getContext("2d");
      const image = ctx.createImageData(size, size);
      Utils.qrToImageData(image.data, qrData, opts);
      clearCanvas(ctx, canvasEl, size);
      ctx.putImageData(image, 0, 0);
      return canvasEl;
    };
    exports.renderToDataURL = function renderToDataURL(qrData, canvas, options) {
      let opts = options;
      if (typeof opts === "undefined" && (!canvas || !canvas.getContext)) {
        opts = canvas;
        canvas = void 0;
      }
      if (!opts) opts = {};
      const canvasEl = exports.render(qrData, canvas, opts);
      const type = opts.type || "image/png";
      const rendererOpts = opts.rendererOpts || {};
      return canvasEl.toDataURL(type, rendererOpts.quality);
    };
  }
});

// node_modules/qrcode/lib/renderer/svg-tag.js
var require_svg_tag = __commonJS({
  "node_modules/qrcode/lib/renderer/svg-tag.js"(exports) {
    "use strict";
    var Utils = require_utils2();
    function getColorAttrib(color, attrib) {
      const alpha = color.a / 255;
      const str = attrib + '="' + color.hex + '"';
      return alpha < 1 ? str + " " + attrib + '-opacity="' + alpha.toFixed(2).slice(1) + '"' : str;
    }
    function svgCmd(cmd, x, y) {
      let str = cmd + x;
      if (typeof y !== "undefined") str += " " + y;
      return str;
    }
    function qrToPath(data, size, margin) {
      let path = "";
      let moveBy = 0;
      let newRow = false;
      let lineLength = 0;
      for (let i = 0; i < data.length; i++) {
        const col = Math.floor(i % size);
        const row = Math.floor(i / size);
        if (!col && !newRow) newRow = true;
        if (data[i]) {
          lineLength++;
          if (!(i > 0 && col > 0 && data[i - 1])) {
            path += newRow ? svgCmd("M", col + margin, 0.5 + row + margin) : svgCmd("m", moveBy, 0);
            moveBy = 0;
            newRow = false;
          }
          if (!(col + 1 < size && data[i + 1])) {
            path += svgCmd("h", lineLength);
            lineLength = 0;
          }
        } else {
          moveBy++;
        }
      }
      return path;
    }
    exports.render = function render2(qrData, options, cb) {
      const opts = Utils.getOptions(options);
      const size = qrData.modules.size;
      const data = qrData.modules.data;
      const qrcodesize = size + opts.margin * 2;
      const bg = !opts.color.light.a ? "" : "<path " + getColorAttrib(opts.color.light, "fill") + ' d="M0 0h' + qrcodesize + "v" + qrcodesize + 'H0z"/>';
      const path = "<path " + getColorAttrib(opts.color.dark, "stroke") + ' d="' + qrToPath(data, size, opts.margin) + '"/>';
      const viewBox = 'viewBox="0 0 ' + qrcodesize + " " + qrcodesize + '"';
      const width = !opts.width ? "" : 'width="' + opts.width + '" height="' + opts.width + '" ';
      const svgTag = '<svg xmlns="http://www.w3.org/2000/svg" ' + width + viewBox + ' shape-rendering="crispEdges">' + bg + path + "</svg>\n";
      if (typeof cb === "function") {
        cb(null, svgTag);
      }
      return svgTag;
    };
  }
});

// node_modules/qrcode/lib/browser.js
var require_browser = __commonJS({
  "node_modules/qrcode/lib/browser.js"(exports) {
    "use strict";
    var canPromise = require_can_promise();
    var QRCode2 = require_qrcode();
    var CanvasRenderer = require_canvas();
    var SvgRenderer = require_svg_tag();
    function renderCanvas(renderFunc, canvas, text, opts, cb) {
      const args = [].slice.call(arguments, 1);
      const argsNum = args.length;
      const isLastArgCb = typeof args[argsNum - 1] === "function";
      if (!isLastArgCb && !canPromise()) {
        throw new Error("Callback required as last argument");
      }
      if (isLastArgCb) {
        if (argsNum < 2) {
          throw new Error("Too few arguments provided");
        }
        if (argsNum === 2) {
          cb = text;
          text = canvas;
          canvas = opts = void 0;
        } else if (argsNum === 3) {
          if (canvas.getContext && typeof cb === "undefined") {
            cb = opts;
            opts = void 0;
          } else {
            cb = opts;
            opts = text;
            text = canvas;
            canvas = void 0;
          }
        }
      } else {
        if (argsNum < 1) {
          throw new Error("Too few arguments provided");
        }
        if (argsNum === 1) {
          text = canvas;
          canvas = opts = void 0;
        } else if (argsNum === 2 && !canvas.getContext) {
          opts = text;
          text = canvas;
          canvas = void 0;
        }
        return new Promise(function(resolve, reject) {
          try {
            const data = QRCode2.create(text, opts);
            resolve(renderFunc(data, canvas, opts));
          } catch (e) {
            reject(e);
          }
        });
      }
      try {
        const data = QRCode2.create(text, opts);
        cb(null, renderFunc(data, canvas, opts));
      } catch (e) {
        cb(e);
      }
    }
    exports.create = QRCode2.create;
    exports.toCanvas = renderCanvas.bind(null, CanvasRenderer.render);
    exports.toDataURL = renderCanvas.bind(null, CanvasRenderer.renderToDataURL);
    exports.toString = renderCanvas.bind(null, function(data, _, opts) {
      return SvgRenderer.render(data, opts);
    });
  }
});

// node_modules/qrcode/helper/to-sjis.js
var require_to_sjis = __commonJS({
  "node_modules/qrcode/helper/to-sjis.js"(exports, module) {
    "use strict";
    var SJIS_UTF8 = [
      [33088, "\u3000\u3001\u3002\uFF0C\uFF0E\u30FB\uFF1A\uFF1B\uFF1F\uFF01\u309B\u309C\xB4\uFF40\xA8\uFF3E\uFFE3\uFF3F\u30FD\u30FE\u309D\u309E\u3003\u4EDD\u3005\u3006\u3007\u30FC\u2015\u2010\uFF0F\uFF3C\uFF5E\u2225\uFF5C\u2026\u2025\u2018\u2019\u201C\u201D\uFF08\uFF09\u3014\u3015\uFF3B\uFF3D\uFF5B\uFF5D\u3008\u3009\u300A\u300B\u300C\u300D\u300E\u300F\u3010\u3011\uFF0B\uFF0D\xB1\xD7"],
      [33152, "\xF7\uFF1D\u2260\uFF1C\uFF1E\u2266\u2267\u221E\u2234\u2642\u2640\xB0\u2032\u2033\u2103"],
      [33167, "\uFFE5\uFF04\uFFE0\uFFE1\uFF05\uFF03\uFF06\uFF0A\uFF20\xA7\u2606\u2605\u25CB\u25CF\u25CE\u25C7\u25C6\u25A1\u25A0\u25B3\u25B2\u25BD\u25BC"],
      [33190, "\u203B\u3012\u2192\u2190\u2191\u2193\u3013"],
      [33208, "\u2208\u220B\u2286\u2287\u2282\u2283\u222A\u2229"],
      [33224, "\u2227\u2228\uFFE2\u21D2\u21D4\u2200\u2203"],
      [33242, "\u2220\u22A5\u2312\u2202\u2207\u2261\u2252\u226A\u226B\u221A\u223D\u221D\u2235\u222B\u222C"],
      [33264, "\u212B\u2030\u266F\u266D\u266A\u2020\u2021\xB6"],
      [33359, "\uFF10\uFF11\uFF12\uFF13\uFF14\uFF15\uFF16\uFF17\uFF18\uFF19"],
      [33376, "\uFF21\uFF22\uFF23\uFF24\uFF25\uFF26\uFF27\uFF28\uFF29\uFF2A\uFF2B\uFF2C\uFF2D\uFF2E\uFF2F\uFF30\uFF31\uFF32\uFF33\uFF34\uFF35\uFF36\uFF37\uFF38\uFF39\uFF3A"],
      [33409, "\uFF41\uFF42\uFF43\uFF44\uFF45\uFF46\uFF47\uFF48\uFF49\uFF4A\uFF4B\uFF4C\uFF4D\uFF4E\uFF4F\uFF50\uFF51\uFF52\uFF53\uFF54\uFF55\uFF56\uFF57\uFF58\uFF59\uFF5A"],
      [33439, "\u3041\u3042\u3043\u3044\u3045\u3046\u3047\u3048\u3049\u304A\u304B\u304C\u304D\u304E\u304F\u3050\u3051\u3052\u3053\u3054\u3055\u3056\u3057\u3058\u3059\u305A\u305B\u305C\u305D\u305E\u305F\u3060\u3061\u3062\u3063\u3064\u3065\u3066\u3067\u3068\u3069\u306A\u306B\u306C\u306D\u306E\u306F\u3070\u3071\u3072\u3073\u3074\u3075\u3076\u3077\u3078\u3079\u307A\u307B\u307C\u307D\u307E\u307F\u3080\u3081\u3082\u3083\u3084\u3085\u3086\u3087\u3088\u3089\u308A\u308B\u308C\u308D\u308E\u308F\u3090\u3091\u3092\u3093"],
      [33600, "\u30A1\u30A2\u30A3\u30A4\u30A5\u30A6\u30A7\u30A8\u30A9\u30AA\u30AB\u30AC\u30AD\u30AE\u30AF\u30B0\u30B1\u30B2\u30B3\u30B4\u30B5\u30B6\u30B7\u30B8\u30B9\u30BA\u30BB\u30BC\u30BD\u30BE\u30BF\u30C0\u30C1\u30C2\u30C3\u30C4\u30C5\u30C6\u30C7\u30C8\u30C9\u30CA\u30CB\u30CC\u30CD\u30CE\u30CF\u30D0\u30D1\u30D2\u30D3\u30D4\u30D5\u30D6\u30D7\u30D8\u30D9\u30DA\u30DB\u30DC\u30DD\u30DE\u30DF"],
      [33664, "\u30E0\u30E1\u30E2\u30E3\u30E4\u30E5\u30E6\u30E7\u30E8\u30E9\u30EA\u30EB\u30EC\u30ED\u30EE\u30EF\u30F0\u30F1\u30F2\u30F3\u30F4\u30F5\u30F6"],
      [33695, "\u0391\u0392\u0393\u0394\u0395\u0396\u0397\u0398\u0399\u039A\u039B\u039C\u039D\u039E\u039F\u03A0\u03A1\u03A3\u03A4\u03A5\u03A6\u03A7\u03A8\u03A9"],
      [33727, "\u03B1\u03B2\u03B3\u03B4\u03B5\u03B6\u03B7\u03B8\u03B9\u03BA\u03BB\u03BC\u03BD\u03BE\u03BF\u03C0\u03C1\u03C3\u03C4\u03C5\u03C6\u03C7\u03C8\u03C9"],
      [33856, "\u0410\u0411\u0412\u0413\u0414\u0415\u0401\u0416\u0417\u0418\u0419\u041A\u041B\u041C\u041D\u041E\u041F\u0420\u0421\u0422\u0423\u0424\u0425\u0426\u0427\u0428\u0429\u042A\u042B\u042C\u042D\u042E\u042F"],
      [33904, "\u0430\u0431\u0432\u0433\u0434\u0435\u0451\u0436\u0437\u0438\u0439\u043A\u043B\u043C\u043D"],
      [33920, "\u043E\u043F\u0440\u0441\u0442\u0443\u0444\u0445\u0446\u0447\u0448\u0449\u044A\u044B\u044C\u044D\u044E\u044F"],
      [34688, "\u301D\u301F"],
      [34975, "\u4E9C\u5516\u5A03\u963F\u54C0\u611B\u6328\u59F6\u9022\u8475\u831C\u7A50\u60AA\u63E1\u6E25\u65ED\u8466\u82A6\u9BF5\u6893\u5727\u65A1\u6271\u5B9B\u59D0\u867B\u98F4\u7D62\u7DBE\u9B8E\u6216\u7C9F\u88B7\u5B89\u5EB5\u6309\u6697\u6848\u95C7\u978D\u674F\u4EE5\u4F0A\u4F4D\u4F9D\u5049\u56F2\u5937\u59D4\u5A01\u5C09\u60DF\u610F\u6170\u6613\u6905\u70BA\u754F\u7570\u79FB\u7DAD\u7DEF\u80C3\u840E\u8863"],
      [35040, "\u8B02\u9055\u907A\u533B\u4E95\u4EA5\u57DF\u80B2\u90C1\u78EF\u4E00\u58F1\u6EA2\u9038\u7A32\u8328\u828B\u9C2F\u5141\u5370\u54BD\u54E1\u56E0\u59FB\u5F15\u98F2\u6DEB\u80E4\u852D"],
      [35136, "\u9662\u9670\u96A0\u97FB\u540B\u53F3\u5B87\u70CF\u7FBD\u8FC2\u96E8\u536F\u9D5C\u7ABA\u4E11\u7893\u81FC\u6E26\u5618\u5504\u6B1D\u851A\u9C3B\u59E5\u53A9\u6D66\u74DC\u958F\u5642\u4E91\u904B\u96F2\u834F\u990C\u53E1\u55B6\u5B30\u5F71\u6620\u66F3\u6804\u6C38\u6CF3\u6D29\u745B\u76C8\u7A4E\u9834\u82F1\u885B\u8A60\u92ED\u6DB2\u75AB\u76CA\u99C5\u60A6\u8B01\u8D8A\u95B2\u698E\u53AD\u5186"],
      [35200, "\u5712\u5830\u5944\u5BB4\u5EF6\u6028\u63A9\u63F4\u6CBF\u6F14\u708E\u7114\u7159\u71D5\u733F\u7E01\u8276\u82D1\u8597\u9060\u925B\u9D1B\u5869\u65BC\u6C5A\u7525\u51F9\u592E\u5965\u5F80\u5FDC\u62BC\u65FA\u6A2A\u6B27\u6BB4\u738B\u7FC1\u8956\u9D2C\u9D0E\u9EC4\u5CA1\u6C96\u837B\u5104\u5C4B\u61B6\u81C6\u6876\u7261\u4E59\u4FFA\u5378\u6069\u6E29\u7A4F\u97F3\u4E0B\u5316\u4EEE\u4F55\u4F3D\u4FA1\u4F73\u52A0\u53EF\u5609\u590F\u5AC1\u5BB6\u5BE1\u79D1\u6687\u679C\u67B6\u6B4C\u6CB3\u706B\u73C2\u798D\u79BE\u7A3C\u7B87\u82B1\u82DB\u8304\u8377\u83EF\u83D3\u8766\u8AB2\u5629\u8CA8\u8FE6\u904E\u971E\u868A\u4FC4\u5CE8\u6211\u7259\u753B\u81E5\u82BD\u86FE\u8CC0\u96C5\u9913\u99D5\u4ECB\u4F1A\u89E3\u56DE\u584A\u58CA\u5EFB\u5FEB\u602A\u6094\u6062\u61D0\u6212\u62D0\u6539"],
      [35392, "\u9B41\u6666\u68B0\u6D77\u7070\u754C\u7686\u7D75\u82A5\u87F9\u958B\u968E\u8C9D\u51F1\u52BE\u5916\u54B3\u5BB3\u5D16\u6168\u6982\u6DAF\u788D\u84CB\u8857\u8A72\u93A7\u9AB8\u6D6C\u99A8\u86D9\u57A3\u67FF\u86CE\u920E\u5283\u5687\u5404\u5ED3\u62E1\u64B9\u683C\u6838\u6BBB\u7372\u78BA\u7A6B\u899A\u89D2\u8D6B\u8F03\u90ED\u95A3\u9694\u9769\u5B66\u5CB3\u697D\u984D\u984E\u639B\u7B20\u6A2B"],
      [35456, "\u6A7F\u68B6\u9C0D\u6F5F\u5272\u559D\u6070\u62EC\u6D3B\u6E07\u6ED1\u845B\u8910\u8F44\u4E14\u9C39\u53F6\u691B\u6A3A\u9784\u682A\u515C\u7AC3\u84B2\u91DC\u938C\u565B\u9D28\u6822\u8305\u8431\u7CA5\u5208\u82C5\u74E6\u4E7E\u4F83\u51A0\u5BD2\u520A\u52D8\u52E7\u5DFB\u559A\u582A\u59E6\u5B8C\u5B98\u5BDB\u5E72\u5E79\u60A3\u611F\u6163\u61BE\u63DB\u6562\u67D1\u6853\u68FA\u6B3E\u6B53\u6C57\u6F22\u6F97\u6F45\u74B0\u7518\u76E3\u770B\u7AFF\u7BA1\u7C21\u7DE9\u7F36\u7FF0\u809D\u8266\u839E\u89B3\u8ACC\u8CAB\u9084\u9451\u9593\u9591\u95A2\u9665\u97D3\u9928\u8218\u4E38\u542B\u5CB8\u5DCC\u73A9\u764C\u773C\u5CA9\u7FEB\u8D0B\u96C1\u9811\u9854\u9858\u4F01\u4F0E\u5371\u559C\u5668\u57FA\u5947\u5B09\u5BC4\u5C90\u5E0C\u5E7E\u5FCC\u63EE\u673A\u65D7\u65E2\u671F\u68CB\u68C4"],
      [35648, "\u6A5F\u5E30\u6BC5\u6C17\u6C7D\u757F\u7948\u5B63\u7A00\u7D00\u5FBD\u898F\u8A18\u8CB4\u8D77\u8ECC\u8F1D\u98E2\u9A0E\u9B3C\u4E80\u507D\u5100\u5993\u5B9C\u622F\u6280\u64EC\u6B3A\u72A0\u7591\u7947\u7FA9\u87FB\u8ABC\u8B70\u63AC\u83CA\u97A0\u5409\u5403\u55AB\u6854\u6A58\u8A70\u7827\u6775\u9ECD\u5374\u5BA2\u811A\u8650\u9006\u4E18\u4E45\u4EC7\u4F11\u53CA\u5438\u5BAE\u5F13\u6025\u6551"],
      [35712, "\u673D\u6C42\u6C72\u6CE3\u7078\u7403\u7A76\u7AAE\u7B08\u7D1A\u7CFE\u7D66\u65E7\u725B\u53BB\u5C45\u5DE8\u62D2\u62E0\u6319\u6E20\u865A\u8A31\u8DDD\u92F8\u6F01\u79A6\u9B5A\u4EA8\u4EAB\u4EAC\u4F9B\u4FA0\u50D1\u5147\u7AF6\u5171\u51F6\u5354\u5321\u537F\u53EB\u55AC\u5883\u5CE1\u5F37\u5F4A\u602F\u6050\u606D\u631F\u6559\u6A4B\u6CC1\u72C2\u72ED\u77EF\u80F8\u8105\u8208\u854E\u90F7\u93E1\u97FF\u9957\u9A5A\u4EF0\u51DD\u5C2D\u6681\u696D\u5C40\u66F2\u6975\u7389\u6850\u7C81\u50C5\u52E4\u5747\u5DFE\u9326\u65A4\u6B23\u6B3D\u7434\u7981\u79BD\u7B4B\u7DCA\u82B9\u83CC\u887F\u895F\u8B39\u8FD1\u91D1\u541F\u9280\u4E5D\u5036\u53E5\u533A\u72D7\u7396\u77E9\u82E6\u8EAF\u99C6\u99C8\u99D2\u5177\u611A\u865E\u55B0\u7A7A\u5076\u5BD3\u9047\u9685\u4E32\u6ADB\u91E7\u5C51\u5C48"],
      [35904, "\u6398\u7A9F\u6C93\u9774\u8F61\u7AAA\u718A\u9688\u7C82\u6817\u7E70\u6851\u936C\u52F2\u541B\u85AB\u8A13\u7FA4\u8ECD\u90E1\u5366\u8888\u7941\u4FC2\u50BE\u5211\u5144\u5553\u572D\u73EA\u578B\u5951\u5F62\u5F84\u6075\u6176\u6167\u61A9\u63B2\u643A\u656C\u666F\u6842\u6E13\u7566\u7A3D\u7CFB\u7D4C\u7D99\u7E4B\u7F6B\u830E\u834A\u86CD\u8A08\u8A63\u8B66\u8EFD\u981A\u9D8F\u82B8\u8FCE\u9BE8"],
      [35968, "\u5287\u621F\u6483\u6FC0\u9699\u6841\u5091\u6B20\u6C7A\u6F54\u7A74\u7D50\u8840\u8A23\u6708\u4EF6\u5039\u5026\u5065\u517C\u5238\u5263\u55A7\u570F\u5805\u5ACC\u5EFA\u61B2\u61F8\u62F3\u6372\u691C\u6A29\u727D\u72AC\u732E\u7814\u786F\u7D79\u770C\u80A9\u898B\u8B19\u8CE2\u8ED2\u9063\u9375\u967A\u9855\u9A13\u9E78\u5143\u539F\u53B3\u5E7B\u5F26\u6E1B\u6E90\u7384\u73FE\u7D43\u8237\u8A00\u8AFA\u9650\u4E4E\u500B\u53E4\u547C\u56FA\u59D1\u5B64\u5DF1\u5EAB\u5F27\u6238\u6545\u67AF\u6E56\u72D0\u7CCA\u88B4\u80A1\u80E1\u83F0\u864E\u8A87\u8DE8\u9237\u96C7\u9867\u9F13\u4E94\u4E92\u4F0D\u5348\u5449\u543E\u5A2F\u5F8C\u5FA1\u609F\u68A7\u6A8E\u745A\u7881\u8A9E\u8AA4\u8B77\u9190\u4E5E\u9BC9\u4EA4\u4F7C\u4FAF\u5019\u5016\u5149\u516C\u529F\u52B9\u52FE\u539A\u53E3\u5411"],
      [36160, "\u540E\u5589\u5751\u57A2\u597D\u5B54\u5B5D\u5B8F\u5DE5\u5DE7\u5DF7\u5E78\u5E83\u5E9A\u5EB7\u5F18\u6052\u614C\u6297\u62D8\u63A7\u653B\u6602\u6643\u66F4\u676D\u6821\u6897\u69CB\u6C5F\u6D2A\u6D69\u6E2F\u6E9D\u7532\u7687\u786C\u7A3F\u7CE0\u7D05\u7D18\u7D5E\u7DB1\u8015\u8003\u80AF\u80B1\u8154\u818F\u822A\u8352\u884C\u8861\u8B1B\u8CA2\u8CFC\u90CA\u9175\u9271\u783F\u92FC\u95A4\u964D"],
      [36224, "\u9805\u9999\u9AD8\u9D3B\u525B\u52AB\u53F7\u5408\u58D5\u62F7\u6FE0\u8C6A\u8F5F\u9EB9\u514B\u523B\u544A\u56FD\u7A40\u9177\u9D60\u9ED2\u7344\u6F09\u8170\u7511\u5FFD\u60DA\u9AA8\u72DB\u8FBC\u6B64\u9803\u4ECA\u56F0\u5764\u58BE\u5A5A\u6068\u61C7\u660F\u6606\u6839\u68B1\u6DF7\u75D5\u7D3A\u826E\u9B42\u4E9B\u4F50\u53C9\u5506\u5D6F\u5DE6\u5DEE\u67FB\u6C99\u7473\u7802\u8A50\u9396\u88DF\u5750\u5EA7\u632B\u50B5\u50AC\u518D\u6700\u54C9\u585E\u59BB\u5BB0\u5F69\u624D\u63A1\u683D\u6B73\u6E08\u707D\u91C7\u7280\u7815\u7826\u796D\u658E\u7D30\u83DC\u88C1\u8F09\u969B\u5264\u5728\u6750\u7F6A\u8CA1\u51B4\u5742\u962A\u583A\u698A\u80B4\u54B2\u5D0E\u57FC\u7895\u9DFA\u4F5C\u524A\u548B\u643E\u6628\u6714\u67F5\u7A84\u7B56\u7D22\u932F\u685C\u9BAD\u7B39\u5319\u518A\u5237"],
      [36416, "\u5BDF\u62F6\u64AE\u64E6\u672D\u6BBA\u85A9\u96D1\u7690\u9BD6\u634C\u9306\u9BAB\u76BF\u6652\u4E09\u5098\u53C2\u5C71\u60E8\u6492\u6563\u685F\u71E6\u73CA\u7523\u7B97\u7E82\u8695\u8B83\u8CDB\u9178\u9910\u65AC\u66AB\u6B8B\u4ED5\u4ED4\u4F3A\u4F7F\u523A\u53F8\u53F2\u55E3\u56DB\u58EB\u59CB\u59C9\u59FF\u5B50\u5C4D\u5E02\u5E2B\u5FD7\u601D\u6307\u652F\u5B5C\u65AF\u65BD\u65E8\u679D\u6B62"],
      [36480, "\u6B7B\u6C0F\u7345\u7949\u79C1\u7CF8\u7D19\u7D2B\u80A2\u8102\u81F3\u8996\u8A5E\u8A69\u8A66\u8A8C\u8AEE\u8CC7\u8CDC\u96CC\u98FC\u6B6F\u4E8B\u4F3C\u4F8D\u5150\u5B57\u5BFA\u6148\u6301\u6642\u6B21\u6ECB\u6CBB\u723E\u74BD\u75D4\u78C1\u793A\u800C\u8033\u81EA\u8494\u8F9E\u6C50\u9E7F\u5F0F\u8B58\u9D2B\u7AFA\u8EF8\u5B8D\u96EB\u4E03\u53F1\u57F7\u5931\u5AC9\u5BA4\u6089\u6E7F\u6F06\u75BE\u8CEA\u5B9F\u8500\u7BE0\u5072\u67F4\u829D\u5C61\u854A\u7E1E\u820E\u5199\u5C04\u6368\u8D66\u659C\u716E\u793E\u7D17\u8005\u8B1D\u8ECA\u906E\u86C7\u90AA\u501F\u52FA\u5C3A\u6753\u707C\u7235\u914C\u91C8\u932B\u82E5\u5BC2\u5F31\u60F9\u4E3B\u53D6\u5B88\u624B\u6731\u6B8A\u72E9\u73E0\u7A2E\u816B\u8DA3\u9152\u9996\u5112\u53D7\u546A\u5BFF\u6388\u6A39\u7DAC\u9700\u56DA\u53CE\u5468"],
      [36672, "\u5B97\u5C31\u5DDE\u4FEE\u6101\u62FE\u6D32\u79C0\u79CB\u7D42\u7E4D\u7FD2\u81ED\u821F\u8490\u8846\u8972\u8B90\u8E74\u8F2F\u9031\u914B\u916C\u96C6\u919C\u4EC0\u4F4F\u5145\u5341\u5F93\u620E\u67D4\u6C41\u6E0B\u7363\u7E26\u91CD\u9283\u53D4\u5919\u5BBF\u6DD1\u795D\u7E2E\u7C9B\u587E\u719F\u51FA\u8853\u8FF0\u4FCA\u5CFB\u6625\u77AC\u7AE3\u821C\u99FF\u51C6\u5FAA\u65EC\u696F\u6B89\u6DF3"],
      [36736, "\u6E96\u6F64\u76FE\u7D14\u5DE1\u9075\u9187\u9806\u51E6\u521D\u6240\u6691\u66D9\u6E1A\u5EB6\u7DD2\u7F72\u66F8\u85AF\u85F7\u8AF8\u52A9\u53D9\u5973\u5E8F\u5F90\u6055\u92E4\u9664\u50B7\u511F\u52DD\u5320\u5347\u53EC\u54E8\u5546\u5531\u5617\u5968\u59BE\u5A3C\u5BB5\u5C06\u5C0F\u5C11\u5C1A\u5E84\u5E8A\u5EE0\u5F70\u627F\u6284\u62DB\u638C\u6377\u6607\u660C\u662D\u6676\u677E\u68A2\u6A1F\u6A35\u6CBC\u6D88\u6E09\u6E58\u713C\u7126\u7167\u75C7\u7701\u785D\u7901\u7965\u79F0\u7AE0\u7B11\u7CA7\u7D39\u8096\u83D6\u848B\u8549\u885D\u88F3\u8A1F\u8A3C\u8A54\u8A73\u8C61\u8CDE\u91A4\u9266\u937E\u9418\u969C\u9798\u4E0A\u4E08\u4E1E\u4E57\u5197\u5270\u57CE\u5834\u58CC\u5B22\u5E38\u60C5\u64FE\u6761\u6756\u6D44\u72B6\u7573\u7A63\u84B8\u8B72\u91B8\u9320\u5631\u57F4\u98FE"],
      [36928, "\u62ED\u690D\u6B96\u71ED\u7E54\u8077\u8272\u89E6\u98DF\u8755\u8FB1\u5C3B\u4F38\u4FE1\u4FB5\u5507\u5A20\u5BDD\u5BE9\u5FC3\u614E\u632F\u65B0\u664B\u68EE\u699B\u6D78\u6DF1\u7533\u75B9\u771F\u795E\u79E6\u7D33\u81E3\u82AF\u85AA\u89AA\u8A3A\u8EAB\u8F9B\u9032\u91DD\u9707\u4EBA\u4EC1\u5203\u5875\u58EC\u5C0B\u751A\u5C3D\u814E\u8A0A\u8FC5\u9663\u976D\u7B25\u8ACF\u9808\u9162\u56F3\u53A8"],
      [36992, "\u9017\u5439\u5782\u5E25\u63A8\u6C34\u708A\u7761\u7C8B\u7FE0\u8870\u9042\u9154\u9310\u9318\u968F\u745E\u9AC4\u5D07\u5D69\u6570\u67A2\u8DA8\u96DB\u636E\u6749\u6919\u83C5\u9817\u96C0\u88FE\u6F84\u647A\u5BF8\u4E16\u702C\u755D\u662F\u51C4\u5236\u52E2\u59D3\u5F81\u6027\u6210\u653F\u6574\u661F\u6674\u68F2\u6816\u6B63\u6E05\u7272\u751F\u76DB\u7CBE\u8056\u58F0\u88FD\u897F\u8AA0\u8A93\u8ACB\u901D\u9192\u9752\u9759\u6589\u7A0E\u8106\u96BB\u5E2D\u60DC\u621A\u65A5\u6614\u6790\u77F3\u7A4D\u7C4D\u7E3E\u810A\u8CAC\u8D64\u8DE1\u8E5F\u78A9\u5207\u62D9\u63A5\u6442\u6298\u8A2D\u7A83\u7BC0\u8AAC\u96EA\u7D76\u820C\u8749\u4ED9\u5148\u5343\u5360\u5BA3\u5C02\u5C16\u5DDD\u6226\u6247\u64B0\u6813\u6834\u6CC9\u6D45\u6D17\u67D3\u6F5C\u714E\u717D\u65CB\u7A7F\u7BAD\u7DDA"],
      [37184, "\u7E4A\u7FA8\u817A\u821B\u8239\u85A6\u8A6E\u8CCE\u8DF5\u9078\u9077\u92AD\u9291\u9583\u9BAE\u524D\u5584\u6F38\u7136\u5168\u7985\u7E55\u81B3\u7CCE\u564C\u5851\u5CA8\u63AA\u66FE\u66FD\u695A\u72D9\u758F\u758E\u790E\u7956\u79DF\u7C97\u7D20\u7D44\u8607\u8A34\u963B\u9061\u9F20\u50E7\u5275\u53CC\u53E2\u5009\u55AA\u58EE\u594F\u723D\u5B8B\u5C64\u531D\u60E3\u60F3\u635C\u6383\u633F\u63BB"],
      [37248, "\u64CD\u65E9\u66F9\u5DE3\u69CD\u69FD\u6F15\u71E5\u4E89\u75E9\u76F8\u7A93\u7CDF\u7DCF\u7D9C\u8061\u8349\u8358\u846C\u84BC\u85FB\u88C5\u8D70\u9001\u906D\u9397\u971C\u9A12\u50CF\u5897\u618E\u81D3\u8535\u8D08\u9020\u4FC3\u5074\u5247\u5373\u606F\u6349\u675F\u6E2C\u8DB3\u901F\u4FD7\u5C5E\u8CCA\u65CF\u7D9A\u5352\u8896\u5176\u63C3\u5B58\u5B6B\u5C0A\u640D\u6751\u905C\u4ED6\u591A\u592A\u6C70\u8A51\u553E\u5815\u59A5\u60F0\u6253\u67C1\u8235\u6955\u9640\u99C4\u9A28\u4F53\u5806\u5BFE\u8010\u5CB1\u5E2F\u5F85\u6020\u614B\u6234\u66FF\u6CF0\u6EDE\u80CE\u817F\u82D4\u888B\u8CB8\u9000\u902E\u968A\u9EDB\u9BDB\u4EE3\u53F0\u5927\u7B2C\u918D\u984C\u9DF9\u6EDD\u7027\u5353\u5544\u5B85\u6258\u629E\u62D3\u6CA2\u6FEF\u7422\u8A17\u9438\u6FC1\u8AFE\u8338\u51E7\u86F8\u53EA"],
      [37440, "\u53E9\u4F46\u9054\u8FB0\u596A\u8131\u5DFD\u7AEA\u8FBF\u68DA\u8C37\u72F8\u9C48\u6A3D\u8AB0\u4E39\u5358\u5606\u5766\u62C5\u63A2\u65E6\u6B4E\u6DE1\u6E5B\u70AD\u77ED\u7AEF\u7BAA\u7DBB\u803D\u80C6\u86CB\u8A95\u935B\u56E3\u58C7\u5F3E\u65AD\u6696\u6A80\u6BB5\u7537\u8AC7\u5024\u77E5\u5730\u5F1B\u6065\u667A\u6C60\u75F4\u7A1A\u7F6E\u81F4\u8718\u9045\u99B3\u7BC9\u755C\u7AF9\u7B51\u84C4"],
      [37504, "\u9010\u79E9\u7A92\u8336\u5AE1\u7740\u4E2D\u4EF2\u5B99\u5FE0\u62BD\u663C\u67F1\u6CE8\u866B\u8877\u8A3B\u914E\u92F3\u99D0\u6A17\u7026\u732A\u82E7\u8457\u8CAF\u4E01\u5146\u51CB\u558B\u5BF5\u5E16\u5E33\u5E81\u5F14\u5F35\u5F6B\u5FB4\u61F2\u6311\u66A2\u671D\u6F6E\u7252\u753A\u773A\u8074\u8139\u8178\u8776\u8ABF\u8ADC\u8D85\u8DF3\u929A\u9577\u9802\u9CE5\u52C5\u6357\u76F4\u6715\u6C88\u73CD\u8CC3\u93AE\u9673\u6D25\u589C\u690E\u69CC\u8FFD\u939A\u75DB\u901A\u585A\u6802\u63B4\u69FB\u4F43\u6F2C\u67D8\u8FBB\u8526\u7DB4\u9354\u693F\u6F70\u576A\u58F7\u5B2C\u7D2C\u722A\u540A\u91E3\u9DB4\u4EAD\u4F4E\u505C\u5075\u5243\u8C9E\u5448\u5824\u5B9A\u5E1D\u5E95\u5EAD\u5EF7\u5F1F\u608C\u62B5\u633A\u63D0\u68AF\u6C40\u7887\u798E\u7A0B\u7DE0\u8247\u8A02\u8AE6\u8E44\u9013"],
      [37696, "\u90B8\u912D\u91D8\u9F0E\u6CE5\u6458\u64E2\u6575\u6EF4\u7684\u7B1B\u9069\u93D1\u6EBA\u54F2\u5FB9\u64A4\u8F4D\u8FED\u9244\u5178\u586B\u5929\u5C55\u5E97\u6DFB\u7E8F\u751C\u8CBC\u8EE2\u985B\u70B9\u4F1D\u6BBF\u6FB1\u7530\u96FB\u514E\u5410\u5835\u5857\u59AC\u5C60\u5F92\u6597\u675C\u6E21\u767B\u83DF\u8CED\u9014\u90FD\u934D\u7825\u783A\u52AA\u5EA6\u571F\u5974\u6012\u5012\u515A\u51AC"],
      [37760, "\u51CD\u5200\u5510\u5854\u5858\u5957\u5B95\u5CF6\u5D8B\u60BC\u6295\u642D\u6771\u6843\u68BC\u68DF\u76D7\u6DD8\u6E6F\u6D9B\u706F\u71C8\u5F53\u75D8\u7977\u7B49\u7B54\u7B52\u7CD6\u7D71\u5230\u8463\u8569\u85E4\u8A0E\u8B04\u8C46\u8E0F\u9003\u900F\u9419\u9676\u982D\u9A30\u95D8\u50CD\u52D5\u540C\u5802\u5C0E\u61A7\u649E\u6D1E\u77B3\u7AE5\u80F4\u8404\u9053\u9285\u5CE0\u9D07\u533F\u5F97\u5FB3\u6D9C\u7279\u7763\u79BF\u7BE4\u6BD2\u72EC\u8AAD\u6803\u6A61\u51F8\u7A81\u6934\u5C4A\u9CF6\u82EB\u5BC5\u9149\u701E\u5678\u5C6F\u60C7\u6566\u6C8C\u8C5A\u9041\u9813\u5451\u66C7\u920D\u5948\u90A3\u5185\u4E4D\u51EA\u8599\u8B0E\u7058\u637A\u934B\u6962\u99B4\u7E04\u7577\u5357\u6960\u8EDF\u96E3\u6C5D\u4E8C\u5C3C\u5F10\u8FE9\u5302\u8CD1\u8089\u8679\u5EFF\u65E5\u4E73\u5165"],
      [37952, "\u5982\u5C3F\u97EE\u4EFB\u598A\u5FCD\u8A8D\u6FE1\u79B0\u7962\u5BE7\u8471\u732B\u71B1\u5E74\u5FF5\u637B\u649A\u71C3\u7C98\u4E43\u5EFC\u4E4B\u57DC\u56A2\u60A9\u6FC3\u7D0D\u80FD\u8133\u81BF\u8FB2\u8997\u86A4\u5DF4\u628A\u64AD\u8987\u6777\u6CE2\u6D3E\u7436\u7834\u5A46\u7F75\u82AD\u99AC\u4FF3\u5EC3\u62DD\u6392\u6557\u676F\u76C3\u724C\u80CC\u80BA\u8F29\u914D\u500D\u57F9\u5A92\u6885"],
      [38016, "\u6973\u7164\u72FD\u8CB7\u58F2\u8CE0\u966A\u9019\u877F\u79E4\u77E7\u8429\u4F2F\u5265\u535A\u62CD\u67CF\u6CCA\u767D\u7B94\u7C95\u8236\u8584\u8FEB\u66DD\u6F20\u7206\u7E1B\u83AB\u99C1\u9EA6\u51FD\u7BB1\u7872\u7BB8\u8087\u7B48\u6AE8\u5E61\u808C\u7551\u7560\u516B\u9262\u6E8C\u767A\u9197\u9AEA\u4F10\u7F70\u629C\u7B4F\u95A5\u9CE9\u567A\u5859\u86E4\u96BC\u4F34\u5224\u534A\u53CD\u53DB\u5E06\u642C\u6591\u677F\u6C3E\u6C4E\u7248\u72AF\u73ED\u7554\u7E41\u822C\u85E9\u8CA9\u7BC4\u91C6\u7169\u9812\u98EF\u633D\u6669\u756A\u76E4\u78D0\u8543\u86EE\u532A\u5351\u5426\u5983\u5E87\u5F7C\u60B2\u6249\u6279\u62AB\u6590\u6BD4\u6CCC\u75B2\u76AE\u7891\u79D8\u7DCB\u7F77\u80A5\u88AB\u8AB9\u8CBB\u907F\u975E\u98DB\u6A0B\u7C38\u5099\u5C3E\u5FAE\u6787\u6BD8\u7435\u7709\u7F8E"],
      [38208, "\u9F3B\u67CA\u7A17\u5339\u758B\u9AED\u5F66\u819D\u83F1\u8098\u5F3C\u5FC5\u7562\u7B46\u903C\u6867\u59EB\u5A9B\u7D10\u767E\u8B2C\u4FF5\u5F6A\u6A19\u6C37\u6F02\u74E2\u7968\u8868\u8A55\u8C79\u5EDF\u63CF\u75C5\u79D2\u82D7\u9328\u92F2\u849C\u86ED\u9C2D\u54C1\u5F6C\u658C\u6D5C\u7015\u8CA7\u8CD3\u983B\u654F\u74F6\u4E0D\u4ED8\u57E0\u592B\u5A66\u5BCC\u51A8\u5E03\u5E9C\u6016\u6276\u6577"],
      [38272, "\u65A7\u666E\u6D6E\u7236\u7B26\u8150\u819A\u8299\u8B5C\u8CA0\u8CE6\u8D74\u961C\u9644\u4FAE\u64AB\u6B66\u821E\u8461\u856A\u90E8\u5C01\u6953\u98A8\u847A\u8557\u4F0F\u526F\u5FA9\u5E45\u670D\u798F\u8179\u8907\u8986\u6DF5\u5F17\u6255\u6CB8\u4ECF\u7269\u9B92\u5206\u543B\u5674\u58B3\u61A4\u626E\u711A\u596E\u7C89\u7CDE\u7D1B\u96F0\u6587\u805E\u4E19\u4F75\u5175\u5840\u5E63\u5E73\u5F0A\u67C4\u4E26\u853D\u9589\u965B\u7C73\u9801\u50FB\u58C1\u7656\u78A7\u5225\u77A5\u8511\u7B86\u504F\u5909\u7247\u7BC7\u7DE8\u8FBA\u8FD4\u904D\u4FBF\u52C9\u5A29\u5F01\u97AD\u4FDD\u8217\u92EA\u5703\u6355\u6B69\u752B\u88DC\u8F14\u7A42\u52DF\u5893\u6155\u620A\u66AE\u6BCD\u7C3F\u83E9\u5023\u4FF8\u5305\u5446\u5831\u5949\u5B9D\u5CF0\u5CEF\u5D29\u5E96\u62B1\u6367\u653E\u65B9\u670B"],
      [38464, "\u6CD5\u6CE1\u70F9\u7832\u7E2B\u80DE\u82B3\u840C\u84EC\u8702\u8912\u8A2A\u8C4A\u90A6\u92D2\u98FD\u9CF3\u9D6C\u4E4F\u4EA1\u508D\u5256\u574A\u59A8\u5E3D\u5FD8\u5FD9\u623F\u66B4\u671B\u67D0\u68D2\u5192\u7D21\u80AA\u81A8\u8B00\u8C8C\u8CBF\u927E\u9632\u5420\u982C\u5317\u50D5\u535C\u58A8\u64B2\u6734\u7267\u7766\u7A46\u91E6\u52C3\u6CA1\u6B86\u5800\u5E4C\u5954\u672C\u7FFB\u51E1\u76C6"],
      [38528, "\u6469\u78E8\u9B54\u9EBB\u57CB\u59B9\u6627\u679A\u6BCE\u54E9\u69D9\u5E55\u819C\u6795\u9BAA\u67FE\u9C52\u685D\u4EA6\u4FE3\u53C8\u62B9\u672B\u6CAB\u8FC4\u4FAD\u7E6D\u9EBF\u4E07\u6162\u6E80\u6F2B\u8513\u5473\u672A\u9B45\u5DF3\u7B95\u5CAC\u5BC6\u871C\u6E4A\u84D1\u7A14\u8108\u5999\u7C8D\u6C11\u7720\u52D9\u5922\u7121\u725F\u77DB\u9727\u9D61\u690B\u5A7F\u5A18\u51A5\u540D\u547D\u660E\u76DF\u8FF7\u9298\u9CF4\u59EA\u725D\u6EC5\u514D\u68C9\u7DBF\u7DEC\u9762\u9EBA\u6478\u6A21\u8302\u5984\u5B5F\u6BDB\u731B\u76F2\u7DB2\u8017\u8499\u5132\u6728\u9ED9\u76EE\u6762\u52FF\u9905\u5C24\u623B\u7C7E\u8CB0\u554F\u60B6\u7D0B\u9580\u5301\u4E5F\u51B6\u591C\u723A\u8036\u91CE\u5F25\u77E2\u5384\u5F79\u7D04\u85AC\u8A33\u8E8D\u9756\u67F3\u85AE\u9453\u6109\u6108\u6CB9\u7652"],
      [38720, "\u8AED\u8F38\u552F\u4F51\u512A\u52C7\u53CB\u5BA5\u5E7D\u60A0\u6182\u63D6\u6709\u67DA\u6E67\u6D8C\u7336\u7337\u7531\u7950\u88D5\u8A98\u904A\u9091\u90F5\u96C4\u878D\u5915\u4E88\u4F59\u4E0E\u8A89\u8F3F\u9810\u50AD\u5E7C\u5996\u5BB9\u5EB8\u63DA\u63FA\u64C1\u66DC\u694A\u69D8\u6D0B\u6EB6\u7194\u7528\u7AAF\u7F8A\u8000\u8449\u84C9\u8981\u8B21\u8E0A\u9065\u967D\u990A\u617E\u6291\u6B32"],
      [38784, "\u6C83\u6D74\u7FCC\u7FFC\u6DC0\u7F85\u87BA\u88F8\u6765\u83B1\u983C\u96F7\u6D1B\u7D61\u843D\u916A\u4E71\u5375\u5D50\u6B04\u6FEB\u85CD\u862D\u89A7\u5229\u540F\u5C65\u674E\u68A8\u7406\u7483\u75E2\u88CF\u88E1\u91CC\u96E2\u9678\u5F8B\u7387\u7ACB\u844E\u63A0\u7565\u5289\u6D41\u6E9C\u7409\u7559\u786B\u7C92\u9686\u7ADC\u9F8D\u4FB6\u616E\u65C5\u865C\u4E86\u4EAE\u50DA\u4E21\u51CC\u5BEE\u6599\u6881\u6DBC\u731F\u7642\u77AD\u7A1C\u7CE7\u826F\u8AD2\u907C\u91CF\u9675\u9818\u529B\u7DD1\u502B\u5398\u6797\u6DCB\u71D0\u7433\u81E8\u8F2A\u96A3\u9C57\u9E9F\u7460\u5841\u6D99\u7D2F\u985E\u4EE4\u4F36\u4F8B\u51B7\u52B1\u5DBA\u601C\u73B2\u793C\u82D3\u9234\u96B7\u96F6\u970A\u9E97\u9F62\u66A6\u6B74\u5217\u52A3\u70C8\u88C2\u5EC9\u604B\u6190\u6F23\u7149\u7C3E\u7DF4\u806F"],
      [38976, "\u84EE\u9023\u932C\u5442\u9B6F\u6AD3\u7089\u8CC2\u8DEF\u9732\u52B4\u5A41\u5ECA\u5F04\u6717\u697C\u6994\u6D6A\u6F0F\u7262\u72FC\u7BED\u8001\u807E\u874B\u90CE\u516D\u9E93\u7984\u808B\u9332\u8AD6\u502D\u548C\u8A71\u6B6A\u8CC4\u8107\u60D1\u67A0\u9DF2\u4E99\u4E98\u9C10\u8A6B\u85C1\u8568\u6900\u6E7E\u7897\u8155"],
      [39071, "\u5F0C\u4E10\u4E15\u4E2A\u4E31\u4E36\u4E3C\u4E3F\u4E42\u4E56\u4E58\u4E82\u4E85\u8C6B\u4E8A\u8212\u5F0D\u4E8E\u4E9E\u4E9F\u4EA0\u4EA2\u4EB0\u4EB3\u4EB6\u4ECE\u4ECD\u4EC4\u4EC6\u4EC2\u4ED7\u4EDE\u4EED\u4EDF\u4EF7\u4F09\u4F5A\u4F30\u4F5B\u4F5D\u4F57\u4F47\u4F76\u4F88\u4F8F\u4F98\u4F7B\u4F69\u4F70\u4F91\u4F6F\u4F86\u4F96\u5118\u4FD4\u4FDF\u4FCE\u4FD8\u4FDB\u4FD1\u4FDA\u4FD0\u4FE4\u4FE5\u501A\u5028\u5014\u502A\u5025\u5005\u4F1C\u4FF6\u5021\u5029\u502C\u4FFE\u4FEF\u5011\u5006\u5043\u5047\u6703\u5055\u5050\u5048\u505A\u5056\u506C\u5078\u5080\u509A\u5085\u50B4\u50B2"],
      [39232, "\u50C9\u50CA\u50B3\u50C2\u50D6\u50DE\u50E5\u50ED\u50E3\u50EE\u50F9\u50F5\u5109\u5101\u5102\u5116\u5115\u5114\u511A\u5121\u513A\u5137\u513C\u513B\u513F\u5140\u5152\u514C\u5154\u5162\u7AF8\u5169\u516A\u516E\u5180\u5182\u56D8\u518C\u5189\u518F\u5191\u5193\u5195\u5196\u51A4\u51A6\u51A2\u51A9\u51AA\u51AB\u51B3\u51B1\u51B2\u51B0\u51B5\u51BD\u51C5\u51C9\u51DB\u51E0\u8655\u51E9\u51ED"],
      [39296, "\u51F0\u51F5\u51FE\u5204\u520B\u5214\u520E\u5227\u522A\u522E\u5233\u5239\u524F\u5244\u524B\u524C\u525E\u5254\u526A\u5274\u5269\u5273\u527F\u527D\u528D\u5294\u5292\u5271\u5288\u5291\u8FA8\u8FA7\u52AC\u52AD\u52BC\u52B5\u52C1\u52CD\u52D7\u52DE\u52E3\u52E6\u98ED\u52E0\u52F3\u52F5\u52F8\u52F9\u5306\u5308\u7538\u530D\u5310\u530F\u5315\u531A\u5323\u532F\u5331\u5333\u5338\u5340\u5346\u5345\u4E17\u5349\u534D\u51D6\u535E\u5369\u536E\u5918\u537B\u5377\u5382\u5396\u53A0\u53A6\u53A5\u53AE\u53B0\u53B6\u53C3\u7C12\u96D9\u53DF\u66FC\u71EE\u53EE\u53E8\u53ED\u53FA\u5401\u543D\u5440\u542C\u542D\u543C\u542E\u5436\u5429\u541D\u544E\u548F\u5475\u548E\u545F\u5471\u5477\u5470\u5492\u547B\u5480\u5476\u5484\u5490\u5486\u54C7\u54A2\u54B8\u54A5\u54AC\u54C4\u54C8\u54A8"],
      [39488, "\u54AB\u54C2\u54A4\u54BE\u54BC\u54D8\u54E5\u54E6\u550F\u5514\u54FD\u54EE\u54ED\u54FA\u54E2\u5539\u5540\u5563\u554C\u552E\u555C\u5545\u5556\u5557\u5538\u5533\u555D\u5599\u5580\u54AF\u558A\u559F\u557B\u557E\u5598\u559E\u55AE\u557C\u5583\u55A9\u5587\u55A8\u55DA\u55C5\u55DF\u55C4\u55DC\u55E4\u55D4\u5614\u55F7\u5616\u55FE\u55FD\u561B\u55F9\u564E\u5650\u71DF\u5634\u5636\u5632\u5638"],
      [39552, "\u566B\u5664\u562F\u566C\u566A\u5686\u5680\u568A\u56A0\u5694\u568F\u56A5\u56AE\u56B6\u56B4\u56C2\u56BC\u56C1\u56C3\u56C0\u56C8\u56CE\u56D1\u56D3\u56D7\u56EE\u56F9\u5700\u56FF\u5704\u5709\u5708\u570B\u570D\u5713\u5718\u5716\u55C7\u571C\u5726\u5737\u5738\u574E\u573B\u5740\u574F\u5769\u57C0\u5788\u5761\u577F\u5789\u5793\u57A0\u57B3\u57A4\u57AA\u57B0\u57C3\u57C6\u57D4\u57D2\u57D3\u580A\u57D6\u57E3\u580B\u5819\u581D\u5872\u5821\u5862\u584B\u5870\u6BC0\u5852\u583D\u5879\u5885\u58B9\u589F\u58AB\u58BA\u58DE\u58BB\u58B8\u58AE\u58C5\u58D3\u58D1\u58D7\u58D9\u58D8\u58E5\u58DC\u58E4\u58DF\u58EF\u58FA\u58F9\u58FB\u58FC\u58FD\u5902\u590A\u5910\u591B\u68A6\u5925\u592C\u592D\u5932\u5938\u593E\u7AD2\u5955\u5950\u594E\u595A\u5958\u5962\u5960\u5967\u596C\u5969"],
      [39744, "\u5978\u5981\u599D\u4F5E\u4FAB\u59A3\u59B2\u59C6\u59E8\u59DC\u598D\u59D9\u59DA\u5A25\u5A1F\u5A11\u5A1C\u5A09\u5A1A\u5A40\u5A6C\u5A49\u5A35\u5A36\u5A62\u5A6A\u5A9A\u5ABC\u5ABE\u5ACB\u5AC2\u5ABD\u5AE3\u5AD7\u5AE6\u5AE9\u5AD6\u5AFA\u5AFB\u5B0C\u5B0B\u5B16\u5B32\u5AD0\u5B2A\u5B36\u5B3E\u5B43\u5B45\u5B40\u5B51\u5B55\u5B5A\u5B5B\u5B65\u5B69\u5B70\u5B73\u5B75\u5B78\u6588\u5B7A\u5B80"],
      [39808, "\u5B83\u5BA6\u5BB8\u5BC3\u5BC7\u5BC9\u5BD4\u5BD0\u5BE4\u5BE6\u5BE2\u5BDE\u5BE5\u5BEB\u5BF0\u5BF6\u5BF3\u5C05\u5C07\u5C08\u5C0D\u5C13\u5C20\u5C22\u5C28\u5C38\u5C39\u5C41\u5C46\u5C4E\u5C53\u5C50\u5C4F\u5B71\u5C6C\u5C6E\u4E62\u5C76\u5C79\u5C8C\u5C91\u5C94\u599B\u5CAB\u5CBB\u5CB6\u5CBC\u5CB7\u5CC5\u5CBE\u5CC7\u5CD9\u5CE9\u5CFD\u5CFA\u5CED\u5D8C\u5CEA\u5D0B\u5D15\u5D17\u5D5C\u5D1F\u5D1B\u5D11\u5D14\u5D22\u5D1A\u5D19\u5D18\u5D4C\u5D52\u5D4E\u5D4B\u5D6C\u5D73\u5D76\u5D87\u5D84\u5D82\u5DA2\u5D9D\u5DAC\u5DAE\u5DBD\u5D90\u5DB7\u5DBC\u5DC9\u5DCD\u5DD3\u5DD2\u5DD6\u5DDB\u5DEB\u5DF2\u5DF5\u5E0B\u5E1A\u5E19\u5E11\u5E1B\u5E36\u5E37\u5E44\u5E43\u5E40\u5E4E\u5E57\u5E54\u5E5F\u5E62\u5E64\u5E47\u5E75\u5E76\u5E7A\u9EBC\u5E7F\u5EA0\u5EC1\u5EC2\u5EC8\u5ED0\u5ECF"],
      [4e4, "\u5ED6\u5EE3\u5EDD\u5EDA\u5EDB\u5EE2\u5EE1\u5EE8\u5EE9\u5EEC\u5EF1\u5EF3\u5EF0\u5EF4\u5EF8\u5EFE\u5F03\u5F09\u5F5D\u5F5C\u5F0B\u5F11\u5F16\u5F29\u5F2D\u5F38\u5F41\u5F48\u5F4C\u5F4E\u5F2F\u5F51\u5F56\u5F57\u5F59\u5F61\u5F6D\u5F73\u5F77\u5F83\u5F82\u5F7F\u5F8A\u5F88\u5F91\u5F87\u5F9E\u5F99\u5F98\u5FA0\u5FA8\u5FAD\u5FBC\u5FD6\u5FFB\u5FE4\u5FF8\u5FF1\u5FDD\u60B3\u5FFF\u6021\u6060"],
      [40064, "\u6019\u6010\u6029\u600E\u6031\u601B\u6015\u602B\u6026\u600F\u603A\u605A\u6041\u606A\u6077\u605F\u604A\u6046\u604D\u6063\u6043\u6064\u6042\u606C\u606B\u6059\u6081\u608D\u60E7\u6083\u609A\u6084\u609B\u6096\u6097\u6092\u60A7\u608B\u60E1\u60B8\u60E0\u60D3\u60B4\u5FF0\u60BD\u60C6\u60B5\u60D8\u614D\u6115\u6106\u60F6\u60F7\u6100\u60F4\u60FA\u6103\u6121\u60FB\u60F1\u610D\u610E\u6147\u613E\u6128\u6127\u614A\u613F\u613C\u612C\u6134\u613D\u6142\u6144\u6173\u6177\u6158\u6159\u615A\u616B\u6174\u616F\u6165\u6171\u615F\u615D\u6153\u6175\u6199\u6196\u6187\u61AC\u6194\u619A\u618A\u6191\u61AB\u61AE\u61CC\u61CA\u61C9\u61F7\u61C8\u61C3\u61C6\u61BA\u61CB\u7F79\u61CD\u61E6\u61E3\u61F6\u61FA\u61F4\u61FF\u61FD\u61FC\u61FE\u6200\u6208\u6209\u620D\u620C\u6214\u621B"],
      [40256, "\u621E\u6221\u622A\u622E\u6230\u6232\u6233\u6241\u624E\u625E\u6263\u625B\u6260\u6268\u627C\u6282\u6289\u627E\u6292\u6293\u6296\u62D4\u6283\u6294\u62D7\u62D1\u62BB\u62CF\u62FF\u62C6\u64D4\u62C8\u62DC\u62CC\u62CA\u62C2\u62C7\u629B\u62C9\u630C\u62EE\u62F1\u6327\u6302\u6308\u62EF\u62F5\u6350\u633E\u634D\u641C\u634F\u6396\u638E\u6380\u63AB\u6376\u63A3\u638F\u6389\u639F\u63B5\u636B"],
      [40320, "\u6369\u63BE\u63E9\u63C0\u63C6\u63E3\u63C9\u63D2\u63F6\u63C4\u6416\u6434\u6406\u6413\u6426\u6436\u651D\u6417\u6428\u640F\u6467\u646F\u6476\u644E\u652A\u6495\u6493\u64A5\u64A9\u6488\u64BC\u64DA\u64D2\u64C5\u64C7\u64BB\u64D8\u64C2\u64F1\u64E7\u8209\u64E0\u64E1\u62AC\u64E3\u64EF\u652C\u64F6\u64F4\u64F2\u64FA\u6500\u64FD\u6518\u651C\u6505\u6524\u6523\u652B\u6534\u6535\u6537\u6536\u6538\u754B\u6548\u6556\u6555\u654D\u6558\u655E\u655D\u6572\u6578\u6582\u6583\u8B8A\u659B\u659F\u65AB\u65B7\u65C3\u65C6\u65C1\u65C4\u65CC\u65D2\u65DB\u65D9\u65E0\u65E1\u65F1\u6772\u660A\u6603\u65FB\u6773\u6635\u6636\u6634\u661C\u664F\u6644\u6649\u6641\u665E\u665D\u6664\u6667\u6668\u665F\u6662\u6670\u6683\u6688\u668E\u6689\u6684\u6698\u669D\u66C1\u66B9\u66C9\u66BE\u66BC"],
      [40512, "\u66C4\u66B8\u66D6\u66DA\u66E0\u663F\u66E6\u66E9\u66F0\u66F5\u66F7\u670F\u6716\u671E\u6726\u6727\u9738\u672E\u673F\u6736\u6741\u6738\u6737\u6746\u675E\u6760\u6759\u6763\u6764\u6789\u6770\u67A9\u677C\u676A\u678C\u678B\u67A6\u67A1\u6785\u67B7\u67EF\u67B4\u67EC\u67B3\u67E9\u67B8\u67E4\u67DE\u67DD\u67E2\u67EE\u67B9\u67CE\u67C6\u67E7\u6A9C\u681E\u6846\u6829\u6840\u684D\u6832\u684E"],
      [40576, "\u68B3\u682B\u6859\u6863\u6877\u687F\u689F\u688F\u68AD\u6894\u689D\u689B\u6883\u6AAE\u68B9\u6874\u68B5\u68A0\u68BA\u690F\u688D\u687E\u6901\u68CA\u6908\u68D8\u6922\u6926\u68E1\u690C\u68CD\u68D4\u68E7\u68D5\u6936\u6912\u6904\u68D7\u68E3\u6925\u68F9\u68E0\u68EF\u6928\u692A\u691A\u6923\u6921\u68C6\u6979\u6977\u695C\u6978\u696B\u6954\u697E\u696E\u6939\u6974\u693D\u6959\u6930\u6961\u695E\u695D\u6981\u696A\u69B2\u69AE\u69D0\u69BF\u69C1\u69D3\u69BE\u69CE\u5BE8\u69CA\u69DD\u69BB\u69C3\u69A7\u6A2E\u6991\u69A0\u699C\u6995\u69B4\u69DE\u69E8\u6A02\u6A1B\u69FF\u6B0A\u69F9\u69F2\u69E7\u6A05\u69B1\u6A1E\u69ED\u6A14\u69EB\u6A0A\u6A12\u6AC1\u6A23\u6A13\u6A44\u6A0C\u6A72\u6A36\u6A78\u6A47\u6A62\u6A59\u6A66\u6A48\u6A38\u6A22\u6A90\u6A8D\u6AA0\u6A84\u6AA2\u6AA3"],
      [40768, "\u6A97\u8617\u6ABB\u6AC3\u6AC2\u6AB8\u6AB3\u6AAC\u6ADE\u6AD1\u6ADF\u6AAA\u6ADA\u6AEA\u6AFB\u6B05\u8616\u6AFA\u6B12\u6B16\u9B31\u6B1F\u6B38\u6B37\u76DC\u6B39\u98EE\u6B47\u6B43\u6B49\u6B50\u6B59\u6B54\u6B5B\u6B5F\u6B61\u6B78\u6B79\u6B7F\u6B80\u6B84\u6B83\u6B8D\u6B98\u6B95\u6B9E\u6BA4\u6BAA\u6BAB\u6BAF\u6BB2\u6BB1\u6BB3\u6BB7\u6BBC\u6BC6\u6BCB\u6BD3\u6BDF\u6BEC\u6BEB\u6BF3\u6BEF"],
      [40832, "\u9EBE\u6C08\u6C13\u6C14\u6C1B\u6C24\u6C23\u6C5E\u6C55\u6C62\u6C6A\u6C82\u6C8D\u6C9A\u6C81\u6C9B\u6C7E\u6C68\u6C73\u6C92\u6C90\u6CC4\u6CF1\u6CD3\u6CBD\u6CD7\u6CC5\u6CDD\u6CAE\u6CB1\u6CBE\u6CBA\u6CDB\u6CEF\u6CD9\u6CEA\u6D1F\u884D\u6D36\u6D2B\u6D3D\u6D38\u6D19\u6D35\u6D33\u6D12\u6D0C\u6D63\u6D93\u6D64\u6D5A\u6D79\u6D59\u6D8E\u6D95\u6FE4\u6D85\u6DF9\u6E15\u6E0A\u6DB5\u6DC7\u6DE6\u6DB8\u6DC6\u6DEC\u6DDE\u6DCC\u6DE8\u6DD2\u6DC5\u6DFA\u6DD9\u6DE4\u6DD5\u6DEA\u6DEE\u6E2D\u6E6E\u6E2E\u6E19\u6E72\u6E5F\u6E3E\u6E23\u6E6B\u6E2B\u6E76\u6E4D\u6E1F\u6E43\u6E3A\u6E4E\u6E24\u6EFF\u6E1D\u6E38\u6E82\u6EAA\u6E98\u6EC9\u6EB7\u6ED3\u6EBD\u6EAF\u6EC4\u6EB2\u6ED4\u6ED5\u6E8F\u6EA5\u6EC2\u6E9F\u6F41\u6F11\u704C\u6EEC\u6EF8\u6EFE\u6F3F\u6EF2\u6F31\u6EEF\u6F32\u6ECC"],
      [57408, "\u6F3E\u6F13\u6EF7\u6F86\u6F7A\u6F78\u6F81\u6F80\u6F6F\u6F5B\u6FF3\u6F6D\u6F82\u6F7C\u6F58\u6F8E\u6F91\u6FC2\u6F66\u6FB3\u6FA3\u6FA1\u6FA4\u6FB9\u6FC6\u6FAA\u6FDF\u6FD5\u6FEC\u6FD4\u6FD8\u6FF1\u6FEE\u6FDB\u7009\u700B\u6FFA\u7011\u7001\u700F\u6FFE\u701B\u701A\u6F74\u701D\u7018\u701F\u7030\u703E\u7032\u7051\u7063\u7099\u7092\u70AF\u70F1\u70AC\u70B8\u70B3\u70AE\u70DF\u70CB\u70DD"],
      [57472, "\u70D9\u7109\u70FD\u711C\u7119\u7165\u7155\u7188\u7166\u7162\u714C\u7156\u716C\u718F\u71FB\u7184\u7195\u71A8\u71AC\u71D7\u71B9\u71BE\u71D2\u71C9\u71D4\u71CE\u71E0\u71EC\u71E7\u71F5\u71FC\u71F9\u71FF\u720D\u7210\u721B\u7228\u722D\u722C\u7230\u7232\u723B\u723C\u723F\u7240\u7246\u724B\u7258\u7274\u727E\u7282\u7281\u7287\u7292\u7296\u72A2\u72A7\u72B9\u72B2\u72C3\u72C6\u72C4\u72CE\u72D2\u72E2\u72E0\u72E1\u72F9\u72F7\u500F\u7317\u730A\u731C\u7316\u731D\u7334\u732F\u7329\u7325\u733E\u734E\u734F\u9ED8\u7357\u736A\u7368\u7370\u7378\u7375\u737B\u737A\u73C8\u73B3\u73CE\u73BB\u73C0\u73E5\u73EE\u73DE\u74A2\u7405\u746F\u7425\u73F8\u7432\u743A\u7455\u743F\u745F\u7459\u7441\u745C\u7469\u7470\u7463\u746A\u7476\u747E\u748B\u749E\u74A7\u74CA\u74CF\u74D4\u73F1"],
      [57664, "\u74E0\u74E3\u74E7\u74E9\u74EE\u74F2\u74F0\u74F1\u74F8\u74F7\u7504\u7503\u7505\u750C\u750E\u750D\u7515\u7513\u751E\u7526\u752C\u753C\u7544\u754D\u754A\u7549\u755B\u7546\u755A\u7569\u7564\u7567\u756B\u756D\u7578\u7576\u7586\u7587\u7574\u758A\u7589\u7582\u7594\u759A\u759D\u75A5\u75A3\u75C2\u75B3\u75C3\u75B5\u75BD\u75B8\u75BC\u75B1\u75CD\u75CA\u75D2\u75D9\u75E3\u75DE\u75FE\u75FF"],
      [57728, "\u75FC\u7601\u75F0\u75FA\u75F2\u75F3\u760B\u760D\u7609\u761F\u7627\u7620\u7621\u7622\u7624\u7634\u7630\u763B\u7647\u7648\u7646\u765C\u7658\u7661\u7662\u7668\u7669\u766A\u7667\u766C\u7670\u7672\u7676\u7678\u767C\u7680\u7683\u7688\u768B\u768E\u7696\u7693\u7699\u769A\u76B0\u76B4\u76B8\u76B9\u76BA\u76C2\u76CD\u76D6\u76D2\u76DE\u76E1\u76E5\u76E7\u76EA\u862F\u76FB\u7708\u7707\u7704\u7729\u7724\u771E\u7725\u7726\u771B\u7737\u7738\u7747\u775A\u7768\u776B\u775B\u7765\u777F\u777E\u7779\u778E\u778B\u7791\u77A0\u779E\u77B0\u77B6\u77B9\u77BF\u77BC\u77BD\u77BB\u77C7\u77CD\u77D7\u77DA\u77DC\u77E3\u77EE\u77FC\u780C\u7812\u7926\u7820\u792A\u7845\u788E\u7874\u7886\u787C\u789A\u788C\u78A3\u78B5\u78AA\u78AF\u78D1\u78C6\u78CB\u78D4\u78BE\u78BC\u78C5\u78CA\u78EC"],
      [57920, "\u78E7\u78DA\u78FD\u78F4\u7907\u7912\u7911\u7919\u792C\u792B\u7940\u7960\u7957\u795F\u795A\u7955\u7953\u797A\u797F\u798A\u799D\u79A7\u9F4B\u79AA\u79AE\u79B3\u79B9\u79BA\u79C9\u79D5\u79E7\u79EC\u79E1\u79E3\u7A08\u7A0D\u7A18\u7A19\u7A20\u7A1F\u7980\u7A31\u7A3B\u7A3E\u7A37\u7A43\u7A57\u7A49\u7A61\u7A62\u7A69\u9F9D\u7A70\u7A79\u7A7D\u7A88\u7A97\u7A95\u7A98\u7A96\u7AA9\u7AC8\u7AB0"],
      [57984, "\u7AB6\u7AC5\u7AC4\u7ABF\u9083\u7AC7\u7ACA\u7ACD\u7ACF\u7AD5\u7AD3\u7AD9\u7ADA\u7ADD\u7AE1\u7AE2\u7AE6\u7AED\u7AF0\u7B02\u7B0F\u7B0A\u7B06\u7B33\u7B18\u7B19\u7B1E\u7B35\u7B28\u7B36\u7B50\u7B7A\u7B04\u7B4D\u7B0B\u7B4C\u7B45\u7B75\u7B65\u7B74\u7B67\u7B70\u7B71\u7B6C\u7B6E\u7B9D\u7B98\u7B9F\u7B8D\u7B9C\u7B9A\u7B8B\u7B92\u7B8F\u7B5D\u7B99\u7BCB\u7BC1\u7BCC\u7BCF\u7BB4\u7BC6\u7BDD\u7BE9\u7C11\u7C14\u7BE6\u7BE5\u7C60\u7C00\u7C07\u7C13\u7BF3\u7BF7\u7C17\u7C0D\u7BF6\u7C23\u7C27\u7C2A\u7C1F\u7C37\u7C2B\u7C3D\u7C4C\u7C43\u7C54\u7C4F\u7C40\u7C50\u7C58\u7C5F\u7C64\u7C56\u7C65\u7C6C\u7C75\u7C83\u7C90\u7CA4\u7CAD\u7CA2\u7CAB\u7CA1\u7CA8\u7CB3\u7CB2\u7CB1\u7CAE\u7CB9\u7CBD\u7CC0\u7CC5\u7CC2\u7CD8\u7CD2\u7CDC\u7CE2\u9B3B\u7CEF\u7CF2\u7CF4\u7CF6\u7CFA\u7D06"],
      [58176, "\u7D02\u7D1C\u7D15\u7D0A\u7D45\u7D4B\u7D2E\u7D32\u7D3F\u7D35\u7D46\u7D73\u7D56\u7D4E\u7D72\u7D68\u7D6E\u7D4F\u7D63\u7D93\u7D89\u7D5B\u7D8F\u7D7D\u7D9B\u7DBA\u7DAE\u7DA3\u7DB5\u7DC7\u7DBD\u7DAB\u7E3D\u7DA2\u7DAF\u7DDC\u7DB8\u7D9F\u7DB0\u7DD8\u7DDD\u7DE4\u7DDE\u7DFB\u7DF2\u7DE1\u7E05\u7E0A\u7E23\u7E21\u7E12\u7E31\u7E1F\u7E09\u7E0B\u7E22\u7E46\u7E66\u7E3B\u7E35\u7E39\u7E43\u7E37"],
      [58240, "\u7E32\u7E3A\u7E67\u7E5D\u7E56\u7E5E\u7E59\u7E5A\u7E79\u7E6A\u7E69\u7E7C\u7E7B\u7E83\u7DD5\u7E7D\u8FAE\u7E7F\u7E88\u7E89\u7E8C\u7E92\u7E90\u7E93\u7E94\u7E96\u7E8E\u7E9B\u7E9C\u7F38\u7F3A\u7F45\u7F4C\u7F4D\u7F4E\u7F50\u7F51\u7F55\u7F54\u7F58\u7F5F\u7F60\u7F68\u7F69\u7F67\u7F78\u7F82\u7F86\u7F83\u7F88\u7F87\u7F8C\u7F94\u7F9E\u7F9D\u7F9A\u7FA3\u7FAF\u7FB2\u7FB9\u7FAE\u7FB6\u7FB8\u8B71\u7FC5\u7FC6\u7FCA\u7FD5\u7FD4\u7FE1\u7FE6\u7FE9\u7FF3\u7FF9\u98DC\u8006\u8004\u800B\u8012\u8018\u8019\u801C\u8021\u8028\u803F\u803B\u804A\u8046\u8052\u8058\u805A\u805F\u8062\u8068\u8073\u8072\u8070\u8076\u8079\u807D\u807F\u8084\u8086\u8085\u809B\u8093\u809A\u80AD\u5190\u80AC\u80DB\u80E5\u80D9\u80DD\u80C4\u80DA\u80D6\u8109\u80EF\u80F1\u811B\u8129\u8123\u812F\u814B"],
      [58432, "\u968B\u8146\u813E\u8153\u8151\u80FC\u8171\u816E\u8165\u8166\u8174\u8183\u8188\u818A\u8180\u8182\u81A0\u8195\u81A4\u81A3\u815F\u8193\u81A9\u81B0\u81B5\u81BE\u81B8\u81BD\u81C0\u81C2\u81BA\u81C9\u81CD\u81D1\u81D9\u81D8\u81C8\u81DA\u81DF\u81E0\u81E7\u81FA\u81FB\u81FE\u8201\u8202\u8205\u8207\u820A\u820D\u8210\u8216\u8229\u822B\u8238\u8233\u8240\u8259\u8258\u825D\u825A\u825F\u8264"],
      [58496, "\u8262\u8268\u826A\u826B\u822E\u8271\u8277\u8278\u827E\u828D\u8292\u82AB\u829F\u82BB\u82AC\u82E1\u82E3\u82DF\u82D2\u82F4\u82F3\u82FA\u8393\u8303\u82FB\u82F9\u82DE\u8306\u82DC\u8309\u82D9\u8335\u8334\u8316\u8332\u8331\u8340\u8339\u8350\u8345\u832F\u832B\u8317\u8318\u8385\u839A\u83AA\u839F\u83A2\u8396\u8323\u838E\u8387\u838A\u837C\u83B5\u8373\u8375\u83A0\u8389\u83A8\u83F4\u8413\u83EB\u83CE\u83FD\u8403\u83D8\u840B\u83C1\u83F7\u8407\u83E0\u83F2\u840D\u8422\u8420\u83BD\u8438\u8506\u83FB\u846D\u842A\u843C\u855A\u8484\u8477\u846B\u84AD\u846E\u8482\u8469\u8446\u842C\u846F\u8479\u8435\u84CA\u8462\u84B9\u84BF\u849F\u84D9\u84CD\u84BB\u84DA\u84D0\u84C1\u84C6\u84D6\u84A1\u8521\u84FF\u84F4\u8517\u8518\u852C\u851F\u8515\u8514\u84FC\u8540\u8563\u8558\u8548"],
      [58688, "\u8541\u8602\u854B\u8555\u8580\u85A4\u8588\u8591\u858A\u85A8\u856D\u8594\u859B\u85EA\u8587\u859C\u8577\u857E\u8590\u85C9\u85BA\u85CF\u85B9\u85D0\u85D5\u85DD\u85E5\u85DC\u85F9\u860A\u8613\u860B\u85FE\u85FA\u8606\u8622\u861A\u8630\u863F\u864D\u4E55\u8654\u865F\u8667\u8671\u8693\u86A3\u86A9\u86AA\u868B\u868C\u86B6\u86AF\u86C4\u86C6\u86B0\u86C9\u8823\u86AB\u86D4\u86DE\u86E9\u86EC"],
      [58752, "\u86DF\u86DB\u86EF\u8712\u8706\u8708\u8700\u8703\u86FB\u8711\u8709\u870D\u86F9\u870A\u8734\u873F\u8737\u873B\u8725\u8729\u871A\u8760\u875F\u8778\u874C\u874E\u8774\u8757\u8768\u876E\u8759\u8753\u8763\u876A\u8805\u87A2\u879F\u8782\u87AF\u87CB\u87BD\u87C0\u87D0\u96D6\u87AB\u87C4\u87B3\u87C7\u87C6\u87BB\u87EF\u87F2\u87E0\u880F\u880D\u87FE\u87F6\u87F7\u880E\u87D2\u8811\u8816\u8815\u8822\u8821\u8831\u8836\u8839\u8827\u883B\u8844\u8842\u8852\u8859\u885E\u8862\u886B\u8881\u887E\u889E\u8875\u887D\u88B5\u8872\u8882\u8897\u8892\u88AE\u8899\u88A2\u888D\u88A4\u88B0\u88BF\u88B1\u88C3\u88C4\u88D4\u88D8\u88D9\u88DD\u88F9\u8902\u88FC\u88F4\u88E8\u88F2\u8904\u890C\u890A\u8913\u8943\u891E\u8925\u892A\u892B\u8941\u8944\u893B\u8936\u8938\u894C\u891D\u8960\u895E"],
      [58944, "\u8966\u8964\u896D\u896A\u896F\u8974\u8977\u897E\u8983\u8988\u898A\u8993\u8998\u89A1\u89A9\u89A6\u89AC\u89AF\u89B2\u89BA\u89BD\u89BF\u89C0\u89DA\u89DC\u89DD\u89E7\u89F4\u89F8\u8A03\u8A16\u8A10\u8A0C\u8A1B\u8A1D\u8A25\u8A36\u8A41\u8A5B\u8A52\u8A46\u8A48\u8A7C\u8A6D\u8A6C\u8A62\u8A85\u8A82\u8A84\u8AA8\u8AA1\u8A91\u8AA5\u8AA6\u8A9A\u8AA3\u8AC4\u8ACD\u8AC2\u8ADA\u8AEB\u8AF3\u8AE7"],
      [59008, "\u8AE4\u8AF1\u8B14\u8AE0\u8AE2\u8AF7\u8ADE\u8ADB\u8B0C\u8B07\u8B1A\u8AE1\u8B16\u8B10\u8B17\u8B20\u8B33\u97AB\u8B26\u8B2B\u8B3E\u8B28\u8B41\u8B4C\u8B4F\u8B4E\u8B49\u8B56\u8B5B\u8B5A\u8B6B\u8B5F\u8B6C\u8B6F\u8B74\u8B7D\u8B80\u8B8C\u8B8E\u8B92\u8B93\u8B96\u8B99\u8B9A\u8C3A\u8C41\u8C3F\u8C48\u8C4C\u8C4E\u8C50\u8C55\u8C62\u8C6C\u8C78\u8C7A\u8C82\u8C89\u8C85\u8C8A\u8C8D\u8C8E\u8C94\u8C7C\u8C98\u621D\u8CAD\u8CAA\u8CBD\u8CB2\u8CB3\u8CAE\u8CB6\u8CC8\u8CC1\u8CE4\u8CE3\u8CDA\u8CFD\u8CFA\u8CFB\u8D04\u8D05\u8D0A\u8D07\u8D0F\u8D0D\u8D10\u9F4E\u8D13\u8CCD\u8D14\u8D16\u8D67\u8D6D\u8D71\u8D73\u8D81\u8D99\u8DC2\u8DBE\u8DBA\u8DCF\u8DDA\u8DD6\u8DCC\u8DDB\u8DCB\u8DEA\u8DEB\u8DDF\u8DE3\u8DFC\u8E08\u8E09\u8DFF\u8E1D\u8E1E\u8E10\u8E1F\u8E42\u8E35\u8E30\u8E34\u8E4A"],
      [59200, "\u8E47\u8E49\u8E4C\u8E50\u8E48\u8E59\u8E64\u8E60\u8E2A\u8E63\u8E55\u8E76\u8E72\u8E7C\u8E81\u8E87\u8E85\u8E84\u8E8B\u8E8A\u8E93\u8E91\u8E94\u8E99\u8EAA\u8EA1\u8EAC\u8EB0\u8EC6\u8EB1\u8EBE\u8EC5\u8EC8\u8ECB\u8EDB\u8EE3\u8EFC\u8EFB\u8EEB\u8EFE\u8F0A\u8F05\u8F15\u8F12\u8F19\u8F13\u8F1C\u8F1F\u8F1B\u8F0C\u8F26\u8F33\u8F3B\u8F39\u8F45\u8F42\u8F3E\u8F4C\u8F49\u8F46\u8F4E\u8F57\u8F5C"],
      [59264, "\u8F62\u8F63\u8F64\u8F9C\u8F9F\u8FA3\u8FAD\u8FAF\u8FB7\u8FDA\u8FE5\u8FE2\u8FEA\u8FEF\u9087\u8FF4\u9005\u8FF9\u8FFA\u9011\u9015\u9021\u900D\u901E\u9016\u900B\u9027\u9036\u9035\u9039\u8FF8\u904F\u9050\u9051\u9052\u900E\u9049\u903E\u9056\u9058\u905E\u9068\u906F\u9076\u96A8\u9072\u9082\u907D\u9081\u9080\u908A\u9089\u908F\u90A8\u90AF\u90B1\u90B5\u90E2\u90E4\u6248\u90DB\u9102\u9112\u9119\u9132\u9130\u914A\u9156\u9158\u9163\u9165\u9169\u9173\u9172\u918B\u9189\u9182\u91A2\u91AB\u91AF\u91AA\u91B5\u91B4\u91BA\u91C0\u91C1\u91C9\u91CB\u91D0\u91D6\u91DF\u91E1\u91DB\u91FC\u91F5\u91F6\u921E\u91FF\u9214\u922C\u9215\u9211\u925E\u9257\u9245\u9249\u9264\u9248\u9295\u923F\u924B\u9250\u929C\u9296\u9293\u929B\u925A\u92CF\u92B9\u92B7\u92E9\u930F\u92FA\u9344\u932E"],
      [59456, "\u9319\u9322\u931A\u9323\u933A\u9335\u933B\u935C\u9360\u937C\u936E\u9356\u93B0\u93AC\u93AD\u9394\u93B9\u93D6\u93D7\u93E8\u93E5\u93D8\u93C3\u93DD\u93D0\u93C8\u93E4\u941A\u9414\u9413\u9403\u9407\u9410\u9436\u942B\u9435\u9421\u943A\u9441\u9452\u9444\u945B\u9460\u9462\u945E\u946A\u9229\u9470\u9475\u9477\u947D\u945A\u947C\u947E\u9481\u947F\u9582\u9587\u958A\u9594\u9596\u9598\u9599"],
      [59520, "\u95A0\u95A8\u95A7\u95AD\u95BC\u95BB\u95B9\u95BE\u95CA\u6FF6\u95C3\u95CD\u95CC\u95D5\u95D4\u95D6\u95DC\u95E1\u95E5\u95E2\u9621\u9628\u962E\u962F\u9642\u964C\u964F\u964B\u9677\u965C\u965E\u965D\u965F\u9666\u9672\u966C\u968D\u9698\u9695\u9697\u96AA\u96A7\u96B1\u96B2\u96B0\u96B4\u96B6\u96B8\u96B9\u96CE\u96CB\u96C9\u96CD\u894D\u96DC\u970D\u96D5\u96F9\u9704\u9706\u9708\u9713\u970E\u9711\u970F\u9716\u9719\u9724\u972A\u9730\u9739\u973D\u973E\u9744\u9746\u9748\u9742\u9749\u975C\u9760\u9764\u9766\u9768\u52D2\u976B\u9771\u9779\u9785\u977C\u9781\u977A\u9786\u978B\u978F\u9790\u979C\u97A8\u97A6\u97A3\u97B3\u97B4\u97C3\u97C6\u97C8\u97CB\u97DC\u97ED\u9F4F\u97F2\u7ADF\u97F6\u97F5\u980F\u980C\u9838\u9824\u9821\u9837\u983D\u9846\u984F\u984B\u986B\u986F\u9870"],
      [59712, "\u9871\u9874\u9873\u98AA\u98AF\u98B1\u98B6\u98C4\u98C3\u98C6\u98E9\u98EB\u9903\u9909\u9912\u9914\u9918\u9921\u991D\u991E\u9924\u9920\u992C\u992E\u993D\u993E\u9942\u9949\u9945\u9950\u994B\u9951\u9952\u994C\u9955\u9997\u9998\u99A5\u99AD\u99AE\u99BC\u99DF\u99DB\u99DD\u99D8\u99D1\u99ED\u99EE\u99F1\u99F2\u99FB\u99F8\u9A01\u9A0F\u9A05\u99E2\u9A19\u9A2B\u9A37\u9A45\u9A42\u9A40\u9A43"],
      [59776, "\u9A3E\u9A55\u9A4D\u9A5B\u9A57\u9A5F\u9A62\u9A65\u9A64\u9A69\u9A6B\u9A6A\u9AAD\u9AB0\u9ABC\u9AC0\u9ACF\u9AD1\u9AD3\u9AD4\u9ADE\u9ADF\u9AE2\u9AE3\u9AE6\u9AEF\u9AEB\u9AEE\u9AF4\u9AF1\u9AF7\u9AFB\u9B06\u9B18\u9B1A\u9B1F\u9B22\u9B23\u9B25\u9B27\u9B28\u9B29\u9B2A\u9B2E\u9B2F\u9B32\u9B44\u9B43\u9B4F\u9B4D\u9B4E\u9B51\u9B58\u9B74\u9B93\u9B83\u9B91\u9B96\u9B97\u9B9F\u9BA0\u9BA8\u9BB4\u9BC0\u9BCA\u9BB9\u9BC6\u9BCF\u9BD1\u9BD2\u9BE3\u9BE2\u9BE4\u9BD4\u9BE1\u9C3A\u9BF2\u9BF1\u9BF0\u9C15\u9C14\u9C09\u9C13\u9C0C\u9C06\u9C08\u9C12\u9C0A\u9C04\u9C2E\u9C1B\u9C25\u9C24\u9C21\u9C30\u9C47\u9C32\u9C46\u9C3E\u9C5A\u9C60\u9C67\u9C76\u9C78\u9CE7\u9CEC\u9CF0\u9D09\u9D08\u9CEB\u9D03\u9D06\u9D2A\u9D26\u9DAF\u9D23\u9D1F\u9D44\u9D15\u9D12\u9D41\u9D3F\u9D3E\u9D46\u9D48"],
      [59968, "\u9D5D\u9D5E\u9D64\u9D51\u9D50\u9D59\u9D72\u9D89\u9D87\u9DAB\u9D6F\u9D7A\u9D9A\u9DA4\u9DA9\u9DB2\u9DC4\u9DC1\u9DBB\u9DB8\u9DBA\u9DC6\u9DCF\u9DC2\u9DD9\u9DD3\u9DF8\u9DE6\u9DED\u9DEF\u9DFD\u9E1A\u9E1B\u9E1E\u9E75\u9E79\u9E7D\u9E81\u9E88\u9E8B\u9E8C\u9E92\u9E95\u9E91\u9E9D\u9EA5\u9EA9\u9EB8\u9EAA\u9EAD\u9761\u9ECC\u9ECE\u9ECF\u9ED0\u9ED4\u9EDC\u9EDE\u9EDD\u9EE0\u9EE5\u9EE8\u9EEF"],
      [60032, "\u9EF4\u9EF6\u9EF7\u9EF9\u9EFB\u9EFC\u9EFD\u9F07\u9F08\u76B7\u9F15\u9F21\u9F2C\u9F3E\u9F4A\u9F52\u9F54\u9F63\u9F5F\u9F60\u9F61\u9F66\u9F67\u9F6C\u9F6A\u9F77\u9F72\u9F76\u9F95\u9F9C\u9FA0\u582F\u69C7\u9059\u7464\u51DC\u7199"]
    ];
    module.exports = function toSJIS(utf8Char) {
      if (!utf8Char || utf8Char === "") return;
      for (let i = 0; i < SJIS_UTF8.length; i++) {
        const kanji = SJIS_UTF8[i][1];
        const posIndex = kanji.indexOf(utf8Char);
        if (posIndex >= 0) {
          return SJIS_UTF8[i][0] + posIndex;
        }
      }
    };
  }
});

// src/image-data.ts
var MAX_DECODED_SIDE = 640;
var CACHE_LIMIT = 8;
var scope = globalThis;
var key = /* @__PURE__ */ Symbol.for("huama-qr.decoded-images");
var { decoded, loading } = scope[key] ??= { decoded: /* @__PURE__ */ new Map(), loading: /* @__PURE__ */ new Map() };
function getDecodedImage(source) {
  return decoded.get(source);
}
function loadImage(source, decode) {
  const ready = decoded.get(source);
  if (ready) return Promise.resolve(ready);
  let pending = loading.get(source);
  if (!pending) {
    pending = decode(source).then((image) => {
      decoded.set(source, image);
      if (decoded.size > CACHE_LIMIT) decoded.delete(decoded.keys().next().value);
      return image;
    }).finally(() => loading.delete(source));
    loading.set(source, pending);
  }
  return pending;
}

// src/browser.ts
var IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp"];
function svgBlob(svg) {
  return new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
}
function parseSvg(document2, svg) {
  const template = document2.createElement("template");
  template.innerHTML = svg;
  return template.content.firstElementChild;
}
function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}
async function embedImage(url, crossOrigin) {
  const response = await fetch(url, {
    credentials: crossOrigin === "use-credentials" ? "include" : "same-origin"
  });
  if (!response.ok) throw new Error(`Unable to load ${url} (HTTP ${response.status}).`);
  const blob = await response.blob();
  if (!IMAGE_TYPES.includes(blob.type)) throw new TypeError("Remote images must be PNG, JPEG or WebP.");
  return blobToDataUrl(blob);
}
async function decodeImage(source) {
  const image = new Image();
  const remote = source.startsWith("https:");
  if (remote) image.crossOrigin = "anonymous";
  image.src = source;
  try {
    await image.decode();
  } catch {
    throw new Error(remote ? "Unable to load the halftone picture; the server must allow CORS." : "Unable to decode the halftone picture.");
  }
  const scale = Math.min(1, MAX_DECODED_SIDE / Math.max(image.naturalWidth, image.naturalHeight));
  const width = Math.max(1, Math.round(image.naturalWidth * scale));
  const height = Math.max(1, Math.round(image.naturalHeight * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("2D canvas is unavailable.");
  context.drawImage(image, 0, 0, width, height);
  return { width, height, data: context.getImageData(0, 0, width, height).data };
}
async function paintCanvas(canvas, svg, scale = 1) {
  if (!Number.isFinite(scale) || scale <= 0 || scale > 4) {
    throw new RangeError("scale must be greater than 0 and at most 4.");
  }
  const source = URL.createObjectURL(svgBlob(svg));
  try {
    const image = canvas.ownerDocument.createElement("img");
    image.src = source;
    await image.decode();
    canvas.width = Math.round(image.naturalWidth * scale);
    canvas.height = Math.round(image.naturalHeight * scale);
    const context = canvas.getContext("2d");
    if (!context) throw new Error("2D canvas is unavailable.");
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
  } finally {
    URL.revokeObjectURL(source);
  }
}
function pngBlob(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob?.type === "image/png") resolve(blob);
      else reject(new Error("This browser cannot export PNG."));
    }, "image/png");
  });
}

// src/presets.ts
var linear = (rotation, from, to) => ({
  type: "linear",
  rotation,
  colorStops: [{ offset: 0, color: from }, { offset: 1, color: to }]
});
var QR_PRESETS = {
  square: {
    classic: {
      label: "\u7ECF\u5178\u9ED1\u767D",
      style: {
        margin: 20,
        dotOption: { type: "square", color: "#171717", snapPixels: true },
        backgroundOption: { round: 0.06 },
        textOption: { titleColor: "#171717", descriptionColor: "#525252" }
      }
    },
    coffee: {
      label: "\u68D5\u5496",
      style: {
        margin: 24,
        dotOption: { type: "rounded", snapPixels: true, gradient: linear(Math.PI / 4, "#3b2417", "#7c4a2d") },
        cornerFrameOption: { type: "extra-rounded", color: "#3b2417" },
        cornerCenterOption: { type: "dot", color: "#9a5b32" },
        backgroundOption: { round: 0.1 },
        logoOption: { shape: "circle" },
        textOption: { titleColor: "#2d1c12", descriptionColor: "#735846" }
      }
    },
    matcha: {
      label: "\u62B9\u8336\u7EFF",
      style: {
        margin: 24,
        dotOption: { type: "classy-rounded", snapPixels: true, gradient: linear(Math.PI / 3, "#153e32", "#2b6149") },
        cornerFrameOption: { type: "rounded", color: "#163c34" },
        cornerCenterOption: { type: "rounded", color: "#426b48" },
        backgroundOption: { round: 0.1 },
        logoOption: { shape: "rounded" },
        textOption: { titleColor: "#153e32", descriptionColor: "#566b5c" }
      }
    },
    ocean: {
      label: "\u6D77\u84DD",
      style: {
        margin: 24,
        dotOption: { type: "rounded", snapPixels: true, gradient: linear(Math.PI / 4, "#0f2f54", "#1d6fa5") },
        cornerFrameOption: { type: "extra-rounded", color: "#0f2f54" },
        cornerCenterOption: { type: "dot", color: "#0284c7" },
        backgroundOption: { round: 0.12 },
        logoOption: { shape: "circle" },
        textOption: { titleColor: "#0f2f54", descriptionColor: "#486581" }
      }
    },
    drawing: {
      label: "\u624B\u7ED8",
      style: {
        margin: 20,
        dotOption: { type: "drawing", color: "#1c1917" },
        backgroundOption: { round: 0.08 },
        logoOption: { shape: "circle" },
        textOption: { titleColor: "#1c1917", descriptionColor: "#57534e" }
      }
    }
  },
  sunflower: {
    classic: {
      label: "\u7ECF\u5178\u9ED1",
      style: {
        margin: 20,
        dotOption: { type: "classic", color: "#171717" },
        backgroundOption: { round: 0.12 },
        textOption: { titleColor: "#171717", descriptionColor: "#525252" }
      }
    },
    gold: {
      label: "\u8475\u82B1\u68D5",
      style: {
        margin: 20,
        badge: true,
        dotOption: { type: "classic", gradient: linear(Math.PI / 4, "#2e1d14", "#8a5228") },
        cornerFrameOption: { type: "dot", color: "#3b2417" },
        cornerCenterOption: { type: "dot", color: "#a1622a" },
        backgroundOption: { round: 0.12 },
        logoOption: { shape: "circle" },
        textOption: { titleColor: "#2e1d14", descriptionColor: "#785a46" }
      }
    },
    matcha: {
      label: "\u62B9\u8336\u7EFF",
      style: {
        margin: 20,
        dotOption: { type: "classy-rounded", gradient: linear(Math.PI / 3, "#153e32", "#2b6149") },
        cornerFrameOption: { type: "dot", color: "#163c34" },
        cornerCenterOption: { type: "dot", color: "#426b48" },
        backgroundOption: { round: 0.12 },
        logoOption: { shape: "circle" },
        textOption: { titleColor: "#153e32", descriptionColor: "#566b5c" }
      }
    }
  },
  halftone: {
    classic: {
      label: "\u9ED1\u767D\u7F51\u70B9",
      style: {
        margin: 20,
        dotOption: { color: "#111111" },
        cornerFrameOption: { type: "square", color: "#111111" },
        cornerCenterOption: { type: "square", color: "#111111" },
        backgroundOption: { round: 0.06 },
        halftoneOption: { shape: "square" },
        textOption: { titleColor: "#111111", descriptionColor: "#525252" }
      }
    },
    ocean: {
      label: "\u84DD\u8C03\u5706\u70B9",
      style: {
        margin: 20,
        dotOption: { color: "#1e293b" },
        cornerFrameOption: { type: "extra-rounded", color: "#0f172a" },
        cornerCenterOption: { type: "dot", color: "#2563eb" },
        backgroundOption: { round: 0.1 },
        logoOption: { shape: "circle" },
        halftoneOption: { shape: "circle" },
        textOption: { titleColor: "#0f172a", descriptionColor: "#475569" }
      }
    }
  }
};
var MERGED_KEYS = [
  "dotOption",
  "cornerFrameOption",
  "cornerCenterOption",
  "backgroundOption",
  "logoOption",
  "textOption",
  "halftoneOption"
];
function templateOf(option) {
  return option.template ?? "sunflower";
}
function applyPreset(option) {
  const { preset: name, ...rest } = option;
  if (name === void 0) return option;
  const presets = QR_PRESETS[templateOf(option)];
  const preset = Object.hasOwn(presets, name) ? presets[name] : void 0;
  if (!preset) throw new TypeError(`Unknown ${templateOf(option)} preset: ${name}.`);
  const merged = { ...preset.style };
  for (const [key2, value] of Object.entries(rest)) {
    if (value !== void 0) merged[key2] = value;
  }
  const style = preset.style;
  const own = rest;
  for (const key2 of MERGED_KEYS) {
    if (style[key2] && own[key2]) merged[key2] = { ...style[key2], ...own[key2] };
  }
  return merged;
}

// src/svg-elements.ts
var GRID_SIZE = 600;
var GRID_CENTER = GRID_SIZE / 2;
function coordinate(value) {
  return Number(value.toFixed(3));
}
function checkColor(color) {
  if (!/^(?:#(?:[a-f\d]{3,4}|[a-f\d]{6}|[a-f\d]{8})|[a-z]+|(?:rgba?|hsla?)\([\d.,%+ /-]+\))$/i.test(color)) {
    throw new TypeError("Expected a hex, named, RGB or HSL color.");
  }
}
function escapeXml(value) {
  return value.replace(/[^\x09\x0a\x0d\x20-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]/gu, "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&apos;"
  })[character]);
}
function circle(x, y, radius, fill) {
  return `<circle cx="${x}" cy="${y}" r="${radius}"${fill ? ` fill="${fill}"` : ""}/>`;
}
function imageOutline(x, y, size, shape, fill) {
  if (shape === "circle") return circle(x, y, coordinate(size / 2), fill);
  const rx = shape === "rounded" ? ` rx="${coordinate(size * 0.22)}" ry="${coordinate(size * 0.22)}"` : "";
  const fillAttr = fill ? ` fill="${fill}"` : "";
  return `<rect x="${coordinate(x - size / 2)}" y="${coordinate(y - size / 2)}" width="${coordinate(size)}" height="${coordinate(size)}"${rx}${fillAttr}/>`;
}
function drawImage(image, x, y, size, clipId, shape = "circle", crossOrigin, border) {
  const credentials = crossOrigin && image.startsWith("https:") ? ` crossorigin="${crossOrigin}"` : "";
  const frame = border && border.width > 0 && border.color !== "transparent" ? imageOutline(x, y, size + border.width * 2, shape, border.color) : "";
  return `<defs><clipPath id="${clipId}">${imageOutline(x, y, size, shape)}</clipPath></defs>` + frame + `<image href="${escapeXml(image)}"${credentials} x="${coordinate(x - size / 2)}" y="${coordinate(y - size / 2)}" width="${coordinate(size)}" height="${coordinate(size)}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${clipId})"/>`;
}
function drawBadge(badge, corner, size, background, clipId) {
  if (typeof badge === "string") return drawImage(badge, corner, corner, size, clipId);
  return circle(corner, corner, size / 2) + `<g transform="translate(${corner} ${corner}) scale(${size / 32})" fill="none" stroke="${background}" stroke-width="1.9" stroke-linecap="round"><path d="M-1.5-3 2.7-7.2a3.2 3.2 0 0 1 4.5 4.5L3.6.9a3.2 3.2 0 0 1-4.5 0M1.5 3l-4.2 4.2a3.2 3.2 0 0 1-4.5-4.5l3.6-3.6a3.2 3.2 0 0 1 4.5 0"/></g>`;
}

// src/grid.ts
function moduleGrid(count, area, snap, logo) {
  const pixelsPerCell = area.side / count;
  const snapToPixels = snap && pixelsPerCell >= 1;
  const cellPixels = snapToPixels ? Math.floor(pixelsPerCell) : pixelsPerCell;
  const outputScale = area.side / GRID_SIZE;
  const padding = (area.side - count * cellPixels) / 2;
  const offsetX = snapToPixels ? Math.round(area.x + padding) - area.x : padding;
  const offsetY = snapToPixels ? Math.round(area.y + padding) - area.y : padding;
  const center = count / 2;
  const logoSize = logo ? coordinate(count * logo.size) : 0;
  const logoRadius = logo ? logoSize / 2 + (logo.margin === void 0 ? 0.45 : logo.margin / cellPixels) : 0;
  const x = offsetX / outputScale;
  const y = offsetY / outputScale;
  const cell = cellPixels / outputScale;
  return {
    count,
    cellPixels,
    x,
    y,
    cell,
    transform: `translate(${x} ${y}) scale(${cell})`,
    inFinder(x2, y2, pad = 0) {
      const size = 7 + pad;
      return y2 < size && (x2 < size || x2 >= count - size) || x2 < size && y2 >= count - size;
    },
    underLogo(x2, y2) {
      if (!logo) return false;
      const dx = Math.max(0, Math.abs(x2 + 0.5 - center) - 0.5);
      const dy = Math.max(0, Math.abs(y2 + 0.5 - center) - 0.5);
      return (logo.shape === "circle" ? Math.hypot(dx, dy) : Math.max(dx, dy)) < logoRadius;
    },
    logo(id) {
      if (!logo) return "";
      return drawImage(logo.image, center, center, logoSize, `${id}-logo`, logo.shape, logo.crossOrigin, {
        width: logo.borderWidth / cellPixels,
        color: logo.borderColor
      });
    }
  };
}
function finderOrigins(count) {
  return [[0, 0], [count - 7, 0], [0, count - 7]];
}

// src/paint.ts
function resolvePaint(option, fallback, id, bounds) {
  const { color = fallback, gradient } = option ?? {};
  checkColor(color);
  if (!gradient) return { fill: color, defs: "" };
  const { x, y, width, height } = bounds;
  const { type, rotation = 0, colorStops } = gradient;
  if (type !== "linear" && type !== "radial" || !Number.isFinite(rotation) || !colorStops?.length) {
    throw new TypeError("A gradient requires a supported type, finite rotation and color stops.");
  }
  const stops = [...colorStops].sort((left, right) => left.offset - right.offset).map(({ color: color2, offset }) => {
    checkColor(color2);
    if (!Number.isFinite(offset) || offset < 0 || offset > 1) {
      throw new RangeError("Gradient offsets must be between 0 and 1.");
    }
    return `<stop offset="${offset}" stop-color="${color2}"/>`;
  }).join("");
  const centerX = x + width / 2;
  const centerY = y + height / 2;
  let gradientMarkup;
  if (type === "linear") {
    const dx = Math.cos(rotation);
    const dy = Math.sin(rotation);
    const reach = (width * Math.abs(dx) + height * Math.abs(dy)) / 2;
    gradientMarkup = `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${coordinate(centerX - dx * reach)}" y1="${coordinate(centerY - dy * reach)}" x2="${coordinate(centerX + dx * reach)}" y2="${coordinate(centerY + dy * reach)}">${stops}</linearGradient>`;
  } else {
    gradientMarkup = `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${centerX}" cy="${centerY}" r="${Math.max(width, height) / 2}">${stops}</radialGradient>`;
  }
  return { fill: `url(#${id})`, defs: `<defs>${gradientMarkup}</defs>` };
}
function cornerRadius(size, type) {
  const radii = {
    rounded: size * 0.2,
    "extra-rounded": size * 0.38,
    classy: size * 0.24,
    "classy-rounded": size * 0.35
  };
  return radii[type] ?? 0;
}
function outline(x, y, size, type, radiusOverride) {
  if (type === "dot") {
    return `M${x + size / 2} ${y}a${size / 2} ${size / 2} 0 1 1 0 ${size}a${size / 2} ${size / 2} 0 1 1 0 ${-size}z`;
  }
  const r = coordinate(Math.min(size / 2, Math.max(0, radiusOverride ?? cornerRadius(size, type))));
  if (!r) return `M${x} ${y}h${size}v${size}h${-size}z`;
  const endX = x + size;
  const endY = y + size;
  const asymmetric = type === "classy" || type === "classy-rounded";
  return `M${coordinate(x + r)} ${y}H${coordinate(asymmetric ? endX : endX - r)}` + (asymmetric ? "" : `Q${endX} ${y} ${endX} ${coordinate(y + r)}`) + `V${coordinate(endY - r)}Q${endX} ${endY} ${coordinate(endX - r)} ${endY}H${coordinate(asymmetric ? x : x + r)}` + (asymmetric ? "" : `Q${x} ${endY} ${x} ${coordinate(endY - r)}`) + `V${coordinate(y + r)}Q${x} ${y} ${coordinate(x + r)} ${y}z`;
}
function crispEdges(type) {
  return type === "square" ? ' shape-rendering="crispEdges"' : "";
}
function drawFinder(x, y, size, holeSize, coreSize, frame, core, fallback, id, defaultType) {
  const framePaint = resolvePaint(frame, fallback, `${id}-frame`, { x, y, width: size, height: size });
  const coreX = x + (size - coreSize) / 2;
  const coreY = y + (size - coreSize) / 2;
  const corePaint = resolvePaint(core, fallback, `${id}-center`, {
    x: coreX,
    y: coreY,
    width: coreSize,
    height: coreSize
  });
  const frameType = frame?.type ?? defaultType;
  const coreType = core?.type ?? defaultType;
  const holeOffset = (size - holeSize) / 2;
  const outerR = cornerRadius(size, frameType);
  const innerR = outerR > 0 ? Math.max(0, outerR - holeOffset) : void 0;
  return framePaint.defs + corePaint.defs + `<path fill="${framePaint.fill}" fill-rule="evenodd"${crispEdges(frameType)} d="${outline(x, y, size, frameType)}${outline(x + holeOffset, y + holeOffset, holeSize, frameType, innerR)}"/><path fill="${corePaint.fill}"${crispEdges(coreType)} d="${outline(coreX, coreY, coreSize, coreType)}"/>`;
}

// src/qr-encoder.ts
var import_qrcode = __toESM(require_browser(), 1);
var import_to_sjis = __toESM(require_to_sjis(), 1);
var MODES = {
  Numeric: "numeric",
  Alphanumeric: "alphanumeric",
  Byte: "byte",
  Kanji: "kanji"
};
function encodeSquare(data, option, defaultLevel) {
  if (typeof data !== "string" || !data.trim()) {
    throw new TypeError("QR data must be non-empty text.");
  }
  const { version = 0, mode, errorCorrectionLevel = defaultLevel } = option;
  if (!Number.isInteger(version) || version < 0 || version > 40) {
    throw new RangeError("qrOption.version must be an integer from 0 to 40.");
  }
  if (!["L", "M", "Q", "H"].includes(errorCorrectionLevel)) {
    throw new TypeError("Unknown QR error correction level.");
  }
  if (mode !== void 0 && !Object.hasOwn(MODES, mode)) {
    throw new TypeError("Unknown QR encoding mode.");
  }
  const input = mode ? [{ data, mode: MODES[mode] }] : data;
  const encoded = import_qrcode.default.create(input, {
    version: version || void 0,
    errorCorrectionLevel,
    toSJISFunc: mode === "Kanji" ? import_to_sjis.default : void 0
  });
  if (mode && encoded.segments.some((segment) => segment.mode.id !== mode)) {
    throw new TypeError(`The data cannot be encoded in ${mode} mode.`);
  }
  return encoded.modules;
}

// src/halftone.ts
var DOTS = 3;
var clamp = (value) => Math.min(255, Math.max(0, value));
function ditherImage(image, size, brightness = 1.25, contrast = 1.15) {
  const { width, height, data } = image;
  const crop = Math.min(width, height);
  const left = (width - crop) / 2;
  const top = (height - crop) / 2;
  const step = crop / size;
  const gray = new Float32Array(size * size);
  for (let row = 0; row < size; row++) {
    const y0 = Math.min(height - 1, Math.floor(top + row * step));
    const y1 = Math.min(height, Math.max(y0 + 1, Math.floor(top + (row + 1) * step)));
    for (let column = 0; column < size; column++) {
      const x0 = Math.min(width - 1, Math.floor(left + column * step));
      const x1 = Math.min(width, Math.max(x0 + 1, Math.floor(left + (column + 1) * step)));
      let sum = 0;
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          const index = (y * width + x) * 4;
          const alpha = data[index + 3] / 255;
          const luma = data[index] * 0.299 + data[index + 1] * 0.587 + data[index + 2] * 0.114;
          sum += luma * alpha + 255 * (1 - alpha);
        }
      }
      const mean = sum / ((y1 - y0) * (x1 - x0));
      gray[row * size + column] = clamp((clamp(mean * brightness) - 127.5) * contrast + 127.5);
    }
  }
  const dots = new Uint8Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const index = y * size + x;
      const dark = gray[index] < 127.5;
      const error = gray[index] - (dark ? 0 : 255);
      dots[index] = dark ? 1 : 0;
      if (x + 1 < size) gray[index + 1] += error * 7 / 16;
      if (y + 1 < size) {
        if (x > 0) gray[index + size - 1] += error * 3 / 16;
        gray[index + size] += error * 5 / 16;
        if (x + 1 < size) gray[index + size + 1] += error / 16;
      }
    }
  }
  return dots;
}
function runPath(cells, size) {
  let path = "";
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (!cells[y * size + x]) continue;
      let end = x + 1;
      while (end < size && cells[y * size + end]) end++;
      path += `M${x} ${y}h${end - x}v1h${x - end}z`;
      x = end;
    }
  }
  return path;
}
function circlePath(cells, size) {
  const radius = 0.48;
  let path = "";
  for (let index = 0; index < cells.length; index++) {
    if (!cells[index]) continue;
    const x = index % size;
    const y = (index - x) / size;
    path += `M${coordinate(x + 0.5 - radius)} ${y + 0.5}a${radius} ${radius} 0 1 0 ${radius * 2} 0a${radius} ${radius} 0 1 0 ${-radius * 2} 0`;
  }
  return path;
}
function drawHalftone(option, foreground, id, area, logo, picture) {
  const { data, qrOption = {}, dotOption, cornerFrameOption, cornerCenterOption, halftoneOption } = option;
  const { shape = "square", opacity = 1, brightness, contrast } = halftoneOption;
  const modules = encodeSquare(data, qrOption, "H");
  const count = modules.size;
  const size = count * DOTS;
  const grid = moduleGrid(count, area, false, logo);
  const pictureDots = picture ? ditherImage(picture, size, brightness, contrast) : void 0;
  const solid = new Uint8Array(size * size);
  const dataLayer = new Uint8Array(size * size);
  const pictureLayer = new Uint8Array(size * size);
  for (let y = 0; y < count; y++) {
    for (let x = 0; x < count; x++) {
      if (grid.inFinder(x, y, 1)) continue;
      const dark = modules.get(y, x);
      if (modules.isReserved(y, x)) {
        if (!dark) continue;
        for (let dy = 0; dy < DOTS; dy++) solid.fill(1, (y * DOTS + dy) * size + x * DOTS, (y * DOTS + dy) * size + x * DOTS + DOTS);
        continue;
      }
      if (grid.underLogo(x, y) && logo?.hideBackgroundDots !== false) continue;
      if (dark) dataLayer[(y * DOTS + 1) * size + x * DOTS + 1] = 1;
      if (!pictureDots) continue;
      for (let dy = 0; dy < DOTS; dy++) {
        for (let dx = 0; dx < DOTS; dx++) {
          const index = (y * DOTS + dy) * size + x * DOTS + dx;
          if ((dx !== 1 || dy !== 1) && pictureDots[index]) pictureLayer[index] = 1;
        }
      }
    }
  }
  const dots = shape === "circle" ? circlePath : runPath;
  const crisp = shape === "circle" ? "" : ' shape-rendering="crispEdges"';
  const paint = resolvePaint(dotOption, foreground, `${id}-dots`, { x: 0, y: 0, width: size, height: size });
  const pictureMarkup = pictureDots ? `<path d="${dots(pictureLayer, size)}"${crisp}${opacity < 1 ? ` opacity="${coordinate(opacity)}"` : ""}/>` : "";
  const roundCore = cornerCenterOption?.type === "dot";
  const finders = finderOrigins(count).map(([x, y], index) => drawFinder(
    x * DOTS,
    y * DOTS,
    7 * DOTS,
    5 * DOTS,
    (roundCore ? 3.35 : 3) * DOTS,
    cornerFrameOption,
    cornerCenterOption,
    "inherit",
    `${id}-finder-${index}`,
    "square"
  )).join("");
  const logoMarkup = logo ? `<g transform="scale(${DOTS})">${grid.logo(id)}</g>` : "";
  const solidPath = runPath(solid, size);
  return `<g transform="translate(${grid.x} ${grid.y}) scale(${grid.cell / DOTS})" fill="${paint.fill}">` + paint.defs + pictureMarkup + `<path d="${dots(dataLayer, size)}"${crisp}/>` + finders + logoMarkup + (solidPath ? `<path d="${solidPath}" shape-rendering="crispEdges"/>` : "") + "</g>";
}

// src/square.ts
function jitter(x, y, salt) {
  const n = Math.sin(x * 12.9898 + y * 78.233 + salt * 37.719) * 43758.5453;
  return (n - Math.floor(n)) * 2 - 1;
}
function drawingModule(x, y) {
  const j = (s, amp = 0.08) => coordinate(jitter(x, y, s) * amp);
  const x0 = coordinate(x + 0.03 + j(1));
  const y0 = coordinate(y + 0.03 + j(2));
  const x1 = coordinate(x + 0.97 + j(3));
  const y1 = coordinate(y + 0.03 + j(4));
  const x2 = coordinate(x + 0.97 + j(5));
  const y2 = coordinate(y + 0.97 + j(6));
  const x3 = coordinate(x + 0.03 + j(7));
  const y3 = coordinate(y + 0.97 + j(8));
  const mx0 = coordinate((x0 + x1) / 2 + j(9, 0.05));
  const my0 = coordinate((y0 + y1) / 2 + j(10, 0.05));
  const mx2 = coordinate((x2 + x3) / 2 + j(11, 0.05));
  const my2 = coordinate((y2 + y3) / 2 + j(12, 0.05));
  return `M${x0} ${y0}Q${mx0} ${my0} ${x1} ${y1}L${x2} ${y2}Q${mx2} ${my2} ${x3} ${y3}Z`;
}
function drawingHatch(x, y) {
  const j = (s, amp = 0.07) => coordinate(jitter(x, y, s) * amp);
  return `M${coordinate(x + 0.08 + j(1))} ${coordinate(y + 0.42 + j(2))}L${coordinate(x + 0.42 + j(3))} ${coordinate(y + 0.08 + j(4))}M${coordinate(x + 0.08 + j(5))} ${coordinate(y + 0.9 + j(6))}L${coordinate(x + 0.9 + j(7))} ${coordinate(y + 0.08 + j(8))}M${coordinate(x + 0.56 + j(9))} ${coordinate(y + 0.92 + j(10))}L${coordinate(x + 0.92 + j(11))} ${coordinate(y + 0.56 + j(12))}`;
}
function drawingFinder(x, y) {
  const box = (bx, by, size, salt) => {
    const j = (s) => coordinate(jitter(bx + s, by + salt, s) * 0.08);
    return `M${coordinate(bx + j(1))} ${coordinate(by + j(2))}L${coordinate(bx + size + j(3))} ${coordinate(by + j(4))}L${coordinate(bx + size + j(5))} ${coordinate(by + size + j(6))}L${coordinate(bx + j(7))} ${coordinate(by + size + j(8))}Z`;
  };
  let innerHatch = "";
  for (let dy = 1; dy <= 5; dy++) {
    for (let dx = 1; dx <= 5; dx++) {
      if (dx === 1 || dx === 5 || dy === 1 || dy === 5) innerHatch += drawingHatch(x + dx, y + dy);
    }
  }
  return `<path d="${innerHatch}" fill="none" stroke="currentColor" stroke-width="0.13" stroke-linecap="round" opacity="0.22"/><path d="${box(x + 0.5, y + 0.5, 6, 1)}" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/><path d="${box(x + 0.44, y + 0.44, 6.12, 9)}" fill="none" stroke="currentColor" stroke-width="0.18" stroke-linecap="round" stroke-linejoin="round" opacity="0.55"/><path d="${box(x + 2, y + 2, 3, 17)}"/>`;
}
function modulePath(x, y) {
  return `M${x} ${y}h1v1h-1z`;
}
function moduleOutline(x, y, style, hasModule) {
  const radius = style === "classy" ? 0.26 : style === "rounded" ? 0.25 : 0.45;
  const asymmetric = style === "classy" || style === "classy-rounded";
  const north = hasModule(x, y - 1);
  const east = hasModule(x + 1, y);
  const south = hasModule(x, y + 1);
  const west = hasModule(x - 1, y);
  const topLeft = north || west ? 0 : radius;
  const topRight = asymmetric || north || east ? 0 : radius;
  const bottomRight = south || east ? 0 : radius;
  const bottomLeft = asymmetric || south || west ? 0 : radius;
  const right = x + 1;
  const bottom = y + 1;
  return `M${x + topLeft} ${y}H${right - topRight}` + (topRight ? `Q${right} ${y} ${right} ${y + topRight}` : "") + `V${bottom - bottomRight}` + (bottomRight ? `Q${right} ${bottom} ${right - bottomRight} ${bottom}` : "") + `H${x + bottomLeft}` + (bottomLeft ? `Q${x} ${bottom} ${x} ${bottom - bottomLeft}` : "") + `V${y + topLeft}` + (topLeft ? `Q${x} ${y} ${x + topLeft} ${y}` : "") + "z";
}
function drawSquare(option, foreground, id, area, logo) {
  const { data, qrOption = {}, dotOption = {}, cornerFrameOption, cornerCenterOption } = option;
  const style = dotOption.type ?? "square";
  const modules = encodeSquare(data, qrOption, logo ? "H" : "M");
  const grid = moduleGrid(modules.size, area, Boolean(dotOption.snapPixels), logo);
  const drawingFinders = style === "drawing" && !cornerFrameOption && !cornerCenterOption;
  const paint = resolvePaint(dotOption, foreground, `${id}-dots`, {
    x: 0,
    y: 0,
    width: modules.size,
    height: modules.size
  });
  function hasModule(x, y) {
    if (x < 0 || y < 0 || x >= modules.size || y >= modules.size || !modules.get(y, x) || grid.inFinder(x, y)) {
      return false;
    }
    return Boolean(modules.isReserved(y, x)) || logo?.hideBackgroundDots === false || !grid.underLogo(x, y);
  }
  let squares = "";
  let protectedDark = "";
  let rounded = "";
  let drawing = "";
  let hatch = "";
  const shapes = [];
  for (let y = 0; y < modules.size; y++) {
    for (let x = 0; x < modules.size; x++) {
      if (!hasModule(x, y)) {
        if (style === "drawing" && !grid.inFinder(x, y) && !grid.underLogo(x, y)) hatch += drawingHatch(x, y);
        continue;
      }
      const reserved = modules.isReserved(y, x);
      if (reserved && grid.underLogo(x, y)) {
        protectedDark += modulePath(x, y);
      } else if (style === "drawing") {
        drawing += drawingModule(x, y);
      } else if (reserved || style === "square") {
        squares += modulePath(x, y);
      } else if (style === "dots") {
        shapes.push(circle(x + 0.5, y + 0.5, 0.45));
      } else if (style === "dashes") {
        shapes.push(`<rect x="${x + 0.04}" y="${y + 0.15}" width=".92" height=".7" rx=".31"/>`);
      } else {
        rounded += moduleOutline(x, y, style, hasModule);
      }
    }
  }
  const roundCore = cornerCenterOption?.type === "dot";
  const finders = finderOrigins(modules.size).map(
    ([x, y], index) => drawingFinders ? drawingFinder(x, y) : drawFinder(x, y, 7, 5, roundCore ? 3.35 : 3, cornerFrameOption, cornerCenterOption, "inherit", `${id}-finder-${index}`, "square")
  ).join("");
  const drawingMarkup = (hatch ? `<path d="${hatch}" fill="none" stroke="${paint.fill}" stroke-width="0.13" stroke-linecap="round" opacity="0.22"/>` : "") + (drawing ? `<path d="${drawing}" stroke="${paint.fill}" stroke-width="0.08" stroke-linejoin="round" stroke-linecap="round"/>` : "");
  return `<g transform="${grid.transform}" fill="${paint.fill}">` + paint.defs + (squares ? `<path d="${squares}" shape-rendering="crispEdges"/>` : "") + (rounded ? `<path d="${rounded}"/>` : "") + drawingMarkup + shapes.join("") + finders + grid.logo(id) + (protectedDark ? `<path d="${protectedDark}" shape-rendering="crispEdges"/>` : "") + "</g>";
}

// src/encode.ts
var RAYS = 72;
var STEPS = 16;
var FORMATS = [
  { data: 43, parity: 23, header: 37776 },
  // M
  { data: 46, parity: 20, header: 49926 }
  // L
];
var FINDER_RAYS = [9, 27, 63];
var ANCHOR_RAYS = /* @__PURE__ */ new Set([9, 11, 27, 29, 45, 47, 63, 65]);
var URL_ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ!#$&'()*+,/:;=?@-._~";
function multiply(left, right) {
  let value = 0;
  for (; right; right >>>= 1) {
    if (right & 1) value ^= left;
    left <<= 1;
    if (left & 256) left ^= 285;
  }
  return value;
}
function appendParity(data, count) {
  let divisor = [1];
  let root = 1;
  for (let degree = 0; degree < count; degree++) {
    const previous = divisor;
    divisor = [...previous, 0].map(
      (value, index) => value ^ multiply(previous[index - 1] ?? 0, root)
    );
    root = multiply(root, 2);
  }
  const remainder = new Uint8Array(data.length + count);
  remainder.set(data);
  for (let offset = 0; offset < data.length; offset++) {
    const leading = remainder[offset];
    for (let index = 0; index < divisor.length; index++) {
      remainder[offset + index] ^= multiply(leading, divisor[index]);
    }
  }
  remainder.set(data);
  return remainder;
}
function dataColumns(ray) {
  if (FINDER_RAYS.some((finder) => Math.abs(ray - finder) <= 1) || ray === 42 || ray === 48) {
    return 384;
  }
  if (ray === 43) return 176;
  if (ray >= 44 && ray <= 46) return 0;
  if (ray === 47) return 128;
  if (ray === 11 || ray === 29 || ray === 65 || ray % 2 === 0) return 32640;
  return 32688;
}
function packAlphanumericUrl(url) {
  const digits = Array.from(url, (character) => URL_ALPHABET.indexOf(character));
  if (digits.some((digit) => digit < 0)) return;
  const convert = (input, radix, base) => {
    const output = [];
    let carry = 0;
    for (const value of input) {
      carry = carry * radix + value;
      while (carry >= base) {
        output.push(carry % base);
        carry = Math.floor(carry / base);
      }
    }
    if (carry) output.push(carry);
    return output.reverse();
  };
  const symbols = convert(convert(digits, 82, 256), 256, 45);
  const bits = [];
  const append = (value, width) => {
    for (let shift = width - 1; shift >= 0; shift--) bits.push(value >> shift & 1);
  };
  append(2, 4);
  append(symbols.length, 9);
  for (let index = 0; index < symbols.length; index += 2) {
    const next = symbols[index + 1];
    if (next === void 0) append(symbols[index], 6);
    else append(symbols[index] * 45 + next, 11);
  }
  return bits;
}
function parseHttps(url) {
  if (typeof url !== "string" || !url.startsWith("https://")) return void 0;
  try {
    return new URL(url);
  } catch {
    return void 0;
  }
}
function encodeRadialUrl(url, reserveBadgeSlot = true) {
  const parsed = parseHttps(url);
  if (!parsed?.hostname || parsed.username || parsed.password || /[\s\x00-\x1f\x7f]/.test(url)) {
    throw new TypeError("Sunflower QR data must be an HTTPS URL without credentials or raw whitespace.");
  }
  if (url.length > 60) throw new RangeError("The URL exceeds sunflower QR capacity (60 characters).");
  const payload = new TextEncoder().encode(url);
  const byteMode = payload.length + 3 <= FORMATS[1].data;
  const bits = byteMode ? void 0 : packAlphanumericUrl(url);
  const bitLength = byteMode ? (payload.length + 3) * 8 : bits?.length ?? Infinity;
  const format = FORMATS.find(({ data: data2 }) => bitLength <= data2 * 8);
  if (!format) throw new RangeError("The URL exceeds sunflower QR capacity.");
  const data = new Uint8Array(format.data);
  if (bits) {
    bits.forEach((bit, index) => {
      data[index >> 3] |= bit << 7 - index % 8;
    });
  } else {
    data.set([113, 164, payload.length]);
    data.set(payload, 3);
  }
  const paddingStart = Math.ceil((bitLength + 4) / 8);
  for (let index = paddingStart; index < data.length; index++) {
    data[index] = (index - paddingStart) % 2 === 0 ? 236 : 17;
  }
  const codewords = appendParity(data, format.parity);
  let bitIndex = 0;
  return Array.from({ length: RAYS }, (_, ray) => {
    const cells = Array(STEPS).fill(0);
    const positions = dataColumns(ray);
    for (let step = 0; step < STEPS - 1; step++) {
      if (!(positions & 1 << step)) continue;
      if (bitIndex < codewords.length * 8) {
        const bit = codewords[bitIndex >> 3] >> 7 - bitIndex % 8 & 1;
        const masked = (ray + step) % 3 === 0 !== ray < 51;
        cells[step] = bit ^ Number(masked);
      }
      bitIndex++;
    }
    if (ray % 2) {
      cells[3] = 1;
      cells[6] = format.header >> 17 - (ray - 1) / 2 % 18 & 1;
    }
    if (ANCHOR_RAYS.has(ray)) {
      cells[4] = cells[5] = 1;
    }
    if (!reserveBadgeSlot && ray >= 42 && ray <= 48) {
      const normalPositions = ray % 2 === 0 ? 32640 : 32688;
      const unused = normalPositions & ~positions;
      for (let step = 7; step < STEPS - 1; step++) {
        if (!(unused & 1 << step)) continue;
        cells[step] = (ray * 17 + step * 31 ^ ray * step) & 1;
      }
    }
    cells[15] = cells[14];
    return cells;
  });
}

// src/sunflower.ts
var CELL = GRID_SIZE / 54;
function point(ray, step) {
  const angle = ray * Math.PI / 36;
  const radius = (step + 10.5) * CELL;
  return [
    coordinate(GRID_CENTER - Math.cos(angle) * radius),
    coordinate(GRID_CENTER - Math.sin(angle) * radius)
  ];
}
function drawRun(marks, ray, start, end, paint) {
  const [x, y] = point(ray, start);
  if (start === end) {
    marks.push(circle(x, y, 5.42));
    return;
  }
  const [endX, endY] = point(ray, end);
  marks.push(`<path d="M${x} ${y}L${endX} ${endY}" stroke="${paint}" stroke-width="10.83" stroke-linecap="round"/>`);
}
function drawCells(cells, ray, style, paint) {
  const marks = [];
  let runStart = -1;
  for (let step = 0; step <= cells.length; step++) {
    if (style === "classic") {
      if (cells[step] && runStart < 0) runStart = step;
      if (!cells[step] && runStart >= 0) {
        drawRun(marks, ray, runStart, step - 1, paint);
        runStart = -1;
      }
      continue;
    }
    if (!cells[step]) continue;
    const [x, y] = point(ray, step);
    if (style === "dots") {
      marks.push(circle(x, y, 4.65));
    } else if (style === "drawing") {
      const jx = coordinate(Math.sin(ray * 13.7 + step * 7.3) * 1.4);
      const jy = coordinate(Math.cos(ray * 9.1 + step * 11.9) * 1.4);
      const r = coordinate(4.4 + Math.sin(ray + step) * 0.7);
      marks.push(circle(coordinate(x + jx), coordinate(y + jy), r));
    } else {
      const radius = style === "blocks" ? 0 : style === "classy" ? 1.2 : 3.25;
      const height = style === "dashes" ? 6.5 : 8.7;
      marks.push(`<rect x="-4.35" y="${-height / 2}" width="8.7" height="${height}" rx="${radius}" transform="translate(${x} ${y}) rotate(${ray * 5})"/>`);
    }
  }
  return marks.join("");
}
function drawSunflower(option, foreground, id) {
  const { data, dotOption = {}, cornerFrameOption, cornerCenterOption, badge } = option;
  const type = dotOption.type ?? "classic";
  const paint = resolvePaint(dotOption, foreground, `${id}-dots`, {
    x: 0,
    y: 0,
    width: GRID_SIZE,
    height: GRID_SIZE
  });
  const rays = encodeRadialUrl(data, Boolean(badge));
  const marks = rays.map((cells, ray) => drawCells(cells, ray, type, paint.fill)).join("");
  const finders = FINDER_RAYS.map((ray) => {
    const [x, y] = point(ray, 12);
    return drawFinder(
      x - 27.78,
      y - 27.78,
      55.56,
      37.78,
      11.12,
      cornerFrameOption,
      cornerCenterOption,
      "inherit",
      `${id}-finder-${ray}`,
      "dot"
    );
  }).join("");
  return paint.defs + `<g fill="${paint.fill}">${marks}${finders}</g>`;
}

// src/text.ts
var DEFAULT_FONT_FAMILY = "PingFang SC, Microsoft YaHei, Noto Sans CJK SC, Noto Sans SC, WenQuanYi Micro Hei, Source Han Sans SC, Arial, sans-serif";
var graphemes = new Intl.Segmenter(void 0, { granularity: "grapheme" });
function graphemeWidth(value) {
  if (/^\s$/.test(value)) return 0.4;
  if (/^[MW@%]$/.test(value)) return 1;
  if (/^[A-Z]$/.test(value)) return 0.8;
  return /^[\p{ASCII}]$/u.test(value) ? 0.7 : 1.1;
}
function wrapText(value, capacity) {
  const lines = [];
  for (const paragraph of value.trim().split(/\r\n?|\n/)) {
    let line = "";
    let width = 0;
    for (const word of paragraph.trim().split(/\s+/)) {
      const characters = [...graphemes.segment(word)].map(({ segment }) => segment);
      const wordWidth = characters.reduce((total, character) => total + graphemeWidth(character), 0);
      if (line && width + wordWidth + 0.4 > capacity) {
        lines.push(line);
        line = "";
        width = 0;
      }
      if (line) {
        line += " ";
        width += 0.4;
      }
      for (const character of characters) {
        const nextWidth = graphemeWidth(character);
        if (line && width + nextWidth > capacity) {
          lines.push(line);
          line = "";
          width = 0;
        }
        line += character;
        width += nextWidth;
      }
    }
    lines.push(line);
  }
  return lines;
}
function resolveTextOption(width, option = {}) {
  const {
    titleSize = width * 0.065,
    descriptionSize = width * 0.05,
    titleColor = "#171717",
    descriptionColor = "#454545",
    marginTop = 8,
    gap = 4,
    fontFamily
  } = option;
  if (!Number.isFinite(marginTop) || marginTop < -width * 0.15 || marginTop > width * 0.3) {
    throw new RangeError("textOption.marginTop must be between -15% and 30% of width.");
  }
  if (!Number.isFinite(gap) || gap < 0 || gap > width * 0.2) {
    throw new RangeError("textOption.gap must be non-negative and at most 20% of width.");
  }
  for (const fontSize of [titleSize, descriptionSize]) {
    if (!Number.isFinite(fontSize) || fontSize <= 0 || fontSize > width * 0.4) {
      throw new RangeError("Font size must be greater than zero and at most 40% of width.");
    }
  }
  checkColor(titleColor);
  checkColor(descriptionColor);
  return {
    titleSize,
    descriptionSize,
    titleColor,
    descriptionColor,
    marginTop,
    gap,
    fontFamily: fontFamily?.trim() ? `${fontFamily.trim()}, ${DEFAULT_FONT_FAMILY}` : DEFAULT_FONT_FAMILY
  };
}
function drawText(width, codeHeight, title, description, option = {}, codeMargin = 0) {
  const text = resolveTextOption(width, option);
  if (!title?.trim() && !description?.trim()) return { markup: "", height: codeHeight };
  const sections = [
    { value: title, fontSize: text.titleSize, color: text.titleColor, weight: 700 },
    { value: description, fontSize: text.descriptionSize, color: text.descriptionColor, weight: 400 }
  ];
  const markup = [];
  let top = codeHeight - codeMargin + text.marginTop;
  let renderedSections = 0;
  for (const { value, fontSize, color, weight } of sections) {
    if (!value?.trim()) continue;
    if (renderedSections > 0) top += text.gap;
    const lines = wrapText(value, width * 0.86 / fontSize);
    markup.push(`<text x="${width / 2}" text-anchor="middle" font-family="${escapeXml(text.fontFamily)}" font-size="${fontSize}" font-weight="${weight}" fill="${color}">` + lines.map(
      (line, index) => `<tspan x="${width / 2}" y="${coordinate(top + fontSize * (0.9 + index * 1.25))}">${escapeXml(line)}</tspan>`
    ).join("") + "</text>");
    top += fontSize * (0.1 + lines.length * 1.25);
    renderedSections++;
  }
  return { markup: markup.join(""), height: Math.ceil(Math.max(codeHeight, top + Math.max(codeMargin, width * 0.03))) };
}

// src/svg.ts
var BASE64_IMAGE = /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/;
var MAX_BADGE_SIZE = 112 / GRID_SIZE;
var MAX_LOGO_SIZE = 0.34;
var DOT_STYLES = {
  square: [
    "square",
    "rounded",
    "extra-rounded",
    "classy",
    "classy-rounded",
    "dots",
    "dashes",
    "drawing"
  ],
  sunflower: ["classic", "dots", "blocks", "dashes", "classy", "classy-rounded", "drawing"],
  halftone: []
};
var FINDER_STYLES = [
  "square",
  "rounded",
  "extra-rounded",
  "classy",
  "classy-rounded",
  "dot"
];
var LABELS = {
  square: "Square QR code",
  sunflower: "Sunflower QR code",
  halftone: "Halftone QR code"
};
function checkImage(image, name, allowRemote) {
  if (typeof image === "string" && BASE64_IMAGE.test(image)) return;
  if (allowRemote && typeof image === "string" && image.startsWith("https://")) {
    try {
      const url = new URL(image);
      if (!url.username && !url.password) return;
    } catch {
    }
  }
  throw new TypeError(`${name} must be a base64 PNG, JPEG or WebP data URL${allowRemote ? " or an HTTPS URL" : ""}.`);
}
function checkRange(value, min, max, message) {
  if (!Number.isFinite(value) || value < min || value > max) throw new RangeError(message);
}
function resolveLogo(option, template, side) {
  const {
    size = template === "sunflower" ? 0.29 : 0.23,
    shape = "circle",
    margin,
    borderWidth = coordinate(side * 0.012),
    borderColor = "#ffffff",
    hideBackgroundDots = true,
    crossOrigin
  } = option.logoOption ?? {};
  checkRange(size, Number.MIN_VALUE, MAX_LOGO_SIZE, "logoOption.size must be greater than 0 and at most 0.34.");
  if (margin !== void 0) {
    checkRange(margin, 0, side * 0.08, "logoOption.margin must be non-negative and at most 8% of the code side.");
  }
  checkRange(borderWidth, 0, side * 0.08, "logoOption.borderWidth must be non-negative and at most 8% of the code side.");
  checkColor(borderColor);
  if (shape !== "circle" && shape !== "square" && shape !== "rounded") throw new TypeError("Unknown logo shape.");
  if (crossOrigin !== void 0 && crossOrigin !== "anonymous" && crossOrigin !== "use-credentials") {
    throw new TypeError("Unknown logoOption.crossOrigin value.");
  }
  if (option.image == null) return void 0;
  checkImage(option.image, "image", true);
  return { image: option.image, size, shape, margin, borderWidth, borderColor, hideBackgroundDots, crossOrigin };
}
function checkHalftone(halftone) {
  if (!halftone) throw new TypeError("Halftone codes need halftoneOption.image.");
  checkImage(halftone.image, "halftoneOption.image", true);
  const { shape = "square", opacity = 1, brightness = 1, contrast = 1 } = halftone;
  if (shape !== "square" && shape !== "circle") throw new TypeError("halftoneOption.shape must be square or circle.");
  checkRange(opacity, 0, 1, "halftoneOption.opacity must be between 0 and 1.");
  checkRange(brightness, 0.2, 3, "halftoneOption.brightness must be between 0.2 and 3.");
  checkRange(contrast, 0.2, 3, "halftoneOption.contrast must be between 0.2 and 3.");
}
function drawSunflowerSymbol(option, color, id, side, logo) {
  const { badge, badgeOption } = option;
  let badgeMarkup = "";
  if (badge) {
    const badgeSize = badgeOption?.size ?? MAX_BADGE_SIZE;
    checkRange(badgeSize, Number.MIN_VALUE, MAX_BADGE_SIZE, "badgeOption.size must be greater than 0 and at most 112/600.");
    if (typeof badge === "string") checkImage(badge, "badge", false);
    const background = option.backgroundOption?.color;
    badgeMarkup = drawBadge(
      badge,
      476,
      coordinate(GRID_SIZE * badgeSize),
      !background || background === "transparent" ? "#ffffff" : background,
      `${id}-badge`
    );
  }
  const scale = side / GRID_SIZE;
  const logoMarkup = logo ? drawImage(
    logo.image,
    GRID_CENTER,
    GRID_CENTER,
    Math.max(1, coordinate(GRID_SIZE * logo.size - (logo.margin ? 2 * logo.margin / scale : 0))),
    `${id}-logo`,
    logo.shape,
    logo.crossOrigin,
    { width: logo.borderWidth / scale, color: logo.borderColor }
  ) : "";
  return drawSunflower(option, color, id) + logoMarkup + badgeMarkup;
}
var nextId = 0;
function renderQr(rawOption, picture) {
  const option = applyPreset(rawOption);
  const template = templateOf(option);
  if (!Object.hasOwn(LABELS, template)) throw new TypeError("Unknown QR template.");
  if (option.type !== void 0 && option.type !== "canvas" && option.type !== "svg") {
    throw new TypeError("Unknown preview element.");
  }
  const { size = 600, width = size, height = size, margin = 0 } = option;
  if (![width, height].every((value) => Number.isInteger(value) && value >= 1 && value <= 4096)) {
    throw new RangeError("width and height must be integers from 1 to 4096 pixels.");
  }
  const side = Math.min(width, height) - 2 * margin;
  if (!Number.isFinite(margin) || margin < 0 || side <= 0) {
    throw new RangeError("margin must be non-negative and smaller than half the shortest side.");
  }
  const area = { side, x: (width - side) / 2, y: (height - side) / 2 };
  const dotType = option.dotOption?.type;
  if (dotType !== void 0 && !DOT_STYLES[template].includes(dotType)) {
    throw new TypeError(template === "halftone" ? "Halftone codes have no dot styles; use halftoneOption.shape." : `Unknown ${template} dot style: ${dotType}.`);
  }
  for (const key2 of ["cornerFrameOption", "cornerCenterOption"]) {
    const type = option[key2]?.type;
    if (type !== void 0 && !FINDER_STYLES.includes(type)) throw new TypeError(`Unknown ${key2}.type: ${type}.`);
  }
  const round = option.backgroundOption?.round ?? 0;
  checkRange(round, 0, 1, "backgroundOption.round must be between 0 and 1.");
  const color = option.dotOption?.color ?? option.dotOption?.gradient?.colorStops?.[0]?.color ?? "#000000";
  checkColor(color);
  const logo = resolveLogo(option, template, side);
  const needsId = logo || option.backgroundOption?.gradient || option.dotOption?.gradient || option.cornerFrameOption?.gradient || option.cornerCenterOption?.gradient || option.template !== "square" && option.template !== "halftone" && option.badge;
  const id = needsId ? `huama-qr-${++nextId}` : "huama-qr";
  let symbol;
  if (option.template === "square") {
    symbol = drawSquare(option, color, id, area, logo);
  } else if (option.template === "halftone") {
    checkHalftone(option.halftoneOption);
    const image = getDecodedImage(option.halftoneOption.image);
    if (!image && picture === "require") {
      throw new Error("The halftone picture has not been decoded yet. In the browser await qr.append() or qr.update(); in Node.js use getRawData() from huama-qr/node.");
    }
    symbol = drawHalftone(option, color, id, area, logo, image);
  } else {
    symbol = drawSunflowerSymbol(option, color, id, side, logo);
  }
  const text = drawText(width, height, option.title, option.description, option.textOption, area.y);
  const background = resolvePaint(option.backgroundOption, "transparent", `${id}-background`, {
    x: 0,
    y: 0,
    width,
    height: text.height
  });
  const radius = round > 0 ? coordinate(Math.min(width, text.height) / 2 * round) : 0;
  const corner = radius > 0 ? ` rx="${radius}" ry="${radius}"` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${text.height}" viewBox="0 0 ${width} ${text.height}" role="img" aria-label="${LABELS[template]}">` + background.defs + `<rect width="${width}" height="${text.height}" fill="${background.fill}"${corner}/><g transform="translate(${area.x} ${area.y}) scale(${side / GRID_SIZE})" fill="${color}" color="${color}">` + symbol + "</g>" + text.markup + "</svg>";
}

// src/options.ts
var NESTED = /* @__PURE__ */ new Set([
  "dotOption",
  "cornerFrameOption",
  "cornerCenterOption",
  "backgroundOption",
  "logoOption",
  "textOption",
  "qrOption",
  "badgeOption",
  "halftoneOption"
]);
var TEMPLATE_ONLY = {
  qrOption: ["square", "halftone"],
  badge: ["sunflower"],
  badgeOption: ["sunflower"],
  halftoneOption: ["halftone"]
};
function retarget(option, from, to) {
  if (from === to) return { ...option };
  const next = { ...option, template: to };
  delete next.preset;
  for (const [key2, templates] of Object.entries(TEMPLATE_ONLY)) {
    if (!templates.includes(to)) delete next[key2];
  }
  if (option.dotOption) {
    const { type, snapPixels, ...paint } = option.dotOption;
    next.dotOption = {
      ...paint,
      ...typeof type === "string" && DOT_STYLES[to].includes(type) ? { type } : {},
      ...to === "square" && snapPixels !== void 0 ? { snapPixels } : {}
    };
  }
  return next;
}
function mergeOption(current, update) {
  const next = retarget(current, templateOf(current), update.template ?? templateOf(current));
  for (const [key2, value] of Object.entries(update)) {
    if (value === void 0 || key2 === "template") continue;
    if (!NESTED.has(key2)) next[key2] = value;
    else if (value === null) delete next[key2];
    else next[key2] = { ...next[key2], ...value };
  }
  return next;
}

// src/index.ts
function pictureOf(option) {
  return option.template === "halftone" ? option.halftoneOption?.image : void 0;
}
function isRemote(source) {
  return typeof source === "string" && source.startsWith("https://");
}
var HuamaQr = class {
  option;
  svg;
  complete;
  element;
  extension;
  /** Bumped on every change so stale async work can bail out. */
  version = 0;
  constructor(option) {
    this.option = structuredClone(option);
    const { svg, complete } = this.render(this.option);
    this.svg = svg;
    this.complete = complete;
  }
  /** Insert the preview into `container`. Resolves once it shows the finished code. */
  async append(container) {
    await this.ready();
    const version = this.version;
    const element = await this.createPreview(container.ownerDocument);
    container.appendChild(element);
    this.element?.remove();
    this.element = element;
    if (version !== this.version) await this.refreshPreview();
  }
  destroy() {
    this.version++;
    this.element?.remove();
    this.element = void 0;
  }
  /**
   * Change part of the option. Nested option objects merge shallowly and `null` resets one.
   * Invalid input throws synchronously and keeps the previous code.
   */
  update(update) {
    return this.setOption(mergeOption(this.option, structuredClone(update)));
  }
  /** Replace the whole option, e.g. from a reactive form. */
  setOption(option) {
    const next = structuredClone(option);
    const rendered = this.render(next);
    this.option = next;
    this.commit(rendered);
    return this.refreshPreview();
  }
  /** The current SVG. For halftone codes, await `append()`, `update()` or `setOption()` first. */
  toSvg() {
    return this.svg;
  }
  applyExtension(extension) {
    const rendered = this.render(this.option, extension);
    this.extension = extension;
    this.commit(rendered);
    return this.refreshPreview();
  }
  deleteExtension() {
    const rendered = this.render(this.option, null);
    this.extension = void 0;
    this.commit(rendered);
    return this.refreshPreview();
  }
  async getRawData(extension = "svg", scale = 1) {
    if (extension === "svg") {
      const embed = typeof document !== "undefined" && this.option.logoOption?.embed !== false;
      return svgBlob(await this.exportSvg(embed));
    }
    if (extension !== "png") throw new TypeError("Unsupported file extension; use svg or png.");
    if (typeof document === "undefined") {
      throw new Error("For PNG export on Node.js, use getRawData() or renderPng() from huama-qr/node.");
    }
    const canvas = document.createElement("canvas");
    await paintCanvas(canvas, await this.exportSvg(true), scale);
    return pngBlob(canvas);
  }
  async toDataUrl(extension = "svg", scale = 1) {
    if (extension === "svg") {
      const embed = typeof document !== "undefined" && this.option.logoOption?.embed !== false;
      return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(await this.exportSvg(embed))}`;
    }
    return blobToDataUrl(await this.getRawData(extension, scale));
  }
  async download({ name = "huama-qr", extension = "svg", scale = 2 } = {}) {
    if (typeof document === "undefined") throw new Error("download requires a browser.");
    const file = await this.getRawData(extension, extension === "svg" ? 1 : scale);
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    const suffix = `.${extension}`;
    link.download = name.toLowerCase().endsWith(suffix) ? name : `${name}${suffix}`;
    link.href = url;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1e3);
  }
  commit(rendered) {
    this.version++;
    this.svg = rendered.svg;
    this.complete = rendered.complete;
  }
  /** `extension` undefined keeps the current one, null renders without. */
  render(option, extension = this.extension) {
    const picture = pictureOf(option);
    const complete = !picture || Boolean(getDecodedImage(picture));
    const svg = renderQr(option, "skip");
    if (!extension) return { svg, complete };
    const owner = this.element?.ownerDocument ?? globalThis.document;
    if (!owner) throw new Error("SVG extensions require a browser document.");
    const element = parseSvg(owner, svg);
    extension(element, structuredClone(option));
    return { svg: element.outerHTML, complete };
  }
  /** Wait until the current code includes its halftone picture. */
  async ready() {
    while (!this.complete) {
      if (typeof document === "undefined") {
        throw new Error("Halftone pictures are decoded in the browser; on Node.js use getRawData() from huama-qr/node.");
      }
      const version = this.version;
      await loadImage(pictureOf(this.option), decodeImage);
      if (version === this.version) this.commit(this.render(this.option));
    }
  }
  async exportSvg(embed) {
    await this.ready();
    const { option, svg } = this;
    if (!embed || !isRemote(option.image)) return svg;
    const image = await embedImage(option.image, option.logoOption?.crossOrigin);
    return this.render({ ...option, image }).svg;
  }
  async createPreview(document2) {
    if (this.option.type !== "canvas") return parseSvg(document2, this.svg);
    const canvas = document2.createElement("canvas");
    const dpr = Math.min(2, globalThis.devicePixelRatio || 1);
    await paintCanvas(canvas, await this.exportSvg(true), dpr);
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", `${templateOf(this.option)} QR code`);
    canvas.style.width = `${canvas.width / dpr}px`;
    canvas.style.height = `${canvas.height / dpr}px`;
    return canvas;
  }
  /** Swap the preview for the current code, keeping the old one until the new one is ready. */
  async refreshPreview() {
    await this.ready();
    const element = this.element;
    if (!element) return;
    const version = this.version;
    const next = await this.createPreview(element.ownerDocument);
    if (version !== this.version || this.element !== element) return;
    element.replaceWith(next);
    this.element = next;
  }
};
var src_default = HuamaQr;

// playground/main.ts
var defaultStyle = () => ({
  margin: 20,
  background: { transparent: true, color: "#ffffff", round: 0 },
  dots: { mode: "solid", color: "#171717", from: "#171717", to: "#525252", gradient: "linear", angle: 45 },
  finder: {
    frame: "",
    frameColor: "#171717",
    frameFollow: true,
    center: "",
    centerColor: "#171717",
    centerFollow: true
  },
  text: { marginTop: 8, gap: 4, titleColor: "#171717", descriptionColor: "#454545" }
});
var state = {
  ...defaultStyle(),
  template: "square",
  preset: null,
  data: "https://example.com/coffee",
  title: "Shanlan Coffee",
  description: "Scan for menu",
  size: 360,
  level: "",
  version: 0,
  logo: { image: null, shape: "circle", size: 0.24, borderWidth: 6, borderColor: "#ffffff" },
  square: { style: "square" },
  sunflower: { style: "classic", badge: "builtin", badgeImage: null },
  halftone: { image: "", shape: "square", opacity: 1, brightness: 1.25, contrast: 1.15 }
};
var lang = "en";
var I18N = {
  en: {
    "tpl.square": "Square",
    "tpl.sunflower": "Sunflower",
    "tpl.halftone": "Halftone",
    presets: "Presets",
    "sec.content": "Content",
    "sec.picture": "Picture",
    "sec.dots": "Dot Style",
    "sec.colors": "Colors",
    "sec.finders": "Finders",
    "sec.logo": "Logo",
    "sec.badge": "Corner Badge",
    "sec.layout": "Size & Caption",
    "field.data": "Data",
    "field.title": "Title",
    "field.desc": "Description",
    "field.errorCorrectionLevel": "Error Correction",
    "field.dotShape": "Dot Shape",
    "field.opacity": "Opacity",
    "field.version": "Version",
    "field.brightness": "Brightness",
    "field.contrast": "Contrast",
    "field.dots": "Dots",
    "field.dotColor": "Dot Color",
    "field.start": "Start",
    "field.end": "End",
    "field.gradType": "Type",
    "field.angle": "Angle",
    "field.bg": "Background",
    "field.bgColor": "Background Color",
    "field.frameStyle": "Frame",
    "field.frameColor": "Frame Color",
    "field.centerStyle": "Center",
    "field.centerColor": "Center Color",
    "field.follow": "Follow dots",
    "field.shape": "Shape",
    "field.size": "Size",
    "field.border": "Border",
    "field.borderColor": "Border Color",
    "field.margin": "Margin",
    "field.round": "Corner Radius",
    "field.titleTop": "Title Gap",
    "field.descGap": "Desc Gap",
    "field.titleColor": "Title Color",
    "field.descColor": "Desc Color",
    "ph.data": "URL or text",
    "ph.optional": "Optional",
    "hint.sunflower": "HTTPS URL (max 60 chars)",
    "drop.title": "Drop or choose an image",
    "btn.upload": "Upload",
    "btn.sample": "Sample",
    "btn.remove": "Remove",
    "btn.dlPng": "Download PNG",
    "btn.dlSvg": "Download SVG",
    "btn.copy": "Copy",
    "code.title": "Config",
    "opt.auto": "Auto",
    "opt.square": "Square",
    "opt.circle": "Circle",
    "opt.rounded": "Rounded",
    "opt.solid": "Solid",
    "opt.gradient": "Gradient",
    "opt.linear": "Linear",
    "opt.radial": "Radial",
    "opt.transparent": "Transparent",
    "opt.none": "None",
    "opt.link": "Link",
    "opt.custom": "Custom"
  },
  zh: {
    "tpl.square": "\u6807\u51C6\u7801",
    "tpl.sunflower": "\u8475\u82B1\u7801",
    "tpl.halftone": "\u56FE\u7247\u7801",
    presets: "\u9884\u8BBE",
    "sec.content": "\u5185\u5BB9",
    "sec.picture": "\u5E95\u56FE",
    "sec.dots": "\u70B9\u9635\u6837\u5F0F",
    "sec.colors": "\u989C\u8272",
    "sec.finders": "\u5B9A\u4F4D\u89D2",
    "sec.logo": "\u4E2D\u5FC3 Logo",
    "sec.badge": "\u53F3\u4E0B\u89D2\u6807",
    "sec.layout": "\u5C3A\u5BF8\u4E0E\u6587\u5B57",
    "field.data": "\u626B\u7801\u5185\u5BB9",
    "field.title": "\u6807\u9898",
    "field.desc": "\u63CF\u8FF0",
    "field.errorCorrectionLevel": "\u5BB9\u9519\u7B49\u7EA7",
    "field.dotShape": "\u7F51\u70B9\u5F62\u72B6",
    "field.opacity": "\u5E95\u56FE\u6D53\u5EA6",
    "field.version": "\u7248\u672C",
    "field.brightness": "\u4EAE\u5EA6",
    "field.contrast": "\u5BF9\u6BD4\u5EA6",
    "field.dots": "\u7801\u70B9",
    "field.dotColor": "\u7801\u70B9\u989C\u8272",
    "field.start": "\u8D77\u59CB\u8272",
    "field.end": "\u7ED3\u675F\u8272",
    "field.gradType": "\u6E10\u53D8\u7C7B\u578B",
    "field.angle": "\u89D2\u5EA6",
    "field.bg": "\u80CC\u666F",
    "field.bgColor": "\u80CC\u666F\u989C\u8272",
    "field.frameStyle": "\u5916\u6846\u6837\u5F0F",
    "field.frameColor": "\u5916\u6846\u989C\u8272",
    "field.centerStyle": "\u4E2D\u5FC3\u6837\u5F0F",
    "field.centerColor": "\u4E2D\u5FC3\u989C\u8272",
    "field.follow": "\u8DDF\u968F\u7801\u70B9",
    "field.shape": "\u5F62\u72B6",
    "field.size": "\u5927\u5C0F",
    "field.border": "\u63CF\u8FB9",
    "field.borderColor": "\u63CF\u8FB9\u989C\u8272",
    "field.margin": "\u8FB9\u8DDD",
    "field.round": "\u80CC\u666F\u5706\u89D2",
    "field.titleTop": "\u6807\u9898\u4E0A\u95F4\u8DDD",
    "field.descGap": "\u63CF\u8FF0\u95F4\u8DDD",
    "field.titleColor": "\u6807\u9898\u989C\u8272",
    "field.descColor": "\u63CF\u8FF0\u989C\u8272",
    "ph.data": "\u94FE\u63A5\u6216\u6587\u672C",
    "ph.optional": "\u53EF\u9009",
    "hint.sunflower": "\u4EC5\u652F\u6301 60 \u5B57\u7B26\u4EE5\u5185\u7684 HTTPS \u94FE\u63A5",
    "drop.title": "\u62D6\u5165\u6216\u9009\u62E9\u4E00\u5F20\u56FE\u7247",
    "btn.upload": "\u4E0A\u4F20",
    "btn.sample": "\u793A\u4F8B\u56FE",
    "btn.remove": "\u79FB\u9664",
    "btn.dlPng": "\u4E0B\u8F7D PNG",
    "btn.dlSvg": "\u4E0B\u8F7D SVG",
    "btn.copy": "\u590D\u5236",
    "code.title": "\u914D\u7F6E\u4EE3\u7801",
    "opt.auto": "\u81EA\u52A8",
    "opt.square": "\u65B9\u5F62",
    "opt.circle": "\u5706\u5F62",
    "opt.rounded": "\u5706\u89D2",
    "opt.solid": "\u7EAF\u8272",
    "opt.gradient": "\u6E10\u53D8",
    "opt.linear": "\u7EBF\u6027",
    "opt.radial": "\u5F84\u5411",
    "opt.transparent": "\u900F\u660E",
    "opt.none": "\u65E0",
    "opt.link": "\u94FE\u63A5\u56FE\u6807",
    "opt.custom": "\u81EA\u5B9A\u4E49"
  }
};
var PRESET_LABELS_EN = {
  classic: "Classic",
  coffee: "Coffee",
  matcha: "Matcha",
  ocean: "Ocean",
  drawing: "Sketch",
  gold: "Amber"
};
var STYLE_LABELS_EN = {
  square: "Square",
  rounded: "Rounded",
  "extra-rounded": "Extra Round",
  classy: "Classy",
  "classy-rounded": "Classy Round",
  dots: "Dots",
  dashes: "Dashes",
  drawing: "Sketch",
  classic: "Rays",
  blocks: "Blocks"
};
var FINDER_LABELS_EN = {
  "": "Default",
  square: "Square",
  rounded: "Rounded",
  "extra-rounded": "Extra Round",
  classy: "Classy",
  "classy-rounded": "Classy Round",
  dot: "Circle"
};
var CONTENT_FIELDS = /* @__PURE__ */ new Set(["data", "title", "description", "size", "level"]);
var DERIVED = {
  "logo.enabled": () => Boolean(state.logo.image)
};
function getPath(path) {
  if (DERIVED[path]) return DERIVED[path]();
  return path.split(".").reduce((value, key2) => value?.[key2], state);
}
function setPath(path, value) {
  const keys = path.split(".");
  const last = keys.pop();
  const target = keys.reduce((object, key2) => object[key2], state);
  target[last] = value;
  if (!CONTENT_FIELDS.has(path)) state.preset = null;
}
var SQUARE_STYLES = [
  { value: "square", label: "\u65B9\u5757", icon: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="2" y="2" width="6" height="6"/><rect x="9" y="2" width="6" height="6"/><rect x="16" y="9" width="6" height="6"/><rect x="2" y="9" width="6" height="6"/><rect x="9" y="16" width="6" height="6"/><rect x="16" y="16" width="6" height="6"/></svg>' },
  { value: "rounded", label: "\u5706\u89D2", icon: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="2" y="2" width="13" height="6" rx="2"/><rect x="2" y="9" width="6" height="6" rx="2"/><rect x="16" y="9" width="6" height="13" rx="2"/><rect x="9" y="16" width="6" height="6" rx="2"/></svg>' },
  { value: "extra-rounded", label: "\u5927\u5706\u89D2", icon: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="2" y="2" width="13" height="6" rx="3"/><rect x="2" y="9" width="6" height="6" rx="3"/><rect x="16" y="9" width="6" height="13" rx="3"/><rect x="9" y="16" width="6" height="6" rx="3"/></svg>' },
  { value: "classy", label: "\u659C\u89D2", icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 2h10v6H2V5a3 3 0 0 1 3-3zm11 7h6v10a3 3 0 0 1-3 3h-3V9zM5 9h3v6H2v-3a3 3 0 0 1 3-3zm4 7h6v3a3 3 0 0 1-3 3H9v-6z"/></svg>' },
  { value: "classy-rounded", label: "\u5706\u6DA6\u659C\u89D2", icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 2h9v6H2V6a4 4 0 0 1 4-4zm10 7h6v9a4 4 0 0 1-4 4h-2V9zM6 9h2v6H2v-2a4 4 0 0 1 4-4zm3 7h6v2a4 4 0 0 1-4 4H9v-6z"/></svg>' },
  { value: "dots", label: "\u5706\u70B9", icon: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="5" r="2.8"/><circle cx="12" cy="5" r="2.8"/><circle cx="5" cy="12" r="2.8"/><circle cx="19" cy="12" r="2.8"/><circle cx="12" cy="19" r="2.8"/><circle cx="19" cy="19" r="2.8"/></svg>' },
  { value: "dashes", label: "\u77ED\u5212", icon: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="2" y="3" width="6" height="4" rx="2"/><rect x="9" y="3" width="6" height="4" rx="2"/><rect x="2" y="10" width="6" height="4" rx="2"/><rect x="16" y="10" width="6" height="4" rx="2"/><rect x="9" y="17" width="6" height="4" rx="2"/><rect x="16" y="17" width="6" height="4" rx="2"/></svg>' },
  { value: "drawing", label: "\u624B\u7ED8", icon: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="0.8"><path d="M2.5 2.8 L8 2.2 L7.6 8.1 L2.1 7.7 Z M9.6 2.1 L15.2 2.9 L14.7 7.8 L9.1 8.2 Z M2.4 9.5 L7.8 9.2 L8.2 15 L2.1 14.6 Z M16.2 9.4 L21.8 9.8 L21.3 15.1 L15.8 14.7 Z M9.4 16.3 L15 15.9 L14.6 21.8 L9.2 21.2 Z"/></svg>' }
];
var SUNFLOWER_STYLES = [
  { value: "classic", label: "\u653E\u5C04\u7EBF", icon: '<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="12" y1="2.5" x2="12" y2="7.5"/><line x1="12" y1="16.5" x2="12" y2="21.5"/><line x1="2.5" y1="12" x2="7.5" y2="12"/><line x1="16.5" y1="12" x2="21.5" y2="12"/><line x1="5.3" y1="5.3" x2="8.8" y2="8.8"/><line x1="15.2" y1="15.2" x2="18.7" y2="18.7"/></svg>' },
  { value: "dots", label: "\u5706\u70B9", icon: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="4" r="2"/><circle cx="19" cy="8" r="2"/><circle cx="19" cy="16" r="2"/><circle cx="12" cy="20" r="2"/><circle cx="5" cy="16" r="2"/><circle cx="5" cy="8" r="2"/></svg>' },
  { value: "blocks", label: "\u65B9\u683C", icon: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="10" y="2" width="4" height="4"/><rect x="17" y="6" width="4" height="4" transform="rotate(30 19 8)"/><rect x="17" y="14" width="4" height="4" transform="rotate(-30 19 16)"/><rect x="10" y="18" width="4" height="4"/><rect x="3" y="14" width="4" height="4" transform="rotate(30 5 16)"/><rect x="3" y="6" width="4" height="4" transform="rotate(-30 5 8)"/></svg>' },
  { value: "dashes", label: "\u77ED\u5212", icon: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="10.5" y="2" width="3" height="5" rx="1.5"/><rect x="10.5" y="17" width="3" height="5" rx="1.5"/><rect x="2" y="10.5" width="5" height="3" rx="1.5"/><rect x="17" y="10.5" width="5" height="3" rx="1.5"/></svg>' },
  { value: "classy", label: "\u5FAE\u5706\u89D2", icon: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="10" y="2" width="4" height="5" rx="1"/><rect x="10" y="17" width="4" height="5" rx="1"/><rect x="2" y="10" width="5" height="4" rx="1"/><rect x="17" y="10" width="5" height="4" rx="1"/></svg>' },
  { value: "classy-rounded", label: "\u80F6\u56CA", icon: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="10" y="2" width="4" height="5" rx="2"/><rect x="10" y="17" width="4" height="5" rx="2"/><rect x="2" y="10" width="5" height="4" rx="2"/><rect x="17" y="10" width="5" height="4" rx="2"/></svg>' },
  { value: "drawing", label: "\u624B\u7ED8", icon: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12.4" cy="4.2" r="2.2"/><circle cx="18.6" cy="8.5" r="1.8"/><circle cx="19.2" cy="15.7" r="2.3"/><circle cx="11.6" cy="19.8" r="1.9"/><circle cx="5.4" cy="16.2" r="2.2"/><circle cx="4.8" cy="8.1" r="2"/></svg>' }
];
var FINDER_STYLES2 = [
  ["", "\u9ED8\u8BA4"],
  ["square", "\u65B9\u5F62"],
  ["rounded", "\u5706\u89D2"],
  ["extra-rounded", "\u5927\u5706\u89D2"],
  ["classy", "\u659C\u89D2"],
  ["classy-rounded", "\u5706\u6DA6\u659C\u89D2"],
  ["dot", "\u5706\u5F62"]
];
var SAMPLE_LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 120 120">
  <rect width="120" height="120" fill="#153e34"/>
  <circle cx="60" cy="60" r="52" fill="none" stroke="#97a680" stroke-width="1.5" opacity=".55"/>
  <path d="M27 77 48 46l12 17 11-13 22 27" fill="none" stroke="#fff2d6" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="76" cy="37" r="5.5" fill="#dfac68"/>
</svg>`;
var SAMPLE_PICTURE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240">
  <rect width="240" height="240" fill="#f3f4f6"/>
  <path d="M52 108 L44 46 L94 78 Q120 68 146 78 L196 46 L188 108 Q206 142 192 184 Q170 218 120 218 Q70 218 48 184 Q34 142 52 108 Z" fill="#374151"/>
  <path d="M62 96 L57 62 L88 82 Z M178 96 L183 62 L152 82 Z" fill="#9ca3af"/>
  <ellipse cx="120" cy="162" rx="46" ry="38" fill="#d1d5db"/>
  <ellipse cx="88" cy="134" rx="18" ry="13" fill="#ffffff"/>
  <ellipse cx="152" cy="134" rx="18" ry="13" fill="#ffffff"/>
  <circle cx="88" cy="134" r="8" fill="#111827"/>
  <circle cx="152" cy="134" r="8" fill="#111827"/>
  <path d="M111 154 L129 154 L120 165 Z" fill="#111827"/>
</svg>`;
var sampleLogo = "";
var samplePicture = "";
function dotPaint() {
  const { mode, color, from, to, gradient, angle } = state.dots;
  if (mode === "solid") return { color };
  return {
    gradient: {
      type: gradient,
      rotation: gradient === "linear" ? Number((angle * Math.PI / 180).toFixed(3)) : 0,
      colorStops: [{ offset: 0, color: from }, { offset: 1, color: to }]
    }
  };
}
function finderOption(type, color, follow) {
  if (!type && follow) return void 0;
  return { ...type ? { type } : {}, ...follow ? {} : { color } };
}
function buildOption() {
  const side = state.size - state.margin * 2;
  const { logo, finder, text, background } = state;
  const common = {
    data: state.data,
    size: state.size,
    margin: state.margin,
    title: state.title.trim() || null,
    description: state.description.trim() || null,
    backgroundOption: { color: background.transparent ? "transparent" : background.color, round: background.round },
    cornerFrameOption: finderOption(finder.frame, finder.frameColor, finder.frameFollow),
    cornerCenterOption: finderOption(finder.center, finder.centerColor, finder.centerFollow),
    image: logo.image,
    logoOption: logo.image ? {
      shape: logo.shape,
      size: logo.size,
      borderWidth: Math.min(logo.borderWidth, Math.floor(side * 0.08)),
      borderColor: logo.borderColor
    } : void 0,
    textOption: { ...text }
  };
  const level = state.level || void 0;
  const version = state.version || void 0;
  const qrOption = level || version ? { errorCorrectionLevel: level, version } : void 0;
  switch (state.template) {
    case "square":
      return {
        template: "square",
        ...common,
        dotOption: { ...dotPaint(), type: state.square.style, snapPixels: true },
        qrOption
      };
    case "sunflower": {
      const { badge, badgeImage, style } = state.sunflower;
      return {
        template: "sunflower",
        ...common,
        dotOption: { ...dotPaint(), type: style },
        badge: badge === "none" ? false : badge === "custom" && badgeImage ? badgeImage : true
      };
    }
    case "halftone": {
      const { image, shape, opacity, brightness, contrast } = state.halftone;
      return {
        template: "halftone",
        ...common,
        dotOption: dotPaint(),
        qrOption,
        halftoneOption: { image, shape, opacity, brightness, contrast }
      };
    }
  }
}
function applyPresetToState(template, name) {
  const presets = QR_PRESETS[template];
  const { style } = presets[name];
  Object.assign(state, defaultStyle());
  state.margin = style.margin ?? 20;
  const dot = style.dotOption ?? {};
  const stops = dot.gradient?.colorStops ?? [];
  state.dots.mode = dot.gradient ? "gradient" : "solid";
  state.dots.color = dot.color ?? stops[0]?.color ?? "#000000";
  if (dot.gradient) {
    state.dots.from = stops[0]?.color ?? state.dots.from;
    state.dots.to = stops.at(-1)?.color ?? state.dots.to;
    state.dots.gradient = dot.gradient.type;
    state.dots.angle = Math.round((dot.gradient.rotation ?? 0) * 180 / Math.PI);
  }
  if (template === "square" && dot.type) state.square.style = dot.type;
  if (template === "sunflower" && dot.type) state.sunflower.style = dot.type;
  const { cornerFrameOption: frame, cornerCenterOption: center } = style;
  Object.assign(state.finder, {
    frame: frame?.type ?? "",
    frameColor: frame?.color ?? state.dots.color,
    frameFollow: !frame?.color,
    center: center?.type ?? "",
    centerColor: center?.color ?? state.dots.color,
    centerFollow: !center?.color
  });
  state.background.round = style.backgroundOption?.round ?? 0;
  state.logo.shape = style.logoOption?.shape ?? "circle";
  state.logo.borderColor = style.logoOption?.borderColor ?? "#ffffff";
  Object.assign(state.text, {
    titleColor: style.textOption?.titleColor ?? state.text.titleColor,
    descriptionColor: style.textOption?.descriptionColor ?? state.text.descriptionColor
  });
  if (template === "sunflower") state.sunflower.badge = style.badge ? "builtin" : "none";
  if (template === "halftone") state.halftone.shape = style.halftoneOption?.shape ?? "square";
  state.preset = name;
}
var $ = (id) => document.getElementById(id);
var qr = null;
var renderTicket = 0;
var renderQueued = false;
var lastCode = "";
function scheduleRender() {
  if (renderQueued) return;
  renderQueued = true;
  requestAnimationFrame(() => {
    renderQueued = false;
    void render();
  });
}
function formatCode(option) {
  const placeholders = {
    image: "<Logo \u7684 base64 Data URL>",
    badge: "<\u89D2\u6807\u7684 base64 Data URL>"
  };
  const json = JSON.stringify(option, (key2, value) => {
    if (typeof value !== "string" || !value.startsWith("data:")) return value;
    return placeholders[key2] ?? "<\u56FE\u7247\u7684 base64 Data URL>";
  }, 2);
  return `const qr = new HuamaQr(${json});`;
}
async function render() {
  const ticket = ++renderTicket;
  syncForm();
  const banner = $("errorBanner");
  const preview = $("preview");
  try {
    const option = buildOption();
    lastCode = formatCode(option);
    $("codeOutput").textContent = lastCode;
    if (!qr) qr = new src_default(option);
    else await qr.setOption(option);
    if (!preview.firstElementChild) await qr.append(preview);
    if (ticket === renderTicket) banner.hidden = true;
  } catch (error) {
    if (ticket !== renderTicket) return;
    banner.textContent = `\u65E0\u6CD5\u751F\u6210\uFF1A${error instanceof Error ? error.message : String(error)}`;
    banner.hidden = false;
  }
}
var FORMATS2 = {
  px: (value) => `${value}px`,
  deg: (value) => `${value}\xB0`,
  percent: (value) => `${Math.round(value * 100)}%`,
  fixed2: (value) => value.toFixed(2),
  version: (value) => value ? lang === "en" ? `V${value}` : `\u7248\u672C ${value}` : lang === "en" ? "Auto" : "\u81EA\u52A8"
};
var renderedTemplate = null;
var renderedLang = null;
function applyI18n() {
  const dict = I18N[lang];
  document.documentElement.lang = lang === "en" ? "en" : "zh-CN";
  $("langToggle").textContent = lang === "en" ? "\u4E2D\u6587" : "EN";
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const text = dict[el.dataset.i18n];
    if (text !== void 0) el.textContent = text;
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const text = dict[el.dataset.i18nPlaceholder];
    if (text !== void 0) el.placeholder = text;
  });
  document.querySelectorAll("[data-finder-select]").forEach((select) => {
    const val = select.value;
    select.replaceChildren(...FINDER_STYLES2.map(
      ([value, zhLabel]) => new Option(lang === "en" ? FINDER_LABELS_EN[value] ?? zhLabel : zhLabel, value)
    ));
    select.value = val;
  });
}
function buildTemplateParts() {
  const template = state.template;
  renderedTemplate = template;
  renderedLang = lang;
  const list = $("presetList");
  list.replaceChildren(...Object.entries(QR_PRESETS[template]).map(([name, preset]) => {
    const style = preset.style;
    const swatch = style.dotOption?.gradient?.colorStops[0]?.color ?? style.dotOption?.color ?? "#171717";
    const button = document.createElement("button");
    button.type = "button";
    button.className = "preset-chip";
    button.dataset.preset = name;
    const label = lang === "en" ? PRESET_LABELS_EN[name] ?? preset.label : preset.label;
    button.innerHTML = `<span class="preset-swatch" style="background:${swatch}"></span>${label}`;
    return button;
  }));
  const grid = $("dotStyleGrid");
  const items = template === "square" ? SQUARE_STYLES : template === "sunflower" ? SUNFLOWER_STYLES : [];
  grid.replaceChildren(...items.map((item) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "style-card";
    button.dataset.style = item.value;
    button.setAttribute("role", "radio");
    const label = lang === "en" ? STYLE_LABELS_EN[item.value] ?? item.label : item.label;
    button.innerHTML = `${item.icon}<span>${label}</span>`;
    return button;
  }));
}
function syncForm() {
  const template = state.template;
  if (renderedTemplate !== template || renderedLang !== lang) buildTemplateParts();
  document.querySelectorAll(".template-card").forEach((card) => {
    const active = card.dataset.template === template;
    card.classList.toggle("active", active);
    card.setAttribute("aria-checked", String(active));
  });
  document.querySelectorAll("[data-templates]").forEach((element) => {
    element.hidden = !element.dataset.templates.split(" ").includes(template);
  });
  document.querySelectorAll(".preset-chip").forEach((chip) => {
    chip.classList.toggle("active", chip.dataset.preset === state.preset);
  });
  const dotStyle = template === "square" ? state.square.style : state.sunflower.style;
  document.querySelectorAll(".style-card").forEach((card) => {
    const active = card.dataset.style === dotStyle;
    card.classList.toggle("active", active);
    card.setAttribute("aria-checked", String(active));
  });
  document.querySelectorAll("[data-bind]").forEach((input) => {
    const value = getPath(input.dataset.bind);
    if (input instanceof HTMLInputElement && input.type === "checkbox") input.checked = Boolean(value);
    else if (input.value !== String(value)) input.value = String(value);
  });
  document.querySelectorAll("[data-show]").forEach((output) => {
    output.textContent = FORMATS2[output.dataset.format ?? "fixed2"](Number(getPath(output.dataset.show)));
  });
  document.querySelectorAll("[data-segmented]").forEach((group) => {
    const value = String(getPath(group.dataset.segmented));
    group.querySelectorAll("button").forEach((button) => {
      button.classList.toggle("active", button.dataset.value === value);
    });
  });
  document.querySelectorAll("[data-when]").forEach((element) => {
    const [path, expected] = element.dataset.when.split("=");
    element.hidden = String(getPath(path)) !== expected;
  });
  const thumb = $("pictureThumb");
  if (thumb.getAttribute("src") !== state.halftone.image) thumb.src = state.halftone.image;
  $("badgeHint").textContent = state.sunflower.badgeImage ? lang === "en" ? "Uploaded" : "\u5DF2\u4E0A\u4F20" : "";
  $("preview").classList.toggle("transparent", state.background.transparent);
}
function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(Number(toast.dataset.timer));
  toast.dataset.timer = String(window.setTimeout(() => {
    toast.hidden = true;
  }, 2200));
}
async function readImageFile(file, maxSide) {
  if (!/^image\/(?:png|jpeg|webp)$/.test(file.type)) throw new Error("\u8BF7\u9009\u62E9 PNG\u3001JPEG \u6216 WebP \u56FE\u7247");
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL(file.type === "image/jpeg" ? "image/jpeg" : "image/png", 0.9);
}
function svgToPng(svg, size) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      canvas.getContext("2d").drawImage(image, 0, 0, size, size);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/png"));
    };
    image.onerror = (error) => {
      URL.revokeObjectURL(url);
      reject(error);
    };
    image.src = url;
  });
}
function onFile(inputId, maxSide, apply) {
  const input = $(inputId);
  input.addEventListener("change", async () => {
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    try {
      apply(await readImageFile(file, maxSide));
      scheduleRender();
    } catch (error) {
      showToast(error instanceof Error ? error.message : String(error));
    }
  });
}
function bindEvents() {
  const controls = document.querySelector(".sidebar");
  const onInput = (event) => {
    const input = event.target;
    const path = input.dataset.bind;
    if (!path) return;
    const value = input instanceof HTMLInputElement && input.type === "checkbox" ? input.checked : input instanceof HTMLInputElement && input.type === "range" ? Number(input.value) : input.value;
    setPath(path, value);
    scheduleRender();
  };
  controls.addEventListener("input", onInput);
  controls.addEventListener("change", onInput);
  controls.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.dataset.template) {
      state.template = button.dataset.template;
      state.preset = null;
    } else if (button.dataset.preset) {
      applyPresetToState(state.template, button.dataset.preset);
    } else if (button.dataset.style) {
      if (state.template === "square") state.square.style = button.dataset.style;
      else state.sunflower.style = button.dataset.style;
      state.preset = null;
    } else if (button.dataset.value !== void 0 && button.parentElement?.dataset.segmented) {
      const path = button.parentElement.dataset.segmented;
      const current = getPath(path);
      setPath(path, typeof current === "boolean" ? button.dataset.value === "true" : button.dataset.value);
    } else {
      return;
    }
    scheduleRender();
  });
  document.querySelectorAll("[data-finder-select]").forEach((select) => {
    select.replaceChildren(...FINDER_STYLES2.map(([value, label]) => new Option(label, value)));
  });
  onFile("logoFile", 320, (image) => {
    state.logo.image = image;
  });
  onFile("badgeFile", 160, (image) => {
    state.sunflower.badgeImage = image;
    state.sunflower.badge = "custom";
  });
  onFile("pictureFile", 640, (image) => {
    state.halftone.image = image;
  });
  $("sampleLogoBtn").addEventListener("click", () => {
    state.logo.image = sampleLogo;
    scheduleRender();
  });
  $("clearLogoBtn").addEventListener("click", () => {
    state.logo.image = null;
    scheduleRender();
  });
  $("samplePictureBtn").addEventListener("click", () => {
    state.halftone.image = samplePicture;
    scheduleRender();
  });
  const drop = $("pictureDrop");
  drop.addEventListener("dragover", (event) => {
    event.preventDefault();
    drop.classList.add("dragging");
  });
  drop.addEventListener("dragleave", () => drop.classList.remove("dragging"));
  drop.addEventListener("drop", async (event) => {
    event.preventDefault();
    drop.classList.remove("dragging");
    const file = event.dataTransfer?.files[0];
    if (!file) return;
    try {
      state.halftone.image = await readImageFile(file, 640);
      scheduleRender();
    } catch (error) {
      showToast(error instanceof Error ? error.message : String(error));
    }
  });
  $("langToggle").addEventListener("click", () => {
    const prev = lang;
    lang = lang === "en" ? "zh" : "en";
    if (prev === "en" && state.title === "Shanlan Coffee") state.title = "\u5C71\u5C9A\u5496\u5561";
    else if (prev === "zh" && state.title === "\u5C71\u5C9A\u5496\u5561") state.title = "Shanlan Coffee";
    if (prev === "en" && state.description === "Scan for menu") state.description = "\u626B\u7801\u67E5\u770B\u83DC\u5355";
    else if (prev === "zh" && state.description === "\u626B\u7801\u67E5\u770B\u83DC\u5355") state.description = "Scan for menu";
    applyI18n();
    scheduleRender();
  });
  document.querySelectorAll("[data-download]").forEach((button) => {
    button.addEventListener("click", async () => {
      if (!qr) return;
      const extension = button.dataset.download;
      try {
        await qr.download({
          name: `huama-qr-${state.template}`,
          extension,
          scale: Number($("pngScale").value)
        });
        showToast(lang === "en" ? `Exported ${extension.toUpperCase()}` : `\u5DF2\u5BFC\u51FA ${extension.toUpperCase()}`);
      } catch (error) {
        showToast(error instanceof Error ? error.message : lang === "en" ? "Export failed" : "\u5BFC\u51FA\u5931\u8D25");
      }
    });
  });
  $("copyCodeBtn").addEventListener("click", async (event) => {
    event.preventDefault();
    await navigator.clipboard.writeText(lastCode);
    showToast(lang === "en" ? "Copied" : "\u5DF2\u590D\u5236");
  });
}
async function main() {
  applyI18n();
  bindEvents();
  [sampleLogo, samplePicture] = await Promise.all([svgToPng(SAMPLE_LOGO_SVG, 200), svgToPng(SAMPLE_PICTURE_SVG, 240)]);
  state.logo.image = sampleLogo;
  state.halftone.image = samplePicture;
  applyPresetToState("square", "matcha");
  await render();
}
void main();
