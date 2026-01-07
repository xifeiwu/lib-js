type DataType = string | number | object | undefined;

export interface ChatReq {
  action: string | number;
  payload?: DataType;
}
export interface ChatRes {
  status: string | number;
  body?: DataType;
}

/**
 * return undefined means the middle
 */
export type ChatMiddleware = (info: ChatReq) => Promise<ChatRes | DataType>;
