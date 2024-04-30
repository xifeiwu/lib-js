export type UnpicklingTypeOfSet = 'array' | 'Set';
export type UnpicklingTypeOfDictionary = 'object' | 'Map';

export interface NameResolver {
  resolve(module: string, name: string): (new (...args: any[]) => any) | ((...args: any[]) => any);
}
export interface PersistentResolver {
  resolve(pid: string): any;
}
export interface ExtensionResolver {
  resolve(extCode: number): any;
}

export interface ParserOptions {
  nameResolver: NameResolver;
  persistentResolver: PersistentResolver;
  extensionResolver: ExtensionResolver;
  unpicklingTypeOfSet: UnpicklingTypeOfSet;
  unpicklingTypeOfDictionary: UnpicklingTypeOfDictionary;
  buffers?: Iterator<any>;
}
