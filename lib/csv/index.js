const CELL_DELIMITERS = ',';
const LINE_DELIMITERS = '\r\n';
// const QUOTE = '"';
// const ESCAPSE = '"';


function isString(s) {
  return typeof(s) === 'string' || s instanceof String;
}
function isNumber(val) {
  return typeof val === 'number' && !isNaN(parseFloat(val)) && isFinite(val);
}

export function serializeOne(row, opt) {
  const {delimiter = CELL_DELIMITERS, newline = LINE_DELIMITERS} = opt ? opt : {};
  let str = false;
  for (var i = 0; i < row.length; i++) {
    let cell = row[i];
    if (cell === null || cell === undefined) {
      cell = '';
    }
    if (typeof cell !== 'string') {
      cell = cell.toString()
    }
    let needsEscape = false;
    if (cell.indexOf('"') > -1) {
      needsEscape = true;
      cell = cell.replace(/"/g, '""');
    }
    if (cell.indexOf(delimiter) > -1 || cell.match(/\r?\n/)) {
      needsEscape = true
    }
    if (needsEscape) {
      cell = `"${cell}"`;
    }
    if (!str) {
      str = cell;
    } else {
      str += delimiter + cell;
    }
  }
  return str;
}

/** 生成csv文本 */
export function serialize(rows, opt) {
  if (!Array.isArray(rows)) {
    return '';
  }
  return rows.map(row => {
    return serializeOne(row, opt);
  }).join(LINE_DELIMITERS);
}

function parseCell(cell) {
  /** 检测非空 */
  if (!cell || cell.length === 0) {
    return '';
  }
  /** 是否被双引号包围 */
  let res = cell.match(/^ *"(.*)" *$/);
  if (res) {
    return res[1].replace(/""/g, '"');
  } else {
    return cell ? cell : '';
  }
}

/** cell格式是否正确 */
function isCellValid(cell) {
  if (!isString(cell)) {
    return false;
  }
  return /^ *"(.*)" *$/.test(cell) || /^ *[^"]*$/.test(cell);
}
/** cell的数量 */
function getCellCnt(line, delimiter) {
  return line.split(delimiter).filter(isCellValid).length;
}
/** 最后一个cell */
function lastCell(line, delimiter) {
  const cells = line.split(delimiter);
  return cells[cells.length - 1];
}

export function parse(lines, opt) {
  const {delimiter = CELL_DELIMITERS, newline = LINE_DELIMITERS, colCnt} = opt ? opt : {};
  const lineList = lines.split(newline);
  const result = [];
  for (let i = 0; i < lineList.length;) {
    let line = lineList[i];
    if (line.length === 0) {
      i++;
      continue;
    }
    /** 跳过注释 */
    if (/^ *#/.test(line)) {
      i++;
      continue;
    }
    /** 如果有colCnt属性，进行严格校验 */
    if (isNumber(colCnt)) {
      const cellCnt = getCellCnt(line, delimiter);
      if (cellCnt !== colCnt) {
        /** 尝试修复 */
        if (!isCellValid(lastCell(line, delimiter))) {
          while (getCellCnt(line, delimiter) < colCnt) {
            i++;
            line = `${line}${LINE_DELIMITERS}${lineList[i]}`
          }
          if (getCellCnt(line, delimiter) !== colCnt) {
            i++;
            continue;
          }
        } else {
          i++;
          continue;
        }
      }
      // parseLine(line);
      result.push(line.split(delimiter).map(parseCell));
    } else {
      result.push(line.split(delimiter).map(parseCell));
    }
    i++;
  }
  return result;
}