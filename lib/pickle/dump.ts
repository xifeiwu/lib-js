const MARK: string = '(';
const STOP: string = '.';
const INT: string = 'I';
const FLOAT: string = 'F';
const NONE: string = 'N';
const STRING: string = 'S';
const APPEND: string = 'a';
const DICT: string = 'd';
const GET: string = 'g';
const LIST: string = 'l';
const PUT: string = 'p';
const SETITEM: string = 's';
const TRUE: string = 'I01\n';
const FALSE: string = 'I00\n';
const NEWLINE: string = '\n';
const SQUO: string = "'";

// loads(pickle: string): any {
//   let stack = [];
//   let memo = [];

//   const ops = pickle.split(NEWLINE);
//   let op;

//   for (let i = 0; i < ops.length; i++) {
//     op = ops[i];
//     process_op(op, memo, stack);
//   }
//   return stack.pop();
// }

// private process_op(op: string, memo: any[], stack: any[]): void {
//   if (op.length === 0) return;

//   switch (op[0]) {
//     case MARK:
//       process_op(op.slice(1), memo, stack);
//       break;
//     case STOP:
//       break;
//     case INT:
//       if (op[1] === '0') {
//         arg0 = op[2] === '1';
//         stack.push(arg0);
//         break;
//       }

//       arg0 = parseInt(op.slice(1));
//       stack.push(arg0);
//       break;
//     case FLOAT:
//       arg0 = parseFloat(op.slice(1));
//       stack.push(arg0);
//       break;
//     case STRING:
//       arg0 = eval(op.slice(1));
//       stack.push(arg0);
//       break;
//     case NONE:
//       stack.push(null);
//       process_op(op.slice(1), memo, stack);
//       break;
//     case APPEND:
//       arg0 = stack.pop();
//       stack[stack.length - 1].push(arg0);
//       process_op(op.slice(1), memo, stack);
//       break;
//     case DICT:
//       stack.push({});
//       process_op(op.slice(1), memo, stack);
//       break;
//     case GET:
//       arg0 = parseInt(op.slice(-1));
//       arg1 = memo[arg0];
//       stack.push(arg1);
//       break;
//     case LIST:
//       stack.push([]);
//       process_op(op.slice(1), memo, stack);
//       break;
//     case PUT:
//       arg0 = parseInt(op.slice(-1));
//       arg1 = stack[stack.length - 1];
//       memo[arg0] = arg1;
//       break;
//     case SETITEM:
//       arg1 = stack.pop();
//       arg0 = stack.pop();
//       stack[stack.length - 1][arg0] = arg1;
//       process_op(op.slice(1), memo, stack);
//       break;
//     default:
//       throw new Error('unknown opcode ' + op[0]);
//   }
// }

export function dumps(obj: any): string {
  return _dumps(obj, []) + STOP;
}

function _check_memo(obj, memo: any[]): number {
  for (let i = 0; i < memo.length; i++) {
    if (memo[i] === obj) {
      return i;
    }
  }
  return -1;
}

function _dumps(obj: any, memo: any[]): string {
  memo = memo || [];

  if (obj === null) {
    return NONE;
  }

  if (typeof obj === 'object') {
    const p = _check_memo(obj, memo);
    if (p !== -1) {
      return GET + p + NEWLINE;
    }

    const t = obj.constructor.name;
    switch (t) {
      case Array().constructor.name:
        let sAux = MARK + LIST + PUT + memo.length + NEWLINE;
        memo.push(obj);

        for (let i = 0; i < obj.length; i++) {
          sAux += _dumps(obj[i], memo) + APPEND;
        }
        return sAux;
      case Object().constructor.name:
        let sAux2 = MARK + DICT + PUT + memo.length + NEWLINE;
        memo.push(obj);

        for (const key in obj) {
          sAux2 += _dumps(key, memo);
          sAux2 += _dumps(obj[key], memo);
          sAux2 += SETITEM;
        }
        return sAux2;
      default:
        throw new Error('Cannot pickle this object: ' + t);
    }
  } else if (typeof obj === 'string') {
    const p = _check_memo(obj, memo);
    if (p !== -1) {
      return GET + p + NEWLINE;
    }

    const escaped = obj.replace('\\', '\\\\').replace("'", "\\'").replace('\n', '\\n');

    const s = STRING + SQUO + escaped + SQUO + NEWLINE + PUT + memo.length + NEWLINE;
    memo.push(obj);
    return s;
  } else if (typeof obj === 'number') {
    return FLOAT + obj + NEWLINE;
  } else if (typeof obj === 'boolean') {
    return obj ? TRUE : FALSE;
  } else {
    throw new Error('Cannot pickle this type: ' + typeof obj);
  }
}
