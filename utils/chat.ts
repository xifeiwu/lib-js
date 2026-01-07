import {isObject} from '../service';
import {ChatMiddleware, ChatReq, ChatRes} from '../types';

export function getChatter(options: {middlewares: ChatMiddleware[]}) {
  const {middlewares} = options;
  const chatter = async (req: ChatReq): Promise<ChatRes> => {
    let result: ChatRes;
    for (const func of middlewares) {
      result = await func(req) as ChatRes;
      if (result !== undefined) {
        break;
      }
    }
    if (result === undefined) {
      return {
        status: 400,
      };
    }
    /** if status is not set, it means the middleware only return body part */
    if (!isObject(result) || result.status === undefined) {
      return {
        status: 200,
        body: result,
      };
    }
    return result;
  };
  return chatter;
}
